// Food logs — thin controller. Logic + DB live in services/foodLogs.service.js.
const tasks = require("../utils/taskNotifications");
const service = require("../services/foodLogs.service");
const allergiesService = require("../services/allergies.service");
const { sendMealSummaryEmail } = require("../services/email.service");
const fs = require("node:fs");
const { AppError } = require("../utils/errors");
const { assessImage, summarize } = require("../utils/imageQuality");
const {
  compressAndStore,
  compressBufferAndStore,
  compressImageBase64,
} = require("../utils/upload");

const { imageHash } = service;

// POST /api/food-logs/analyze-pic
// Accepts a multipart `image` file (preferred — goes through multer+sharp) OR
// the legacy JSON { base64Image }. Both paths: compress to a ≤1600px JPEG
// before the AI call, and store the photo so the response includes a stable
// /uploads URL the meal log can reference (no more 8MB dataURLs in the DB).
// Quality gate on the ORIGINAL image (before compression discards resolution). Only severe problems
// reject, and the user can override with force_quality=1 ("Use anyway"). A decode failure here is
// left to the existing compress step so its error handling stays the single source of truth.
async function gateImageQuality(source, force) {
  try {
    const a = await assessImage(source);
    return { quality: summarize(a), reject: a.state === "unsuitable" && !force, message: a.message };
  } catch {
    return { quality: null, reject: false, message: "" };
  }
}
const truthy = (v) => v === true || v === "1" || v === "true";

async function postanalyzePic(req, res, next) {
  try {
    let aiImage = null; // base64 for Gemini
    let imageUrl = null; // /uploads/food/... — returned to the client
    let quality = null;
    const force = truthy(req.body?.force_quality) || truthy(req.query?.force_quality);
    const reject = (g) => res.status(422).json({
      error: g.message,
      code: "IMAGE_UNSUITABLE",
      retryable: true,
      detected: false,
      image_quality: g.quality,
    });

    if (req.file) {
      const gate = await gateImageQuality(req.file.path || req.file.buffer, force);
      quality = gate.quality;
      if (gate.reject) {
        if (req.file.path) fs.promises.unlink(req.file.path).catch(() => {});
        return reject(gate);
      }
      try {
        const stored = await compressAndStore(req.file, "food");
        aiImage = stored.buffer.toString("base64");
        imageUrl = stored.url;
      } catch (err) {
        console.error("[analyze-pic] compress failed:", err.message);
        return next(new AppError(
          "That image could not be read. Try a JPG, PNG, WebP, HEIC, AVIF, or TIFF photo.",
          400,
          "IMAGE_DECODE_FAILED",
        ));
      }
    } else if (req.body?.base64Image) {
      let base64 = String(req.body.base64Image);
      // Legacy guard kept: absurd payloads get downsized, not rejected.
      if (base64.length > 7_000_000) {
        try {
          const compressed = await compressImageBase64(base64);
          base64 = compressed.base64;
        } catch (err) {
          console.error("[analyze-pic] compress failed:", err.message);
          return next(new AppError("Image too large (max ~5MB) and could not be compressed.", 413, "IMAGE_TOO_LARGE"));
        }
      }
      base64 = String(base64).includes(",") ? String(base64).split(",").pop() : String(base64);
      const gate = await gateImageQuality(Buffer.from(base64, "base64"), force);
      quality = gate.quality;
      if (gate.reject) return reject(gate);
      try {
        const stored = await compressBufferAndStore(Buffer.from(base64, "base64"), "food");
        aiImage = stored.buffer.toString("base64");
        imageUrl = stored.url;
      } catch (err) {
        console.error("[analyze-pic] encode/store failed:", err.message);
        return next(new AppError(
          "That image could not be read. Try a JPG, PNG, WebP, HEIC, AVIF, or TIFF photo.",
          400,
          "IMAGE_DECODE_FAILED",
        ));
      }
    }

    if (!aiImage) return res.status(400).json({ error: "No image provided" });

    try {
      const { result, cached, joined } = await service.analyzeImage(aiImage);

      // Coded AI failure — never dress an outage up as a successful scan with
      // 0-kcal "Unknown food" items. The status code carries the distinction:
      // 422 = the photo really had no food, 503 = the AI could not complete.
      if (result && result.success === false) {
        const code = String(result.code || "AI_UNAVAILABLE");
        const status =
          code === "NO_FOOD_DETECTED" ? 422 :
          code === "INVALID_IMAGE" ? 400 :
          code === "ANALYSIS_UNRELIABLE" ? 422 :
          503;
        return res.status(status).json({
          error: result.suggestion || "The AI scan could not complete. Please try again.",
          code,
          retryable: Boolean(result.retryable),
          detected: false,
        });
      }

      const advisory = quality && quality.issues.length > 0;
      const payload = {
        ...result,
        ...(imageUrl ? { image_url: imageUrl } : {}),
        ...(quality ? { image_quality: quality } : {}),
        ...(advisory ? { reliability: { notes: [...new Set([...(result.reliability?.notes || []), "image_quality"])] } } : {}),
      };

      if (cached) {
        if (process.env.NODE_ENV !== "production")
          console.log("[analyze-pic] ✅ Cache hit — returning stored result");
      } else if (joined && process.env.NODE_ENV !== "production") {
        console.log("[analyze-pic] ↻ Joining in-flight analysis for same image");
      }

      // Allergy flagging is per-user, so it runs AFTER the shared, image-keyed
      // analysis. attachMatches never mutates the cached object.
      res.json(await allergiesService.attachMatches(req.user.id, payload));
    } catch (err) {
      console.error("[analyze-pic] ERROR:", err.message);
      next(
        new AppError(
          "AI failed to analyze the image. Please try again.",
          500,
          "AI_ANALYZE_FAILED",
        ),
      );
    }
  } catch (e) {
    next(e);
  }
}

