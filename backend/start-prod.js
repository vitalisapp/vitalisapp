// start-prod.js — cross-platform production boot (Windows-safe).
// package.json "start:prod" used Unix-only `NODE_ENV=production node server.js`
// which breaks on PowerShell/cmd. This wrapper sets NODE_ENV, applies any pending
// Prisma migrations (prisma/migrations, via `prisma migrate deploy`), then boots
// server.js. Migrations run on every boot so a deploy can never ship code that
// needs a column the database does not have yet; applied ones are skipped.

process.env.NODE_ENV = process.env.NODE_ENV || 'production';

async function migrate() {
  if (process.env.SKIP_MIGRATIONS === '1') {
    console.log('[boot] SKIP_MIGRATIONS=1 — not running migrations');
    return;
  }
  // Prisma applies pending prisma/migrations/* in order and takes its own
  // advisory lock, so several instances booting at once never double-apply.
  const { spawnSync } = require('child_process');
  const res = spawnSync(
    process.execPath,
    [require('path').join(__dirname, 'scripts', 'prisma-cli.js'), 'migrate', 'deploy', '--confirm-write'],
    { stdio: 'inherit', env: process.env },
  );
  if (res.status !== 0) throw new Error(`prisma migrate deploy exited with ${res.status}`);
}

migrate()
  .catch((e) => {
    // Keep the site up: features that need the failed migration report
    // NEEDS_MIGRATION, everything else keeps working. The error is in the log.
    console.error(`[boot] migrations failed: ${e.message} — starting server anyway`);
  })
  .finally(() => require('./server.js'));
