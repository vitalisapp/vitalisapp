// Activity logs — thin controller. Logic + DB live in services/logs.service.js.
// Request validation: validations/logs.schema.js (applied in logs.routes.js).
const service = require('../services/logs.service');

async function postUserId(req,res,next){
  try{
        const { userId } = req.params;
        // Validated by logSchema: whole numbers in range, at least one > 0.
        const { calories: c, steps: s, minutes: m, local_date } = req.body;
    
        if (process.env.NODE_ENV !== 'production') console.log(`[LOGS] Received — userId:${userId} calories:${c} steps:${s} minutes:${m}`);
    
        try {
            const result = await service.logDailyStats(userId, { calories: c, steps: s, minutes: m, localDate: local_date });
            if (process.env.NODE_ENV !== 'production') console.log(`[LOGS] OK — affectedRows:${result.affectedRows}`);
            res.status(200).json({ message: "Activity logged successfully" });
        } catch (err) {
            console.error("[LOGS] DB Error:", err.message);
            next(err);
        }
  }catch(e){ next(e); }
}

async function gethistoryUserId(req,res,next){
  try{
        const { userId } = req.params;
        try {
            const rows = await service.getWorkoutHistory(userId);
            res.json(rows);
        } catch (err) {
            console.error("History fetch error:", err.message);
            next(err);
        }
  }catch(e){ next(e); }
}

module.exports = { postUserId, gethistoryUserId };