async function postUserIdSuggestPlan(req, res, next) {
  try {
    const { userId } = req.params;
    const { food_name } = req.body || {};
    if (!food_name) return res.status(400).json({ error: "food_name is required" });

    try {
      const payload = await service.suggestPlan(userId, req.body || {});
      res.status(200).json(payload);
    } catch (err) {
      console.error("[suggest-plan] ERROR:", err.message);
      next(new AppError("AI coach could not generate a suggestion", 500, "AI_SUGGEST_FAILED"));
    }
  } catch (e) {
    next(e);
  }
}

async function postUserId(req, res, next) {
  try {
    const { userId } = req.params;
    const {
      food_name,
      grams,
      calories,
      protein,
      carbs,
      fat,
      saturated_fat,
      trans_fat,
      polyunsaturated_fat,
      monounsaturated_fat,
      sugar,
      image_url,
    } = req.body || {};

    if (!food_name || (typeof food_name === "string" && !food_name.trim())) {
      return res.status(400).json({ error: "food_name is required" });
    }
    // Module 4 — meal slot must be a whitelisted value (or absent); the
    // service normalizes anything else to NULL.
    if (req.body?.meal_type && !service.MEAL_TYPES.includes(req.body.meal_type)) {
      return res.status(400).json({ error: "meal_type must be one of: " + service.MEAL_TYPES.join(", ") });
    }
    if (String(food_name).trim().length < 1) {
      return res.status(400).json({ error: "food_name is required" });
    }
    if (typeof image_url === "string" && image_url.length > 2000) {
      return res.status(400).json({ error: "image_url too long (max 2000 chars)" });
    }
    let finalImageUrl = image_url ?? null;
    for (const [k, v] of [
      ["calories", calories],
      ["protein", protein],
      ["carbs", carbs],
      ["fat", fat],
      ["saturated_fat", saturated_fat],
      ["trans_fat", trans_fat],
      ["polyunsaturated_fat", polyunsaturated_fat],
      ["monounsaturated_fat", monounsaturated_fat],
      ["sugar", sugar],
      ["sodium", req.body?.sodium],
    ]) {
      if (
        v !== undefined &&
        v !== null &&
        v !== "" &&
        (!Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 100000)
      ) {
        return res.status(400).json({ error: `${k} must be a number 0–100000` });
      }
    }
    // Portion weight (grams) — optional; 0/empty means "not weighed".
    if (
      grams !== undefined &&
      grams !== null &&
      grams !== "" &&
      (!Number.isFinite(Number(grams)) || Number(grams) < 0 || Number(grams) > 10000)
    ) {
      return res.status(400).json({ error: "grams must be a number 0–10000" });
    }

    // Multipart upload wins over any body-provided image_url: compress + store
    // via multer/sharp and reference the short /uploads URL. This is how scan-
    // saved meals attach their photo without 8MB dataURLs hitting the column.
    // Runs after validation so a 400 can't leave an orphan file on disk.
    if (req.file) {
      try {
        const stored = await compressAndStore(req.file, "food");
        finalImageUrl = stored.url;
      } catch (err) {
        console.error("[food-log save] image store failed:", err.message);
        // Photo is optional — log the meal, don't fail it on image trouble.
      }
    }

    const { insertId } = await service.saveFoodLog(userId, { ...req.body, image_url: finalImageUrl });
    const { email, summary } = await service.getMealContext(userId);

    if (email) {
      // Non-blocking: never hold the response for SMTP
      setImmediate(async () => {
        try {
          await sendMealSummaryEmail(email, summary);
        } catch (err) {
          console.error("❌ MAILER FAILED:", err.message);
        }
      });
    }

    // Scanned or typed, the saved meal notifies once: this meal's macros + what is
    // left today. Goes through the shared notifier (row + live push with id /
    // category). Tagged 'meal' (not 'task') so it DOES play the alert sound. Fail-soft.
    try {
      const remaining = await service.getRemainingToday(userId, summary);
      tasks.notifyTask(userId, {
        category: "NUTRITION",
        source: "meal",
        message: tasks.mealMessage({ name: food_name, calories, protein, carbs, fat }, remaining),
      });
    } catch (err) {
      console.error("❌ NOTIFICATION FAILED:", err.message);
    }

    res.status(200).json({ message: "Food log saved", id: insertId });
  } catch (e) {
    next(e);
  }
}

