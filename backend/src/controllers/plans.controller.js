// Plans controller — thin. HTTP response shape only; request validation lives in
// validations/plans.schema.js (applied in plans.routes.js) and all business logic
// and DB access live in services/plans.service.js.
const plansService = require('../services/plans.service');
const { AppError } = require('../utils/errors');

// Domain errors thrown by the service carry their own HTTP status + message.
// Only these two codes are surfaced to clients (client-actionable) — every
// other error keeps the original { error } shape or falls through to next().
function sendPlanError(err, res, next) {
    if (err instanceof AppError) {
        const body = { error: err.message };
        if (err.code === 'NO_ACTIVE_GOAL' || err.code === 'NEEDS_MIGRATION_032' || err.code === 'LEVEL_LOCKED') body.code = err.code;
        if (err.code === 'LEVEL_LOCKED' && err.details) body.details = err.details;
        return res.status(err.statusCode).json(body);
    }
    return next(err);
}

async function postenroll(req, res, next) {
    const { planId } = req.body; // validated by enrollSchema
    // Identity comes from JWT — never trust a body userId
    const userId = req.user.id;
    try {
        await plansService.enroll(userId, planId);
        res.json({ success: true, message: "Blueprint added to your library" });
    } catch (err) {
        if (err instanceof AppError) return sendPlanError(err, res, next);
        console.error("Enrollment Error:", err);
        next(err);
    }
}

async function postprogressComplete(req, res, next) {
    const { planId, dayNumber } = req.body; // validated by progressCompleteSchema
    const userId = req.user.id;
    try {
        await plansService.completeProgress(userId, planId, dayNumber);
        // Finishing the LAST day is a milestone worth a push (once per plan). Best-effort:
        // a notification problem must never fail the save.
        try {
            const s = await plansService.progressSummary(userId, planId);
            if (s && s.total > 0 && s.done >= s.total) {
                require('./notification.controller').notifyUser(userId, {
                    message: `Plan complete: ${s.title}. You finished all ${s.total} days. Choose your next plan!`,
                    type: 'success', category: 'GOAL', source: 'plan', url: '/plans',
                    dedupeKey: `plan-done:${planId}`, relatedType: 'plan', relatedId: Number(planId),
                }).catch(() => {});
            }
        } catch (_) { /* notification is optional */ }
        res.json({ success: true });
    } catch (err) {
        if (err instanceof AppError) return sendPlanError(err, res, next);
        console.error("Complete Day Error:", err);
        next(err);
    }
}

async function getprogressUserIdPlanId(req, res, next) {
    try {
        const { userId, planId } = req.params;
        const rows = await plansService.getProgress(userId, planId);
        res.json(rows);
    } catch (err) {
        console.error("Progress Fetch Error:", err);
        next(err);
    }
}

async function getcontentPlanId(req, res, next) {
    try {
        const { planId } = req.params;
        const result = await plansService.getPlanContent(req.user.id, planId);
        res.json(result);
    } catch (err) {
        if (err instanceof AppError) return sendPlanError(err, res, next);
        console.error("Plan Content Error:", err);
        next(err);
    }
}

// GET /api/plans/:planId/days/:dayNumber/routine — warm-up + cool-down.
async function getDayRoutine(req, res, next) {
    const { planId, dayNumber } = req.params; // validated by routineParams
    try {
        const routine = await plansService.getDayRoutine(req.user.id, planId, dayNumber);
        res.set('Cache-Control', 'private, no-store');
        res.json(routine);
    } catch (err) {
        if (err instanceof AppError) return sendPlanError(err, res, next);
        next(err);
    }
}

async function getUserId(req, res, next) {
    try {
        const { userId } = req.params;
        const out = await plansService.getPlansForUser(userId);
        res.json(out);
    } catch (err) {
        console.error("Marketplace Fetch Error:", err);
        next(err);
    }
}

async function postCreate(req, res, next) {
    const userId = req.user.id;
    const { title, tag, intensity, targetFocus, durationDays, description } = req.body || {};
    try {
        const { planId } = await plansService.createPersonalPlan(userId, {
            title, tag, intensity, targetFocus, durationDays, description,
        });
        res.status(201).json({ success: true, planId });
    } catch (err) {
        sendPlanError(err, res, next);
    }
}

async function patchPlanId(req, res, next) {
    const userId = req.user.id;
    const { planId } = req.params; // validated positive int
    try {
        await plansService.updatePersonalPlan(userId, planId, req.body || {});
        res.json({ success: true });
    } catch (err) {
        sendPlanError(err, res, next);
    }
}

async function deletePlanId(req, res, next) {
    const userId = req.user.id;
    const { planId } = req.params; // validated positive int
    try {
        await plansService.deletePersonalPlan(userId, planId);
        res.json({ success: true });
    } catch (err) {
        sendPlanError(err, res, next);
    }
}

async function postAutoFromGoal(req, res, next) {
    const userId = req.user.id;
    try {
        // Body (all optional): { goalType, regenerate, all, makeActive }.
        // all=true builds one plan per goal (primary + extras); primary active.
        const body = req.body || {};
        const regenerate = body.regenerate === true;
        if (body.all === true) {
            const out = await plansService.generateForAllGoals(userId, { regenerate });
            return res.status(out.created ? 201 : 200).json({ success: true, ...out });
        }
        const goalType = typeof body.goalType === 'string' ? body.goalType : undefined;
        const makeActive = typeof body.makeActive === 'boolean' ? body.makeActive : undefined;
        const out = await plansService.autoCreateFromGoal(userId, { goalType, regenerate, makeActive });
        res.status(out.created ? 201 : 200).json({ success: true, ...out });
    } catch (err) {
        sendPlanError(err, res, next);
    }
}

// POST /api/plans/:planId/activate — make this plan the active plan for the goal.
async function postActivate(req, res, next) {
    try {
        const { planId } = req.params; // validated positive int
        const out = await plansService.setActivePlan(req.user.id, planId);
        res.json({ success: true, ...out });
    } catch (err) {
        sendPlanError(err, res, next);
    }
}

async function getGoalStatusUserId(req, res, next) {
    try {
        const { userId } = req.params;
        const result = await plansService.getGoalStatus(userId);
        res.json(result);
    } catch (e) { next(e); }
}

// POST /api/plans/adjust-from-goal — one-click adaptive adjustment from the
// insights card. Body: { mode: 'shorter' | 'gentle' }. User-initiated only —
// the system never adjusts intensity on its own.
async function postAdjust(req, res, next) {
    try {
        const mode = req.body?.mode;
        const result = await plansService.adjustLinkedPlan(req.user.id, mode);
        res.json({ success: true, ...result });
    } catch (err) {
        sendPlanError(err, res, next);
    }
}

module.exports = {
    postenroll,
    postprogressComplete,
    getprogressUserIdPlanId,
    getcontentPlanId,
    getDayRoutine,
    getUserId,
    getGoalStatusUserId,
    postCreate,
    patchPlanId,
    deletePlanId,
    postAutoFromGoal,
    postActivate,
    postAdjust,
    humanizeGoal: plansService.humanizeGoal,
    tagForGoal: plansService.tagForGoal,
    starterForTag: plansService.starterForTag,
};
