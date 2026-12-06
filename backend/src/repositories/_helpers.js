// Shared helpers for the repositories. Not a table repo.
//
// Convention for every *Repo.js in this folder:
//   - one file per table, named after the table in singular PascalCase
//     (users -> UserRepo, food_logs -> FoodLogRepo);
//   - the file owns EVERY query on that table (JOINs live in the repo of the
//     main/FROM table);
//   - methods are plain async functions and take an optional LAST argument
//     `tx` (a Prisma transaction client) so a service can run several repo
//     calls inside one `prisma.$transaction(async (tx) => ...)`;
//   - services never import config/prisma or config/db directly.
const { Prisma } = require('@prisma/client');
const prisma = require('../config/prisma');

/** The client to use: the caller's transaction client, or the shared one. */
function client(tx) {
  return tx || prisma;
}

/**
 * 'YYYY-MM-DD' -> Date for a `@db.Date` column. Prisma reads/writes DATE
 * columns as UTC midnight, so we build it with Date.UTC to avoid the server
 * time zone shifting the day.
 */
function toDateOnly(value) {
  // A Date from service code is a LOCAL calendar date (what mysql2 used to
  // return for DATE columns); keep its calendar day, not its UTC instant.
  if (value instanceof Date) return new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()));
  const s = String(value).slice(0, 10);
  return new Date(`${s}T00:00:00.000Z`);
}

/**
 * Prisma returns a DATE column as UTC midnight, mysql2 returned local
 * midnight. Services read DATE values with local getters, so give them what
 * they always got: a Date at local midnight of the same calendar day.
 */
function localDate(d) {
  return d instanceof Date ? new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) : d;
}

/**
 * Shape a Prisma row like a mysql2 row: Decimal -> string, BigInt -> Number,
 * and the listed DATE columns -> local-midnight Dates. Returns null for null.
 * @param {object|null} row
 * @param {string[]} [dateColumns]
 */
function compat(row, dateColumns = []) {
  if (!row) return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = dateColumns.includes(k) ? localDate(v) : normalizeValue(v);
  }
  return out;
}

/** Date (from a `@db.Date` column) -> 'YYYY-MM-DD'. */
function fromDateOnly(date) {
  if (!date) return null;
  return (date instanceof Date ? date : new Date(date)).toISOString().slice(0, 10);
}

/** Today's date according to the DB server (what CURDATE() returns), 'YYYY-MM-DD'. */
async function dbToday(tx) {
  const rows = await query(tx, Prisma.sql`SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS today`);
  return rows[0].today;
}

/**
 * Make raw-query values look like what mysql2 used to return, so services
 * written against it keep working: BigInt (COUNT, SUM of ints) -> Number and
 * Decimal (DECIMAL/SUM/AVG columns) -> string.
 */
function normalizeValue(v) {
  if (typeof v === 'bigint') return Number(v);
  if (v instanceof Prisma.Decimal) return v.toString();
  return v;
}
function normalizeRows(rows) {
  return rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, normalizeValue(v)])));
}

/**
 * Raw SELECT for what Prisma cannot express (MySQL date functions, correlated
 * subqueries, window/aggregate mixes). `q` is a Prisma.sql tagged template, so
 * every value is bound as a parameter.
 *   const rows = await query(tx, Prisma.sql`SELECT COUNT(*) AS n FROM t WHERE a = ${a}`);
 */
async function query(tx, q) {
  return normalizeRows(await client(tx).$queryRaw(q));
}

/** Raw write. Returns the number of affected rows. */
async function exec(tx, q) {
  return Number(await client(tx).$executeRaw(q));
}

/**
 * Run `fn(tx)` in a transaction. When the caller already passed a transaction
 * client it simply joins it (Prisma has no nested transactions).
 */
function inTx(tx, fn) {
  return tx ? fn(tx) : prisma.$transaction(fn);
}

/**
 * Run `fn(tx)` in a new transaction; every repo call inside must be handed
 * `tx`. For multi-table writes that must succeed or fail together.
 */
function withTransaction(fn) {
  return prisma.$transaction(fn);
}

/**
 * Delete at most `limit` rows matching `where` (Prisma's deleteMany has no
 * LIMIT, so pick ids first). Returns how many rows were removed.
 * @param {{ findMany: Function, deleteMany: Function }} delegate e.g. prisma.notifications
 */
async function deleteBatch(delegate, where, limit) {
  const ids = await delegate.findMany({ where, select: { id: true }, take: limit });
  if (!ids.length) return 0;
  const { count } = await delegate.deleteMany({ where: { id: { in: ids.map((r) => r.id) } } });
  return count;
}

// Error classification. Covers both Prisma error codes and raw MySQL codes so
// the repos behave the same whichever path raised the error.
const isUniqueViolation = (e) => Boolean(e) && (e.code === 'P2002' || e.errno === 1062);
/** Table does not exist (migration not applied yet). */
const isMissingTable = (e) => Boolean(e) && (e.code === 'P2021' || e.errno === 1146 || e.code === 'ER_NO_SUCH_TABLE');
/** Column does not exist (migration not applied yet). */
const isMissingColumn = (e) => Boolean(e) && (e.code === 'P2022' || e.errno === 1054 || e.code === 'ER_BAD_FIELD_ERROR');
const isMissingSchema = (e) => isMissingTable(e) || isMissingColumn(e);

module.exports = {
  prisma, Prisma, client, query, exec, normalizeRows, compat, localDate, inTx, withTransaction, deleteBatch, toDateOnly, fromDateOnly, dbToday,
  isUniqueViolation, isMissingTable, isMissingColumn, isMissingSchema,
};