async function getUserId(req, res, next) {
  try {
    const { userId } = req.params;
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 200, 1), 200);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    try {
      const data = await service.listFoodLogs(userId, limit, offset);
      res.json(data);
    } catch (err) {
      console.error("[food-log GET] ERROR:", err.message);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function deleteUserIdMealId(req, res, next) {
  try {
    const { userId, mealId } = req.params;

    try {
      const deleted = await service.deleteFoodLog(userId, mealId);
      if (!deleted) {
        return res.status(404).json({ error: "Meal not found or already deleted" });
      }
      res.json({ success: true, message: "Meal deleted" });
    } catch (err) {
      console.error("[food-log DELETE] ERROR:", err.message);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

// POST /api/food-logs/estimate-density — per-100 g nutrition for a typed dish
// name (manual form's weight-based entry when the dish is not in the catalog).
// AI quota + cache live in the service/middleware, not here.
async function postEstimateDensity(req, res, next) {
  try {
    const foodName = req.body?.food_name ?? req.body?.name;
    if (!foodName || String(foodName).trim().length < 2) {
      return res.status(400).json({ error: "food_name must be at least 2 characters" });
    }
    const payload = await service.estimateFoodDensity(foodName);
    res.json(payload);
  } catch (e) {
    next(e);
  }
}

// GET /api/food-logs/food-catalog?q= — Module 4 catalog autocomplete for the manual
// meal form. Thin: q + limit straight to the service.
async function getFoodCatalog(req, res, next) {
  try {
    const goalType = await service.activeGoalType(req.user?.id);
    const rows = await service.searchFoodCatalog(req.query?.q, req.query?.limit, {
      category: req.query?.category,
      goalType,
    });
    const { CATEGORIES } = require("../utils/foodTraits");
    res.json({
      items: rows,
      goalType,
      categories: Object.entries(CATEGORIES).map(([key, c]) => ({ key, ...c })),
    });
  } catch (e) {
    next(e);
  }
}

// GET /api/food-logs/review-reference — prep methods, oils and extra-ingredient
// references for the review form (public reference data, auth required).
async function getReviewReference(req, res, next) {
  try {
    res.json(service.reviewReferencePayload());
  } catch (e) {
    next(e);
  }
}

// POST /api/food-logs/preview — recalculate without saving ("Recalculate").
async function postPreview(req, res, next) {
  try {
    res.json(service.previewMeal(req.body || {}));
  } catch (e) {
    next(e);
  }
}

function assertMealBody(req, res) {
  const body = req.body || {};
  if (body.meal_type && !service.MEAL_TYPES.includes(body.meal_type)) {
    res.status(400).json({ error: "meal_type must be one of: " + service.MEAL_TYPES.join(", ") });
    return false;
  }
  if (typeof body.image_url === "string" && body.image_url.length > 500) {
    res.status(400).json({ error: "image_url too long (max 500 chars)" });
    return false;
  }
  return true;
}

// POST /api/food-logs/:userId/meal — the review form's "Confirm & Log Meal".
async function postUserIdMeal(req, res, next) {
  try {
    const { userId } = req.params;
    if (!assertMealBody(req, res)) return;

    const result = await service.saveMeal(userId, req.body || {});
    const { email, summary } = await service.getMealContext(userId);

    if (email) {
      setImmediate(async () => {
        try {
          await sendMealSummaryEmail(email, summary);
        } catch (err) {
          console.error("❌ MAILER FAILED:", err.message);
        }
      });
    }

    try {
      const remaining = await service.getRemainingToday(userId, summary);
      const names = (req.body?.items || [])
        .map((it) => String(it?.food_name || "").trim())
        .filter(Boolean)
        .slice(0, 3)
        .join(", ");
      tasks.notifyTask(userId, {
        category: "NUTRITION",
        source: "meal",
        message: tasks.mealMessage(
          {
            name: names || "Meal",
            calories: result.totals.calories,
            protein: result.totals.protein,
            carbs: result.totals.carbs,
            fat: result.totals.fat,
          },
          remaining,
        ),
      });
    } catch (err) {
      console.error("❌ NOTIFICATION FAILED:", err.message);
    }

    res.status(200).json({ message: "Meal saved", ...result });
  } catch (e) {
    next(e);
  }
}

// PUT /api/food-logs/:userId/:mealId — edit a confirmed item in place.
async function putUserIdMealId(req, res, next) {
  try {
    const { userId, mealId } = req.params;
    if (!assertMealBody(req, res)) return;
    const result = await service.updateFoodLog(userId, mealId, req.body || {});
    if (!result) return res.status(404).json({ error: "Meal not found" });
    res.status(200).json({ message: "Meal updated", ...result });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  postanalyzePic,
  postUserIdSuggestPlan,
  postUserId,
  postUserIdMeal,
  putUserIdMealId,
  postPreview,
  getReviewReference,
  postEstimateDensity,
  getFoodCatalog,
  getUserId,
  deleteUserIdMealId,
  imageHash,
};
