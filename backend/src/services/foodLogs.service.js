// Food logs — business logic + DB access.
// (AI analysis, plan suggestion, persistence, listing.)
const db = require("../config/db");
const crypto = require("crypto");
const {
  analyzeFoodImage,
  suggestPlanForMeal,
  safeParseAI,
  stripDataUriPrefix,
  callGeminiWithFallback,
} = require("../config/gemini");
const { AppError } = require("../utils/errors");
const { buildFoodDensityPrompt } = require("../constants/foodAnalysisPrompt");
const {
  per100FromServing,
  normalizeGrams,
  normalizeFoodName,
  sanitizeDensity,
} = require("../utils/nutrition");
const { CATEGORIES, describeFood } = require("../utils/foodTraits");
const { findDish, referenceOf } = require("../utils/filipinoDishes");
const { REVIEW_REASONS } = require("../utils/dishReview");
const foodImages = require("./foodImage.service");
const { applyTargetOverridesToRow } = require("./nutrientGoals.service");
const { getBurnForDay } = require("./energy.service");
const { remainingToday } = require("../utils/taskNotifications");

// Module 4 — persisted meal slot. The manual form used to stuff the meal type
// into `serving` and the diary reverse-engineered it by string-matching; now
// it is a real column. Anything outside this list stores as NULL (not "Other")
// so logged_at remains the honest fallback for grouping.
const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack", "Other"];

// ─── AI ANALYSIS CACHE (+ in-flight dedupe) ───
const analysisCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;

setInterval(
  () => {
    const now = Date.now();
    for (const [k, v] of analysisCache) {
      if (now - v.ts > CACHE_TTL_MS) analysisCache.delete(k);
    }
    if (analysisCache.size > MAX_CACHE_ENTRIES) {
      const excess = analysisCache.size - MAX_CACHE_ENTRIES;
      const keys = [...analysisCache.keys()].slice(0, excess);
      for (const k of keys) analysisCache.delete(k);
    }
  },
  5 * 60 * 1000,
).unref?.();

function imageHash(base64Image) {
  return crypto.createHash("sha256").update(stripDataUriPrefix(base64Image)).digest("hex");
}

function getCached(base64Image) {
  const key = imageHash(base64Image);
  const entry = analysisCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    analysisCache.delete(key);
    return null;
  }
  return entry.result;
}

function setCache(base64Image, result) {
  if (analysisCache.size >= 200) {
    let oldestKey = null;
    let oldestTs = Infinity;
    for (const [k, v] of analysisCache) {
      if (v.ts < oldestTs) {
        oldestTs = v.ts;
        oldestKey = k;
      }
    }
    if (oldestKey) analysisCache.delete(oldestKey);
  }
  analysisCache.set(imageHash(base64Image), { result, ts: Date.now() });
}

// In-flight dedupe: two concurrent scans of the same photo share ONE AI call.
// Entries are deleted on settle, so failures never stick.
const inflightAnalyses = new Map();

const per100Ok = (p) =>
  p && ["calories", "protein", "carbs", "fat"].every((k) => Number.isFinite(Number(p[k])) && Number(p[k]) >= 0);
