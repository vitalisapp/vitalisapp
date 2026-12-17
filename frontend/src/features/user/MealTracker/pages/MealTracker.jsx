import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BottomNav } from "../../../../components/index.js";
import AppShell from "../../../../components/AppShell.jsx";
import PageHeader from "../../../../components/app/PageHeader.jsx";
import Icon from "../../../../components/Icon.jsx";
import MacroCoachCard from "../components/MacroCoachCard.jsx";
import SugarSodiumCard from "../components/SugarSodiumCard.jsx";
import MealReviewModal from "../components/MealReviewModal.jsx";
import { MEAL_SLOTS } from "../utils/mealSlots.js";
import CameraScanner from "../components/CameraScanner.jsx";
import { assessFile } from "../../../../lib/imageQualityDom.js";
import MealDiary from "../components/MealTrackerDiary.jsx";
import {
  DailySummaryCard,
  MacroCards,
} from "../components/MealTrackerSummary.jsx";
import {
  ManualMealForm,
  QuickLogCard,
} from "../components/MealTrackerQuickLog.jsx";
import { useAuth } from "../../../../hooks/useAuth.jsx";
import { useNutritionTracker } from "../hooks/useNutritionTracker.js";
import { apiGet } from "../../../../lib/apiClient.js";
import { calorieBudget } from "../../../../lib/nutrition.js";
import { useQuery } from "@tanstack/react-query";
import { qk, queryFns, swr } from "../../../../lib/queries.js";
import { useActiveGoal } from "../../Onboarding/hooks/useActiveGoal.js";
import {
  kcalFromMacros,
  normalizeGrams,
  scaleFromPer100,
  toInputValue,
} from "../../../../lib/nutrition.js";
import { userMessage } from '../../../../lib/errorMessages.js';
import "../MealTracker.css";

const FALLBACK_CALORIE_GOAL = 2000;
const FALLBACK_MACRO_TARGETS = { protein: 120, carbs: 200, fat: 60 };
const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];
const EMPTY_FORM = {
  name: "",
  grams: "",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
  // Section 6: sugar (g) / sodium (mg) from the picked catalog food ("" = unknown).
  sugar: "",
  sodium: "",
  food: null,
  mealType: "Breakfast",
  image_url: "",
  // Nutrition density for gram-based scaling: { calories, protein, carbs, fat }
  // per 100 g. `densitySource` is 'catalog' | 'ai' | 'cache' | ''.
  per100: null,
  servingLabel: "",
  servingGrams: null,
  densitySource: "",
  macroOverride: false,
};
const WEEK_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Local YYYY-MM-DD key — never toISOString() (UTC shifts the day in +UTC timezones).
function toLocalKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Month grid cells (null = leading blank). Week starts Sunday.
function buildMonthGrid(year, month) {
  const startDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDay; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  return cells;
}

