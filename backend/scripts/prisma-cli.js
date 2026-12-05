#!/usr/bin/env node
// prisma-cli.js — cross-platform wrapper around the Prisma CLI.
//
// The Prisma CLI needs a datasource URL, but this project deliberately has no
// DATABASE_URL. This wrapper builds it in memory from DB_* (src/config/prismaUrl.js)
// and passes it ONLY through the child process environment, so it never touches
// .env, shell history, or disk.
//
//   node scripts/prisma-cli.js [--confirm-write] [--target=production|development] <prisma args...>
//
// --target decides which env file loadEnv.js reads (production -> .env.production,
// i.e. Aiven; development -> .env). Default: whatever NODE_ENV already is.
//
// Safety policy (this project's .env points at the live Aiven database):
//   always blocked : migrate dev / reset, db push / execute / drop, --force-reset
//   read-only OK   : validate, generate, db pull, studio, migrate diff, migrate status
//   writes history : migrate deploy, migrate resolve — only with --confirm-write
//                    (deploy applies pending prisma/migrations/*; resolve records
//                    a baseline in _prisma_migrations without running any SQL)
const { spawnSync } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const targetArg = args.find((a) => a.startsWith('--target='));
const prismaArgs = args.filter((a) => !a.startsWith('--target='));
if (targetArg) {
  const t = targetArg.split('=')[1];
  if (t !== 'production' && t !== 'development') {
    console.error('[prisma-cli] --target must be "production" or "development"');
    process.exit(2);
  }
  process.env.NODE_ENV = t;
}

const [cmd, sub] = prismaArgs;
const confirmed = prismaArgs.includes('--confirm-write');
const cleanArgs = prismaArgs.filter((a) => a !== '--confirm-write');
const alwaysBlocked =
  (cmd === 'migrate' && ['dev', 'reset'].includes(sub)) ||
  (cmd === 'db' && ['push', 'execute', 'drop'].includes(sub)) ||
  prismaArgs.includes('--force-reset');
const needsConfirm = cmd === 'migrate' && ['deploy', 'resolve'].includes(sub);
if (alwaysBlocked || (needsConfirm && !confirmed)) {
  console.error(
    alwaysBlocked
      ? `[prisma-cli] "prisma ${prismaArgs.join(' ')}" is blocked: it can modify or reset the database.`
      : `[prisma-cli] "prisma ${cleanArgs.join(' ')}" writes to the database — re-run with --confirm-write.`,
  );
  process.exit(2);
}

const { buildDatabaseUrl } = require('../src/config/prismaUrl');
let built;
try {
  built = buildDatabaseUrl();
} catch (e) {
  console.error(e.message); // messages never contain credentials
  process.exit(1);
}

// Remove the temp CA file even if the wrapper is interrupted or its stdout pipe closes.
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(sig, () => { built.cleanup(); process.exit(130); });
}
process.on('exit', built.cleanup);

const bin = path.join(
  __dirname, '..', 'node_modules', 'prisma', 'build', 'index.js',
);
const res = spawnSync(process.execPath, [bin, ...cleanArgs], {
  stdio: 'inherit',
  cwd: path.join(__dirname, '..'),
  env: { ...process.env, DATABASE_URL: built.url },
});
built.cleanup();
process.exit(res.status === null ? 1 : res.status);
