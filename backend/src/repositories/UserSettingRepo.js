// user_settings — one row per user (units / step goal / theme / seasonal appearance).
//
// Parameterised raw SQL (tagged templates, never string-built) so the table works whether or not the
// generated Prisma client already knows the seasonal columns (generate cannot run while the dev server
// holds the query engine). prisma/schema.prisma still models the table for migrations/tooling.
const { client } = require('./_helpers');

/** Raw TINYINT(1) -> boolean regardless of how the driver returns it. */
const bool = (v) => v === true || Number(v) === 1;

function shape(r) {
  return {
    units: r.units,
    step_goal: Number(r.step_goal),
    theme: r.theme,
    seasonal_appearance_mode: r.seasonal_appearance_mode,
    seasonal_appearance_id: r.seasonal_appearance_id ?? null,
    seasonal_animations_enabled: bool(r.seasonal_animations_enabled),
  };
}

/** @returns {Promise<ReturnType<typeof shape>|null>} */
async function findByUserId(userId, tx) {
  const rows = await client(tx).$queryRaw`
    SELECT units, step_goal, theme, seasonal_appearance_mode, seasonal_appearance_id, seasonal_animations_enabled
    FROM user_settings WHERE user_id = ${userId} LIMIT 1`;
  return rows.length ? shape(rows[0]) : null;
}

/** Insert or overwrite every setting for a user (callers merge partial updates first). */
async function upsert(userId, s, tx) {
  const animations = s.seasonal_animations_enabled ? 1 : 0;
  await client(tx).$executeRaw`
    INSERT INTO user_settings
      (user_id, units, step_goal, theme, seasonal_appearance_mode, seasonal_appearance_id, seasonal_animations_enabled)
    VALUES
      (${userId}, ${s.units}, ${s.step_goal}, ${s.theme}, ${s.seasonal_appearance_mode}, ${s.seasonal_appearance_id}, ${animations})
    ON DUPLICATE KEY UPDATE
      units = VALUES(units), step_goal = VALUES(step_goal), theme = VALUES(theme),
      seasonal_appearance_mode = VALUES(seasonal_appearance_mode),
      seasonal_appearance_id = VALUES(seasonal_appearance_id),
      seasonal_animations_enabled = VALUES(seasonal_animations_enabled),
      updated_at = CURRENT_TIMESTAMP`;
}

module.exports = { findByUserId, upsert };
