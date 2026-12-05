// Nutrient goals — thin controller. Logic + DB live in services/nutrientGoals.service.js.
// Request validation: validations/nutrientGoals.schema.js (applied in the routes).
const service = require('../services/nutrientGoals.service');

const { ALLOWED, DEFAULTS } = service;

async function getUserId(req, res, next) {
  try {
    const rows = await service.getGoals(req.params.userId);
    res.json({ goals: rows });
  } catch (e) { next(e); }
}

async function postUserId(req, res, next) {
  try {
    const { nutrient, target_value } = req.body; // validated + nutrient upper-cased
    const target = target_value ?? DEFAULTS[nutrient] ?? null;
    const rows = await service.upsertGoal(req.params.userId, nutrient, target);
    res.status(201).json({ success: true, goals: rows });
  } catch (e) { next(e); }
}

async function deleteUserIdNutrient(req, res, next) {
  try {
    const { userId, nutrient } = req.params;
    const rows = await service.deactivateGoal(userId, nutrient);
    res.json({ success: true, goals: rows });
  } catch (e) { next(e); }
}

module.exports = { getUserId, postUserId, deleteUserIdNutrient, ALLOWED };
