// Revision #4 — progressive unlocking. Thin: validate → service → JSON.
// AppErrors (LEVEL_LOCKED, NEEDS_MIGRATION_061, …) go to the shared error
// handler, which forwards code + details.
const service = require('../services/progression.service');

async function get(req, res, next) {
  try {
    res.set('Cache-Control', 'private, no-store');
    res.json(await service.getProgression(req.user.id));
  } catch (err) {
    next(err);
  }
}

async function postSeen(req, res, next) {
  try {
    res.json(await service.markSeen(req.user.id));
  } catch (err) {
    next(err);
  }
}

async function postCompleteChallenge(req, res, next) {
  try {
    res.json(await service.completeChallenge(req.user.id, req.params.key, req.body.workoutLogId));
  } catch (err) {
    next(err);
  }
}

module.exports = { get, postSeen, postCompleteChallenge };