const cleanPer100 = (p) => ({
  calories: Math.min(900, Math.round(Number(p.calories))),
  protein: Math.min(100, Math.round(Number(p.protein) * 10) / 10),
  carbs: Math.min(100, Math.round(Number(p.carbs) * 10) / 10),
  fat: Math.min(100, Math.round(Number(p.fat) * 10) / 10),
});
function clampReference(ref) {
  if (!ref || typeof ref !== "object") return null;
  const name = String(ref.name || "").replace(/s+/g, " ").trim().slice(0, 60);
  if (name.length < 2) return null;
  const out = { name };
  if (per100Ok(ref.per100)) out.per100 = cleanPer100(ref.per100);
  if (ref.serving && Number(ref.serving.grams) > 0) {
    out.serving = { label: String(ref.serving.label || "").slice(0, 30), grams: Math.min(5000, Math.round(Number(ref.serving.grams))) };
  }
  if (Number(ref.pieceGrams) > 0) out.pieceGrams = Math.min(1000, Math.round(Number(ref.pieceGrams)));
  return out;
}
// Review fields from dishReview.js, re-validated at the API boundary.
function clampReview(it) {
  const out = {};
  const grams = Number(it.estimated_weight_g);
  if (Number.isFinite(grams) && grams > 0) out.estimated_weight_g = Math.min(5000, Math.round(grams));
  const pieces = Number(it.piece_count);
  if (Number.isInteger(pieces) && pieces >= 1 && pieces <= 60) out.piece_count = pieces;
  if (["high", "medium", "low"].includes(it.dish_confidence)) out.dish_confidence = it.dish_confidence;
  const ref = clampReference(it.reference);
  if (ref && ref.per100) out.reference = ref;
  if (Array.isArray(it.alternatives)) {
    const alts = it.alternatives.map(clampReference).filter(Boolean).slice(0, 3);
    if (alts.length) out.alternatives = alts;
  }
  if (Array.isArray(it.review_reasons)) {
    const reasons = it.review_reasons.filter((r) => REVIEW_REASONS.includes(r));
    if (reasons.length) out.review_reasons = reasons;
  }
  return out;
}

async function analyzeAndClamp(base64Image) {
  // analyzeFoodImage returns a JSON string (never throws for provider failures —
  // it returns a coded failure object; throws only on timeout/bug).
  const raw = await analyzeFoodImage(base64Image);

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const match = raw
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/g, "")
      .trim()
      .match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Could not parse AI response as JSON");
    parsed = JSON.parse(match[0]);
  }

  // Coded failure (AI busy / auth / no food): pass through untouched. It must
  // never be clamped into an "Unknown food, 0 kcal" item — that turned every
  // provider outage into a fake successful scan.
  if (parsed && parsed.success === false) {
    return {
      success: false,
      detected: false,
      items: [],
      code: String(parsed.code || "AI_UNAVAILABLE").slice(0, 40),
      retryable: Boolean(parsed.retryable),
      suggestion: String(parsed.suggestion || "").slice(0, 200),
    };
  }

  // Final safety clamp — per item (supports legacy single-object shape)
  const clampItem = (it = {}) => ({
    food_name: String(it.food_name || "Unknown food").slice(0, 150),
    serving: String(it.serving || "").slice(0, 100),
    calories: Math.max(0, Math.round(Number(it.calories) || 0)),
    protein: Math.max(0, Math.round((Number(it.protein) || 0) * 10) / 10),
    carbs: Math.max(0, Math.round((Number(it.carbs) || 0) * 10) / 10),
    fat: Math.max(0, Math.round((Number(it.fat) || 0) * 10) / 10),
    saturated_fat: Math.max(0, Math.round(Number(it.saturated_fat || 0) * 10) / 10),
    trans_fat: Math.max(0, Math.round(Number(it.trans_fat || 0) * 10) / 10),
    polyunsaturated_fat: Math.max(0, Math.round(Number(it.polyunsaturated_fat || 0) * 10) / 10),
    monounsaturated_fat: Math.max(0, Math.round(Number(it.monounsaturated_fat || 0) * 10) / 10),
    // Section 6: sugar (g) + sodium (mg). Null when the model omitted them.
    sugar: it.sugar == null || it.sugar === "" ? null : Math.max(0, Math.round(Number(it.sugar) * 10) / 10) || 0,
    sodium: it.sodium == null || it.sodium === "" ? null : Math.min(20000, Math.max(0, Math.round(Number(it.sodium)) || 0)),
    ...(it.low_confidence ? { low_confidence: true } : {}),
    // Confirm/correct support: visible weight lets the client rescale when the
    // user edits the portion; reference + alternatives make a dish correction
    // instant (no extra AI call); reasons say what to double-check.
    ...clampReview(it),
    // Allergen hints (safety signal) — keep the model's strings, capped.
    ...(Array.isArray(it.possible_allergens)
      ? {
          possible_allergens: it.possible_allergens
            .filter((x) => typeof x === "string" && x.trim())
            .map((x) => String(x).trim().slice(0, 40))
            .slice(0, 12),
        }
      : {}),
  });
  if (Array.isArray(parsed.items)) {
    parsed.items = parsed.items.filter(Boolean).slice(0, 8).map(clampItem);
    if (typeof parsed.suggestion === "string") parsed.suggestion = parsed.suggestion.slice(0, 200);
  } else {
    const suggestion = typeof parsed.suggestion === "string" ? parsed.suggestion : "";
    parsed = { items: [clampItem(parsed)], suggestion };
  }
  parsed.success = true;
  parsed.detected = parsed.items.length > 0;
  return parsed;
}

