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
  return client;
}

// Cached on globalThis so `node --watch` / jest module resets never open a second client.
const prisma = globalForPrisma.__vitalisPrisma || (globalForPrisma.__vitalisPrisma = create());

module.exports = prisma;
