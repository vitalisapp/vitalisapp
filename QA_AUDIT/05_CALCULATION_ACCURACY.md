# 05 — Calculation and Data Accuracy Audit (Checklist + method)

## Instructions (from audit prompt)
For every important calculation: identify formula, inputs/units, independent expected result, compare, test boundaries, rounding, cross-page consistency, assumptions, and whether measured/calculated/estimated/AI-generated.

## Modules to audit (discover in code + verify)
- BMI (`/api/bmi`, services/controllers related to bmi)
- BMR/TDEE if implemented (check goals/plans/profile/onboarding logic)
- Calorie targets/recommendations
- Calories consumed (food logs aggregation)
- Calories burned (activities, workouts) — sources: estimated vs measured flags in DB (`activity_logs.calories_source`, `database.sql` snippet shows enum)
- Macros (protein/carbs/fat) — sums, goals
- Workout completion %, progress to goals
- Jogging distance/pace/speed from GPS or manual entry
- Sleep duration/analytics (if present)
- Weekly/monthly dashboard aggregations
- AI-generated numbers (must be labeled as estimates where appropriate)

## Files/services to inspect (initial targets)
- `backend/src/services/bmi.service.js`, `bmi.controller.js`
- `backend/src/services/goals.service.js`, `plans.service.js`, `progress.service.js`, `activity.service.js`, `workoutLogs.service.js`, `foodLogs.service.js`, `energy.service.js`, `dashboard.service.js`
- Frontend chart/summary components under `frontend/src/features/*` and pages (to confirm displayed values match API)

## What to record per calculation (template)
1. **Name**: e.g. BMI
2. **Location**: file:line (backend) + UI screen
3. **Formula (as implemented)**: …
4. **Inputs & units**: height cm/m? weight kg/lb? time seconds/minutes?
5. **Expected (manual calc)**: example test cases
6. **Actual**: API response + UI
7. **Rounding**: decimals, when applied
8. **Consistency**: same number on Dashboard vs Log vs Profile?
9. **Labeling**: presented as measurement vs estimate?
10. **Risks**: medical over-claim, unit confusion, timezone/date bucketing errors

## Known/observed hints from repo
- `activity_logs` has `calories_source` enum (`estimated`,`measured`) in schema dump — **good** that distinction exists; verify UI labels it.
- README mentions “macro coaching”, “estimated calories burned” in features — expect estimates; audit must flag misleading precision.

## Status
**UNTESTED (runtime calculations)** — requires running app with controlled test data and capturing API responses.