// Returns { result, cached, joined }. result.success === false means the AI
// failed (not that the photo was empty) — callers must surface that honestly.
async function analyzeImage(base64Image) {
  const cached = getCached(base64Image);
  if (cached) return { result: cached, cached: true, joined: false };

  const key = imageHash(base64Image);
  let shared = inflightAnalyses.get(key);
  const joined = Boolean(shared);
  if (!shared) {
    shared = analyzeAndClamp(base64Image).finally(() => {
      if (inflightAnalyses.get(key) === shared) inflightAnalyses.delete(key);
    });
    inflightAnalyses.set(key, shared);
  }

  const parsed = await shared;

  // Only cache genuine detections: a transient outage must not poison retries.
  if (parsed.success !== false && Array.isArray(parsed.items) && parsed.items.length > 0) {
    setCache(base64Image, parsed);
  }

  return { result: parsed, cached: false, joined };
}

// ─── AI PLAN SUGGESTION ───
async function suggestPlan(userId, body) {
  const { food_name, calories, protein, carbs, fat, caloriesSoFar: clientSoFar } = body;

  // Day-basis fix: prefer the client's browser-local day total when valid.
  const clientValid =
    clientSoFar !== undefined &&
    clientSoFar !== null &&
    clientSoFar !== "" &&
    Number.isFinite(Number(clientSoFar)) &&
    Number(clientSoFar) >= 0 &&
    Number(clientSoFar) <= 100000;

  // db.execute resolves [rows, fields]; the .then below unwraps to rows, so
  // `plans` and `gRows` are ARRAYS of rows. Destructuring them as `[plans]`
  // used to leave a single plan object, and plans.map() then threw — the
  // 500 that made Macro Coach look broken.
  const [[{ caloriesSoFar }], plans, gRows] = await Promise.all([
    clientValid
      ? Promise.resolve([{ caloriesSoFar: Math.round(Number(clientSoFar)) }])
      : db
          .execute(
            `SELECT COALESCE(SUM(calories), 0) AS caloriesSoFar
             FROM food_logs WHERE user_id = ? AND logged_at >= CURDATE() AND logged_at < CURDATE() + INTERVAL 1 DAY`,
            [userId],
          )
          .then(([r]) => r),
    db
      .execute(
        `SELECT p.*, IF(up.user_id IS NULL, 0, 1) AS is_enrolled
         FROM plans p
         LEFT JOIN user_plans up ON p.id = up.plan_id AND up.user_id = ?
         WHERE p.owner_user_id IS NULL OR p.owner_user_id = ?
         ORDER BY p.id ASC`,
        [userId, userId],
      )
      .then(([r]) => r),
    db
      .execute(
        "SELECT daily_kcal FROM fitness_goals WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 1",
        [userId, "active"],
      )
      .then(([r]) => r)
      .catch(() => []),
  ]);

  const meal = {
    food_name,
    calories: calories || 0,
    protein: protein || 0,
    carbs: carbs || 0,
    fat: fat || 0,
  };
  const calorieGoal = gRows[0]?.daily_kcal ? Number(gRows[0].daily_kcal) : 2000;
  const dailyContext = { caloriesSoFar: Math.round(Number(caloriesSoFar) || 0), calorieGoal };

  const raw = await suggestPlanForMeal(meal, plans, dailyContext);
  const { parsed: aiResult, raw: rawText } = safeParseAI(raw);
  if (!aiResult?.message) {
    return {
      food_name: meal.food_name,
      calories: meal.calories,
      message: String(rawText).slice(0, 600),
      reasoning: "AI returned plain text.",
      estimated_minutes: null,
      recommended_plan: plans.find((p) => p.is_enrolled === 1) || plans[0] || null,
      recommended_source: null,
      has_enrolled_plans: plans.some((p) => p.is_enrolled === 1),
      has_any_plans: plans.length > 0,
    };
  }

  const recommendedPlan =
    plans.find((p) => String(p.id) === String(aiResult.recommended_plan_id)) || null;
  const recommendedSource = recommendedPlan
    ? recommendedPlan.is_enrolled === 1
      ? "enrolled"
      : "marketplace"
    : null;

  return {
    food_name: meal.food_name,
    calories: meal.calories,
    message: aiResult.message,
    reasoning: aiResult.reasoning,
    estimated_minutes: (() => {
      const n = Math.round(Number(aiResult.estimated_minutes));
      return Number.isFinite(n) && n >= 5 && n <= 300 ? n : null;
    })(),
    recommended_plan: recommendedPlan,
    recommended_source: recommendedSource,
    has_enrolled_plans: plans.some((p) => p.is_enrolled === 1),
    has_any_plans: plans.length > 0,
  };
}

