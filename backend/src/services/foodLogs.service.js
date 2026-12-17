// Food logs — business logic + DB access.
// (AI analysis, plan suggestion, persistence, listing.)
const FoodLogRepo = require("../repositories/FoodLogRepo");
const FoodCatalogRepo = require("../repositories/FoodCatalogRepo");
const FoodNutritionCacheRepo = require("../repositories/FoodNutritionCacheRepo");
const MealRepo = require("../repositories/MealRepo");
const PlanRepo = require("../repositories/PlanRepo");
const FitnessGoalRepo = require("../repositories/FitnessGoalRepo");
const UserRepo = require("../repositories/UserRepo");
const { dbToday, isMissingTable, withTransaction } = require("../repositories/_helpers");
const crypto = require("crypto");
const {
  analyzeFoodImage,
  suggestPlanForMeal,
  safeParseAI,
  stripDataUriPrefix,
  callGeminiWithFallback,
} = require("../config/gemini");
const { AppError } = require("../utils/errors");
const { buildFoodDensityPrompt, MAX_SCAN_ITEMS } = require("../constants/foodAnalysisPrompt");
const { validateAnalysis, dropImpossibleItems, buildCorrectionNote } = require("../utils/nutritionValidation");
const {
  per100FromServing,
  normalizeGrams,
  normalizeFoodName,
  sanitizeDensity,
} = require("../utils/nutrition");
const { CATEGORIES, describeFood } = require("../utils/foodTraits");
const { findDish, referenceOf } = require("../utils/filipinoDishes");
const { REVIEW_REASONS } = require("../utils/dishReview");
const { COOKING_METHODS, OIL_TYPES, UNITS, reviewReference } = require("../constants/cookingReference");
const { computeMeal, baseFromStored, BASE_SOURCES, normalizeGrams: calcGrams } = require("../utils/mealCalc");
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

// One AI pass: call the vision chain, parse, clamp. `correction` (optional) is the single retry's
// instruction. Throws only when the model's text cannot be parsed as JSON at all.
async function analyzeOnce(base64Image, correction = "") {
  // analyzeFoodImage returns a JSON string (never throws for provider failures —
  // it returns a coded failure object; throws only on timeout/bug).
  const raw = await analyzeFoodImage(base64Image, "image/jpeg", { correction });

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
    parsed.items = parsed.items.filter(Boolean).slice(0, MAX_SCAN_ITEMS).map(clampItem);
    if (typeof parsed.suggestion === "string") parsed.suggestion = parsed.suggestion.slice(0, 200);
  } else {
    const suggestion = typeof parsed.suggestion === "string" ? parsed.suggestion : "";
    parsed = { items: [clampItem(parsed)], suggestion };
  }
  parsed.success = true;
  parsed.detected = parsed.items.length > 0;
  return parsed;
}

// A result that failed validation twice must never reach the user or the diary.
const unreliable = () => ({
  success: false,
  detected: false,
  items: [],
  code: "ANALYSIS_UNRELIABLE",
  retryable: true,
  suggestion: "We couldn't get a reliable estimate from this photo. Try a clearer photo, or enter the meal manually.",
});

const isParseFailure = (err) => /could not parse ai response/i.test(String(err?.message || ""));