// App-styled calendar dropdown (replaces the unstyled native picker popup).
function CalendarPopup({ currentDate = undefined, today = undefined, onPick = undefined }) {
  const [view, setView] = useState(() => {
    const [year, month] = currentDate.split("-").map(Number);
    return { y: year, m: month - 1 };
  });
  const now = new Date();
  const maxY = now.getFullYear();
  const maxM = now.getMonth();
  const canNext = view.y < maxY || (view.y === maxY && view.m < maxM);
  const shiftMonth = (delta) =>
    setView((current) => {
      let year = current.y;
      let month = current.m + delta;
      if (month < 0) {
        month = 11;
        year -= 1;
      }
      if (month > 11) {
        month = 0;
        year += 1;
      }
      if (year > maxY || (year === maxY && month > maxM)) return current;
      return { y: year, m: month };
    });
  const label = new Date(view.y, view.m, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const pick = (day) => {
    const key = toLocalKey(new Date(view.y, view.m, day));
    if (key > today) return;
    onPick(key);
  };

  return (
    <div
      className="mt-calendar"
      role="dialog"
      aria-modal="true"
      aria-label="Choose date"
    >
      <div className="mt-calendar-head">
        <p className="mt-calendar-title">{label}</p>
        <div className="mt-calendar-nav">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="mt-icon-button mt-calendar-nav-button"
          >
            <Icon name="chevron_left" className="mt-icon-symbol" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            disabled={!canNext}
            aria-label="Next month"
            className="mt-icon-button mt-calendar-nav-button"
          >
            <Icon name="chevron_right" className="mt-icon-symbol" />
          </button>
        </div>
      </div>

      <div className="mt-calendar-weekdays" aria-hidden="true">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <span key={day} className="mt-calendar-weekday">
            {day}
          </span>
        ))}
      </div>

      <div className="mt-calendar-grid">
        {buildMonthGrid(view.y, view.m).map((day, index) => {
          if (day === null) return <span key={`blank-${index}`} />;
          const key = toLocalKey(new Date(view.y, view.m, day));
          const future = key > today;
          const isSelected = key === currentDate;
          const isToday = key === today;
          return (
            <button
              key={day}
              type="button"
              disabled={future}
              onClick={() => pick(day)}
              aria-label={new Date(view.y, view.m, day).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
              aria-current={isSelected ? "date" : undefined}
              className={`mt-calendar-day ${isSelected ? "is-selected" : ""} ${isToday && !isSelected ? "is-today" : ""} ${future ? "is-future" : ""}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-calendar-foot">
        <button
          type="button"
          onClick={() => {
            const [year, month] = currentDate.split("-").map(Number);
            setView({ y: year, m: month - 1 });
          }}
          className="mt-calendar-link"
        >
          Reset view
        </button>
        <button
          type="button"
          onClick={() => onPick(today)}
          className="mt-calendar-link mt-calendar-link--accent"
        >
          Today
        </button>
      </div>
    </div>
  );
}

// Header date picker (calendar popup + Today shortcut).
function TodayButton({ selectedDate = undefined, today = undefined, onDateChange = undefined }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const isToday = selectedDate === today;
  const label = isToday
    ? "Today"
    : (() => {
        const [year, month, day] = selectedDate.split("-").map(Number);
        return new Date(year, month - 1, day).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      })();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="mt-date-wrap">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Pick a date"
        aria-expanded={open}
        className="mt-date-trigger"
      >
        <span className="mt-date-trigger-icon">
          <Icon name="calendar_month" className="mt-date-icon" />
        </span>
        <span className="mt-date-trigger-label">{label}</span>
        <Icon name="expand_more" className="mt-date-chevron" />
      </button>
      {open && (
        <CalendarPopup
          currentDate={selectedDate}
          today={today}
          onPick={(key) => {
            onDateChange(key);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

// Week strip (Sun–Sat, selected day filled) with compact week navigation.
function WeekStrip({ selectedDate = undefined, onDateChange = undefined }) {
  const today = toLocalKey(new Date());
  const parseDate = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const selected = parseDate(selectedDate);
  const weekStart = new Date(selected);
  weekStart.setDate(selected.getDate() - selected.getDay());
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });
  const shiftWeek = (delta) => {
    const next = new Date(weekStart);
    next.setDate(next.getDate() + delta);
    if (delta > 0 && toLocalKey(next) > today) return;
    const key = toLocalKey(
      new Date(next.getFullYear(), next.getMonth(), next.getDate() + selected.getDay()),
    );
    onDateChange(key > today ? today : key);
  };
  const monthLabel = weekStart.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const nextWeekBlocked =
    toLocalKey(new Date(weekStart.getTime() + 7 * 864e5)) > today;

  return (
    <section className="mt-week mt-panel" aria-label="Week date selector">
      <div className="mt-week-head">
        <button
          type="button"
          onClick={() => shiftWeek(-7)}
          aria-label="Previous week"
          className="mt-week-nav"
        >
          <Icon name="chevron_left" className="mt-week-nav-icon" />
        </button>
        <p className="mt-week-month">{monthLabel}</p>
        <button
          type="button"
          onClick={() => shiftWeek(7)}
          aria-label="Next week"
          className="mt-week-nav"
          disabled={nextWeekBlocked}
        >
          <Icon name="chevron_right" className="mt-week-nav-icon" />
        </button>
      </div>

      <div className="mt-week-grid" role="tablist" aria-label="Week days">
        {days.map((date) => {
          const key = toLocalKey(date);
          const future = key > today;
          const isSelected = key === selectedDate;
          const isToday = key === today;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-label={`${WEEK_LABELS[date.getDay()]} ${date.getDate()}`}
              disabled={future}
              onClick={() => onDateChange(key)}
              className={`mt-week-day ${isSelected ? "is-selected" : ""} ${isToday ? "is-today" : ""}`}
            >
              <span className="mt-week-day-label">{WEEK_LABELS[date.getDay()]}</span>
              <span className="mt-week-day-number">{date.getDate()}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function MealTracker() {
  const { user } = useAuth();
  const userId = user?.id;
  const {
    result,
    isAnalyzing,
    isLogging,
    scanError,
    retryAnalyze,
    rejectImage,
    forceAnalyze,
    history,
    historyLoading,
    historyError,
    loadHistory,
    lastLoggedMeal,
    handleAnalyze,
    handleSaveReviewedMeal,
    addManualDraft,
    handleUpdateFoodLog,
    applyReviewedItems,
    clearResult,
    handleDeleteMeal,
    estimateFoodDensity,
  } = useNutritionTracker(userId);

  const [preview, setPreview] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [manualForm, setManualForm] = useState(EMPTY_FORM);
  const [manualError, setManualError] = useState("");
  const [densityError, setDensityError] = useState("");
  const [isEstimating, setIsEstimating] = useState(false);
  const [showManual, setShowManual] = useState(false);
  // Meal Review & Adjustment ("Meal UI and Flow"): every way of logging —
  // camera, upload, manual entry — and every diary edit goes through one
  // modal: Review & Adjust → Nutritional Estimate → Log Meal. `review` is the
  // open session; its key remounts the modal so each session starts fresh.
  const [review, setReview] = useState(null);
  const [editingLog, setEditingLog] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => toLocalKey(new Date()));
  const [showScanner, setShowScanner] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const fileRef = useRef(null);
  const manualRef = useRef(null);
  // Auto-estimate bookkeeping: a token invalidates stale responses, and the
  // attempt key stops us re-asking the AI for the same food on every render.
  const estimateTokenRef = useRef(0);
  const estimateAttemptRef = useRef("");
  // Aborts the in-flight density request so a half-typed name never reaches
  // (or reports an error from) the AI endpoint.
  const estimateAbortRef = useRef(null);
  const today = toLocalKey(new Date());

  const openReview = useCallback((session) => {
    setReview((prev) => ({ ...session, key: (prev?.key || 0) + 1, open: true }));
  }, []);
  const closeReview = useCallback(() => {
    setReview((prev) => (prev ? { ...prev, open: false } : prev));
  }, []);

  // A finished photo analysis opens the review at once (nothing is logged
  // until "Log Meal"); a cleared or saved result closes it. Adjusting state
  // while rendering, not in an effect, avoids a second render pass.
  const [seenResult, setSeenResult] = useState(result);
  if (seenResult !== result) {
    setSeenResult(result);
    if (!result && review?.open && review.mode !== "edit") closeReview();
    else if (result && !seenResult && result.entryMethod !== "manual" && result.items?.length) {
      openReview({ mode: "photo", initialKey: null, defaultSlot: undefined });
    }
  }

  const openManualFor = useCallback((mealType) => {
    if (mealType) {
      setManualForm((current) => ({ ...current, mealType }));
    }
    setManualError("");
    setDensityError("");
    setEditingLog(null);
    setShowManual(true);
    window.setTimeout(() => {
      manualRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      document.getElementById("meal-name-input")?.focus({ preventScroll: true });
    }, 80);
  }, []);

  // ── Gram-based manual entry ─────────────────────────────────────────────
  // Weight drives macros whenever a density is known (catalog serving weight
  // or an AI per-100 g estimate). Explicit macro edits win until the weight or
  // the chosen food changes again, matching the scan editor's correction rules.
  const cancelEstimate = useCallback(() => {
    estimateTokenRef.current += 1;
    // Allow a retry if the same food name is typed again later.
    estimateAttemptRef.current = "";
    // Drop the request in flight: its answer is for a name the user has
    // already changed (or macros they now enter by hand).
    try {
      estimateAbortRef.current?.abort();
    } catch {
      /* noop */
    }
    estimateAbortRef.current = null;
    setIsEstimating(false);
  }, []);

  // Catalog first (exact name match), then the cached AI density estimate.
  const lookupFoodDensity = useCallback(
    async (name, signal) => {
      try {
        const catalog = await apiGet(
          `/api/food-logs/food-catalog?q=${encodeURIComponent(name)}&limit=8`,
          signal ? { signal } : undefined,
        );
        const items = Array.isArray(catalog?.items) ? catalog.items : [];
        const wanted = name.toLowerCase();
        const exact = items.find(
          (item) =>
            item?.per100 && String(item.name || "").trim().toLowerCase() === wanted,
        );
        if (exact) {
          return {
            per100: exact.per100,
            source: "catalog",
            servingLabel: exact.serving_label || "",
            servingGrams:
              Number(exact.serving_grams) > 0 ? Number(exact.serving_grams) : null,
          };
        }
      } catch (err) {
        // A cancelled lookup must cancel the estimate below too, not fall
        // through to the AI with a dead signal.
        if (signal?.aborted) throw err;
        // Catalog is an optimization — fall through to the AI estimate.
      }
      const data = await estimateFoodDensity(name, signal);
      return {
        per100: data?.per100 || null,
        source: data?.cached ? "cache" : "ai",
        servingLabel: "",
        servingGrams: null,
      };
    },
    [estimateFoodDensity],
  );

  const applyWeight = useCallback((value) => {
    setDensityError("");
    setManualForm((current) => {
      if (!current.per100) return { ...current, grams: value };
      const scaled = scaleFromPer100(current.per100, value);
      if (!scaled) {
        // Empty / 0 / invalid weight: clear computed macros so a stale portion
        // can never be saved by accident.
        return {
          ...current,
          grams: value,
          calories: "",
          protein: "",
          carbs: "",
          fat: "",
          sugar: "",
          sodium: "",
          macroOverride: false,
        };
      }
      return {
        ...current,
        grams: value,
        calories: toInputValue(scaled.calories),
        protein: toInputValue(scaled.protein),
        carbs: toInputValue(scaled.carbs),
        fat: toInputValue(scaled.fat),
        sugar: scaled.sugar != null ? toInputValue(scaled.sugar) : "",
        sodium: scaled.sodium != null ? toInputValue(scaled.sodium) : "",
        macroOverride: false,
      };
    });
  }, []);

  // A hand-typed name invalidates a picked food's density — never attach
  // banana macros to a renamed dish. Manually edited macros are kept; otherwise
  // the new name is auto-estimated again once a weight is present.
  const updateManualName = useCallback(
    (value) => {
      cancelEstimate();
      setDensityError("");
      setManualForm((current) => ({
        ...current,
        name: value,
        per100: null,
        food: null,
        sugar: "",
        sodium: "",
        servingLabel: "",
        servingGrams: null,
        densitySource: "",
      }));
    },
    [cancelEstimate],
  );

  const applyCatalogPick = useCallback(
    (item) => {
      cancelEstimate();
      setDensityError("");
      setManualForm((current) => {
        const per100 = item?.per100 || null;
        const scaled = per100 ? scaleFromPer100(per100, current.grams) : null;
        const base = {
          ...current,
          name: item?.name || current.name,
          per100,
          food: item || null,
          servingLabel: item?.serving_label || "",
          servingGrams: Number(item?.serving_grams) > 0 ? Number(item.serving_grams) : null,
          densitySource: per100 ? "catalog" : "",
          // A row without per-100 g data can only provide its reference serving
          // values — treat those as manual so auto-estimate cannot overwrite.
          macroOverride: !per100,
        };
        if (scaled) {
          return {
            ...base,
            calories: toInputValue(scaled.calories),
            protein: toInputValue(scaled.protein),
            carbs: toInputValue(scaled.carbs),
            fat: toInputValue(scaled.fat),
            sugar: scaled.sugar != null ? toInputValue(scaled.sugar) : "",
            sodium: scaled.sodium != null ? toInputValue(scaled.sodium) : "",
          };
        }
        // No weight yet (or the row has no gram reference): show the reference
        // serving values as before. The weight field stays editable either way.
        return {
          ...base,
          calories: toInputValue(item?.calories),
          protein: toInputValue(item?.protein),
          carbs: toInputValue(item?.carbs),
          fat: toInputValue(item?.fat),
          sugar: item?.sugar != null ? toInputValue(item.sugar) : "",
          sodium: item?.sodium != null ? toInputValue(item.sodium) : "",
        };
      });
    },
    [cancelEstimate],
  );

  const updateManualMacro = useCallback(
    (key, value) => {
      // Typing a macro means "I'll enter this myself" — stop any auto estimate.
      cancelEstimate();
      setDensityError("");
      setManualForm((current) => {
        const next = { ...current, [key]: value, macroOverride: true,
          calorieOverride: key === "calories" ? value !== "" : Boolean(current.calorieOverride && current.macroOverride) };
        if (key !== "calories" && !next.calorieOverride) {
          // Keep kcal honest with the edited macros (same rule as the scan editor).
          next.calories = toInputValue(
            kcalFromMacros({
              protein: key === "protein" ? value : current.protein,
              carbs: key === "carbs" ? value : current.carbs,
              fat: key === "fat" ? value : current.fat,
            }),
          );
        }
        return next;
      });
    },
    [cancelEstimate],
  );

  const recalculateFromWeight = useCallback(() => {
    setDensityError("");
    setManualForm((current) => {
      const scaled = scaleFromPer100(current.per100, current.grams);
      if (!scaled) return current;
      return {
        ...current,
        calories: toInputValue(scaled.calories),
        protein: toInputValue(scaled.protein),
        carbs: toInputValue(scaled.carbs),
        fat: toInputValue(scaled.fat),
        macroOverride: false,
      };
    });
  }, []);

  // Weight alone cannot produce macros: as soon as the form has a food name and
  // a valid weight, fetch the per-100 g density (catalog first, then the cached
  // AI estimate) and scale it to the portion. Debounced so typing "150" does
  // not fire three estimates; manual macro edits cancel it.
  useEffect(() => {
    if (!showManual || isEstimating) return undefined;
    const name = manualForm.name.trim();
    const grams = normalizeGrams(manualForm.grams);
    if (name.length < 2 || !grams) return undefined;
    if (manualForm.per100 || manualForm.macroOverride) return undefined;

    const attemptKey = name.toLowerCase();
    if (estimateAttemptRef.current === attemptKey) return undefined;

    const timer = window.setTimeout(async () => {
      estimateAttemptRef.current = attemptKey;
      const token = ++estimateTokenRef.current;
      const controller = new AbortController();
      estimateAbortRef.current = controller;
      setIsEstimating(true);
      setDensityError("");
      try {
        const density = await lookupFoodDensity(name, controller.signal);
        if (controller.signal.aborted) return;
        if (!density?.per100) throw new Error("No nutrition estimate was returned.");
        if (token !== estimateTokenRef.current) return;
        setManualForm((current) => {
          // The name changed while the request was in flight — ignore it.
          if (current.name.trim().toLowerCase() !== attemptKey) return current;
          // The user typed a macro themselves — keep their values.
          if (current.macroOverride) return current;
          const base = {
            ...current,
            per100: density.per100,
            servingLabel: density.servingLabel || "",
            servingGrams: density.servingGrams || null,
            densitySource: density.source || "",
            macroOverride: false,
          };
          const scaled = scaleFromPer100(density.per100, current.grams);
          if (!scaled) {
            // No usable weight right now — keep the density so the next weight
            // entry scales instantly instead of re-asking the AI.
            return { ...base, calories: "", protein: "", carbs: "", fat: "" };
          }
          return {
            ...base,
            calories: toInputValue(scaled.calories),
            protein: toInputValue(scaled.protein),
            carbs: toInputValue(scaled.carbs),
            fat: toInputValue(scaled.fat),
          };
        });
      } catch (err) {
        // Cancelled on purpose (name edited, macros typed, form closed) — the
        // API's 4xx for that stale name is not something to report.
        if (controller.signal.aborted || err?.code === "ABORTED") return;
        if (token !== estimateTokenRef.current) return;
        setDensityError(
          userMessage(err, "Could not estimate nutrition for that food. Enter the values manually."),
        );
      } finally {
        if (estimateAbortRef.current === controller) estimateAbortRef.current = null;
        if (!controller.signal.aborted && token === estimateTokenRef.current) setIsEstimating(false);
      }
    }, 800);

    return () => window.clearTimeout(timer);
  }, [
    showManual,
    isEstimating,
    manualForm.name,
    manualForm.grams,
    manualForm.per100,
    manualForm.macroOverride,
    lookupFoodDensity,
  ]);

  // Closing / resetting the form invalidates any in-flight estimate so a late
  // response can never repopulate the next meal.
  useEffect(() => {
    if (showManual) return;
    estimateAttemptRef.current = "";
    estimateTokenRef.current += 1;
    try {
      estimateAbortRef.current?.abort();
    } catch {
      /* noop */
    }
    estimateAbortRef.current = null;
    setIsEstimating(false);
  }, [showManual]);

  // Leaving the page also drops any estimate still in flight.
  useEffect(
    () => () => {
      try {
        estimateAbortRef.current?.abort();
      } catch {
        /* noop */
      }
    },
    [],
  );

  // Deep links from Quick Log: ?scan=1 opens the camera, ?manual=1 opens the
  // manual form. Consumed once so back-nav doesn't retrigger.
  useEffect(() => {
    if (searchParams.get("scan") === "1") {
      setShowScanner(true);
      searchParams.delete("scan");
      setSearchParams(searchParams, { replace: true });
    } else if (searchParams.get("manual") === "1") {
      openManualFor();
      searchParams.delete("manual");
      setSearchParams(searchParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real goals: nutrient-goals API + active goal dailyKcal (fall back to constants offline).
  // Shared cached queries: the active goal is the same request MacroCoachCard
  // makes (deduped), and a revisit shows the real targets instantly.
  const nutrientGoalsQuery = useQuery({
    queryKey: qk.nutrientGoals(userId),
    queryFn: queryFns.nutrientGoals(userId),
    enabled: Boolean(userId),
    ...swr,
  });
  const { goal: activeGoal, initialLoading: activeGoalLoading } = useActiveGoal(userId);
  // Exercise burned on the selected day (workouts + runs + manual logs) —
  // the same figure the Dashboard adds back, so both screens agree.
  const burnQuery = useQuery({
    queryKey: ['dayBurn', userId, selectedDate],
    queryFn: () => apiGet(`/api/dashboard/calendar/${selectedDate}`),
    enabled: Boolean(userId),
    select: (d) => ({
      burned: Number(d?.activity?.caloriesBurned) || 0,
      credited: Number(d?.activity?.burn?.credited ?? d?.activity?.caloriesBurned) || 0,
    }),
    ...swr,
  });
  const caloriesBurnedOnDay = burnQuery.data?.burned || 0;
  const caloriesCreditedOnDay = burnQuery.data?.credited || 0;
  // Like the old Promise.all: only switch off the fallbacks once BOTH requests
  // have settled (success or failure), so targets never flicker between sources.
  const goalsSettled = !nutrientGoalsQuery.isLoading && !activeGoalLoading;
  const { calorieGoal, macroTargets, goalType } = useMemo(() => {
    if (!goalsSettled) {
      return { calorieGoal: FALLBACK_CALORIE_GOAL, macroTargets: FALLBACK_MACRO_TARGETS, goalType: null };
    }
    const goals = nutrientGoalsQuery.data?.goals || [];
    const find = (key) => {
      const goal = goals.find((entry) => entry.nutrient === key);
      return goal?.target_value != null ? Number(goal.target_value) : null;
    };
    const kcal = find("CALORIES") ?? activeGoal?.dailyKcal ?? FALLBACK_CALORIE_GOAL;
    return {
      calorieGoal: Number(kcal) || FALLBACK_CALORIE_GOAL,
      goalType: activeGoal?.goalType || null,
      macroTargets: {
        protein: find("PROTEIN") ?? activeGoal?.proteinG ?? FALLBACK_MACRO_TARGETS.protein,
        carbs: find("CARBOHYDRATES") ?? activeGoal?.carbsG ?? FALLBACK_MACRO_TARGETS.carbs,
        fat: find("FAT") ?? activeGoal?.fatG ?? FALLBACK_MACRO_TARGETS.fat,
      },
    };
  }, [goalsSettled, nutrientGoalsQuery.data, activeGoal]);

  // Single pass over history for the selected day.
  const dayStats = useMemo(() => {
    const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    const items = [];
    for (const entry of history) {
      if (!(entry.logged_at || "").startsWith(selectedDate)) continue;
      items.push(entry);
      totals.calories += Number(entry.calories) || 0;
      totals.protein += Number(entry.protein) || 0;
      totals.carbs += Number(entry.carbs) || 0;
      totals.fat += Number(entry.fat) || 0;
    }
    return { items, ...totals };
  }, [history, selectedDate]);

  const dayHistory = dayStats.items;
  const caloriesToday = dayStats.calories;
  const proteinToday = dayStats.protein;
  const carbsToday = dayStats.carbs;
  const fatToday = dayStats.fat;

  // Diary grouping: Breakfast → Lunch → Dinner → Snack, plus Other for legacy
  // rows. Empty core slots stay visible so every meal can be added from the diary.
  const mealGroups = useMemo(() => {
    const order = [...MEAL_TYPES, "Other"];
    const grouped = new Map(order.map((type) => [type, []]));
    for (const entry of dayHistory) {
      const normalized = String(entry.meal_type || entry.serving || "").trim().toLowerCase();
      const match = MEAL_TYPES.find((type) => type.toLowerCase() === normalized) || "Other";
      grouped.get(match).push(entry);
    }
    return order
      .map((type) => {
        const items = grouped.get(type);
        return {
          type,
          items,
          kcal: items.reduce((total, entry) => total + Number(entry.calories || 0), 0),
        };
      })
      .filter((group) => group.type !== "Other" || group.items.length > 0);
  }, [dayHistory]);

  const dateLabel = useMemo(() => {
    if (selectedDate === today) return "Today";
    const [year, month, day] = selectedDate.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }, [selectedDate, today]);

  const onFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    handleFile(file);
  };

  // Gallery picker and drag-and-drop on the Photo-to-Macro card.
  const handleFile = (file) => {
    if (!file || isAnalyzing || isLogging) return;
    if (file.type && !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = async () => {
      setPreview(reader.result);
      setEditingLog(null);
      // Same measurements as the live camera. null = the browser can't decode it (e.g. HEIC):
      // let the server decide. Only SEVERE problems stop the upload; "Use anyway" overrides.
      const verdict = await assessFile(file);
      if (verdict?.state === 'unsuitable') {
        rejectImage(reader.result, verdict.message);
        return;
      }
      handleAnalyze(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const onScanCapture = (dataUrl) => {
    setShowScanner(false);
    if (!dataUrl) return;
    setPreview(dataUrl);
    setEditingLog(null);
    handleAnalyze(dataUrl);
  };

  const handleManualSave = async () => {
    if (!manualForm.name.trim()) {
      setManualError("Meal name is required");
      return;
    }
    const grams = normalizeGrams(manualForm.grams);
    const toNum = (value) => {
      const n = Number(value);
      return Number.isFinite(n) && n > 0 ? n : 0;
    };
    setManualError("");
    // Same review sheet as a scan: the typed dish becomes one item, and the
    // user can still pick the cooking method, oil and extras before saving.
    const key = addManualDraft({
      food_name: manualForm.name.trim(),
      // Diary shows the portion; `grams` keeps it queryable for stats.
      serving: grams ? `${toInputValue(grams)} g` : "",
      grams: grams || null,
      calories: toNum(manualForm.calories),
      protein: toNum(manualForm.protein),
      carbs: toNum(manualForm.carbs),
      fat: toNum(manualForm.fat),
      sugar: manualForm.sugar === "" || manualForm.sugar == null ? null : toNum(manualForm.sugar),
      sodium: manualForm.sodium === "" || manualForm.sodium == null ? null : toNum(manualForm.sodium),
      // Catalog / AI density the values were scaled from (unless hand-edited),
      // kept as the item's nutrition reference.
      per100: manualForm.per100 || null,
      densitySource: manualForm.densitySource || "",
      macroOverride: Boolean(manualForm.macroOverride),
    });
    setManualForm(EMPTY_FORM);
    setShowManual(false);
    setDensityError("");
    setEditingLog(null);
    // Nothing is logged yet: the same Review & Adjust modal as a photo opens
    // on the typed food, in the slot picked in the form.
    // (Added to a pending photo scan, the meal stays a photo meal.)
    openReview({
      mode: result && result.entryMethod !== "manual" ? "photo" : "manual",
      initialKey: key || null,
      defaultSlot: manualForm.mealType || undefined,
    });
  };

  // Diary pencil: the logged item reopens in the same modal (PUT on save).
  const openLogEditor = (item) => {
    setShowManual(false);
    setEditingLog(item);
    const slot = MEAL_SLOTS.find((s) => s.toLowerCase() === String(item.meal_type || "").toLowerCase());
    openReview({ mode: "edit", initialKey: null, defaultSlot: slot });
  };

  // Modal closed without logging: keep its edits on the pending result so
  // "Review & log" on the card reopens exactly where the user left off.
  const handleReviewClose = (items) => {
    if (review?.mode === "edit") setEditingLog(null);
    else applyReviewedItems(items);
    closeReview();
  };

  const handleReviewLog = async ({ items, mealType }) => {
    if (review?.mode === "edit") {
      if (!editingLog) return;
      const data = await handleUpdateFoodLog(editingLog.id, items[0], mealType);
      if (data) {
        closeReview();
        setEditingLog(null);
      }
      return;
    }
    const ok = await handleSaveReviewedMeal({
      mealType,
      entryMethod: result?.entryMethod === "manual" ? "manual" : "photo",
      items,
    });
    if (ok) {
      closeReview();
      setPreview(null);
    }
  };

  const discardResult = () => {
    clearResult();
    setPreview(null);
    closeReview();
  };

  const reviewItems = review
    ? review.mode === "edit"
      ? editingLog ? [{ ...editingLog, key: `log-${editingLog.id}`, selected: true, reviewed: true }] : []
      : result?.items || []
    : [];

  const onDeleteMeal = async (id) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await handleDeleteMeal(id);
    } finally {
      setDeletingId(null);
    }
  };

  const toggleManual = () => {
    if (showManual) {
      setShowManual(false);
      setManualError("");
      setDensityError("");
      return;
    }
    openManualFor(manualForm.mealType);
  };

  return (
    <AppShell
      userId={userId}
      mobileTitle="Nutrition"
      contentClassName="app-container meal-tracker"
      bottomNav={
        <BottomNav
          variant="mealtracker"
          onManualLog={() => openManualFor(manualForm.mealType)}
        />
      }
    >
      <div className="mt-page">
        <PageHeader
          className="mt-page-head"
          eyebrow="Nutrition"
          title="Meal Tracker"
          description="Fuel your goals. Log meals, watch your macros and keep the day on target."
          actions={
            <TodayButton
              selectedDate={selectedDate}
              today={today}
              onDateChange={setSelectedDate}
            />
          }
        />

        <WeekStrip selectedDate={selectedDate} onDateChange={setSelectedDate} />

        <div className="mt-dashboard">
          <div className="mt-primary">
            <DailySummaryCard
              calories={caloriesToday}
              goal={calorieGoal}
              burned={caloriesBurnedOnDay}
              credited={caloriesCreditedOnDay}
              protein={proteinToday}
              proteinGoal={macroTargets.protein}
              carbs={carbsToday}
              carbsGoal={macroTargets.carbs}
              fat={fatToday}
              fatGoal={macroTargets.fat}
              dateLabel={dateLabel}
            />

            <MacroCards
              protein={proteinToday}
              proteinGoal={macroTargets.protein}
              carbs={carbsToday}
              carbsGoal={macroTargets.carbs}
              fat={fatToday}
              fatGoal={macroTargets.fat}
            />
  
            <MealDiary
              groups={mealGroups}
              loading={historyLoading}
              error={historyError}
              onRetry={loadHistory}
              onAdd={openManualFor}
              onDelete={onDeleteMeal}
              onEdit={openLogEditor}
              deletingId={deletingId}
              dateLabel={dateLabel}
              caloriesToday={caloriesToday}
              calorieGoal={calorieBudget(calorieGoal, caloriesCreditedOnDay)}
            />
          </div>

          <aside className="mt-rail" aria-label="Meal logging and nutrition insight">
            <QuickLogCard
              preview={preview}
              isAnalyzing={isAnalyzing}
              hasResult={Boolean(result?.items?.length)}
              pendingCount={result?.items?.filter((it) => it.selected).length || 0}
              scanError={scanError}
              onRetry={retryAnalyze}
              onForce={forceAnalyze}
              manualOpen={showManual}
              onCamera={() => setShowScanner(true)}
              onUpload={() => fileRef.current?.click()}
              onDropFile={handleFile}
              onManual={toggleManual}
              onReview={() =>
                openReview({
                  mode: result?.entryMethod === "manual" ? "manual" : "photo",
                  initialKey: null,
                  defaultSlot: undefined,
                })
              }
              onClear={discardResult}
            />

            {showManual && (
              <ManualMealForm
                form={manualForm}
                setForm={setManualForm}
                error={manualError}
                densityError={densityError}
                onClose={() => {
                  setShowManual(false);
                  setManualError("");
                  setDensityError("");
                }}
                onSave={handleManualSave}
                onCatalogPick={applyCatalogPick}
                onNameChange={updateManualName}
                onWeightChange={applyWeight}
                onMacroChange={updateManualMacro}
                onRecalculate={recalculateFromWeight}
                isLogging={isLogging}
                isAnalyzing={isAnalyzing}
                isEstimating={isEstimating}
                panelRef={manualRef}
              />
            )}

            <SugarSodiumCard
              entries={dayHistory}
              goalType={goalType}
              calories={caloriesToday}
              calorieGoal={calorieBudget(calorieGoal, caloriesCreditedOnDay)}
              protein={proteinToday}
              proteinGoal={macroTargets.protein}
              dateLabel={dateLabel}
            />

            <div className="mt-coach-slot">
              <MacroCoachCard userId={userId} lastMeal={lastLoggedMeal} />
            </div>
          </aside>
        </div>
      </div>

      {/* sr-only (not display:none): keeps the input tappable on mobile browsers */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*,.jpg,.jpeg,.jpe,.jfif,.png,.apng,.webp,.gif,.avif,.heic,.heif,.tif,.tiff,.bmp,.svg"
        className="sr-only"
        onChange={onFile}
      />

      {showScanner && (
        <CameraScanner onCapture={onScanCapture} onClose={() => setShowScanner(false)} />
      )}

      {review && (
        <MealReviewModal
          key={review.key}
          open={review.open}
          mode={review.mode}
          items={reviewItems}
          photo={review.mode === "edit" ? null : preview || result?.imageUrl || null}
          initialKey={review.initialKey}
          defaultSlot={review.defaultSlot}
          isLogging={isLogging}
          retryable={review.mode !== "edit" && Boolean(result?.retryable)}
          reliabilityNotes={review.mode === "edit" ? undefined : result?.reliabilityNotes}
          suggestion={review.mode === "edit" ? "" : result?.suggestion || ""}
          onClose={handleReviewClose}
          onLog={handleReviewLog}
          onRetake={discardResult}
          onEstimateDish={estimateFoodDensity}
        />
      )}
    </AppShell>
  );
}