// ─── AI DENSITY ESTIMATE (per 100 g) ───
// Best-effort cache: a database that has not run 044 still gets estimates, it
// just cannot reuse them. Never let a cache failure block the user's estimate.
function isMissingTableError(err) {
  return Boolean(err) && (err.code === "ER_NO_SUCH_TABLE" || err.errno === 1146);
}

async function readDensityCache(nameNormalized) {
  try {
    const [[row]] = await db.execute(
      `SELECT display_name, calories, protein, carbs, fat, source
         FROM food_nutrition_cache WHERE name_normalized = ? LIMIT 1`,
      [nameNormalized],
    );
    if (!row) return null;
    const per100 = sanitizeDensity(row);
    if (!per100) return null;
    return { name: row.display_name, per100, source: row.source || "ai" };
  } catch (err) {
    if (isMissingTableError(err)) return null;
    throw err;
  }
}

async function writeDensityCache(nameNormalized, displayName, per100) {
  try {
    await db.execute(
      `INSERT INTO food_nutrition_cache
         (name_normalized, display_name, calories, protein, carbs, fat, source)
       VALUES (?, ?, ?, ?, ?, ?, 'ai')
       ON DUPLICATE KEY UPDATE
         display_name = VALUES(display_name),
         calories = VALUES(calories),
         protein = VALUES(protein),
         carbs = VALUES(carbs),
         fat = VALUES(fat),
         hit_count = hit_count + 1`,
      [nameNormalized, displayName, per100.calories, per100.protein, per100.carbs, per100.fat],
    );
  } catch (err) {
    if (isMissingTableError(err)) return;
    console.warn("[food-density] cache write failed:", err.code || err.message);
  }
}

