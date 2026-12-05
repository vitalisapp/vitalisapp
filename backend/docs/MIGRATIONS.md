# Database Migrations — Vitalis (Prisma Migrate)

Schema changes are plain-SQL migrations in `backend/prisma/migrations/`, applied
in order by **Prisma Migrate** and recorded in the `_prisma_migrations` table.
(The old numbered `migrations/001–065` runner was folded into the two baseline
migrations below and removed; it remains in git history.)

```
backend/prisma/
├── schema.prisma                         # introspected models (database-first)
└── migrations/
    ├── migration_lock.toml
    ├── 0_init/migration.sql              # full schema = old 001–065, 47 tables
    ├── 1_seed_reference_data/migration.sql   # plans, food catalog, default admin
    └── <YYYYMMDDHHMMSS>_<slug>/migration.sql # every later change
```

## Everyday commands (from `backend/`)

```bash
npm run db:status                  # applied vs pending
npm run db:migrate                 # apply pending (also runs on every `start:prod` boot)
npm run db:create -- add-phone     # scaffold prisma/migrations/<timestamp>_add_phone/
npm run db:diff                    # SQL that would make the live DB match schema.prisma
npm run prisma:pull                # re-introspect the live DB into schema.prisma
npm run prisma:generate            # regenerate the Prisma Client
npm run db:sql                     # rebuild ../database.sql (do this after every new migration)
```

All of these go through `scripts/prisma-cli.js`, which builds the connection URL
in memory from `DB_HOST/DB_PORT/DB_USER/DB_PASS/DB_NAME` (+ `DB_SSL_CA`). There
is no `DATABASE_URL`. The wrapper refuses `migrate dev`, `migrate reset` and
`db push`, and only runs `migrate deploy`/`resolve` with `--confirm-write`.

## Adding a migration

1. `npm run db:create -- add-phone-column`
2. Write plain MySQL in the generated `migration.sql`
   (or start from `npm run db:diff` and review it — see the caveat below).
3. `npm run db:migrate`, then `npm run prisma:pull && npm run prisma:generate`.
4. `npm run db:sql`, then commit the migration folder, `schema.prisma` and `database.sql`.

Rules: never edit an applied migration (add a new one); keep each migration
focused; seeds must stay idempotent (`INSERT IGNORE` / `ON DUPLICATE KEY`).

### Caveat — what Prisma's schema cannot express
Prisma generates SQL from `schema.prisma`, so a generated diff can silently drop
details that live only in the database. Always read the SQL before applying:
- `updated_at … ON UPDATE CURRENT_TIMESTAMP` (15 tables; raw SQL relies on it)
- per-table collation `utf8mb4_general_ci` on `admin_actions`, `body_measurements`,
  `food_catalog`, `food_nutrition_cache`, `progress_photos`
- column comments

## Fresh DB vs existing DB

| Scenario | What happens |
|---|---|
| **Fresh** (empty database) | `migrate deploy` runs `0_init` (schema) then `1_seed_reference_data`, then anything newer |
| **Existing production DB** (first time only) | Record the baseline without running it: `node scripts/prisma-cli.js migrate resolve --applied 0_init --confirm-write` and the same for `1_seed_reference_data`; after that `db:migrate` applies only newer migrations |

Until the baseline is recorded on a database, `migrate deploy` stops with
`P3005` and `start-prod.js` logs it and still boots the server.

## Legacy table
`_migrations` (old runner history) still exists in the database and in
`schema.prisma` as the `migrations` model. It is inert; drop it in a future
migration once nothing needs it.

## Verification

```bash
npm run db:status
npm run test:unit      # tests/unit/migrations.test.js checks both baselines
```
