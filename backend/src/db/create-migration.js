#!/usr/bin/env node
// Helper: npm run db:create -- add-phone-column
// Creates backend/prisma/migrations/<YYYYMMDDHHMMSS>_add_phone_column/migration.sql
// from a template. Apply it with `npm run db:migrate`.
const fs = require('fs');
const path = require('path');

const name = process.argv[2] || process.argv[3];
if (!name) {
  console.error('Usage: node src/db/create-migration.js <migration-name>');
  console.error('Example: node src/db/create-migration.js add-phone-column');
  process.exit(1);
}
const slug = name.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '').toLowerCase();
if (!slug) {
  console.error('Migration name must contain letters or digits.');
  process.exit(1);
}
const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14); // UTC YYYYMMDDHHMMSS
const folder = path.join(__dirname, '..', '..', 'prisma', 'migrations', `${stamp}_${slug}`);
fs.mkdirSync(folder);
fs.writeFileSync(
  path.join(folder, 'migration.sql'),
  `-- ${stamp}_${slug}
-- Plain MySQL. Prisma runs this once, in order, and records it in _prisma_migrations.
-- Never edit a migration after it has been applied: add a new one instead.
-- Tip: \`npm run db:diff\` prints the SQL needed to match prisma/schema.prisma.
-- Keep ON UPDATE CURRENT_TIMESTAMP and column collations that Prisma cannot express.

-- ALTER TABLE \`users\` ADD COLUMN \`phone\` VARCHAR(20) NULL;
`,
);
console.log(`Created prisma/migrations/${stamp}_${slug}/migration.sql`);
