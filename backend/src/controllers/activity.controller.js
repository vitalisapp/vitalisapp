const activityService = require('../services/activity.service');

async function save(req, res, next) {
  try {
    const userId = req.user.id;
    // Shape and ranges are validated by saveSchema (activity.schema.js).
    // "calories" from the browser is a rough live counter — never stored as measured;
    // only "measured_calories" (device / user entered) is authoritative.
    const { duration, distance, pace, route, is_gps, local_date, measured_calories } = req.body;
    // GPS-glitch guard: avg speed over 50 km/h is bad data, not a workout.
    if (duration != null && distance != null && duration > 0 && distance > 0 && !activityService.isPlausibleActivity(duration, distance)) {
      return res.status(400).json({ error: 'Distance is implausible for this duration (avg speed over 50 km/h). Check GPS data and try again.' });
    }
    const saved = await activityService.saveActivity(userId, { duration, distance, pace, route, is_gps, measured_calories, local_date });
    res.json({ success: true, message: 'Activity saved successfully', id: saved.id, calories: saved.calories, calories_source: saved.calories_source });
  } catch (err) { next(err); }
}

// PATCH /api/activity/:id — Revision #7 edit (duration s, distance km, optional measured kcal).
async function update(req, res, next) {
  try {
    const { duration, distance, measured_calories } = req.body; // validated by editSchema
    if (duration != null && distance != null && !activityService.isPlausibleActivity(duration, distance)) {
      return res.status(400).json({ error: 'Distance is implausible for this duration (avg speed over 50 km/h).' });
    }
    const updated = await activityService.updateActivity(req.params.id, req.user.id, { duration, distance, measured_calories });
    if (!updated) return res.status(404).json({ error: 'Activity not found' });
    res.json({ success: true, activity: updated });
  } catch (err) { next(err); }
}

async function stats(req, res, next) {
  try {
    const { userId } = req.params;
    if (String(req.user.id) !== String(userId)) return res.status(403).json({ error: 'Forbidden' });
    const data = await activityService.getStats(userId);
    res.json(data);
  } catch (err) { next(err); }
}

async function detail(req, res, next) {
  try {
    const { id } = req.params;
    const activity = await activityService.getDetail(id, req.user.id);
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json(activity);
  } catch (err) { next(err); }
}

async function list(req, res, next) {
  try {
    const { userId } = req.params;
    if (String(req.user.id) !== String(userId)) return res.status(403).json({ error: 'Forbidden' });
    const activities = await activityService.getAllForUser(userId);
    res.json(activities);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await activityService.deleteActivity(id, req.user.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json({ success: true, message: 'Activity deleted' });
  } catch (err) { next(err); }
}

async function toggleKudos(req, res, next) {
  try {
    const { id } = req.params;
    const result = await activityService.toggleKudos(id, req.user.id);
    if (!result) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
}

module.exports = { save, stats, detail, list, remove, toggleKudos, update };
