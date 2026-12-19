# Vitalis Formulas

Where the app's nutrition and exercise numbers come from.

Sources:
- `backend/src/utils/planEngine.js` (daily target and macros)
- `backend/src/utils/energyBurn.js` (exercise calories)
- `backend/src/utils/nutrition.js` (food portions)

---

## 1. Exercise calories (including ankle exercises)

There is no ankle-specific formula. Calories are a MET-based estimate (Compendium of Physical Activities). The MET value is picked by keywords in the exercise name.

```
kcal = (MET - 1) x difficultyFactor x weightKg x (seconds / 3600)
```

This is a NET burn, because the daily calorie target already includes resting burn.

### MET by keyword (first match wins)

| MET | Keywords |
|---|---|
| 11.0 | jump rope, skipping |
| 9.8 | run, sprint |
| 8.0 | hiit, tabata, circuit, burpee, mountain climber, box jump, jumping, stair, crossfit |
| 7.8 | boxing, kickbox, mma, martial, muay |
| 7.5 | cycling, bike, ride, spin |
| 7.0 | jog, swim, rowing, soccer, football, hike |
| 6.5 | basketball, tennis, badminton, volleyball |
| 6.0 | deadlift, clean, snatch, thruster, kettlebell |
| 5.0 | strength, weight, lift, barbell, dumbbell, bench, press, curl, row, pull up, chin up, dip, dance, elliptical, aerobic |
| 4.0 | squat, lunge, push up, sit up, crunch, calf, raise, bridge, thrust, tricep, calisthenic, bodyweight |
| 3.8 | plank, wall sit, hold |
| 3.5 | walk |
| 3.0 | pilates, mobility, tai chi |
| 2.5 | yoga, stretch, cooldown, warm |
| 4.5 | default (no keyword matched) |

Ankle examples:
- "Ankle Circles" matches no keyword, so MET = 4.5 (default).
- "Ankle Mobility" matches `mobility`, so MET = 3.0.

### Difficulty factor (post-workout rating 1-5)

| Rating | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Factor | 0.85 | 0.92 | 1.0 | 1.1 | 1.2 |

### Limits
- Weight defaults to 70 kg if missing or outside 30-300 kg.
- Session time is capped at 6 hours.
- Session burn is capped at 3000 kcal.

### Example (70 kg, 10 min, rating 3)
- Ankle Circles: (4.5 - 1) x 1 x 70 x (600/3600) = 40.8, so **41 kcal**
- Ankle Mobility: (3.0 - 1) x 1 x 70 x (600/3600) = 23.3, so **23 kcal**

### GPS / manual activities (walk, run, ride)
MET is chosen from average speed (`km/h = km / hours`):

| Max km/h | 3.2 | 4.0 | 4.8 | 5.6 | 6.5 | 8.0 | 8.4 | 9.7 | 10.8 | 11.3 | 12.1 | 12.9 | 13.8 | 14.5 | 16.1 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| MET | 2.8 | 3.0 | 3.5 | 4.3 | 5.0 | 8.3 | 9.0 | 9.8 | 10.5 | 11.0 | 11.5 | 11.8 | 12.3 | 12.8 | 14.5 | 16.0 |

- Above 25 km/h counts as cycling, MET 8.0.
- Time with no distance uses MET 4.5.
- Formula: `kcal = (MET - 1) x weightKg x hours` (no difficulty factor).

### Eat-back (burn added to the day's budget)

```
credited kcal = burned kcal x eatBackFactor(goal)
```

| Goal | Factor |
|---|---|
| Lose weight | 0.5 |
| Maintain weight | 0.75 |
| Gain weight | 1.0 |
| Build muscle | 1.0 |
| Performance | 1.0 |
| No goal | 0.75 |

---

## 2. Daily calorie and macro target (Mifflin-St Jeor)

```
BMI  = kg / (m)^2
BMR  = 10*kg + 6.25*cm - 5*age + 5      (male)
BMR  = 10*kg + 6.25*cm - 5*age - 161    (female)
BMR  = average of male and female        (sex unknown)
TDEE = BMR x activity factor
```

### Activity factors

| Level | Factor |
|---|---|
| Sedentary | 1.2 |
| Lightly active | 1.375 |
| Moderately active | 1.55 |
| Very active | 1.725 |
| Highly active | 1.9 |

### Daily kcal = TDEE + goal adjustment

| Goal | Slow | Gradual | Moderate | Faster | Aggressive | Default |
|---|---|---|---|---|---|---|
| Lose weight | -250 | -300 | -500 | -750 | -750 | -500 |
| Gain weight | +125 | +250 | +400 | +250 | +400 | +250 |

- Build muscle: +200
- Performance: +100
- Maintain weight: +0
- Recomposition (lose weight and build muscle): deficit of at most 300 kcal
- Floor: never below 1500 kcal (male or unknown sex) or 1200 kcal (female)

### Macros

```
protein = proteinPerKg x weightKg
fat     = (dailyKcal x 0.25) / 9
carbs   = (dailyKcal - protein x 4 - fat x 9) / 4
```

| Goal | Protein g/kg |
|---|---|
| Lose weight | 2.0 |
| Maintain weight | 1.6 |
| Gain weight | 1.8 |
| Build muscle | 2.2 |
| Performance | 1.8 |
| Recomposition | 2.2 |

When there are extra goals, the highest protein value among them is used.

### Example
Male, 70 kg, 175 cm, age 25, moderately active, lose weight (moderate pace):
- BMR = 700 + 1093.75 - 125 + 5 = **1674**
- TDEE = 1674 x 1.55 = **2595**
- Daily kcal = 2595 - 500 = **2095**
- Protein = 2.0 x 70 = **140 g**
- Fat = 2095 x 0.25 / 9 = **58 g**
- Carbs = (2095 - 560 - 522) / 4 = **253 g**

---

## 3. Food logging

Foods are stored per 100 g and scaled to the portion you enter.

```
per100  = value x (100 / serving_grams)       (from a catalog serving)
portion = per100 x (grams / 100)
kcal    = 4*protein + 4*carbs + 9*fat         (Atwater, used when macros are edited by hand)
```

Example: chicken at 165 kcal and 31 g protein per 100 g, eaten as 150 g:
- kcal = 165 x 1.5 = 247.5, so **248 kcal**
- protein = 31 x 1.5 = **46.5 g**

### Limits and rounding
- Max 900 kcal per 100 g
- Max 100 g per macro per 100 g
- Max 10,000 g per portion
- Calories round to whole numbers. Macros round to 1 decimal.
