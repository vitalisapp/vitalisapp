// Settings — thin controller. Logic + DB live in services/settings.service.js.
const service = require('../services/settings.service');

const { ALLOWED_UNITS, ALLOWED_THEMES, DEFAULTS } = service;

// GET /api/settings — JWT user only (no :userId, avoids IDOR by design)
async function get(req, res, next) {
  try {
    const rows = await service.getSettings(req.user.id);
    if (!rows.length) return res.json({ settings: { ...DEFAULTS } });
    res.json({ settings: rows[0] });
  } catch (e) { next(e); }
}

// PUT /api/settings {units?, step_goal?, theme?, seasonal_*?} — upsert (validated by Zod).
// Always the caller's own row (req.user.id); there is no way to address another account.
async function put(req, res, next) {
  try {
    const settings = await service.upsertSettings(req.user.id, req.body);
    res.json({ success: true, settings });
  } catch (e) { next(e); }
}

module.exports = { get, put, ALLOWED_UNITS, ALLOWED_THEMES };
