// prismaUrl.js — builds the Prisma MySQL connection URL IN MEMORY from the
// existing DB_* variables. Nothing is ever written to .env and no DATABASE_URL
// is stored anywhere: DB_HOST / DB_PORT / DB_USER / DB_PASS / DB_NAME stay the
// single source of truth (loaded through the same loadEnv.js as the app).
//
// TLS rules mirror src/config/db.js exactly (same DB_SSL / DB_SSL_CA / NODE_ENV
// semantics) so Prisma and the mysql2 pool always agree on when TLS is on.
// Certificate verification is never disabled: Prisma's `sslaccept=strict`
// validates the chain against the CA given via `sslcert`.
//
// Prisma only accepts a CA as a FILE PATH. When DB_SSL_CA holds inline PEM text
// it is written to a private temp file (0600, OS temp dir) that is removed when
// the process exits. It is never placed in the repo and never logged.
require('./loadEnv');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_PRISMA_POOL_MAX = 3; // small cap: coexists with the mysql2 pool (25)

function envInt(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`[prisma] ${name} must be a positive integer`);
  }
  return n;
}

function resolveCaFile() {
  const ref = process.env.DB_SSL_CA || '';
  if (!ref) return { file: null, temp: false };
  if (!ref.includes('BEGIN CERTIFICATE')) {
    // A path (same convention as db.js).
    if (fs.existsSync(ref)) return { file: path.resolve(ref), temp: false };
    return { file: null, temp: false };
  }
  const pem = ref.replace(/\\n/g, '\n');
  const file = path.join(
    os.tmpdir(),
    `vitalis-db-ca-${process.pid}-${crypto.randomBytes(6).toString('hex')}.pem`,
  );
  fs.writeFileSync(file, pem, { mode: 0o600 });
  return { file, temp: true };
}

/**
 * @returns {{ url: string, cleanup: () => void }}
 * `url` contains credentials: pass it to Prisma only — never log or persist it.
 */
function buildDatabaseUrl() {
  const host = (process.env.DB_HOST || '').trim();
  const user = process.env.DB_USER;
  const database = process.env.DB_NAME;
  const pass = process.env.DB_PASS || '';

  const missing = ['DB_HOST', 'DB_USER', 'DB_NAME'].filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`[prisma] Missing required env vars: ${missing.join(', ')}`);
  }

  const rawPort = process.env.DB_PORT;
  const port = rawPort === undefined || rawPort === '' ? 3306 : Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('[prisma] DB_PORT must be an integer between 1 and 65535');
  }

  const isProduction = String(process.env.NODE_ENV || '').toLowerCase() === 'production';
  if (isProduction && !pass) {
    throw new Error('[prisma] DB_PASS must be set in production');
  }
  const isLocalHost = /^(localhost|127\.0\.0\.1|::1)$/i.test(host);
  const sslFlag = String(process.env.DB_SSL || '').toLowerCase();
  const useSsl =
    sslFlag === '1' || sslFlag === 'true'
      ? true
      : sslFlag === '0' || sslFlag === 'false'
        ? false
        : isProduction && !isLocalHost;

  const params = new URLSearchParams();
  params.set('connection_limit', String(envInt('PRISMA_POOL_MAX', DEFAULT_PRISMA_POOL_MAX)));
  params.set('connect_timeout', '10');
  params.set('pool_timeout', '10');

  let cleanup = () => {};
  if (useSsl) {
    const ca = resolveCaFile();
    if (!ca.file && isProduction && !isLocalHost) {
      throw new Error(
        '[prisma] TLS is required (NODE_ENV=production) but DB_SSL_CA is not set or not readable',
      );
    }
    params.set('sslaccept', 'strict'); // verify the server certificate — never relaxed
    if (ca.file) {
      params.set('sslcert', ca.file);
      if (ca.temp) {
        cleanup = () => {
          try { fs.unlinkSync(ca.file); } catch { /* already gone */ }
        };
      }
    }
  }

  const auth = pass
    ? `${encodeURIComponent(user)}:${encodeURIComponent(pass)}`
    : encodeURIComponent(user);
  const url = `mysql://${auth}@${host}:${port}/${encodeURIComponent(database)}?${params.toString()}`;
  return { url, cleanup };
}

module.exports = { buildDatabaseUrl };