// Per-100 g nutrition for an arbitrary dish name. Catalog-first would not
// help here (the service only sees names that missed the catalog); the cache
// makes repeat dishes instant.
async function estimateFoodDensity(foodName) {
  const displayName = String(foodName || "").replace(/\s+/g, " ").trim().slice(0, 150);
  if (displayName.length < 2) {
    throw new AppError("Enter a food name first (at least 2 characters).", 400, "INVALID_FOOD_NAME");
  }
  const key = normalizeFoodName(displayName);
  if (!key) {
    throw new AppError("That food name cannot be estimated.", 400, "INVALID_FOOD_NAME");
  }

  // Built-in Filipino dish reference first: instant, free, and consistent
  // with the scan result's own sanity checks.
  const reference = findDish(displayName);
  if (reference) {
    return { name: reference.name, per100: referenceOf(reference).per100, source: "reference", cached: true };
  }

  const cached = await readDensityCache(key);
  if (cached) return { ...cached, cached: true };

  const raw = await callGeminiWithFallback(buildFoodDensityPrompt(displayName));
  const parsed = safeParseAI(raw, null).parsed;
  let per100 = sanitizeDensity(parsed);
  let lastRaw = raw;

  // An unusable reply is usually a formatting slip (prose, units, an all-zero
  // skeleton), so ask once more with a stricter instruction. An explicit `{}`
  // means "not a recognizable food" — retrying cannot help — and the
  // "high demand" static fallback is an outage, not a formatting problem.
  const isExplicitMiss = (parsed) =>
    Boolean(parsed) &&
    typeof parsed === "object" &&
    !Array.isArray(parsed) &&
    Object.keys(parsed).length === 0;
  const isUnavailable = /high demand|try again|unavailable/i.test(String(raw));

  if (!per100 && !isExplicitMiss(parsed) && !isUnavailable) {
    const retryRaw = await callGeminiWithFallback(
      `${buildFoodDensityPrompt(displayName)}\n\nIMPORTANT: reply with ONLY the JSON object above — no units, no prose, no extra keys.`,
    );
    per100 = sanitizeDensity(safeParseAI(retryRaw, null).parsed);
    lastRaw = retryRaw;
  }

  if (!per100) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[food-density] unusable AI reply:", String(lastRaw).slice(0, 160));
    }
    // callGeminiWithFallback returns a plain "high demand" string, never throws.
    const unavailable = /high demand|try again|unavailable/i.test(String(lastRaw));
    throw new AppError(
      unavailable
        ? "AI nutrition estimate is unavailable right now. Try again in a moment."
        : "Could not estimate nutrition for that food. Enter the values manually.",
      unavailable ? 503 : 422,
      unavailable ? "AI_ESTIMATE_UNAVAILABLE" : "AI_ESTIMATE_UNUSABLE",
    );
  }

  await writeDensityCache(key, displayName, per100);
  return { name: displayName, per100, source: "ai", cached: false };
}

