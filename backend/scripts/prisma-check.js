#!/usr/bin/env node
// prisma-check.js — read-only connectivity test (SELECT 1 + TLS status).
//   node scripts/prisma-check.js [--target=production|development]
// No writes, no credentials in the output.
const t = process.argv.find((a) => a.startsWith('--target='));
if (t) process.env.NODE_ENV = t.split('=')[1];

(async () => {
  const prisma = require('../src/config/prisma');
  try {
    const [row] = await prisma.$queryRaw`SELECT 1 AS ok`;
    const ssl = await prisma.$queryRaw`SHOW SESSION STATUS LIKE 'Ssl_cipher'`;
    console.log('[prisma-check] SELECT 1 ->', Number(row.ok) === 1 ? 'ok' : 'unexpected');
    console.log('[prisma-check] TLS cipher:', (ssl[0] && ssl[0].Value) || '(none — plaintext)');
    process.exitCode = 0;
  } catch (e) {
    console.error('[prisma-check] failed:', e.code || e.name, '-', String(e.message).split('\n').pop());
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
})();