// Validated analysis: AI pass → centralized validation → (only for hard failures) ONE correction
// retry → validate again → drop physically impossible items → else a friendly failure.
// Totals and reliability notes are computed here, never taken from the model.
async function analyzeAndClamp(base64Image) {
  let parsed;
  let check;
  try {
    parsed = await analyzeOnce(base64Image);
  } catch (err) {
    if (!isParseFailure(err)) throw err;
    parsed = null; // unparseable: treated as a hard failure below
  }
  if (parsed && parsed.success === false) return parsed; // coded AI failure / not food: pass through
  check = parsed ? validateAnalysis(parsed) : { severe: ["malformed_payload"], items: [] };

  if (check.severe.length) {
    // At most ONE extra AI call per photo (bounded cost); the correction names the problem, not the items.
    try {
      const retry = await analyzeOnce(base64Image, buildCorrectionNote(check.severe));
      if (retry && retry.success !== false) {
        const again = validateAnalysis(retry);
        if (!parsed || again.severe.length < check.severe.length) { parsed = retry; check = again; }
      } else if (retry && retry.code === "NO_FOOD_DETECTED") {
        return retry;
      }
    } catch (err) {
      if (!isParseFailure(err)) throw err;
    }
  }
  if (!parsed) return unreliable();

  if (check.severe.length) {
    // Still failing: never show or save impossible numbers. Merely noisy energy gaps stay (flagged).
    check = validateAnalysis(dropImpossibleItems(parsed));
    if (check.items.length === 0 || check.severe.some((c) => ["malformed_payload", "no_valid_items", "empty_items"].includes(c))) {
      return unreliable();
    }
  }
  return {
    ...parsed,
    items: check.items,
    totals: check.totals,
    scene: check.scene,
    reliability: { notes: check.notes },
    success: true,
    detected: check.items.length > 0,
  };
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

  const [caloriesSoFar, plans, gRows] = await Promise.all([
    clientValid ? Math.round(Number(clientSoFar)) : FoodLogRepo.caloriesToday(userId),
    PlanRepo.listVisibleWithEnrollment(userId),
    // A missing goal (or a failed lookup) just means the default 2000 kcal target.
    FitnessGoalRepo.findActiveTargets(userId).then((g) => (g ? [g] : [])).catch(() => []),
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

async function readDensityCache(nameNormalized) {
  try {
    const row = await FoodNutritionCacheRepo.findByName(nameNormalized);
    if (!row) return null;
    const per100 = sanitizeDensity(row);
    if (!per100) return null;
    return { name: row.display_name, per100, source: row.source || "ai" };
  } catch (err) {
    if (isMissingTable(err)) return null;
    throw err;
  }
}

async function writeDensityCache(nameNormalized, displayName, per100) {
  try {
    await FoodNutritionCacheRepo.saveEstimate({
      nameNormalized, displayName, calories: per100.calories, protein: per100.protein, carbs: per100.carbs, fat: per100.fat,
    });
  } catch (err) {
    if (isMissingTable(err)) return;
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

  const { id } = await FoodLogRepo.insert({
    userId,
    foodName: foodNameNorm,
    serving: servingText,
    grams: gramsNorm,
    mealType: mealTypeNorm,
    calories: calories || 0,
    protein: protein || 0,
    carbs: carbs || 0,
    fat: fat || 0,
    sugar: sugarNorm,
    sodium: sodiumNorm,
    saturatedFat: sFat,
    transFat: tFat,
    polyunsaturatedFat: pFat,
    monounsaturatedFat: mFat,
    imageUrl: image_url || null,
  });
  return { insertId: id };
}

async function getMealContext(userId) {
  const [email, summary] = await Promise.all([
    UserRepo.findEmailById(userId),
    FoodLogRepo.sumToday(userId),
  ]);
  return { email: email || null, summary };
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
    const g = await FitnessGoalRepo.findActiveTargets(userId);
    if (!g) return null;
    const goal = await applyTargetOverridesToRow(userId, g);
    let creditedKcal = 0;
    try {
      const burn = await getBurnForDay(userId, await dbToday());
      creditedKcal = Math.round(Number(/** @type {any} */ (burn)?.credited) || 0);
    } catch { creditedKcal = 0; }
    return remainingToday({ goal, summary, creditedKcal });
  } catch {
    return null;
  }
}

async function listFoodLogs(userId, limit, offset) {
  const [rows, total] = await Promise.all([
    FoodLogRepo.listPage(userId, limit, offset),
    FoodLogRepo.countForUser(userId),
  ]);
  // Attach the extra-ingredient breakdown (one extra query per page, not per row).
  let records = rows;
  try {
    // Every row on the page: a log saved before Meal Review (meal_id NULL) can
    // still get oil/extras through the edit form.
    const extras = await MealRepo.listExtrasFor(rows.map((r) => r.id));
    const byItem = new Map();
    const decimal = (v) => (v == null ? null : Number(v));
    for (const extra of extras) {
      const key = Number(extra.food_log_id);
      if (!byItem.has(key)) byItem.set(key, []);
      byItem.get(key).push({
        id: extra.id,
        name: extra.name,
        quantity: decimal(extra.quantity),
        unit: extra.unit,
        grams: decimal(extra.grams),
        calories: Number(extra.calories) || 0,
        protein: Number(extra.protein) || 0,
        carbs: Number(extra.carbs) || 0,
        fat: Number(extra.fat) || 0,
        sugar: decimal(extra.sugar),
        sodium: decimal(extra.sodium),
        source: extra.source,
      });
    }
    // Items with review data also carry `base` (the food before added oil and
    // extras) so the edit form re-applies them instead of adding them twice.
    // Untouched legacy rows are returned as they always were.
    records = rows.map((r) => {
      const itemExtras = byItem.get(Number(r.id)) || [];
      const reviewed = r.meal_id != null || (r.oil_type && r.oil_type !== "none") || itemExtras.length > 0;
      if (!reviewed) return r;
      return { ...r, extras: itemExtras, base: baseFromStored(r, itemExtras) };
    });
  } catch (err) {
    if (!isMissingTable(err)) throw err;
  }
  return { records, total };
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
  const rows = await FoodCatalogRepo.search({ term, category, limit: cap });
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
    return await FitnessGoalRepo.findActiveGoalType(userId);
  } catch {
    return null;
  }
}

async function deleteFoodLog(userId, mealId) {
  const existing = await FoodLogRepo.findOwned(mealId, userId);
  const removed = await FoodLogRepo.deleteOwned(mealId, userId);
  // A meal lives only as long as it has items; drop the now-empty parent.
  if (removed && existing?.meal_id) {
    try {
      await MealRepo.deleteIfEmpty(existing.meal_id);
    } catch (err) {
      if (!isMissingTable(err)) console.warn("[meal] parent cleanup failed:", err.code || err.message);
    }
  }
  return removed;
}

// ─── MEAL REVIEW & ADJUSTMENT ───────────────────────────────────────────────
// The review form (photo or manual) posts the items the user confirmed. The
// server recomputes every number from the reference + oil + extras and stores
// the meal, its items and their extras in one transaction. Client totals are
// never trusted.
const MAX_REVIEW_ITEMS = 24;
const MAX_REVIEW_EXTRAS = 20;
const MAX_JSON_CHARS = 20000;
const NUTRIENT_KEYS = [
  "calories", "protein", "carbs", "fat", "sugar", "sodium",
  "saturated_fat", "trans_fat", "polyunsaturated_fat", "monounsaturated_fat",
];

const cleanText = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** A number the client sent, only if it is a sane non-negative value. */
function cleanNumber(v, max = 100000) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
}

/** Keep only known nutrient keys; anything absent is an explicit unknown (null). */
function cleanNutrients(obj) {
  if (!obj || typeof obj !== "object") return null;
  const out = {};
  let any = false;
  for (const k of NUTRIENT_KEYS) {
    const n = cleanNumber(obj[k], 1000000);
    out[k] = n;
    if (n !== null) any = true;
  }
  return any ? out : null;
}

function cleanJson(value) {
  if (value === null || value === undefined) return null;
  try {
    const text = JSON.stringify(value);
    if (!text || text.length > MAX_JSON_CHARS) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function cleanExtra(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = cleanText(raw.name, 120);
  const key = cleanText(raw.key, 40);
  if (!name && !key) return null;
  const extra = {
    key: key || null,
    name: name || null,
    quantity: cleanNumber(raw.quantity, 10000),
    unit: UNITS.includes(raw.unit) ? raw.unit : null,
    grams: calcGrams(raw.grams),
    per100: raw.per100 ? cleanNutrients(raw.per100) : null,
    source: cleanText(raw.source, 30) || null,
  };
  // Values typed for the consumed portion (custom extra with no per-100 density).
  for (const k of NUTRIENT_KEYS) {
    const n = cleanNumber(raw[k], 1000000);
    if (n !== null) extra[k] = n;
  }
  return extra;
}

/** Validate + sanitize one review item. `error` is a user-facing sentence. */
function normalizeReviewItem(raw) {
  const item = raw && typeof raw === "object" ? raw : {};
  const food_name = cleanText(item.food_name, 200);
  if (!food_name) return { error: "Every item needs a food name." };

  const reference = item.reference && typeof item.reference === "object" && cleanNutrients(item.reference.per100)
    ? {
        name: cleanText(item.reference.name, 150) || food_name,
        source: cleanText(item.reference.source, 60) || null,
        serving: item.reference.serving && typeof item.reference.serving === "object"
          ? { label: cleanText(item.reference.serving.label, 60) || null, grams: calcGrams(item.reference.serving.grams) }
          : null,
        per100: cleanNutrients(item.reference.per100),
      }
    : null;

  const oilRaw = item.oil && typeof item.oil === "object" ? item.oil : null;
  const oil = oilRaw
    ? {
        type: OIL_TYPES.includes(oilRaw.type) ? oilRaw.type : "unknown",
        quantity: cleanNumber(oilRaw.quantity, 10000),
        unit: UNITS.includes(oilRaw.unit) ? oilRaw.unit : null,
        grams: calcGrams(oilRaw.grams),
        included: Boolean(oilRaw.included),
      }
    : null;

  const extras = (Array.isArray(item.extras) ? item.extras : [])
    .slice(0, MAX_REVIEW_EXTRAS)
    .map(cleanExtra)
    .filter(Boolean);

  const normalized = {
    food_name,
    serving: cleanText(item.serving, 100) || null,
    grams: calcGrams(item.grams),
    cooking_method: COOKING_METHODS.includes(item.cooking_method) ? item.cooking_method : "unknown",
    reference,
    oil,
    extras,
    ai_estimate: cleanJson(item.ai_estimate),
    // Provenance of the top-level base values (photo estimate / typed / reference).
    source: BASE_SOURCES.includes(item.source) ? item.source : null,
  };

  // Explicit user-corrected values for the whole portion (manual override).
  const manual = cleanNutrients(item.manual);
  if (manual) normalized.manual = manual;

  // AI/scan values carried from the photo (used when there is no reference).
  for (const k of NUTRIENT_KEYS) {
    const n = cleanNumber(item[k], 1000000);
    if (n !== null) normalized[k] = n;
  }
  return { item: normalized };
}

function normalizeReviewItems(list) {
  if (!Array.isArray(list) || list.length === 0) {
    return { error: "Add at least one food item before saving." };
  }
  if (list.length > MAX_REVIEW_ITEMS) {
    return { error: `A meal can have at most ${MAX_REVIEW_ITEMS} items.` };
  }
  const items = [];
  for (const raw of list) {
    const parsed = normalizeReviewItem(raw);
    if (parsed.error) return { error: parsed.error };
    items.push(parsed.item);
  }
  return { items };
}

/** Everything the review form needs to render its pickers. */
function reviewReferencePayload() {
  return reviewReference();
}

/** Recalculate a meal without writing anything (the "Recalculate" button). */
function previewMeal(body) {
  const { items, error } = normalizeReviewItems(body?.items);
  if (error) throw new AppError(error, 400, "INVALID_MEAL_ITEMS");
  return { ...computeMeal(items), source: "server" };
}

// The photo URL is set by the caller (first item only), not here.
function itemRow(item, computed, { userId, mealId, mealType }) {
  const n = computed.nutrients || {};
  const serving = item.serving || (item.grams ? `${item.grams} g` : null);
  return {
    userId,
    mealId,
    mealType,
    foodName: item.food_name,
    serving,
    grams: item.grams,
    calories: n.calories ?? 0,
    protein: n.protein ?? 0,
    carbs: n.carbs ?? 0,
    fat: n.fat ?? 0,
    sugar: n.sugar ?? null,
    sodium: n.sodium ?? null,
    saturatedFat: n.saturated_fat ?? null,
    transFat: n.trans_fat ?? null,
    polyunsaturatedFat: n.polyunsaturated_fat ?? null,
    monounsaturatedFat: n.monounsaturated_fat ?? null,
    imageUrl: null,
    cookingMethod: item.cooking_method,
    oilType: item.oil?.type || null,
    // The amount actually resolved (quantity × unit weight, or grams) — also kept
    // for oil already in the base so an edit can show it again.
    oilGrams: computed.oil?.grams ?? null,
    oilIncluded: computed.oil?.status === 'included',
    estimateSource: computed.base_source,
    manualOverride: Boolean(computed.manual_override),
    originalAi: item.ai_estimate ?? null,
    referenceSource: item.reference?.source || item.reference?.name || null,
  };
}

function extraRows(computedExtras) {
  return computedExtras
    .filter((e) => e.nutrients)
    .map((e) => ({
      name: e.name,
      quantity: e.quantity ?? null,
      unit: e.unit ? String(e.unit).slice(0, 20) : null,
      grams: e.grams,
      calories: e.nutrients.calories ?? 0,
      protein: e.nutrients.protein ?? 0,
      carbs: e.nutrients.carbs ?? 0,
      fat: e.nutrients.fat ?? 0,
      sugar: e.nutrients.sugar ?? null,
      sodium: e.nutrients.sodium ?? null,
      source: e.source || null,
    }));
}

/** Save a reviewed meal (photo or manual) as meals + food_logs + extras. */
async function saveMeal(userId, body) {
  const { items, error } = normalizeReviewItems(body?.items);
  if (error) throw new AppError(error, 400, "INVALID_MEAL_ITEMS");

  const mealType = MEAL_TYPES.includes(body?.meal_type) ? body.meal_type : null;
  const entryMethod = body?.entry_method === "photo" ? "photo" : "manual";
  const imageUrl = cleanText(body?.image_url, 500) || null;
  const aiOriginal = cleanJson(body?.ai_original);
  const calc = computeMeal(items);

  // Unknown oil is allowed (it is labeled and excluded); a missing/!unresolved
  // item or extra is not — the user must finish it first.
  if (calc.incomplete) {
    throw new AppError(
      "Some items still need a portion or ingredient amount before saving.",
      400,
      "MEAL_INCOMPLETE",
    );
  }

  const saved = await withTransaction(async (tx) => {
    const mealId = await MealRepo.createMeal(
      { userId, mealType, entryMethod, imageUrl, aiOriginal },
      tx,
    );
    const itemIds = [];
    for (let i = 0; i < calc.items.length; i += 1) {
      const computed = calc.items[i];
      const { id } = await FoodLogRepo.insert(
        { ...itemRow(items[i], computed, { userId, mealId, mealType }), imageUrl: i === 0 ? imageUrl : null },
        tx,
      );
      await MealRepo.insertExtras(id, extraRows(computed.extras), tx);
      itemIds.push(id);
    }
    return { mealId, itemIds };
  });

  return {
    meal_id: saved.mealId,
    item_ids: saved.itemIds,
    totals: calc.totals,
    warnings: calc.warnings,
    entry_method: entryMethod,
    meal_type: mealType,
  };
}

/** Edit one confirmed item: recompute, replace extras, keep the meal group. */
async function updateFoodLog(userId, itemId, body) {
  const existing = await FoodLogRepo.findOwned(itemId, userId);
  if (!existing) return null;

  const source = body?.item ? body.item : body;
  const { items, error } = normalizeReviewItems([source]);
  if (error) throw new AppError(error, 400, "INVALID_MEAL_ITEMS");

  const calc = computeMeal(items);
  if (calc.incomplete) {
    throw new AppError(
      "Finish the flagged portion or ingredient amount before saving.",
      400,
      "MEAL_INCOMPLETE",
    );
  }

  const computed = calc.items[0];
  const mealType = MEAL_TYPES.includes(body?.meal_type) ? body.meal_type : null;
  const row = itemRow(items[0], computed, { userId, mealId: existing.meal_id, mealType: mealType ?? existing.meal_type });
  // The original AI estimate is kept apart from confirmed values: an edit never
  // replaces it (the diary row the edit form starts from does not carry it).
  row.originalAi = items[0].ai_estimate ?? existing.original_ai ?? null;
  // Same for the reference name: a diary row reopens without the reference
  // object, so a still reference-based item keeps the source it was saved with.
  if (!row.referenceSource && computed.base_source === "reference") {
    row.referenceSource = existing.reference_source ?? null;
  }
  await withTransaction(async (tx) => {
    await FoodLogRepo.updateOwned(itemId, userId, row, tx);
    await MealRepo.replaceExtras(itemId, extraRows(computed.extras), tx);
    if (existing.meal_id && mealType) {
      await MealRepo.updateOwned(existing.meal_id, userId, { mealType }, tx);
    }
  });

  return { id: itemId, totals: calc.totals, warnings: calc.warnings };
}

module.exports = {
  imageHash,
  analyzeImage,
  analyzeAndClamp,
  suggestPlan,
  saveFoodLog,
  saveMeal,
  previewMeal,
  reviewReferencePayload,
  updateFoodLog,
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
