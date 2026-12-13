import { useState, useCallback, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from '../../../../lib/apiClient.js';
import { qk, queryFns, swr } from '../../../../lib/queries.js';
import { useToastStore } from '../../../../stores/toastStore.js';
import { scalePortion } from '../../../../lib/nutrition.js';
import { reviewItemPayload, scaleReviewItem, withReviewBase } from '../../../../lib/mealReview.js';
import { getUserFriendlyError } from '../../../../lib/errorMessages.js';

async function compressImageToBase64(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      // 1600px@0.88 keeps portion cues (and small dishes on wide shots) the estimator needs.
      const MAX_WIDTH = 1600;
      const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
      const canvas = document.createElement("canvas");
      canvas.width  = Math.round(img.width  * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.88).split(",")[1]);
    };
    img.onerror = () => reject(new Error("Image compression failed"));
    img.src = dataUrl;
  });
}

// dataURL → Blob so the backend receives a real multipart file (multer+sharp
// store a compressed JPEG and return a short /uploads URL instead of an 8MB
// dataURL fighting a 2000-char DB column).
function dataUrlToBlob(dataUrl) {
  const [meta = "data:image/jpeg", b64 = ""] = String(dataUrl).split(",");
  const mime = (meta.match(/data:([^;]+)/) || [null, "image/jpeg"])[1];
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

// AI scans can legitimately run ~2min (model failover + retries) — the old 60s
// abort fired while the backend was still working and looked like "AI broken".
const ANALYZE_TIMEOUT_MS = 150000;

async function apiAnalyzeFoodImage(dataUrl, { force = false } = {}) {
  // Downscale client-side when the browser can decode the format (JPG/PNG/
  // WebP/GIF/JFIF). HEIC, AVIF, and TIFF often cannot be decoded by <img>, so
  // fall back to the ORIGINAL bytes and let sharp normalize them server-side.
  let blob;
  try {
    const base64 = await compressImageToBase64(dataUrl);
    blob = dataUrlToBlob(`data:image/jpeg;base64,${base64}`);
  } catch {
    blob = dataUrlToBlob(dataUrl);
  }
  const form = new FormData();
  form.append("image", blob, "meal.jpg");
  if (force) form.append("force_quality", "1"); // "Use anyway" after a quality warning
  return apiFetch(`/api/food-logs/analyze-pic`, {
    method: "POST",
    body: form,
    timeoutMs: ANALYZE_TIMEOUT_MS,
  });
}

// Per-100 g density for a typed dish name (manual form). AI-backed and cached
// server-side; slow first call, instant afterwards. `signal` lets the form drop
// a stale request when the user keeps typing.
async function apiEstimateFoodDensity(foodName, signal) {
  return apiFetch(`/api/food-logs/estimate-density`, {
    method: 'POST',
    body: JSON.stringify({ food_name: foodName }),
    timeoutMs: 60000,
    ...(signal ? { signal } : {}),
  });
}

async function apiDeleteFoodLog(userId, mealId) {
  return apiFetch(`/api/food-logs/${userId}/${mealId}`, { method: 'DELETE' });
}

// Meal Review & Adjustment: the review form saves the whole confirmed meal in
// one request (parent meal + items + extras), and edits go through PUT.
async function apiSaveReviewedMeal(userId, payload) {
  return apiFetch(`/api/food-logs/${userId}/meal`, {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: 60000,
  });
}

async function apiUpdateFoodLog(userId, itemId, payload) {
  return apiFetch(`/api/food-logs/${userId}/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// Date.now alone collides on fast double-analyze.
function uniqueKey(prefix) {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return `${crypto.randomUUID()}-${prefix}`;
  } catch { /* fall through */ }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${prefix}`;
}

// Normalize analyze-pic payloads to the item shape MealReviewModal edits.
function toScanResult(data) {
  if (!data) return null;
  if (Array.isArray(data.items)) {
    return {
      // The photo estimate is each item's base: oil and extras the user adds
      // in the review sheet go on top of it (see lib/mealReview.js).
      items: data.items.filter(Boolean).map((it, i) => withReviewBase({
        key: uniqueKey(i),
        food_name: String(it.food_name || 'Unknown food'),
        serving: String(it.serving || ''),
        calories: Math.max(0, Math.round(Number(it.calories) || 0)),
        protein: Math.max(0, Math.round((Number(it.protein) || 0) * 10) / 10),
        carbs: Math.max(0, Math.round((Number(it.carbs) || 0) * 10) / 10),
        fat: Math.max(0, Math.round((Number(it.fat) || 0) * 10) / 10),
        saturated_fat: Math.max(0, Number(it.saturated_fat) || 0),
        trans_fat: Math.max(0, Number(it.trans_fat) || 0),
        polyunsaturated_fat: Math.max(0, Number(it.polyunsaturated_fat) || 0),
        monounsaturated_fat: Math.max(0, Number(it.monounsaturated_fat) || 0),
        sugar: it.sugar == null ? null : Math.max(0, Math.round((Number(it.sugar) || 0) * 10) / 10),
        sodium: it.sodium == null ? null : Math.max(0, Math.round(Number(it.sodium) || 0)),
        low_confidence: Boolean(it.low_confidence),
        // Confirm/correct (Revision #2): visible weight, matched dish reference,
        // "Did you mean…" alternatives and why the item is uncertain.
        grams: Number(it.estimated_weight_g) > 0 ? Math.round(Number(it.estimated_weight_g)) : null,
        piece_count: Number.isInteger(it.piece_count) ? it.piece_count : null,
        dish_confidence: typeof it.dish_confidence === 'string' ? it.dish_confidence : null,
        reference: it.reference && it.reference.per100 ? it.reference : null,
        alternatives: Array.isArray(it.alternatives)
          ? it.alternatives.filter((a) => a && typeof a.name === 'string' && a.name)
          : [],
        review_reasons: Array.isArray(it.review_reasons) ? it.review_reasons : [],
        reviewed: false,
        // Meal Review & Adjustment: preparation, added fat and extras.
        cooking_method: 'unknown',
        oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false },
        extras: [],
        manual: null,
        ai_estimate: {
          calories: Math.round(Number(it.calories) || 0),
          protein: Math.round((Number(it.protein) || 0) * 10) / 10,
          carbs: Math.round((Number(it.carbs) || 0) * 10) / 10,
          fat: Math.round((Number(it.fat) || 0) * 10) / 10,
        },
        // Allergen flag from analyze-pic: matches against your onboarding list
        allergy_matches: Array.isArray(it.allergy_matches)
          ? it.allergy_matches.filter((x) => typeof x === 'string' && x)
          : [],
        selected: true,
        corrected: false,
        custom: false,
      }, 'ai')),
      suggestion: typeof data.suggestion === 'string' ? data.suggestion : '',
      scene: data.scene === 'shared_table' ? 'shared_table' : 'single_meal',
      reliabilityNotes: Array.isArray(data.reliability?.notes) ? data.reliability.notes.filter((n) => typeof n === 'string') : [],
      // Lets the UI show "busy, retry" instead of a silent 0-kcal food.
      retryable: Boolean(data.retryable),
      imageUrl: typeof data.image_url === 'string' ? data.image_url : null,
    };
  }
  // Legacy single-object shape → one-item list.
  if (data.food_name) {
    return toScanResult({ items: [data], suggestion: data.suggestion });
  }
  return null;
}

export function useNutritionTracker(USER_ID) {
  const [result,          setResult]          = useState(null);
  const [isAnalyzing,     setIsAnalyzing]     = useState(false);
  const [isLogging,       setIsLogging]       = useState(false);
  const [toast,          setToast]           = useState(null);
  const [summarySeed,     setSummarySeed]     = useState(0);
  const [lastLoggedMeal,  setLastLoggedMeal]  = useState(null);
  const [scanError,       setScanError]       = useState(null);
  const lastScanRef = useRef(null);
  const qc = useQueryClient();

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
    // eslint-disable-next-line no-misleading-character-class -- emoji strip regex is intentional
    try { useToastStore.getState().addToast(String(msg).replace(/^[✓❌🗑️]\s*/u, ''), String(msg).startsWith('❌') ? 'error' : 'success'); } catch { /* noop */ }
  }, []);

  // Meal history = the shared food-logs query (same key as useTodayMeals, so
  // the diary and the Macro Coach card share one request). A revisit renders
  // the cached diary instantly and refreshes in the background; the skeleton
  // only shows when there is no data yet (not on every reload after a save).
  const historyQuery = useQuery({
    queryKey: qk.foodLogs(USER_ID),
    queryFn: queryFns.foodLogs(USER_ID),
    enabled: Boolean(USER_ID),
    ...swr,
  });
  const historyData = historyQuery.data;
  const history = useMemo(() => {
    if (!historyData) return [];
    if (historyData.records) return historyData.records;
    return Array.isArray(historyData) ? historyData : [];
  }, [historyData]);
  const historyLoading = historyQuery.isLoading;
  const historyError = historyQuery.error;
  const { refetch: refetchHistory } = historyQuery;

  const loadHistory = useCallback(async () => {
    if (!USER_ID) return;
    const res = await refetchHistory();
    if (res.error && import.meta.env.DEV) console.error(res.error);
  }, [USER_ID, refetchHistory]);

  const handleAnalyze = async (dataUrl, { force = false } = {}) => {
    if (dataUrl) lastScanRef.current = dataUrl;
    setIsAnalyzing(true);
    setResult(null);
    setScanError(null);
    try {
      const data = await apiAnalyzeFoodImage(dataUrl, { force });
      const scan = toScanResult(data);
      if (!scan || scan.items.length === 0) {
        setScanError({
          code: 'NO_FOOD_DETECTED',
          message: 'This doesn’t look like food. Please scan a meal, snack, or drink.',
          retryable: false,
        });
        return;
      }
      // All-failures fallback: the backend answers 200 with one "Unknown food"
      // @ 0kcal. Rendering that silently looks like a broken AI — surface it.
      const emptyFallback =
        scan.items.length === 1 &&
        scan.items[0].food_name === 'Unknown food' &&
        Number(scan.items[0].calories) === 0;
      if (emptyFallback) {
        setScanError({
          code: 'AI_UNAVAILABLE',
          message: scan.suggestion || "Couldn't identify any food in this photo. Try a clearer, brighter shot.",
          retryable: Boolean(scan.retryable),
        });
        return;
      }
      setResult(scan);
    } catch (err) {
      // The backend now classifies failures, so "AI busy" no longer masquerades
      // as "no food in the photo". Keep the reason and whether a retry helps.
      const code = err?.code || null;
      const retryable =
        code === 'AI_RATE_LIMITED' ||
        code === 'AI_UNAVAILABLE' ||
        code === 'AI_ANALYZE_FAILED' ||
        code === 'TIMEOUT' ||
        code === 'UPSTREAM';
      // Context copy: a busy/unavailable analysis service says so ("currently busy"), a failure
      // that isn't the service's fault says "couldn't analyze your image"; photo-quality verdicts
      // (IMAGE_UNSUITABLE) keep their specific server text. The picked photo stays in
      // lastScanRef, so "Try again" never asks the user to re-take it.
      const message = getUserFriendlyError(err, { context: 'scan' });
      if (!message) return; // cancelled: nothing to report
      setScanError({
        code,
        message,
        retryable: retryable || code === 'ANALYSIS_UNRELIABLE',
        // Severe photo-quality verdict: the user may still send it ("Use anyway").
        canForce: code === 'IMAGE_UNSUITABLE',
      });
      if (code !== 'IMAGE_UNSUITABLE') showToast("❌ " + message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const retryAnalyze = useCallback(() => {
    if (lastScanRef.current) handleAnalyze(lastScanRef.current);
    // handleAnalyze is stable enough for a user-triggered retry; it only reads
    // the ref and setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gallery/camera pre-check said the photo is unsuitable: show the advice without an upload.
  const rejectImage = useCallback((dataUrl, message) => {
    lastScanRef.current = dataUrl;
    setResult(null);
    setScanError({ code: 'IMAGE_UNSUITABLE', message, retryable: false, canForce: true });
  }, []);

  const forceAnalyze = useCallback(() => {
    if (lastScanRef.current) handleAnalyze(lastScanRef.current, { force: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearResult = useCallback(() => {
    setResult(null);
    setScanError(null);
    lastScanRef.current = null;
  }, []);

  // Manual form: AI per-100 g density for dishes missing from the catalog.
  // Errors bubble to the form so it can render an inline retry next to the
  // weight field instead of a toast that hides the field in use.
  const estimateFoodDensity = useCallback(
    (foodName, signal) => apiEstimateFoodDensity(foodName, signal),
    [],
  );

  const toggleItem = useCallback((key) => {
    setResult(prev => {
      if (!prev) return prev;
      return { ...prev, items: prev.items.map(it => it.key === key ? { ...it, selected: !it.selected } : it) };
    });
  }, []);

  // Scale from the last confirmed base, never from an already scaled portion.
  const scaleSelected = useCallback((factor) => {
    const f = Number(factor);
    if (!f || f <= 0 || f > 10) return;
    setResult(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        // Oil, extras and any override scale with the portion too, so the
        // sheet keeps showing exactly what will be saved.
        items: prev.items.map(it => {
          if (!it.selected) return it;
          return scaleReviewItem(scalePortion(it, f), f);
        }),
      };
    });
  }, []);

  // Module 4 — tap-to-correct: user replaces the AI estimate values on one
  // item. Scaled truth: if macros change, kcal is re-derived (P*4+C*4+F*9)
  // unless the kcal itself was edited, in which case it wins.
  const editItem = useCallback((key, patch) => {
    const clampG = (v) => Math.max(0, Math.round((Number(v) || 0) * 10) / 10);
    setResult(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map(it => {
          if (it.key !== key) return it;
          const next = { ...it, ...Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined)), key };
          const protein = clampG(next.protein);
          const carbs = clampG(next.carbs);
          const fat = clampG(next.fat);
          const kcalGiven = patch.calories !== undefined;
          const macroGiven = ['protein', 'carbs', 'fat'].some((k) => patch[k] !== undefined);
          // Name/serving/weight-only edits keep the current kcal; macro edits
          // without a kcal re-derive it; an explicit kcal always wins.
          next.calories = Math.round(kcalGiven ? clampG(next.calories) : macroGiven ? protein * 4 + carbs * 4 + fat * 9 : clampG(it.calories));
          next.protein = protein; next.carbs = carbs; next.fat = fat;
          if (patch.food_name !== undefined) next.food_name = String(patch.food_name).trim().slice(0, 150) || it.food_name;
          if (patch.serving !== undefined) next.serving = String(patch.serving).trim().slice(0, 100);
          // 0.1 g like the review maths, so base_values stay tied to this weight.
          if (patch.grams !== undefined) next.grams = Number(patch.grams) > 0 ? Math.min(10000, Math.round(Number(patch.grams) * 10) / 10) : null;
          next.corrected = true;
          next.reviewed = true; // the user looked at it and saved their version
          // Review sheet extras: an undefined `manual` means "recalculate from
          // the reference again", so clear any earlier override instead of
          // keeping stale hand-typed numbers.
          next.manual = patch.manual ?? null;
          if (patch.reference !== undefined) next.reference = patch.reference;
          if (patch.ai_estimate !== undefined) next.ai_estimate = patch.ai_estimate;
          delete next.portionBase;
          return next;
        }),
      };
    });
  }, []);

  // The review modal hands back its items (edits included) when it closes
  // without logging, so "Continue review" reopens exactly where it was.
  const applyReviewedItems = useCallback((items) => {
    if (!Array.isArray(items)) return;
    setResult((prev) => (prev ? { ...prev, items } : prev));
  }, []);

  // "Looks right": the user checked a flagged item and keeps the AI values.
  const confirmItem = useCallback((key) => {
    setResult(prev => {
      if (!prev) return prev;
      return { ...prev, items: prev.items.map(it => (it.key === key ? { ...it, reviewed: true } : it)) };
    });
  }, []);

  const addCustomItem = useCallback(({ food_name, calories, serving }) => {
    const name = String(food_name || '').trim();
    if (!name) return false;
    setResult(prev => {
      const item = withReviewBase({
        key: uniqueKey('custom'),
        food_name: name.slice(0, 150),
        serving: String(serving || '').slice(0, 100),
        calories: Math.max(0, Math.round(Number(calories) || 0)),
        protein: 0, carbs: 0, fat: 0,
        saturated_fat: 0, trans_fat: 0,
        polyunsaturated_fat: 0, monounsaturated_fat: 0,
        selected: true,
        corrected: true, // user-entered, not an AI estimate
        custom: true,
      }, 'user');
      if (!prev) return { items: [item], suggestion: '' };
      return { ...prev, items: [...prev.items, item] };
    });
    return true;
  }, []);

  // Meal Review & Adjustment — "Confirm & log meal". Everything the review
  // sheet shows is recomputed by the server from the reference + oil + extras,
  // then written as one meal (parent row + items + extras) in one transaction.
  // The photo travels as the short /uploads URL analyze-pic already stored.
  // `items` = what the review modal shows (its last state); defaults to the
  // items kept on the result.
  const handleSaveReviewedMeal = async ({ mealType, entryMethod = 'photo', imageUrl = null, items = null } = {}) => {
    const selected = (items || result?.items || []).filter((it) => it.selected);
    if (selected.length === 0) {
      showToast('❌ Tick at least one item to log.');
      return false;
    }
    setIsLogging(true);
    try {
      const data = await apiSaveReviewedMeal(USER_ID, {
        entry_method: entryMethod,
        meal_type: mealType || null,
        image_url: imageUrl || result?.imageUrl || null,
        items: selected.map((it) => reviewItemPayload(it)),
      });
      const totals = data?.totals || {};
      const kcal = Math.round(Number(totals.calories) || 0);
      showToast(`✓ ${selected.length} item${selected.length > 1 ? 's' : ''} saved — ${kcal} kcal`);
      setResult(null);
      setLastLoggedMeal({
        food_name: selected.map((it) => it.food_name).join(' + '),
        serving: `${selected.length} item${selected.length > 1 ? 's' : ''}`,
        calories: kcal,
        protein: Math.round(Number(totals.protein) || 0),
        carbs: Math.round(Number(totals.carbs) || 0),
        fat: Math.round(Number(totals.fat) || 0),
        _ts: Date.now(),
      });
      qc.invalidateQueries({ queryKey: qk.todayMeals(USER_ID) });
      qc.invalidateQueries({ queryKey: qk.dashboard(USER_ID) });
      await loadHistory();
      setSummarySeed((s) => s + 1);
      return true;
    } catch (err) {
      { const m = getUserFriendlyError(err, { context: 'food' }); if (m) showToast("❌ " + m); }
      return false;
    } finally {
      setIsLogging(false);
    }
  };

  // Manual entry opens the SAME review sheet: the typed dish becomes one item
  // in `result`, so the user can still add cooking method, oil and extras
  // before confirming. Saving is the same grouped endpoint as a photo scan.
  const addManualDraft = useCallback((meal) => {
    const name = String(meal.food_name || '').trim().slice(0, 150);
    const grams = Number(meal.grams) > 0 ? Math.round(Number(meal.grams) * 10) / 10 : null;
    // Values scaled from a catalog / AI density (not hand-edited) keep that
    // density as their reference; typed values are the user's own.
    const fromDensity = Boolean(meal.per100 && !meal.macroOverride && grams);
    const per100 = fromDensity ? { ...meal.per100 } : null;
    if (per100) {
      // Sugar/sodium are separate form fields (picked food or typed): the
      // values on screen win, so the saved numbers match what the user saw.
      for (const k of ['sugar', 'sodium']) {
        if (meal[k] != null) per100[k] = (Number(meal[k]) * 100) / grams;
      }
    }
    // The typed (or scaled) values are the food itself — the base. Oil and
    // extras added in the review sheet go on top, exactly like a photo item.
    const item = withReviewBase({
      key: uniqueKey('manual'),
      food_name: name,
      serving: String(meal.serving || '').slice(0, 100),
      grams,
      calories: Math.max(0, Math.round(Number(meal.calories) || 0)),
      protein: Math.max(0, Math.round((Number(meal.protein) || 0) * 10) / 10),
      carbs: Math.max(0, Math.round((Number(meal.carbs) || 0) * 10) / 10),
      fat: Math.max(0, Math.round((Number(meal.fat) || 0) * 10) / 10),
      saturated_fat: null, trans_fat: null, polyunsaturated_fat: null, monounsaturated_fat: null,
      sugar: meal.sugar ?? null,
      sodium: meal.sodium ?? null,
      selected: true,
      corrected: true,
      custom: true,
      reviewed: true,
      reference: per100 ? { name, source: meal.densitySource || 'catalog', per100 } : null,
      cooking_method: 'unknown',
      oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false },
      extras: [],
      manual: null,
      manual_override: false,
      ai_estimate: null,
      allergy_matches: [],
      review_reasons: [],
      alternatives: [],
    }, per100 ? 'reference' : 'user');
    setResult((prev) => {
      if (!prev) return { items: [item], suggestion: '', scene: 'single_meal', entryMethod: 'manual' };
      return { ...prev, entryMethod: prev.entryMethod === 'manual' && prev.items.length === 0 ? 'manual' : prev.entryMethod, items: [...prev.items, item] };
    });
    return item.key;
  }, []);

  // Edit an already logged item (pencil in the diary). Same review maths, PUT.
  const handleUpdateFoodLog = async (itemId, patch, mealType) => {
    setIsLogging(true);
    try {
      const data = await apiUpdateFoodLog(USER_ID, itemId, {
        meal_type: mealType || null,
        item: reviewItemPayload(patch),
      });
      showToast(`✓ ${patch.food_name || 'Item'} updated`);
      // The Macro Coach must not reason about the pre-edit values: drop the
      // remembered meal so it reads the latest saved record instead.
      setLastLoggedMeal(null);
      qc.invalidateQueries({ queryKey: qk.todayMeals(USER_ID) });
      qc.invalidateQueries({ queryKey: qk.dashboard(USER_ID) });
      await loadHistory();
      setSummarySeed((s) => s + 1);
      return data;
    } catch (err) {
      { const m = getUserFriendlyError(err, { context: 'food' }); if (m) showToast("❌ " + m); }
      return null;
    } finally {
      setIsLogging(false);
    }
  };

  const handleDeleteMeal = async (mealId) => {
    try {
      await apiDeleteFoodLog(USER_ID, mealId);
      // Drop it from the shared cache: the diary AND today's macro totals
      // (Macro Coach / Dashboard) update at once, same response shape kept.
      qc.setQueryData(qk.foodLogs(USER_ID), (prev) => {
        if (!prev) return prev;
        if (Array.isArray(prev)) return prev.filter((m) => m.id !== mealId);
        if (Array.isArray(prev.records)) return { ...prev, records: prev.records.filter((m) => m.id !== mealId) };
        return prev;
      });
      // A deleted meal must not keep feeding the Macro Coach suggestion.
      setLastLoggedMeal(null);
      setSummarySeed((s) => s + 1);
      showToast("🗑️ Meal deleted");
    } catch (err) {
      { const m = getUserFriendlyError(err, { fallback: 'Your meal could not be deleted. Please try again.' }); if (m) showToast("❌ " + m); }
    }
  };

  return {
    result, isAnalyzing, isLogging,
    scanError, retryAnalyze, rejectImage, forceAnalyze,
    history, historyLoading, historyError, loadHistory,
    toast, summarySeed,
    lastLoggedMeal,
    handleAnalyze, handleSaveReviewedMeal, addManualDraft, handleUpdateFoodLog,
    toggleItem, scaleSelected, editItem, confirmItem, addCustomItem, applyReviewedItems, clearResult, handleDeleteMeal, setToast,
    estimateFoodDensity,
  };
}
