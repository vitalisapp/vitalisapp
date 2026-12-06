// prisma.js — the single shared PrismaClient (Prisma v6). Lazy: no connection is
// opened until the first query, so merely requiring this file costs nothing and
// the existing mysql2 pool (src/config/db.js) is unaffected.
//
//   const prisma = require('./config/prisma');
//   const rows = await prisma.$queryRaw`SELECT 1 AS ok`;
const { PrismaClient } = require('@prisma/client');
const { buildDatabaseUrl } = require('./prismaUrl');

const globalForPrisma = globalThis;

function create() {
  const { url, cleanup } = buildDatabaseUrl();
  const client = new PrismaClient({
    datasourceUrl: url, // built in memory from DB_* — no DATABASE_URL needed
    log: ['error'],
    errorFormat: 'minimal',
  });
  // The CA temp file must outlive the engine's first connect, so remove it only
  // when the process is shutting down.
  process.once('exit', cleanup);
  return client.$extends(intIdCoercion);
}

// Route params (/:userId) and JWT claims reach the repos as strings, but the
// Prisma schema types ids as Int � unlike mysql2, Prisma rejects "2" outright.
// Coerce digit-only strings on `id` / `*_id` keys, except the String-typed ones.
const STRING_ID_COLUMNS = new Set(['message_id', 'reference_id', 'device_id']);
const isIntIdKey = (k) => !STRING_ID_COLUMNS.has(k) && (k === 'id' || k.endsWith('_id'));
const toInt = (v) => (typeof v === 'string' && /^\d{1,10}$/.test(v) ? Number(v) : v);
function coerceIds(node, key) {
  if (Array.isArray(node)) return node.map((n) => coerceIds(n, key));
  if (node && typeof node === 'object' && Object.getPrototypeOf(node) === Object.prototype) {
    const out = {};
    for (const [k, v] of Object.entries(node)) out[k] = coerceIds(v, isIntIdKey(k) ? k : (key && ['in', 'notIn', 'equals', 'not'].includes(k) ? key : undefined));
    return out;
  }
  return key ? toInt(node) : node;
}
const intIdCoercion = {
  query: {
    $allModels: {
      $allOperations({ args, query }) {
        return query(args && typeof args === 'object' ? coerceIds(args) : args);
      },
    },
  },
};

// Cached on globalThis so `node --watch` / jest module resets never open a second client.
const prisma = globalForPrisma.__vitalisPrisma || (globalForPrisma.__vitalisPrisma = create());

module.exports = prisma;