// ─── PERSISTENCE ───
async function saveFoodLog(userId, body) {
  const {
    food_name,
    serving,
    grams,
    meal_type,
    calories,
    protein,
    carbs,
    fat,
    saturated_fat,
    trans_fat,
    polyunsaturated_fat,
    monounsaturated_fat,
    sugar,
    sodium,
    image_url,
  } = body;

  const foodNameNorm = String(food_name).trim().slice(0, 150);
  const servingNorm = typeof serving === "string" ? serving.trim().slice(0, 100) || null : null;
  const gramsNorm = normalizeGrams(grams);
  // No explicit serving text but a weight was logged → show the portion in the
  // diary ("250 g"). Keeps older clients/scan items exactly as before.
  const servingText = servingNorm || (gramsNorm ? `${gramsNorm} g` : null);
  // Reject unknown slots (e.g. free-text) rather than storing garbage.
  const mealTypeNorm = MEAL_TYPES.includes(meal_type) ? meal_type : null;

  const round1 = (v) => (v != null && v !== "" ? Math.round(Number(v) * 10) / 10 : 0);
  const sFat = round1(saturated_fat);
  const tFat = round1(trans_fat);
  const pFat = round1(polyunsaturated_fat);
  const mFat = round1(monounsaturated_fat);
  const sugarNorm = sugar != null && sugar !== "" && Number.isFinite(Number(sugar)) ? round1(sugar) : null;
  const sodiumNorm = sodium != null && sodium !== "" && Number.isFinite(Number(sodium)) ? Math.round(Number(sodium)) : null;

  let insertId;
  // Section 6 schema (sugar + sodium); falls through to the older shapes.
  try {
    const [result] = await db.execute(
      `INSERT INTO food_logs (user_id, food_name, serving, grams, meal_type, calories, protein, carbs, fat, sugar, sodium, saturated_fat, trans_fat, polyunsaturated_fat, monounsaturated_fat, image_url, logged_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [userId, foodNameNorm, servingText, gramsNorm, mealTypeNorm, calories || 0, protein || 0, carbs || 0, fat || 0,
        sugarNorm, sodiumNorm, sFat, tFat, pFat, mFat, image_url || null],
    );
    return { insertId: result.insertId };
  } catch (colErr) {
    if (colErr.code !== "ER_BAD_FIELD_ERROR") throw colErr;
  }
  // Try full pre-053 schema (with grams + fat breakdown)
  try {
    const [result] = await db.execute(
      `INSERT INTO food_logs (user_id, food_name, serving, grams, meal_type, calories, protein, carbs, fat, saturated_fat, trans_fat, polyunsaturated_fat, monounsaturated_fat, image_url, logged_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        userId,
        foodNameNorm,
        servingText,
        gramsNorm,
        mealTypeNorm,
        calories || 0,
        protein || 0,
        carbs || 0,
        fat || 0,
        sFat,
        tFat,
        pFat,
        mFat,
        image_url || null,
      ],
    );
    insertId = result.insertId;
  } catch (colErr) {
    if (colErr.code !== "ER_BAD_FIELD_ERROR") throw colErr;
    // Fallback: without grams + fat breakdown columns (pre-043 schema)
    try {
      const [result] = await db.execute(
        `INSERT INTO food_logs (user_id, food_name, serving, meal_type, calories, protein, carbs, fat, image_url, logged_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [userId, foodNameNorm, servingText, mealTypeNorm, calories || 0, protein || 0, carbs || 0, fat || 0, image_url || null],
      );
      insertId = result.insertId;
    } catch (e2) {
      if (e2.code !== "ER_BAD_FIELD_ERROR") throw e2;
      // Fallback: minimal schema
      try {
        const [result] = await db.execute(
          `INSERT INTO food_logs (user_id, food_name, meal_type, calories, protein, carbs, fat, image_url, logged_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [userId, foodNameNorm, mealTypeNorm, calories || 0, protein || 0, carbs || 0, fat || 0, image_url || null],
        );
        insertId = result.insertId;
      } catch (e3) {
        if (e3.code !== "ER_BAD_FIELD_ERROR") throw e3;
        throw new AppError(
          "Database schema mismatch — cannot insert food log",
          500,
          "SCHEMA_MISMATCH",
        );
      }
    }
  }

  return { insertId };
}

async function getMealContext(userId) {
  const [[user]] = await db.execute("SELECT email FROM users WHERE id = ?", [userId]);
  const [[summary]] = await db.execute(
    `SELECT
       COALESCE(SUM(calories), 0) AS calories,
       COALESCE(SUM(protein),  0) AS protein,
       COALESCE(SUM(carbs),    0) AS carbs,
       COALESCE(SUM(fat),      0) AS fat,
       COALESCE(SUM(saturated_fat), 0) AS saturated_fat,
       COALESCE(SUM(trans_fat), 0) AS trans_fat,
       COALESCE(SUM(polyunsaturated_fat), 0) AS polyunsaturated_fat,
       COALESCE(SUM(monounsaturated_fat), 0) AS monounsaturated_fat
     FROM food_logs
     WHERE user_id = ? AND logged_at >= CURDATE() AND logged_at < CURDATE() + INTERVAL 1 DAY`,
    [userId],
  );
  return { email: user?.email || null, summary };
}

