# 08 — Database Integrity and ACID (Analysis plan)

## Sources
- `database.sql` (generated dump) — shows many tables, FKs, indexes in excerpt; full file is large.
- `backend/prisma/schema.prisma` and `backend/prisma/migrations/*` (authoritative intent per README).

## Checks to perform
1. **Schema parity**: compare Prisma schema vs `database.sql` vs actual migrated DB (drift risk).
2. **Constraints**: PKs, FKs, unique constraints (e.g. one like per post/user?), NOT NULL, enums.
3. **Referential integrity**: ON DELETE/UPDATE behaviors (CASCADE/SET NULL) match business expectations (e.g. deleting user removes data — GDPR/UX implications; verify intended).
4. **Indexes**: foreign keys and common query filters indexed? (spot-check from dump/migrations)
5. **Transactions**: multi-step writes (e.g. create plan + items, log meal + update aggregates, workout session end + summary) must use transactions where atomicity required. Inspect service layer for `db.getConnection()`/transaction patterns or Prisma `$transaction`.
6. **ACID scenarios**:
   - Partial failure mid-operation leaves inconsistent state?
   - Concurrent inserts cause duplicates (no unique constraint)?
   - Lost updates on counters (use atomic increments or transactions)
7. **Normalization**: note denormalized fields (e.g. `author_name` in community tables per dump snippet) — acceptable if synced, but risk of staleness; verify update paths.

## Red flags to look for (code search targets)
- Multiple `INSERT/UPDATE` in sequence without transaction in critical flows.
- Reading then writing counters without locking/atomic update.
- Storing JSON strings (`route` in `activity_logs`) without validation — integrity at app layer only.

## Status
**NOT STARTED (deep review)** — requires opening Prisma schema, migration SQL files, and tracing service implementations.