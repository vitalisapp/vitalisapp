// BMI — thin controller. Logic + DB live in services/bmi.service.js.
const bmiService = require('../services/bmi.service');
const { MIN_AGE, MAX_AGE } = require('../utils/age');

// Save BMI and return AI suggestion
async function postUserId(req,res,next){
  try{
        const { userId } = req.params; // validated positive int (bmi.schema.js)
        // weight_kg / height_cm are numbers inside their physical ranges; age is a
        // whole number or null; gender is male|female|other or null.
        const { weight_kg: w, height_cm: h, age, gender } = req.body;

        const bmi = bmiService.computeBmi(w, h);
        if (!Number.isFinite(bmi)) return res.status(400).json({ error: 'We could not calculate a BMI from those values. Please check your height and weight.' });

        // Age policy stays here: the frontend reacts to these codes.
        const ageNum = age ?? null;
        if (ageNum !== null && ageNum < MIN_AGE) {
          return res.status(400).json({
            error: `Vitalis is for users aged ${MIN_AGE} and up, because its calorie targets and workout plans are designed for teens and adults. If you entered the wrong age, please correct it.`,
            code: 'AGE_TOO_YOUNG',
          });
        }
        if (ageNum !== null && ageNum > MAX_AGE) {
          return res.status(400).json({ error: `An age of ${ageNum} looks like a typo. Please check it.`, code: 'AGE_TOO_OLD' });
        }
        const genderNorm = gender ?? null;

        try {
            const saved = await bmiService.saveBmi(userId, {
              weight: w, height: h, bmi, age: ageNum, gender: genderNorm,
            });

            if (process.env.NODE_ENV !== 'production') console.log(`[BMI] Saved — userId:${userId} bmi:${saved.bmi} category:${saved.category}`);
            res.status(200).json({ message: 'BMI saved', id: saved.id, bmi: saved.bmi, category: saved.category, aiSuggestion: saved.aiSuggestion, degraded: saved.degraded });

        } catch (err) {
            console.error('[BMI] Insert Error:', err.message);
            next(err);
        }
  }catch(e){ next(e); }
}

async function getUserId(req,res,next){
  try{
        const { userId } = req.params;
        const { limit, offset } = req.query; // validated: limit 1..100 (default 10), offset >= 0
    
        try {
            const data = await bmiService.listRecords(userId, limit, offset);
            res.json(data);
        } catch (err) {
            console.error('[BMI] Fetch Error:', err.message);
            next(err);
        }
  }catch(e){ next(e); }
}

// GET /api/bmi/:userId/yearly
async function getYearly(req, res, next) {
  try {
    res.json(await bmiService.yearlySummary(req.params.userId));
  } catch (e) { next(e); }
}

module.exports = { postUserId, getUserId, getYearly };