/**
 * What is left of today after the meals logged so far, on the SAME basis as the
 * Meal Tracker / Dashboard: effective targets (a saved override beats the plan
 * value) and the exercise burn credited back to the budget. Fail-soft: null when
 * there is no goal or anything is unavailable — the notification then simply
 * omits the "left today" part.
 */
async function getRemainingToday(userId, summary) {
  try {
    const [[g]] = await db.execute(
      `SELECT daily_kcal, protein_g, carbs_g, fat_g FROM fitness_goals
        WHERE user_id = ? AND status = 'active' ORDER BY id DESC LIMIT 1`,
      [userId],
    );
    if (!g) return null;
    const goal = await applyTargetOverridesToRow(userId, g);
    let creditedKcal = 0;
    try {
      const [[day]] = await db.execute(`SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS today`);
      const burn = await getBurnForDay(userId, day.today);
      creditedKcal = Math.round(Number(/** @type {any} */ (burn)?.credited) || 0);
    } catch { creditedKcal = 0; }
    return remainingToday({ goal, summary, creditedKcal });
  } catch {
    return null;
  }
}

async function listFoodLogs(userId, limit, offset) {
  let rows;
  // NOTE: db.query (not execute) — server-side prepares reject placeholders in
  // LIMIT/OFFSET on some MySQL versions.
  try {
    [rows] = await db.query(
      `SELECT id, food_name, serving, grams, meal_type, calories, protein, carbs, fat, sugar, sodium, saturated_fat, trans_fat, polyunsaturated_fat, monounsaturated_fat, image_url,
                DATE_FORMAT(logged_at, '%Y-%m-%d %H:%i') AS logged_at
         FROM food_logs WHERE user_id = ? ORDER BY logged_at DESC LIMIT ? OFFSET ?`,
      [userId, limit, offset],
    );
  } catch (colErr) {
    if (colErr.code !== "ER_BAD_FIELD_ERROR") throw colErr;
    try {
      [rows] = await db.query(
        `SELECT id, food_name, serving, grams, meal_type, calories, protein, carbs, fat, saturated_fat, trans_fat, polyunsaturated_fat, monounsaturated_fat, image_url,
                  DATE_FORMAT(logged_at, '%Y-%m-%d %H:%i') AS logged_at
           FROM food_logs WHERE user_id = ? ORDER BY logged_at DESC LIMIT ? OFFSET ?`,
        [userId, limit, offset],
      );
    } catch (e1) {
      if (e1.code !== "ER_BAD_FIELD_ERROR") throw e1;
    try {
      [rows] = await db.query(
        `SELECT id, food_name, serving, meal_type, calories, protein, carbs, fat, image_url,
                  DATE_FORMAT(logged_at, '%Y-%m-%d %H:%i') AS logged_at
           FROM food_logs WHERE user_id = ? ORDER BY logged_at DESC LIMIT ? OFFSET ?`,
        [userId, limit, offset],
      );
    } catch (e2) {
      if (e2.code !== "ER_BAD_FIELD_ERROR") throw e2;
      [rows] = await db.query(
        `SELECT id, food_name, meal_type, calories, protein, carbs, fat, image_url,
                  DATE_FORMAT(logged_at, '%Y-%m-%d %H:%i') AS logged_at
           FROM food_logs WHERE user_id = ? ORDER BY logged_at DESC LIMIT ? OFFSET ?`,
        [userId, limit, offset],
      );
    }
    }
  }
  const [[countRow]] = await db.execute("SELECT COUNT(*) AS total FROM food_logs WHERE user_id = ?", [
    userId,
  ]);
  return { records: rows, total: countRow?.total ?? 0 };
}

