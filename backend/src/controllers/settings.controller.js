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

// PUT /api/settings {units?, step_goal?, theme?} — upsert (validated by Zod)
async function put(req, res, next) {
  try {
    const { units, step_goal, theme } = req.body;
    const settings = await service.upsertSettings(req.user.id, { units, step_goal, theme });
    res.json({ success: true, settings });
  } catch (e) { next(e); }
}

module.exports = { get, put, ALLOWED_UNITS, ALLOWED_THEMES };
