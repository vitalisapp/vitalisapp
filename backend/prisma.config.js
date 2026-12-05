// prisma.config.js — makes plain `npx prisma ...` work without a DATABASE_URL.
//
// Prisma loads this file first. It builds the connection URL IN MEMORY from
// DB_HOST/DB_PORT/DB_USER/DB_PASS/DB_NAME (+ DB_SSL_CA) via src/config/prismaUrl.js
// and exposes it to this process only — nothing is written to .env or disk.
//
// Guard: backend/.env points at the live Aiven database, so commands that can
// reset or overwrite it are refused here, before any connection is made.
//   refused : migrate dev, migrate reset, db push, db execute, db drop, --force-reset
//   allowed : generate, validate, db pull, studio, migrate deploy/status/resolve/diff
const path = require('path');

const args = process.argv.slice(2);
const [cmd, sub] = args;
const blocked =
  (cmd === 'migrate' && ['dev', 'reset'].includes(sub)) ||
  (cmd === 'db' && ['push', 'execute', 'drop'].includes(sub)) ||
  args.includes('--force-reset');
if (blocked) {
  console.error(
    `[prisma] "prisma ${args.join(' ')}" is blocked: it can reset or overwrite the live database.\n` +
      '         Create migrations with `npm run db:create -- <name>` and apply them with `npm run db:migrate`.',
  );
  process.exit(2);
}

if (!process.env.DATABASE_URL) {
  const { buildDatabaseUrl } = require('./src/config/prismaUrl');
  const { url, cleanup } = buildDatabaseUrl(); // messages never contain credentials
  process.env.DATABASE_URL = url;
  process.on('exit', cleanup);
}

module.exports = {
  schema: path.join(__dirname, 'prisma', 'schema.prisma'),
};
