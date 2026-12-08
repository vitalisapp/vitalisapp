# Graph Report - vitalisapp  (2026-12-08)

## Corpus Check
- 977 files · ~1,277,502 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 4667 nodes · 11419 edges · 209 communities (194 shown, 15 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 987 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `be3db4fa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validation-schemas.test.js
- repositories-batch1.test.js
- env
- escapeHtml
- gemini.js
- backend/tests/unit/progression.test.js
- Log.jsx
- auth-api.test.js
- backend/package.json
- warmupRecommender.js
- Landing.jsx
- AdminOverview.jsx
- compat
- main.jsx
- client
- AppRoutes.jsx
- react-router-dom
- progress.service.js
- auth.controller.js
- auth.service.js
- vite.config.js
- ai.service.js
- foodLogs.service.js
- Register.jsx
- AppError
- devDependencies
- Profile.jsx
- project.yml
- frontend/package.json
- forgotpassword.service.js
- progressOverview.js
- ref_node_assert
- progression.service.js
- coachEngine.js
- goals.service.js
- activity.service.js
- filipinoDishes.js
- plans.controller.js
- 02 — System Inventory (Phase 1)
- adminMonitoring.service.js
- upload.js
- callGeminiWithFallback
- foodLogs.routes.js
- scanReview.js
- workoutRecommender.js
- routes/index.js
- createNotificationSound
- AdminMonitoring.jsx
- DayTracker.jsx
- useAuth
- piece-count.test.js
- WorkoutLogRepo.js
- app.js
- phoneVerification.service.js
- progress.controller.js
- formChecks.test.js
- compilerOptions
- package.json
- WorkoutSetRepo.js
- common.schema.js
- trainingPrefs.service.js
- copy-plan-frames.mjs
- scripts
- Onboarding.jsx
- migrations.test.js
- messenger.controller.js
- repositories-workouts.test.js
- ScanResult.jsx
- allergies.service.js
- planEngine.js
- taskNotifications.js
- ChangeGoalModal.jsx
- tabTitle.js
- Vitalis
- compilerOptions
- generate-email-assets.js
- UserRepo.js
- notification.controller.js
- reminder.service.js
- messenger.service.js
- ref_path
- food-traits.test.js
- ForgotPasswordModal.jsx
- email.service.js
- build-database-sql.js
- AdminShell.jsx
- endpoint-inventory.test.js
- errors.js
- progressInsights.js
- account-validation.test.js
- settings.routes.js
- password-policy.test.js
- Notifications.jsx
- goal-personalization.test.js
- energy.service.js
- sms.service.js
- generate-endpoint-manifest.js
- accessGroups.service.js
- security.controller.js
- bmi.js
- workoutLogs.service.js
- HistoryTab.jsx
- run-tests.js
- MessengerPanel.jsx
- LegalModals.jsx
- controllers/README.md
- CameraWorkout.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- MealTrackerQuickLog.jsx
- react
- goalSelection.js
- goal-activity-carry.test.js
- backend/.prettierrc.json
- Dashboard.jsx
- MacroCoachCard.jsx
- mapAdapter.js
- macro-coach.test.js
- Dashboard Redesign — Visual Specification (References A & B)
- scripts
- Vitalis Frontend
- WebcamFeed.jsx
- .prettierrc.json
- lib/progression.js
- MealTracker.jsx
- NotificationRepo.js
- reminderScheduler.js
- useToastStore
- apiPost
- notificationSound.test.js
- 13 — Defense Readiness Report (updated 2026-12-07)
- notificationNavigation.js
- Verification email delivery status
- error-codes.test.js
- c_users_user_downloads_vitalisapp_backend_src_utils_errors_apperror
- admin.service.js
- Icon
- clientDateFromQuery
- rateLimits.js
- meal-notification.test.js
- push.service.js
- coach.routes.js
- exportTable.js
- email-verification.test.js
- lib/avatar.js
- public.service.js
- check-syntax.js
- StreakJourney.jsx
- PersonalizationSection.jsx
- ActivityMap.jsx
- utils/progression.js
- tsconfig.typecheck.json
- vercel.json
- Topbar.jsx
- buildSampleDataset
- Database Migrations — Vitalis (Prisma Migrate)
- fuzzy-name.test.js
- plans-personal.test.js
- Seed questions (from static analysis so far)
- filipino/README.md
- _helpers.js
- email-delivery.test.js
- workoutGuide.js
- RoutinePlayer.jsx
- validation-middleware.test.js
- lib/fuzzyName.js
- sql-quotes.test.js
- RightPanel.jsx
- reminderRules.js
- useProfileWarnings.js
- ref_fs
- 05 — Calculation and Data Accuracy Audit (Checklist + method)
- BmiRecordRepo.js
- security.test.js
- notification.service.js
- 12 — Prioritized Fix Plan (Template)
- verify-demo-sql.js
- validate.js
- utils/nutrition.js
- Explore.jsx
- 03 — Functional Test Results
- notificationPrefs.service.js
- foodInfo.test.js
- Notifications and Web Push
- useNutritionTracker.js
- useUrlFilters
- config/db.js
- MealTrackerDiary.jsx
- pushNotification.controller.js
- 01 — Executive Summary (Draft)
- Frontend Architecture — Vitalis
- feedback.routes.js
- 08 — Database Integrity and ACID (Analysis plan)
- forgotpassword.routes.js
- 09 — UI/UX and Performance (Checklist)
- 10 — PWA, Notifications, Reliability (Checklist)
- TrainingPrefsSheet.jsx
- react
- usePartOfDay.js
- useExerciseGuide.js

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 246 edges
2. `react` - 165 edges
3. `client()` - 141 edges
4. `AppError` - 91 edges
5. `apiPost()` - 81 edges
6. `apiGet()` - 80 edges
7. `useAuth()` - 77 edges
8. `apiFetch()` - 57 edges
9. `react-router-dom` - 52 edges
10. `Modal()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `7) Notable route groups (non-exhaustive, from `routes/index.js`)` --references--> `requireMember()`  [INFERRED]
  QA_AUDIT/02_SYSTEM_INVENTORY.md → backend/src/middleware/verifyUser.js
- `Q3` --references--> `verifyUser()`  [INFERRED]
  QA_AUDIT/11_PANELIST_QUESTIONS_AND_ANSWERS.md → backend/src/middleware/verifyUser.js
- `Camera & pose estimation (from repo signals)` --references--> `CameraWorkout()`  [INFERRED]
  QA_AUDIT/06_AI_AND_CAMERA_AUDIT.md → frontend/src/features/user/CameraWorkout/pages/CameraWorkout.jsx
- `Observations (confirmed from code)` --references--> `aiLimiter()`  [INFERRED]
  QA_AUDIT/04_BUSINESS_LOGIC_AND_EDGE_CASES.md → backend/src/middleware/rateLimits.js
- `Observations (confirmed from code)` --references--> `loginLimiter()`  [INFERRED]
  QA_AUDIT/04_BUSINESS_LOGIC_AND_EDGE_CASES.md → backend/src/middleware/rateLimits.js

## Import Cycles
- None detected.

## Communities (209 total, 15 thin omitted)

### Community 0 - "validation-schemas.test.js"
Cohesion: 0.07
Nodes (19): postIdParams, roleSchema, statusSchema, userIdParams, createFoodLogSchema, mealParams, userParams, userParams (+11 more)

### Community 1 - "repositories-batch1.test.js"
Cohesion: 0.15
Nodes (8): deleteOwned(), latestDay(), listForUser(), COLUMNS, findByUserId(), upsert(), assert, { describe, it, before, after }

### Community 2 - "env"
Cohesion: 0.05
Nodes (40): run, DB_HOST, DB_NAME, DB_PASS, DB_POOL_MAX, DB_PORT, DB_SSL, DB_TEST_NAME (+32 more)

### Community 3 - "escapeHtml"
Cohesion: 0.08
Nodes (32): renderKeyValueTable(), emojiTile(), featureCell(), renderFeatureGrid(), renderSteps(), renderCode(), renderIconCallout(), renderPanel() (+24 more)

### Community 4 - "gemini.js"
Cohesion: 0.06
Nodes (53): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, anchorExpected(), backoffSleep(), BREADED_FOOD_KEYWORDS (+45 more)

### Community 5 - "backend/tests/unit/progression.test.js"
Cohesion: 0.11
Nodes (10): assert, { describe, it }, iso(), level1User, level2User, READY_L2, READY_L3, REPOS (+2 more)

### Community 6 - "Log.jsx"
Cohesion: 0.07
Nodes (55): API_BASE_URL, YearlyBmi(), downloadTextFile(), ExportTab(), BUCKET_CAPTION, BUCKET_WORD, FALLBACK_PALETTE, fmtAxis() (+47 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (31): app, bcrypt, jwt, registered, request, app, request, app (+23 more)

### Community 8 - "backend/package.json"
Cohesion: 0.05
Nodes (55): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, dotenv@^17.4.0, express@^5.2.1, express-rate-limit@^7.4.1 (+47 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.11
Nodes (24): EXCLUSION_CATEGORIES, EXERCISES, COOLDOWN_MOVES, WARMUP_MOVES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS (+16 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "AdminOverview.jsx"
Cohesion: 0.11
Nodes (32): AdminCalendar(), DOW, MONTHS, monthStart(), sameDay(), AdminSmsPanel(), LEVEL, AdminUsageChart() (+24 more)

### Community 12 - "compat"
Cohesion: 0.11
Nodes (22): aggregateForUser(), deleteOwned(), DETAIL, findBest(), findById(), findOwnedBasic(), findOwnedDetail(), listBurnRows() (+14 more)

### Community 13 - "main.jsx"
Cohesion: 0.12
Nodes (16): @fontsource/bebas-neue@^5.3.0, @fontsource/inter@^5.2.8, material-symbols@^0.44.0, @react-oauth/google@^0.13.4, installGlobalButtonLoading(), installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload() (+8 more)

### Community 14 - "client"
Cohesion: 0.08
Nodes (39): add(), countForActivity(), exists(), givenBy(), remove(), findStatus(), recordStatus(), applyRecalibration() (+31 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.06
Nodes (55): App(), AppProviders(), AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent (+47 more)

### Community 16 - "react-router-dom"
Cohesion: 0.17
Nodes (16): AccountPageShell(), PageHeader(), ThemeToggle(), VARIANTS, ThemeContext, FAQS, HelpSupport(), URL_FILTERS (+8 more)

### Community 17 - "progress.service.js"
Cohesion: 0.10
Nodes (32): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+24 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.10
Nodes (23): verifySession(), getme(), getverifyEmail(), jwt, loginIpLimiter, notifyNewDevice(), postchangePassword(), postDeactivate() (+15 more)

### Community 19 - "auth.service.js"
Cohesion: 0.10
Nodes (34): bcrypt, changePassword(), checkRateLimit(), clearAttempts(), createVerificationToken(), crypto, deactivateAccount(), fetchGooglePicture() (+26 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.12
Nodes (25): safeParseAI(), aiSummary(), buildNutritionSection(), buildProjection(), buildRuleSummary(), coachTip(), dailySummary(), fitnessAnalysis() (+17 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.07
Nodes (19): stripDataUriPrefix(), buildFoodDensityPrompt(), isMissingTable(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview() (+11 more)

### Community 23 - "Register.jsx"
Cohesion: 0.12
Nodes (26): ENV_ERROR, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, getAccessCode(), readCode(), useAccessInvite() (+18 more)

### Community 24 - "AppError"
Cohesion: 0.10
Nodes (31): ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan(), deletePersonalPlan(), enroll() (+23 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.09
Nodes (34): WarningBadge(), activityLabel(), Toast(), VARIANTS, useAvatar(), GOAL_KEYS, prettyBio(), toE164Phone() (+26 more)

### Community 27 - "project.yml"
Cohesion: 0.08
Nodes (25): activation_command, activation_command_timeout, added_modes, agent_interface, default_modes, encoding, excluded_apis, excluded_tools (+17 more)

### Community 28 - "frontend/package.json"
Cohesion: 0.06
Nodes (42): browserslist, dependencies, @bryllim/workout-guide@^1.0.0, chart.js@^4.5.1, @fontsource/dm-sans@^5.3.0, @fontsource/manrope@^5.2.8, @fontsource/playfair-display@^5.3.0, @fontsource/poppins@^5.3.0 (+34 more)

### Community 29 - "forgotpassword.service.js"
Cohesion: 0.31
Nodes (9): sendPasswordResetOtpEmail(), checkOtpLock(), clearOtpFailures(), crypto, normEmail(), otpFailures, recordOtpFailure(), requestResetCode() (+1 more)

### Community 30 - "progressOverview.js"
Cohesion: 0.18
Nodes (22): addDays(), aggregateOverview(), buildBuckets(), chooseBucket(), diffDays(), endOfMonthISO(), findBucket(), fmtShort() (+14 more)

### Community 31 - "ref_node_assert"
Cohesion: 0.05
Nodes (30): assert, { describe, it }, assert, { describe, it }, plan, assert, { describe, it, beforeEach, afterEach }, assert (+22 more)

### Community 32 - "progression.service.js"
Cohesion: 0.17
Nodes (18): BY_KEY, CHALLENGES, getChallenge(), isMissingColumn(), isMissingSchema(), assertCanStartPlan(), challengeView(), collectStats() (+10 more)

### Community 33 - "coachEngine.js"
Cohesion: 0.16
Nodes (16): bcrypt, { createHash }, addDays(), buildWeek(), cleanTitle(), isoLocal(), parseIso(), proposeAdjust() (+8 more)

### Community 34 - "goals.service.js"
Cohesion: 0.15
Nodes (18): ACTIVITY_ALIASES, ACTIVITY_LEVELS, carriedBody(), computeProgress(), createGoal(), getActiveGoalRow(), getLatestBmiWeight(), GOAL_TYPES (+10 more)

### Community 35 - "activity.service.js"
Cohesion: 0.15
Nodes (17): downsampleRoute(), getActivityById(), getAllForUser(), getDetail(), getStats(), isPlausibleActivity(), paceFor(), resolveCalories() (+9 more)

### Community 36 - "filipinoDishes.js"
Cohesion: 0.16
Nodes (22): DIR, evaluate(), fs, main(), parse(), path, cleanName(), normalizedConfidence() (+14 more)

### Community 37 - "plans.controller.js"
Cohesion: 0.23
Nodes (11): deletePlanId(), getcontentPlanId(), getDayRoutine(), patchPlanId(), postActivate(), postAdjust(), postAutoFromGoal(), postCreate() (+3 more)

### Community 38 - "02 — System Inventory (Phase 1)"
Cohesion: 0.12
Nodes (13): 02 — System Inventory (Phase 1), 1) Repository layout (high level), 2) Backend runtime entrypoints, 4) Key environment variables (from `.env.example`, backend), 5) Frontend stack (from `frontend/package.json`), 6) Database (from `database.sql` header + Prisma presence), 7) Notable route groups (non-exhaustive, from `routes/index.js`), 8) Testing assets present (repo) (+5 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.08
Nodes (30): byAttention(), FLAG_GROUPS, fmt(), getEngagement(), getMonitoring(), getStatusMap(), getUserActivity(), latest() (+22 more)

### Community 40 - "upload.js"
Cohesion: 0.13
Nodes (23): postanalyzePic(), postUserId(), postUserIdSuggestPlan(), sendMealSummaryEmail(), ALLOWED_CATEGORIES, categoryDir(), compressAndStore(), compressBufferAndStore() (+15 more)

### Community 41 - "callGeminiWithFallback"
Cohesion: 0.13
Nodes (21): aiConfigured(), callGeminiWithFallback(), callOpenRouter(), withTimeout(), WORKOUT_TYPES, analyzePose(), getCoachingCue(), applyChoice() (+13 more)

### Community 42 - "foodLogs.routes.js"
Cohesion: 0.09
Nodes (16): express, read, router, analyzeUpload, express, mealUpload, router, write (+8 more)

### Community 43 - "scanReview.js"
Cohesion: 0.20
Nodes (19): formatAmount(), isPer100(), MAX_GRAMS, normalizeGrams(), round1(), roundKcal(), scaleFromPer100(), scalePortion() (+11 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.07
Nodes (26): norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS (+18 more)

### Community 45 - "routes/index.js"
Cohesion: 0.07
Nodes (40): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+32 more)

### Community 46 - "createNotificationSound"
Cohesion: 0.23
Nodes (19): createNotificationSound(), announceUnread(), arm(), disarm(), dispose(), drain(), enqueue(), flushQueue() (+11 more)

### Community 47 - "AdminMonitoring.jsx"
Cohesion: 0.13
Nodes (54): Badge(), ConfirmDialog(), Kpi(), MiniStat(), PageHero(), Pager(), Panel(), SearchField() (+46 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.18
Nodes (20): DayTracker(), mapPlanSchedule(), WEEKDAY_LETTERS, ExerciseFrame(), ExerciseGuideModal(), LEVEL, aliasIndex, matchExercise() (+12 more)

### Community 49 - "useAuth"
Cohesion: 0.08
Nodes (38): LANDING_MODULES, AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES (+30 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.24
Nodes (9): findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount(), assert (+1 more)

### Community 51 - "WorkoutLogRepo.js"
Cohesion: 0.07
Nodes (45): caloriesToday(), countForUser(), countOnDay(), deleteOwned(), distinctDaysAfter(), insert(), latestDay(), listPage() (+37 more)

### Community 52 - "app.js"
Cohesion: 0.10
Nodes (20): app, http, io, { Server }, cookieParser, cors, createApp(), express (+12 more)

### Community 53 - "phoneVerification.service.js"
Cohesion: 0.14
Nodes (22): cleanStr(), putupdate(), buildMessage(), crypto, hashValue(), safeEqualHex(), secondsUntil(), sendCode() (+14 more)

### Community 54 - "progress.controller.js"
Cohesion: 0.12
Nodes (3): getOverview(), getSummary(), wantsSample()

### Community 55 - "formChecks.test.js"
Cohesion: 0.19
Nodes (18): buildFormTracker(), pushupFrame(), squatFrame(), deg(), finite(), FORM_LIMITS, MESSAGES, scoreFor() (+10 more)

### Community 56 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowJs, baseUrl, checkJs, jsx, lib, module, moduleResolution (+7 more)

### Community 57 - "package.json"
Cohesion: 0.12
Nodes (15): author, bugs, url, description, homepage, keywords, license, main (+7 more)

### Community 58 - "WorkoutSetRepo.js"
Cohesion: 0.33
Nodes (5): listForLog(), replaceForLog(), sumDurationForLog(), summarizeForLogs(), volumeBetween()

### Community 59 - "common.schema.js"
Cohesion: 0.04
Nodes (71): CATEGORIES, ALLOWED, editSchema, idParams, nullableNumber(), saveSchema, accessCode, changeEmail (+63 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.22
Nodes (13): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+5 more)

### Community 61 - "copy-plan-frames.mjs"
Cohesion: 0.29
Nodes (5): names, pkgDir, require, root, slugs

### Community 62 - "scripts"
Cohesion: 0.05
Nodes (42): scripts, db:create, db:diff, db:migrate, db:migrate:dry, db:sql, db:status, dev (+34 more)

### Community 63 - "Onboarding.jsx"
Cohesion: 0.11
Nodes (23): ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS, FOCUSES, GOAL_TYPES, humanizeOption(), PACES, ALLERGEN_PRESETS (+15 more)

### Community 64 - "migrations.test.js"
Cohesion: 0.05
Nodes (29): assert, { describe, it }, end, fs, path, personalize, src, start (+21 more)

### Community 65 - "messenger.controller.js"
Cohesion: 0.15
Nodes (15): deleteOne(), getMembers(), idParam(), patchUpdate(), getcontactsUserId(), getfriendsRequests(), getfriendsStatus(), getmessagesUserIdContactId() (+7 more)

### Community 66 - "repositories-workouts.test.js"
Cohesion: 0.05
Nodes (37): t, coerceIds(), intIdCoercion, isIntIdKey(), { PrismaClient }, STRING_ID_COLUMNS, toInt(), assert (+29 more)

### Community 67 - "ScanResult.jsx"
Cohesion: 0.19
Nodes (18): asItem(), EXTRA, FIELDS, NumberField(), ScanItemEditor(), toDraft(), withValues(), cleanFoodName() (+10 more)

### Community 68 - "allergies.service.js"
Cohesion: 0.29
Nodes (11): ALLERGEN_GROUPS, attachMatches(), escapeRegExp(), getAllergies(), groupIndex(), matchAllergies(), norm(), sanitizeList() (+3 more)

### Community 69 - "planEngine.js"
Cohesion: 0.10
Nodes (23): saveBmi(), summarizeYears(), yearlySummary(), BMI_CLASSES, classifyBmi(), healthyWeightRange(), parseSleepHours(), sleepGuidance() (+15 more)

### Community 70 - "taskNotifications.js"
Cohesion: 0.22
Nodes (12): getRemainingToday(), activityMessage(), fmtKcal(), fmtMinutes(), mealMessage(), MEASURE_LABELS, measurementMessage(), plural() (+4 more)

### Community 71 - "ChangeGoalModal.jsx"
Cohesion: 0.24
Nodes (14): GoalDetailSheet(), goalIcon(), goalLabel(), ChangeGoalModal(), checkTargetDate(), cleanExtraGoals(), extraGoalBlockReason(), iso() (+6 more)

### Community 72 - "tabTitle.js"
Cohesion: 0.30
Nodes (9): NotificationStreamContext, NotificationStreamProvider(), clearAppBadge(), normalizeBadgeCount(), updateAppBadge(), notificationSound, clearTabTitle(), formatTabTitle() (+1 more)

### Community 73 - "Vitalis"
Cohesion: 0.14
Nodes (13): Docs, Environment, Features, Frontend, License, Prerequisites, Scripts, Setup — backend (+5 more)

### Community 74 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowJs, checkJs, lib, maxNodeModuleJsDepth, module, moduleResolution, resolveJsonModule (+6 more)

### Community 75 - "generate-email-assets.js"
Cohesion: 0.20
Nodes (11): sharp@^0.35.5, COLORS, fs, GLYPHS, LOGO_SRC, main(), OUT_DIR, path (+3 more)

### Community 76 - "UserRepo.js"
Cohesion: 0.13
Nodes (16): exec(), findCreatedDay(), findEmailById(), findNameById(), findPhone(), findProgression(), listActiveMembersWithGoal(), markProgressionSeen() (+8 more)

### Community 77 - "notification.controller.js"
Cohesion: 0.11
Nodes (27): addClient(), broadcast(), broadcastEvent(), clientCount(), clients, notifyUser(), post(), putIdRead() (+19 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.15
Nodes (21): activityFacts(), claim(), dayDiff(), firstName(), getPrefs(), isMissingSchema(), notify(), reminderHistory() (+13 more)

### Community 79 - "messenger.service.js"
Cohesion: 0.14
Nodes (6): createMessage(), FRIEND_STATUSES, getMessagesBetween(), toWireMessage(), assert, { describe, it }

### Community 80 - "ref_path"
Cohesion: 0.09
Nodes (21): args, path, args, bin, cleanArgs, confirmed, path, prismaArgs (+13 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.07
Nodes (38): createBrevoTransport(), getFoodCatalog(), configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight (+30 more)

### Community 82 - "ForgotPasswordModal.jsx"
Cohesion: 0.15
Nodes (21): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+13 more)

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (18): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), changeEmail() (+10 more)

### Community 84 - "build-database-sql.js"
Cohesion: 0.21
Nodes (12): addMissingColumns(), addMissingForeignKeys(), conn, DEMO, dump(), esc(), { execFileSync }, fs (+4 more)

### Community 85 - "AdminShell.jsx"
Cohesion: 0.23
Nodes (12): AdminBottomNav(), ADMIN_NAV, AdminShell(), AdminTopbarSearch(), ADMIN_FILTERS, normalize(), page, readAdminFilters() (+4 more)

### Community 86 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 87 - "errors.js"
Cohesion: 0.14
Nodes (9): getactiveUserId(), applyTargetOverrides(), applyTargetOverridesToRow(), DEFAULTS, getTargetOverrides(), mergeOverrides(), PLAN_NUTRIENTS, ROW_COLUMNS (+1 more)

### Community 88 - "progressInsights.js"
Cohesion: 0.24
Nodes (19): addDays(), buildProgressSummary(), buildTimeline(), diffDays(), goalDirection(), isISO(), minutesInsight(), nutritionInsights() (+11 more)

### Community 89 - "account-validation.test.js"
Cohesion: 0.16
Nodes (8): zod@^3.23.8, ageOn(), checkDob(), assert, { describe, it }, NOW, { z }, zod

### Community 90 - "settings.routes.js"
Cohesion: 0.16
Nodes (6): ALLOWED_THEMES, ALLOWED_UNITS, DEFAULTS, putSettingsSchema, assert, { describe, it }

### Community 91 - "password-policy.test.js"
Cohesion: 0.14
Nodes (14): postresetPassword(), bcrypt, checkPassword(), COMMON, isWeakPassword(), messageFor(), needsRehash(), normalizeForCommon() (+6 more)

### Community 92 - "Notifications.jsx"
Cohesion: 0.16
Nodes (23): useNotificationStream(), NotificationCard(), NotificationEmpty(), NotificationSkeleton(), CATEGORY_META, dayDiff(), formatFullTime(), formatRelativeTime() (+15 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.14
Nodes (19): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+11 more)

### Community 94 - "energy.service.js"
Cohesion: 0.14
Nodes (19): addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), workoutKcal(), creditedKcal(), DIFFICULTY_FACTOR, EAT_BACK_FACTOR (+11 more)

### Community 95 - "sms.service.js"
Cohesion: 0.27
Nodes (11): getSmsStats(), getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId() (+3 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "accessGroups.service.js"
Cohesion: 0.23
Nodes (19): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), makeCode() (+11 more)

### Community 98 - "security.controller.js"
Cohesion: 0.23
Nodes (7): get(), logUserSession(), ensureDeviceCookie(), getDeviceId(), { randomUUID }, assert, { test }

### Community 99 - "bmi.js"
Cohesion: 0.30
Nodes (10): BmiInsight(), SleepNote(), TONE, BMI_CLASSES, bmiScalePosition(), calcBmi(), classifyBmi(), distanceToHealthy() (+2 more)

### Community 100 - "workoutLogs.service.js"
Cohesion: 0.12
Nodes (18): withTransaction(), attachSetSummary(), cleanExerciseName(), cleanWorkoutType(), createManualWorkout(), endWorkout(), listWorkouts(), listWorkoutsPage() (+10 more)

### Community 101 - "HistoryTab.jsx"
Cohesion: 0.23
Nodes (18): ActivityCard(), formatActivityDate(), HistorySkeleton(), HistoryTab(), KudosButton(), RouteThumbnail(), RunSummaryOverlay(), activityTitle() (+10 more)

### Community 102 - "run-tests.js"
Cohesion: 0.19
Nodes (14): allTestFiles(), BACKEND, childEnv(), fs, globToRegExp(), JEST_BIN, main(), parseArgs() (+6 more)

### Community 103 - "MessengerPanel.jsx"
Cohesion: 0.17
Nodes (19): logout(), Conventions, EmptyState(), useDashboardData(), buildThread(), ContactSkeleton(), dayKeyOf(), dayLabel() (+11 more)

### Community 104 - "LegalModals.jsx"
Cohesion: 0.39
Nodes (8): AcknowledgeFooter(), DOCS, LegalCenterModal(), LegalDocument(), PRIVACY_SECTIONS, PrivacyPolicyModal(), TERMS_SECTIONS, TermsOfUseModal()

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "CameraWorkout.jsx"
Cohesion: 0.09
Nodes (39): CorrectionBanner(), EarlyExitDialog(), ExerciseBriefing(), loadGuide(), METHOD, norm(), ExerciseChoiceModal(), formStatus() (+31 more)

### Community 107 - "task-notifications-wiring.test.js"
Cohesion: 0.18
Nodes (10): assert, { describe, it, before, beforeEach }, fakeConn, fakeDb, ok, path, sent, src() (+2 more)

### Community 108 - "frontend/.prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, jsxSingleQuote, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 109 - "MealTrackerQuickLog.jsx"
Cohesion: 0.27
Nodes (12): Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips(), ManualMealForm() (+4 more)

### Community 110 - "react"
Cohesion: 0.08
Nodes (50): formatTime(), useActivityApi(), VerificationLayout(), CheckEmail(), VerifyEmail(), useWorkoutSession(), dayNumber(), fullDateLabel() (+42 more)

### Community 111 - "goalSelection.js"
Cohesion: 0.23
Nodes (17): GoalMultiSelect(), CLASH, clashKey(), conflictFor(), describeGoalMix(), fromList(), makeMain(), MAX_GOALS (+9 more)

### Community 112 - "goal-activity-carry.test.js"
Cohesion: 0.33
Nodes (6): assert, base, change(), dbPath, { describe, it, mock }, mkRes()

### Community 113 - "backend/.prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 114 - "Dashboard.jsx"
Cohesion: 0.13
Nodes (35): AiCoachCard(), CardHead(), DashboardHero(), EmptyPrompt(), GRID_LINES, IconTile(), MacroFocusCard(), MiniRow() (+27 more)

### Community 115 - "MacroCoachCard.jsx"
Cohesion: 0.25
Nodes (10): EMPTY, round1(), todayKey(), useTodayMeals(), macroCoachMessage(), MacroCoachCard(), useActiveGoal(), qk (+2 more)

### Community 116 - "mapAdapter.js"
Cohesion: 0.06
Nodes (56): AccuracyCircle(), FitRoute(), GeoJsonLayer(), createMarkerElement(), MapMarker(), MapZoomControls(), RecenterButton(), RecenterMap() (+48 more)

### Community 117 - "macro-coach.test.js"
Cohesion: 0.29
Nodes (6): assert, { describe, it, before, after }, gemini, geminiPath, PLANS, realRepos

### Community 118 - "Dashboard Redesign — Visual Specification (References A & B)"
Cohesion: 0.29
Nodes (6): Audit baseline (before redesign), Dashboard Redesign — Visual Specification (References A & B), Desktop specification (Reference B), Guardrails for implementation, Mobile specification (Reference A), Reference-to-implementation mapping

### Community 119 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, copy:mediapipe, dev, frames, lint, prebuild, predev (+3 more)

### Community 120 - "Vitalis Frontend"
Cohesion: 0.29
Nodes (6): Conventions, Env, Requirements, Setup, Structure, Vitalis Frontend

### Community 121 - "WebcamFeed.jsx"
Cohesion: 0.20
Nodes (12): CameraOffPlaceholder(), CoachFeedbackOverlay(), BONES, isFaceLandmark(), PoseSkeletonOverlay(), PoseStatusBadge(), RepCounterOverlay(), ScanLineOverlay() (+4 more)

### Community 122 - ".prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 123 - "lib/progression.js"
Cohesion: 0.27
Nodes (15): ChallengeResultCard(), Bar(), ChallengeCard(), LevelsPanel(), Requirement(), challengeBlockReason(), challengeResultText(), challengeTargetText() (+7 more)

### Community 124 - "MealTracker.jsx"
Cohesion: 0.18
Nodes (18): CameraScanner(), DailySummaryCard(), formatNumber(), MacroCards(), MACROS, pctOf(), buildMonthGrid(), CalendarPopup() (+10 more)

### Community 125 - "NotificationRepo.js"
Cohesion: 0.07
Nodes (30): ago(), days(), purge(), runOnce(), start(), tick(), deleteBatch(), inTx() (+22 more)

### Community 127 - "useToastStore"
Cohesion: 0.09
Nodes (29): ErrorState(), ICONS, NotificationProvider(), Toast(), ToastContainer(), useToast(), Avatar(), CommunityFeed() (+21 more)

### Community 128 - "apiPost"
Cohesion: 0.25
Nodes (17): PushNotificationSettings(), ROWS, statusText(), toMinutes(), toTime(), usePushSubscription(), detachPushForLogout(), disablePush() (+9 more)

### Community 129 - "notificationSound.test.js"
Cohesion: 0.17
Nodes (9): DEFAULT_VOLUME, ineligibleReason(), NOTIFICATION_SOUND_PATH, notificationKey(), remember(), SILENT_SOURCES, fakeAudio(), fakeStorage() (+1 more)

### Community 130 - "13 — Defense Readiness Report (updated 2026-12-07)"
Cohesion: 0.15
Nodes (12): 10) Scores (0–10) — unchanged until more evidence, 11) Artifacts, 13 — Defense Readiness Report (updated 2026-12-07), 1) Executive verdict, 2) Quantitative summary (observed so far), 3) Issue counts by severity (from this pass only), 4) Major strengths (evidence-based), 5) Major limitations / risks (+4 more)