// Module 4 — food catalog autocomplete (GET /api/food-logs/food-catalog?q=).
// Seeded reference table; case-insensitive prefix-then-contains ranking.
// Returns both the reference serving values and a derived per-100 g density so
// the manual form can scale macros from a user-entered weight.
async function searchFoodCatalog(q, limit = 20, opts = {}) {
  const term = String(q || "").trim().slice(0, 80);
  const cap = Math.min(Math.max(Number(limit) || 20, 1), 50);
  const category = typeof opts.category === "string" && CATEGORIES[opts.category] ? opts.category : null;
  if (term.length < 2 && !category) return [];
  const like = `%${term}%`;
  const where = [term.length >= 2 ? "name LIKE ?" : "1=1", category ? "category = ?" : null].filter(Boolean).join(" AND ");
  const params = [...(term.length >= 2 ? [like] : []), ...(category ? [category] : []), `${term}%`];
  const order = `ORDER BY name LIKE CONCAT(?) DESC, name LIMIT ${cap}`;
  let rows;
  try {
    // Section 6 schema: sugar, sodium, descriptions and cached photo.
    [rows] = await db.query(
      `SELECT name, serving_label, serving_grams, calories, protein, carbs, fat, sugar, sodium,
              category, prep_method, description, image_url, image_credit, image_link, image_checked_at
         FROM food_catalog WHERE ${where} ${order}`,
      params,
    );
  } catch (e053) {
    if (e053.code !== "ER_BAD_FIELD_ERROR") throw e053;
    if (category) return [];
    try {
      [rows] = await db.query(
        `SELECT name, serving_label, serving_grams, calories, protein, carbs, fat
           FROM food_catalog WHERE name LIKE ? ${order}`,
        [like, `${term}%`],
      );
    } catch (colErr) {
      if (colErr.code !== "ER_BAD_FIELD_ERROR") throw colErr;
      // Pre-043 catalog: still serve autocomplete, just without weight scaling.
      [rows] = await db.query(
        `SELECT name, serving_label, calories, protein, carbs, fat
           FROM food_catalog WHERE name LIKE ? ${order}`,
        [like, `${term}%`],
      );
    }
  }
  if ("image_checked_at" in (rows[0] || {})) foodImages.fillInBackground(rows);
  return rows.map((row) => {
    const grams = Number(row.serving_grams);
    return {
      name: row.name,
      serving_label: row.serving_label,
      serving_grams: Number.isFinite(grams) && grams > 0 ? grams : null,
      calories: Math.round(Number(row.calories) || 0),
      protein: Number(row.protein) || 0,
      carbs: Number(row.carbs) || 0,
      fat: Number(row.fat) || 0,
      sugar: row.sugar == null ? null : Number(row.sugar),
      sodium: row.sodium == null ? null : Math.round(Number(row.sodium)),
      description: row.description || null,
      image: row.image_url ? { url: row.image_url, credit: row.image_credit || "Pexels", link: row.image_link || "https://www.pexels.com" } : null,
      ...describeFood(row, opts.goalType),
      per100: per100FromServing(row),
    };
  });
}

/** Active goal type for goal-fit notes (null when none / table missing). */
async function activeGoalType(userId) {
  try {
    const [[g]] = await db.execute(
      "SELECT goal_type FROM fitness_goals WHERE user_id = ? AND status = 'active' ORDER BY id DESC LIMIT 1",
      [userId],
    );
    return g?.goal_type || null;
  } catch {
    return null;
  }
}

async function deleteFoodLog(userId, mealId) {
  const [result] = await db.execute("DELETE FROM food_logs WHERE id = ? AND user_id = ?", [
    mealId,
    userId,
  ]);
  return result.affectedRows > 0;
}

module.exports = {
  imageHash,
  analyzeImage,
  suggestPlan,
  saveFoodLog,
  getMealContext,
  getRemainingToday,
  listFoodLogs,
  deleteFoodLog,
  searchFoodCatalog,
  activeGoalType,
  estimateFoodDensity,
  MEAL_TYPES,
  // exposed for tests / introspection
  getCached,
  setCache,
};
