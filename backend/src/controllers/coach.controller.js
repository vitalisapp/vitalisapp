// AI coach — thin controller. AI orchestration lives in services/coach.service.js.
const service = require('../services/coach.service');

const WORKOUT_TYPES = ['pushup', 'squat', 'plank', 'lunge', 'bicep_curl', 'overhead', 'crunch', 'situp', 'lateral_raise', 'calfraise', 'calf_raise', 'general'];

async function post(req,res,next){
  try{
      const body = req.body; // validated by coachSchema in coach.routes.js
      const rawType = String(body.workoutType || 'general').toLowerCase().trim();
      // Normalize aliases: calf_raise -> calfraise (frontend uses both)
      const normalized = rawType === 'calf_raise' ? 'calfraise' : rawType;
      const workoutType = WORKOUT_TYPES.includes(normalized) ? normalized : 'general';
      const context = (body.context || body.prompt || '').slice(0, 2000);
      if (!context.trim()) return res.status(400).json({ error: 'prompt is required' });
      try {
        const result = await service.getCoachingCue(workoutType, context);
        res.json(result);
      } catch (err) {
        next(err);
      }
  }catch(e){ next(e); }
}

module.exports = { post };