### Community 132 - "notificationNavigation.js"
Cohesion: 0.20
Nodes (12): CATEGORY_DESTINATIONS, chatPath(), KNOWN_PATHS, positiveId(), positiveInt(), QUERY_WHITELIST, readMessengerIntent(), REQUESTS_PATH (+4 more)

### Community 134 - "error-codes.test.js"
Cohesion: 0.25
Nodes (6): ERROR_CODES, assert, { describe, it }, fs, path, walk()

### Community 135 - "c_users_user_downloads_vitalisapp_backend_src_utils_errors_apperror"
Cohesion: 0.14
Nodes (9): assertMode(), buildTips(), collectStats(), getInsights(), asyncHandler(), assert, { describe, it }, assert (+1 more)

### Community 137 - "admin.service.js"
Cohesion: 0.18
Nodes (12): assertMutableAdmin(), changeUserRole(), deleteCommunityPost(), deleteUser(), forceSignout(), _getTargetUser(), getUserDetail(), listUsers() (+4 more)

### Community 138 - "Icon"
Cohesion: 0.07
Nodes (41): Icon(), COARSE_ACCURACY_M, COARSE_COPY, COPY, RunControls(), paceToSeconds(), SplitRows(), StatsPanel() (+33 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.12
Nodes (12): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), dayKeys() (+4 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.07
Nodes (36): aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter(), messageLimiter() (+28 more)

### Community 141 - "meal-notification.test.js"
Cohesion: 0.12
Nodes (18): adobo, adoboMeal, assert, { describe, it, before, beforeEach }, fakeDb, foodLogRepo, goalRepo, path (+10 more)

### Community 142 - "push.service.js"
Cohesion: 0.17
Nodes (18): ALLOWED_HOST_SUFFIXES, allowedSuffixes(), countActive(), crypto, endpointHash(), hasSubscription(), isAllowedEndpoint(), isConfigured() (+10 more)

### Community 143 - "coach.routes.js"
Cohesion: 0.12
Nodes (15): aiQuota(), coachRouteLimiter, express, router, weekLimiter, coachSchema, 06 — AI and Camera/Pose Audit (Static + test plan), AI (from repo signals) (+7 more)

### Community 144 - "exportTable.js"
Cohesion: 0.32
Nodes (11): ExportMenu(), csvCell(), download(), exportCsv(), exportXlsx(), fmtDateText(), normalize(), pad() (+3 more)

### Community 145 - "email-verification.test.js"
Cohesion: 0.07
Nodes (21): jsonwebtoken@^9.0.3, signSession(), getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies(), assert, authedReq() (+13 more)

### Community 146 - "lib/avatar.js"
Cohesion: 0.24
Nodes (11): DashboardGreeting(), ContactAvatar(), AVATAR_SURFACES, avatarGradient(), avatarSurface(), DEFAULT_AVATARS, getAvatarUrl(), hashSeed() (+3 more)

### Community 147 - "public.service.js"
Cohesion: 0.24
Nodes (7): cache, crypto, getLandingStats(), recordVisit(), safeActiveUserCount(), safeCount(), safeManualLogPct()

### Community 148 - "check-syntax.js"
Cohesion: 0.22
Nodes (6): collect(), { execSync }, files, fs, path, migrate()

### Community 149 - "StreakJourney.jsx"
Cohesion: 0.26
Nodes (13): DOW, DOW_SHORT, Flame(), formatLongDate(), HeatGrid(), MILESTONES, monthDay(), parseISO() (+5 more)

### Community 150 - "PersonalizationSection.jsx"
Cohesion: 0.27
Nodes (9): ActivityDetail(), ALLERGEN_PRESETS, FieldLabel(), PersonalizationSection(), PillGroup(), ageOn(), MAX_AGE, MIN_AGE (+1 more)

### Community 151 - "ActivityMap.jsx"
Cohesion: 0.08
Nodes (40): GOOGLE_CLIENT_ID, applyRootTheme(), fetchServerTheme(), persistServerTheme(), resolveEffective(), ThemeProvider(), DOT, GpsBadge() (+32 more)

### Community 152 - "utils/progression.js"
Cohesion: 0.27
Nodes (10): getPlansForUser(), activeWeeks(), avg(), evaluate(), INTENSITY_LEVEL, LEVELS, requiredLevelForPlan(), requirementsFor() (+2 more)

### Community 153 - "tsconfig.typecheck.json"
Cohesion: 0.29
Nodes (6): compilerOptions, noEmit, exclude, extends, include, ./jsconfig.json

### Community 155 - "Topbar.jsx"
Cohesion: 0.33
Nodes (8): getCachedProfile(), NotificationOverlay(), _profileCache, setCachedProfile(), Topbar(), getSettingsItems(), resolveAuthedUserId(), useNotification()

### Community 156 - "buildSampleDataset"
Cohesion: 0.31
Nodes (12): addDays(), between(), buildSampleDataset(), daySeed(), MEALS, pad(), parseISO(), pick() (+4 more)

### Community 157 - "Database Migrations — Vitalis (Prisma Migrate)"
Cohesion: 0.25
Nodes (7): Adding a migration, Caveat — what Prisma's schema cannot express, Database Migrations — Vitalis (Prisma Migrate), Everyday commands (from `backend/`), Fresh DB vs existing DB, Legacy table, Verification

### Community 158 - "fuzzy-name.test.js"
Cohesion: 0.30
Nodes (12): searchUsers(), allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore() (+4 more)

### Community 159 - "plans-personal.test.js"
Cohesion: 0.15
Nodes (9): assert, dbPath, { describe, it, beforeEach }, executed, fakeDb, mockRes(), res, nutrientRepoPath (+1 more)

### Community 160 - "Seed questions (from static analysis so far)"
Cohesion: 0.20
Nodes (9): 11 — Capstone Panelist Simulation (Living document), Instructions, Q1, Q2, Q3, Q4, Q5, Seed questions (from static analysis so far) (+1 more)

### Community 162 - "_helpers.js"
Cohesion: 0.12
Nodes (22): insert(), addToDay(), findForToday(), listBurnBetween(), listImageState(), saveImage(), search(), dbToday() (+14 more)

### Community 163 - "email-delivery.test.js"
Cohesion: 0.12
Nodes (10): crypto, jwt, normalizeId(), record(), trackingToken(), assert, { it }, jwt (+2 more)

### Community 167 - "workoutGuide.js"
Cohesion: 0.13
Nodes (28): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), CardArt(), CHOOSER_FILTERS, CHOOSER_GROUPS, CHOOSER_OPTS, WorkoutChooser() (+20 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.32
Nodes (11): RoutineCard(), RoutinePlayer(), PlanDayRoutine(), useDayRoutine(), buildSteps(), currentSide(), formatDose(), formatSeconds() (+3 more)

### Community 169 - "validation-middleware.test.js"
Cohesion: 0.14
Nodes (13): errorHandler(), app(), assert, { describe, it }, express, reached, request, 07 — Security Audit (Static + planned dynamic tests) (+5 more)

### Community 171 - "lib/fuzzyName.js"
Cohesion: 0.42
Nodes (9): allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore(), names() (+1 more)

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.15
Nodes (11): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC, assert (+3 more)

### Community 173 - "RightPanel.jsx"
Cohesion: 0.43
Nodes (4): NeuralStatusCard(), RightPanel(), SessionLog(), SessionLogRow()

### Community 174 - "reminderRules.js"
Cohesion: 0.16
Nodes (7): KIND_LABELS, DEFAULT_PREFS, dueReminders(), isQuietHour(), KINDS, nextVariant(), PREF_KEYS

### Community 175 - "useProfileWarnings.js"
Cohesion: 0.36
Nodes (5): _cache, getCached(), setCached(), useProfileWarnings(), collectProfileIssues()

### Community 176 - "ref_fs"
Cohesion: 0.18
Nodes (8): fs, main(), path, folder, fs, path, slug, stamp

### Community 177 - "05 — Calculation and Data Accuracy Audit (Checklist + method)"
Cohesion: 0.25
Nodes (7): 05 — Calculation and Data Accuracy Audit (Checklist + method), Files/services to inspect (initial targets), Instructions (from audit prompt), Known/observed hints from repo, Modules to audit (discover in code + verify), Status, What to record per calculation (template)

### Community 178 - "BmiRecordRepo.js"
Cohesion: 0.12
Nodes (12): countForUser(), countOnDay(), findLatestPositiveWeightKg(), findPreviousWeightKg(), insert(), latestWeightKg(), listForYearlySummary(), listPage() (+4 more)

### Community 179 - "security.test.js"
Cohesion: 0.38
Nodes (5): app, request, assertNoSensitiveFields(), assertNoStackTrace(), SENSITIVE_KEYS

### Community 180 - "notification.service.js"
Cohesion: 0.24
Nodes (4): createNotification(), hasExtras(), insertExtended(), TYPES

### Community 181 - "12 — Prioritized Fix Plan (Template)"
Cohesion: 0.25
Nodes (7): 12 — Prioritized Fix Plan (Template), How to use, P0 (Critical) — fix before any public/demo-critical use, P1 (High), P2 (Medium), P3 (Low), Quick wins (do first if low effort, high clarity)

### Community 182 - "verify-demo-sql.js"
Cohesion: 0.20
Nodes (8): mysql2@^3.20.0, mysql, assert, bcrypt, fs, mysql, path, mysql2

### Community 183 - "validate.js"
Cohesion: 0.09
Nodes (26): assign(), fieldLabel(), friendlyMessage(), SOURCES, toEntries(), validate(), express, router (+18 more)

### Community 184 - "utils/nutrition.js"
Cohesion: 0.28
Nodes (14): clamp(), DENSITY_WRAPPERS, kcalFromMacros(), normalizeFoodName(), normalizeGrams(), per100FromServing(), round1(), roundKcal() (+6 more)

### Community 185 - "Explore.jsx"
Cohesion: 0.24
Nodes (11): EXPLORE_FILTERS, GUIDE_OPTS, TAB_FILTER_PARAMS, CATEGORIES, DURATION_OPTIONS, FOCUS_OPTIONS, formatExerciseDetail(), formatSeconds() (+3 more)

### Community 186 - "03 — Functional Test Results"
Cohesion: 0.29
Nodes (6): 03 — Functional Test Results, Backend automated tests (run: `npm test` in `backend/`, 2026-12-07), Not tested (high priority next), Notes, Runtime evidence (observed, 2026-12-07), Test approach

### Community 187 - "notificationPrefs.service.js"
Cohesion: 0.31
Nodes (8): DEFAULTS, FLAG_KEYS, getPrefs(), isQuietNow(), localMinutes(), savePrefs(), shape(), validTimeZone()

### Community 188 - "foodInfo.test.js"
Cohesion: 0.47
Nodes (7): SugarSodiumCard(), goalIntakeNote(), LIMITS, limitStatus(), num(), status(), sugarSodiumTotals()

### Community 189 - "Notifications and Web Push"
Cohesion: 0.20
Nodes (9): Adding a notification type, Endpoints (all authenticated, all act only on `req.user.id`), Flow, Migration (not applied automatically by me), Notification matrix, Notifications and Web Push, Platform notes (not verified on physical devices), Scheduling (+1 more)

### Community 190 - "useNutritionTracker.js"
Cohesion: 0.42
Nodes (9): apiAnalyzeFoodImage(), apiDeleteFoodLog(), apiEstimateFoodDensity(), apiSaveFoodLog(), compressImageToBase64(), dataUrlToBlob(), toScanResult(), uniqueKey() (+1 more)

### Community 191 - "useUrlFilters"
Cohesion: 0.47
Nodes (7): useUrlFilters(), fromSlug(), readFilters(), toSlug(), writeFilters(), CONFIG, EQUIPMENT

### Community 192 - "config/db.js"
Cohesion: 0.22
Nodes (4): isLocalHost, mysql, pool, sslFlag

### Community 194 - "MealTrackerDiary.jsx"
Cohesion: 0.42
Nodes (8): resolveAssetUrl(), DiarySkeleton(), formatNumber(), loggedTime(), MEAL_META, MealDiary(), MealItem(), MealThumbnail()

### Community 196 - "01 — Executive Summary (Draft)"
Cohesion: 0.25
Nodes (7): 01 — Executive Summary (Draft), Audit context, Deliverables produced in this audit folder, High-level technology stack (from repo), Scoring (0–10) — preliminary, NOT final, Top immediate actions for the team (before defense) — hypotheses to validate, What was reviewed (so far)

### Community 198 - "Frontend Architecture — Vitalis"
Cohesion: 0.29
Nodes (6): Build, Frontend Architecture — Vitalis, Principles, Related, State, Structure

### Community 199 - "feedback.routes.js"
Cohesion: 0.40
Nodes (3): express, router, feedbackSchema

### Community 200 - "08 — Database Integrity and ACID (Analysis plan)"
Cohesion: 0.33
Nodes (5): 08 — Database Integrity and ACID (Analysis plan), Checks to perform, Red flags to look for (code search targets), Sources, Status

### Community 201 - "forgotpassword.routes.js"
Cohesion: 0.33
Nodes (5): express, otpSendLimiter, otpVerifyLimiter, passwordResetLimiter, router

### Community 202 - "09 — UI/UX and Performance (Checklist)"
Cohesion: 0.33
Nodes (5): 09 — UI/UX and Performance (Checklist), Performance (static + safe runtime observations), PWA notes, Status, UI/UX (to verify via browser testing)

### Community 203 - "10 — PWA, Notifications, Reliability (Checklist)"
Cohesion: 0.33
Nodes (5): 10 — PWA, Notifications, Reliability (Checklist), Notifications & Push, PWA (from frontend deps/scripts), Reliability, Status

### Community 204 - "TrainingPrefsSheet.jsx"
Cohesion: 0.33
Nodes (5): EQUIPMENT_ICONS, LOCATIONS, MINS_PRESETS, EXCLUSION_CATEGORIES, EXPERIENCE_LEVELS

### Community 205 - "react"
Cohesion: 0.09
Nodes (36): FeedbackModal(), LogActivityModal(), Button(), ConfirmDialog(), Dropdown(), Input(), Modal(), SIZES (+28 more)

### Community 208 - "useExerciseGuide.js"
Cohesion: 1.00
Nodes (3): load(), norm(), useExerciseGuide()

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1656 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `AppRoutes.jsx` to `notificationNavigation.js`, `Log.jsx`, `Landing.jsx`, `AdminOverview.jsx`, `main.jsx`, `react-router-dom`, `Register.jsx`, `ActivityMap.jsx`, `Profile.jsx`, `Topbar.jsx`, `frontend/package.json`, `workoutGuide.js`, `DayTracker.jsx`, `useAuth`, `Onboarding.jsx`, `useUrlFilters`, `ChangeGoalModal.jsx`, `react`, `ForgotPasswordModal.jsx`, `AdminShell.jsx`, `Notifications.jsx`, `MessengerPanel.jsx`, `CameraWorkout.jsx`, `react`, `Dashboard.jsx`, `lib/progression.js`, `MealTracker.jsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `validation-schemas.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06854838709677419 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `apiPost`, `notificationNavigation.js`, `Log.jsx`, `Icon`, `AdminOverview.jsx`, `Landing.jsx`, `main.jsx`, `AppRoutes.jsx`, `react-router-dom`, `exportTable.js`, `StreakJourney.jsx`, `PersonalizationSection.jsx`, `ActivityMap.jsx`, `Register.jsx`, `Profile.jsx`, `Topbar.jsx`, `frontend/package.json`, `workoutGuide.js`, `RoutinePlayer.jsx`, `RightPanel.jsx`, `AdminMonitoring.jsx`, `DayTracker.jsx`, `useAuth`, `useProfileWarnings.js`, `Explore.jsx`, `useNutritionTracker.js`, `Onboarding.jsx`, `useUrlFilters`, `MealTrackerDiary.jsx`, `ScanResult.jsx`, `ChangeGoalModal.jsx`, `tabTitle.js`, `TrainingPrefsSheet.jsx`, `usePartOfDay.js`, `useExerciseGuide.js`, `ForgotPasswordModal.jsx`, `AdminShell.jsx`, `Notifications.jsx`, `bmi.js`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `LegalModals.jsx`, `CameraWorkout.jsx`, `MealTrackerQuickLog.jsx`, `react`, `goalSelection.js`, `Dashboard.jsx`, `MacroCoachCard.jsx`, `mapAdapter.js`, `WebcamFeed.jsx`, `MealTracker.jsx`, `useToastStore`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Why does `Icon()` connect `Icon` to `apiPost`, `Log.jsx`, `AdminOverview.jsx`, `AppRoutes.jsx`, `react-router-dom`, `exportTable.js`, `StreakJourney.jsx`, `PersonalizationSection.jsx`, `ActivityMap.jsx`, `workoutGuide.js`, `RoutinePlayer.jsx`, `RightPanel.jsx`, `AdminMonitoring.jsx`, `DayTracker.jsx`, `useAuth`, `Explore.jsx`, `foodInfo.test.js`, `Onboarding.jsx`, `MealTrackerDiary.jsx`, `ScanResult.jsx`, `ChangeGoalModal.jsx`, `TrainingPrefsSheet.jsx`, `react`, `AdminShell.jsx`, `bmi.js`, `HistoryTab.jsx`, `LegalModals.jsx`, `CameraWorkout.jsx`, `MealTrackerQuickLog.jsx`, `react`, `goalSelection.js`, `MacroCoachCard.jsx`, `mapAdapter.js`, `WebcamFeed.jsx`, `lib/progression.js`, `MealTracker.jsx`, `useToastStore`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07621326042378673 - nodes in this community are weakly interconnected._