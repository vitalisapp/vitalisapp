# Photo-to-Macro accuracy evaluation

Measures how close the app's photo estimate is to what was **really** on the plate, using the
same pipeline the app uses (compress → vision AI → validation → retry → dish review).
Script: `backend/scripts/eval-filipino-scans.js` · scoring: `backend/scripts/lib/scanAccuracy.js`.
It never touches the database.

## 1. Collect meals (aim for 20–30)

- Mix: rice, ulam (adobo, menudo, sinigang…), fried food, soup, and countable food
  (lumpia, BBQ sticks, empanada, eggs) — include look-alike dishes.
- **Weigh each food on a kitchen scale before eating** (grams of the edible part, no plate,
  no bones if you will not eat them). Write down the piece count for countable food.
- Take the photo the way a user would in the app (one plate, good light, from above or 45°).
- Get the **real calories** for each food, one of:
  - `kcal` — from a nutrition label / published restaurant nutrition for that exact portion, or
  - `per100` + `grams` — per-100 g values from the FNRI Philippine Food Composition Table
    (PhilFCT, https://i.fnri.dost.gov.ph) for the same preparation (fried, boiled…); the script
    multiplies by the weighed grams.
- Write the source in `source` (e.g. `"label"`, `"FNRI PhilFCT 123"`), so it can be cited.

## 2. Fill in the manifest

Put the photos in this folder, then from `backend/`:

```
npm run eval:accuracy -- --init
```

This writes `manifest.json` with one entry per photo. Fill in every food (see
`manifest.example.json`):

| field | meaning |
|---|---|
| `name` | what the food really is |
| `aliases` | optional other names, helps matching (`["adobong manok"]`) |
| `grams` | weighed grams (needed for the weight check and for `per100`) |
| `pieces` | real piece count, for countable food |
| `kcal` (+ `protein`, `carbs`, `fat`) | real values for this portion, **or** |
| `per100` | real per-100 g values (`calories`, `protein`, `carbs`, `fat`) |
| `source` | where the real values come from |

List **every** food on the plate, including rice and sauces you ate.

## 3. Run it

```
npm run eval:accuracy                       # live AI calls: one or two per photo (uses quota)
npm run eval:accuracy -- --only adobo-1.jpg # one photo
npm run eval:accuracy -- --rescore ../testing-photo/filipino/report-<time>.json
                                            # re-score saved answers, NO AI calls
```

Needs the AI keys in `backend/.env`. Use `--rescore` after fixing a typo in the manifest or after
updating the reference table: the AI answers are saved in every report.

## 4. Read the result

Every run writes `report-<time>.json` (everything, incl. the AI answers) and `report-<time>.csv`
(one row per food, for Excel / the paper).

| figure | meaning |
|---|---|
| named correctly / in "Did you mean…" / missed | dish identification |
| wrong/missed and NOT flagged | wrong dishes the app did not warn about — should be 0 |
| Weight error | AI grams vs kitchen scale |
| kcal per meal / per food — AI only | what the user sees before the review step |
| user fixes the piece count | effect of correcting only the count in Review & Adjust |
| user enters the real weight | best case review: what is left is the AI's calorie-density error |
| reference per-100 g × AI weight | if the app used its reference table + the AI's weight |
| reference per-100 g × real weight | checks the reference table itself against the real values |

`±` = mean absolute % error, `median`, `bias` (+ means the app over-estimates on average),
`within ±20%` = how many foods/meals were within 20 % of the real value. What-ifs are compared
with "AI only" **on the same foods**. Entries in the old format (`"expected"` + `"grams"`) use the
app's own reference table as the "real" value; they are reported but left out of the accuracy
numbers.

The numbers are only as good as the weighing and the source values — keep the photos, the
manifest and the reports together as evidence.
