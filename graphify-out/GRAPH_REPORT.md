# Graph Report - vitalisapp  (2026-12-06)

## Corpus Check
- 950 files · ~769,755 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 4532 nodes · 11204 edges · 197 communities (179 shown, 18 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 968 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bbead16d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validation-schemas.test.js
- _helpers.js
- env
- escapeHtml
- gemini.js
- backend/tests/unit/progression.test.js
- Log.jsx
- auth-api.test.js
- backend/package.json
- warmupRecommender.js
- Landing.jsx
- notification.controller.js
- ActivityLogRepo.js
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
- VerifyPhone.jsx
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
- Modal
- adminMonitoring.service.js
- upload.js
- callGeminiWithFallback
- foodLogs.routes.js
- ScanResult.jsx
- workoutRecommender.js
- routes/index.js
- createNotificationSound
- AdminOverview.jsx
- DayTracker.jsx
- src/components/index.js
- piece-count.test.js
- WorkoutLogRepo.js
- app.js
- phoneVerification.service.js
- progress.controller.js
- formChecks.test.js
- compilerOptions
- package.json
- ActivityLogRepo.js
- common.schema.js
- trainingPrefs.service.js
- copy-plan-frames.mjs
- scripts
- Onboarding.jsx
- ref_crypto
- messenger.controller.js
- repositories-workouts.test.js
- MealTrackerQuickLog.jsx
- allergies.service.js
- planEngine.js
- taskNotifications.js
- MacroCoachCard.jsx
- Vitalis
- compilerOptions
- generate-email-assets.js
- prisma.js
- notification.controller.js
- reminder.service.js
- messenger.service.js
- prismaUrl.js
- food-traits.test.js
- ForgotPasswordModal.jsx
- email.service.js
- build-database-sql.js
- utils/progression.js
- endpoint-inventory.test.js
- errors.js
- prisma-cli.js
- validate.js
- settings.routes.js
- password-policy.test.js
- Topbar.jsx
- goal-personalization.test.js
- energy.service.js
- sms.service.js
- generate-endpoint-manifest.js
- AppError
- security.controller.js
- react
- workoutLogs.service.js
- HistoryTab.jsx
- run-tests.js
- MessengerPanel.jsx
- notificationPrefs.service.js
- controllers/README.md
- CameraWorkout.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- ref_path
- apiGet
- geo.js
- goal-activity-carry.test.js
- backend/.prettierrc.json
- Dashboard.jsx
- foodImage.service.js
- mapAdapter.js
- FoodLogRepo.js
- Dashboard Redesign — Visual Specification (References A & B)
- scripts
- Vitalis Frontend
- WebcamFeed.jsx
- .prettierrc.json
- lib/progression.js
- MealTracker.jsx
- NotificationRepo.js
- reminderScheduler.js
- repositories-batch1.test.js
- apiPost
- useNutritionTracker.js
- pushNotification.controller.js
- usePoseEngine.js
- Verification email delivery status
- error-codes.test.js
- useGeoLocation.js
- errors.js
- Icon
- clientDateFromQuery
- rateLimits.js
- meal-notification.test.js
- push.service.js
- Sidebar.jsx
- password-login-compat.test.js
- foodInfo.test.js
- coach.controller.js
- public.service.js
- check-syntax.js
- trainingInsights.service.js
- auth-revocation.test.js
- ActivityMap.jsx
- goalProfile.test.js
- tsconfig.typecheck.json
- vercel.json
- devDependencies
- ai-privacy.test.js
- Database Migrations — Vitalis (Prisma Migrate)
- fuzzy-name.test.js
- plans-personal.test.js
- scanReview.js
- filipino/README.md
- MealTrackerDiary.jsx
- email-delivery.test.js
- workoutGuide.js
- RoutinePlayer.jsx
- validation-middleware.test.js
- coach.routes.js
- sql-quotes.test.js
- RightPanel.jsx
- reminderRules.js
- email-verification.test.js
- ref_fs
- lib/fuzzyName.js
- BmiRecordRepo.js
- security.test.js
- notification.service.js
- google-avatar.test.js
- Frontend Architecture — Vitalis
- feedback.routes.js
- utils/nutrition.js
- ActivityMap/components/index.js
- socketHandler.js
- plan-exercise-guides.test.js
- generate-vapid-keys.js
- Notifications and Web Push
- res
- src/config/env.js
- migrations.test.js

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 270 edges
2. `react` - 161 edges
3. `client()` - 126 edges
4. `AppError` - 91 edges
5. `apiPost()` - 81 edges
6. `apiGet()` - 80 edges
7. `useAuth()` - 76 edges
8. `apiFetch()` - 55 edges
9. `Modal()` - 49 edges
10. `react-router-dom` - 49 edges

## Surprising Connections (you probably didn't know these)
- `Conventions` --references--> `logout()`  [INFERRED]
  frontend/docs/architecture.md → backend/src/services/auth.service.js
- `Backend (Jest + Supertest)` --references--> `createApp()`  [INFERRED]
  README.md → backend/src/app.js
- `Principles` --references--> `ApiError`  [INFERRED]
  frontend/docs/architecture.md → frontend/src/lib/apiClient.js
- `Scheduling` --references--> `notifyUser()`  [INFERRED]
  backend/docs/NOTIFICATIONS.md → backend/src/controllers/notification.controller.js
- `Backend (Jest + Supertest)` --references--> `requireAdmin()`  [INFERRED]
  README.md → backend/src/middleware/verifyUser.js

## Import Cycles
- None detected.

## Communities (197 total, 18 thin omitted)

### Community 0 - "validation-schemas.test.js"
Cohesion: 0.07
Nodes (19): postIdParams, roleSchema, statusSchema, userIdParams, createFoodLogSchema, mealParams, userParams, userParams (+11 more)

### Community 1 - "_helpers.js"
Cohesion: 0.13
Nodes (18): insert(), addToDay(), findForToday(), dbToday(), normalizeRows(), normalizeValue(), { Prisma }, query() (+10 more)

### Community 2 - "env"
Cohesion: 0.05
Nodes (40): run, DB_HOST, DB_NAME, DB_PASS, DB_POOL_MAX, DB_PORT, DB_SSL, DB_TEST_NAME (+32 more)

### Community 3 - "escapeHtml"
Cohesion: 0.08
Nodes (32): renderKeyValueTable(), emojiTile(), featureCell(), renderFeatureGrid(), renderSteps(), renderCode(), renderIconCallout(), renderPanel() (+24 more)

### Community 4 - "gemini.js"
Cohesion: 0.07
Nodes (50): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, anchorExpected(), backoffSleep(), BREADED_FOOD_KEYWORDS (+42 more)

### Community 5 - "backend/tests/unit/progression.test.js"
Cohesion: 0.12
Nodes (10): assert, { describe, it }, iso(), level1User, level2User, READY_L2, READY_L3, REPOS (+2 more)

### Community 6 - "Log.jsx"
Cohesion: 0.06
Nodes (62): API_BASE_URL, YearlyBmi(), AddWorkoutModal(), clampReps(), clampSets(), clampWeight(), Field(), performedAtToIso() (+54 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (31): app, bcrypt, jwt, registered, request, app, request, app (+23 more)

### Community 8 - "backend/package.json"
Cohesion: 0.05
Nodes (50): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, dotenv@^17.4.0, express@^5.2.1, express-rate-limit@^7.4.1 (+42 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.11
Nodes (24): EXCLUSION_CATEGORIES, EXERCISES, COOLDOWN_MOVES, WARMUP_MOVES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS (+16 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "notification.controller.js"
Cohesion: 0.14
Nodes (16): notifyUser(), dispatch(), CATEGORY_FALLBACK, cleanPriority(), cleanText(), DEFAULT_TEMPLATE, describePush(), GROUPS (+8 more)

### Community 12 - "ActivityLogRepo.js"
Cohesion: 0.09
Nodes (26): aggregateForUser(), deleteOwned(), DETAIL, findBest(), findById(), findOwnedBasic(), findOwnedDetail(), listWithKudosCounts() (+18 more)

### Community 13 - "main.jsx"
Cohesion: 0.12
Nodes (16): @fontsource/bebas-neue@^5.3.0, @fontsource/dm-sans@^5.3.0, @fontsource/inter@^5.2.8, @fontsource/manrope@^5.2.8, installGlobalButtonLoading(), installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload() (+8 more)

### Community 14 - "client"
Cohesion: 0.08
Nodes (39): add(), countForActivity(), exists(), givenBy(), remove(), findStatus(), recordStatus(), applyRecalibration() (+31 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.07
Nodes (42): App(), AppProviders(), AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent (+34 more)

### Community 16 - "react-router-dom"
Cohesion: 0.08
Nodes (38): AccountPageShell(), AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES (+30 more)

### Community 17 - "progress.service.js"
Cohesion: 0.06
Nodes (63): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+55 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.16
Nodes (12): getverifyEmail(), jwt, loginIpLimiter, notifyNewDevice(), postchangePassword(), postgoogleLogin(), postlogin(), postregister() (+4 more)

### Community 19 - "auth.service.js"
Cohesion: 0.10
Nodes (36): bcrypt, changePassword(), checkRateLimit(), clearAttempts(), createVerificationToken(), crypto, deactivateAccount(), fetchGooglePicture() (+28 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.14
Nodes (24): buildSuggestPlanPrompt(), callGeminiWithFallback(), getGroqTextModel(), safeParseAI(), suggestPlanForMeal(), aiSummary(), buildNutritionSection(), buildProjection() (+16 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.07
Nodes (14): stripDataUriPrefix(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview(), cleanPer100(), crypto (+6 more)

### Community 23 - "VerifyPhone.jsx"
Cohesion: 0.10
Nodes (30): ENV_ERROR, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, getAccessCode(), readCode(), useAccessInvite() (+22 more)

### Community 24 - "AppError"
Cohesion: 0.09
Nodes (30): ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan(), deletePersonalPlan(), enroll() (+22 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.07
Nodes (43): WarningBadge(), GoalDetailSheet(), goalIcon(), activityLabel(), GOAL_TYPES, goalLabel(), Toast(), VARIANTS (+35 more)

### Community 27 - "project.yml"
Cohesion: 0.08
Nodes (25): activation_command, activation_command_timeout, added_modes, agent_interface, default_modes, encoding, excluded_apis, excluded_tools (+17 more)

### Community 28 - "frontend/package.json"
Cohesion: 0.07
Nodes (41): browserslist, dependencies, @bryllim/workout-guide@^1.0.0, chart.js@^4.5.1, @fontsource/playfair-display@^5.3.0, @fontsource/poppins@^5.3.0, framer-motion@^12.40.0, maplibre-gl@^6.19.0 (+33 more)

### Community 29 - "forgotpassword.service.js"
Cohesion: 0.31
Nodes (9): sendPasswordResetOtpEmail(), checkOtpLock(), clearOtpFailures(), crypto, normEmail(), otpFailures, recordOtpFailure(), requestResetCode() (+1 more)

### Community 30 - "progressOverview.js"
Cohesion: 0.18
Nodes (22): addDays(), aggregateOverview(), buildBuckets(), chooseBucket(), diffDays(), endOfMonthISO(), findBucket(), fmtShort() (+14 more)

### Community 31 - "ref_node_assert"
Cohesion: 0.08
Nodes (18): assert, { describe, it }, assert, { describe, it }, plan, assert, { test }, assert (+10 more)

### Community 32 - "progression.service.js"
Cohesion: 0.17
Nodes (16): BY_KEY, CHALLENGES, getChallenge(), assertCanStartPlan(), challengeView(), collectStats(), completeChallenge(), computeLevel() (+8 more)

### Community 33 - "coachEngine.js"
Cohesion: 0.16
Nodes (16): bcrypt, { createHash }, addDays(), buildWeek(), cleanTitle(), isoLocal(), parseIso(), proposeAdjust() (+8 more)

### Community 34 - "goals.service.js"
Cohesion: 0.11
Nodes (22): withTransaction(), ACTIVITY_ALIASES, ACTIVITY_LEVELS, carriedBody(), computeProgress(), createGoal(), getActiveGoalRow(), getLatestBmiWeight() (+14 more)

### Community 35 - "activity.service.js"
Cohesion: 0.13
Nodes (17): downsampleRoute(), getActivityById(), getAllForUser(), getDetail(), getStats(), isPlausibleActivity(), paceFor(), resolveCalories() (+9 more)

### Community 36 - "filipinoDishes.js"
Cohesion: 0.16
Nodes (22): DIR, evaluate(), fs, main(), parse(), path, cleanName(), normalizedConfidence() (+14 more)

### Community 37 - "plans.controller.js"
Cohesion: 0.23
Nodes (11): deletePlanId(), getcontentPlanId(), getDayRoutine(), patchPlanId(), postActivate(), postAdjust(), postAutoFromGoal(), postCreate() (+3 more)

### Community 38 - "Modal"
Cohesion: 0.12
Nodes (27): EmptyState(), FeedbackModal(), LogActivityModal(), Button(), ConfirmDialog(), Dropdown(), Input(), Modal() (+19 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.13
Nodes (31): listUsers(), byAttention(), FLAG_GROUPS, fmt(), getEngagement(), getMonitoring(), getStatusMap(), getUserActivity() (+23 more)

### Community 40 - "upload.js"
Cohesion: 0.09
Nodes (32): sharp@^0.35.5, fs, main(), path, postanalyzePic(), postUserId(), postUserIdSuggestPlan(), sendMealSummaryEmail() (+24 more)

### Community 41 - "callGeminiWithFallback"
Cohesion: 0.16
Nodes (18): aiConfigured(), withTimeout(), analyzePose(), applyChoice(), CHOICES, computeWeek(), getWeek(), loadActivity() (+10 more)

### Community 42 - "foodLogs.routes.js"
Cohesion: 0.09
Nodes (16): express, read, router, analyzeUpload, express, mealUpload, router, write (+8 more)

### Community 43 - "ScanResult.jsx"
Cohesion: 0.18
Nodes (19): asItem(), EXTRA, FIELDS, NumberField(), ScanItemEditor(), toDraft(), withValues(), cleanFoodName() (+11 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.09
Nodes (22): norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS (+14 more)

### Community 45 - "routes/index.js"
Cohesion: 0.07
Nodes (48): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+40 more)

### Community 46 - "createNotificationSound"
Cohesion: 0.11
Nodes (28): createNotificationSound(), announceUnread(), arm(), disarm(), dispose(), drain(), enqueue(), flushQueue() (+20 more)

### Community 47 - "AdminOverview.jsx"
Cohesion: 0.06
Nodes (106): Badge(), ConfirmDialog(), Kpi(), MiniStat(), PageHero(), Pager(), Panel(), SearchField() (+98 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.15
Nodes (24): getAllGuideExercises(), DayTracker(), mapPlanSchedule(), WEEKDAY_LETTERS, ExerciseFrame(), ExerciseGuideModal(), LEVEL, load() (+16 more)

### Community 49 - "src/components/index.js"
Cohesion: 0.12
Nodes (17): LANDING_MODULES, normalize(), ACTIVE_NAV_KEY, getSettingsItems(), MAIN_NAV, MOBILE_MAIN_NAV, MOBILE_MORE_NAV, NAV_GROUPS (+9 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.20
Nodes (10): buildFoodDensityPrompt(), findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount() (+2 more)

### Community 51 - "WorkoutLogRepo.js"
Cohesion: 0.05
Nodes (24): exec(), markProgressionSeen(), raiseProgressionLevel(), aggregate(), countQualifying(), dayBounds(), findForCalories(), findOwnedState() (+16 more)

### Community 52 - "app.js"
Cohesion: 0.11
Nodes (18): app, http, io, { Server }, cookieParser, cors, createApp(), express (+10 more)

### Community 53 - "phoneVerification.service.js"
Cohesion: 0.13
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

### Community 58 - "ActivityLogRepo.js"
Cohesion: 0.09
Nodes (12): listImageState(), saveImage(), findByName(), saveEstimate(), listVisibleWithEnrollment(), findByUserId(), upsert(), listForUser() (+4 more)

### Community 59 - "common.schema.js"
Cohesion: 0.04
Nodes (71): CATEGORIES, ALLOWED, editSchema, idParams, nullableNumber(), saveSchema, accessCode, changeEmail (+63 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.22
Nodes (13): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+5 more)

### Community 61 - "copy-plan-frames.mjs"
Cohesion: 0.07
Nodes (18): assert, conn, { describe, it, before }, path, table, files, out, outRoot (+10 more)

### Community 62 - "scripts"
Cohesion: 0.05
Nodes (42): scripts, db:create, db:diff, db:migrate, db:migrate:dry, db:sql, db:status, dev (+34 more)

### Community 63 - "Onboarding.jsx"
Cohesion: 0.06
Nodes (68): GoalMultiSelect(), ActivityDetail(), BmiInsight(), SleepNote(), ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS, FOCUSES (+60 more)

### Community 64 - "ref_crypto"
Cohesion: 0.22
Nodes (5): crypto, jwt, normalizeId(), record(), trackingToken()

### Community 65 - "messenger.controller.js"
Cohesion: 0.15
Nodes (15): deleteOne(), getMembers(), idParam(), patchUpdate(), getcontactsUserId(), getfriendsRequests(), getfriendsStatus(), getmessagesUserIdContactId() (+7 more)

### Community 66 - "repositories-workouts.test.js"
Cohesion: 0.08
Nodes (21): assert, { describe, it, before, after }, stamp, assert, { describe, it, before, after }, stamp, assert, { describe, it, before, after } (+13 more)

### Community 67 - "MealTrackerQuickLog.jsx"
Cohesion: 0.27
Nodes (12): Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips(), ManualMealForm() (+4 more)

### Community 68 - "allergies.service.js"
Cohesion: 0.29
Nodes (11): ALLERGEN_GROUPS, attachMatches(), escapeRegExp(), getAllergies(), groupIndex(), matchAllergies(), norm(), sanitizeList() (+3 more)

### Community 69 - "planEngine.js"
Cohesion: 0.10
Nodes (23): saveBmi(), summarizeYears(), yearlySummary(), BMI_CLASSES, classifyBmi(), healthyWeightRange(), parseSleepHours(), sleepGuidance() (+15 more)

### Community 70 - "taskNotifications.js"
Cohesion: 0.27
Nodes (10): activityMessage(), fmtKcal(), fmtMinutes(), mealMessage(), MEASURE_LABELS, measurementMessage(), plural(), round1() (+2 more)

### Community 71 - "MacroCoachCard.jsx"
Cohesion: 0.25
Nodes (10): EMPTY, round1(), todayKey(), useTodayMeals(), macroCoachMessage(), MacroCoachCard(), useActiveGoal(), qk (+2 more)

### Community 73 - "Vitalis"
Cohesion: 0.14
Nodes (13): Docs, Environment, Features, Frontend, License, Prerequisites, Scripts, Setup — backend (+5 more)

### Community 74 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowJs, checkJs, lib, maxNodeModuleJsDepth, module, moduleResolution, resolveJsonModule (+6 more)

### Community 75 - "generate-email-assets.js"
Cohesion: 0.24
Nodes (9): COLORS, fs, GLYPHS, LOGO_SRC, main(), OUT_DIR, path, sharp (+1 more)

### Community 76 - "prisma.js"
Cohesion: 0.11
Nodes (13): t, coerceIds(), intIdCoercion, isIntIdKey(), { PrismaClient }, STRING_ID_COLUMNS, toInt(), assert (+5 more)

### Community 77 - "notification.controller.js"
Cohesion: 0.28
Nodes (11): addClient(), broadcast(), broadcastEvent(), clientCount(), clients, post(), putIdRead(), putreadAllUserId() (+3 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.15
Nodes (21): activityFacts(), claim(), dayDiff(), firstName(), getPrefs(), isMissingSchema(), notify(), reminderHistory() (+13 more)

### Community 79 - "messenger.service.js"
Cohesion: 0.14
Nodes (6): createMessage(), FRIEND_STATUSES, getMessagesBetween(), toWireMessage(), assert, { describe, it }

### Community 80 - "prismaUrl.js"
Cohesion: 0.19
Nodes (10): args, path, create(), buildDatabaseUrl(), crypto, envInt(), fs, os (+2 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.13
Nodes (22): getFoodCatalog(), searchFoodCatalog(), CATEGORIES, dailyLimits(), describeFood(), foodTraits(), FRIED, goalFit() (+14 more)

### Community 82 - "ForgotPasswordModal.jsx"
Cohesion: 0.12
Nodes (28): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+20 more)

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (18): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), changeEmail() (+10 more)

### Community 84 - "build-database-sql.js"
Cohesion: 0.21
Nodes (12): addMissingColumns(), addMissingForeignKeys(), conn, DEMO, dump(), esc(), { execFileSync }, fs (+4 more)

### Community 85 - "utils/progression.js"
Cohesion: 0.27
Nodes (10): getPlansForUser(), activeWeeks(), avg(), evaluate(), INTENSITY_LEVEL, LEVELS, requiredLevelForPlan(), requirementsFor() (+2 more)

### Community 86 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 87 - "errors.js"
Cohesion: 0.14
Nodes (8): getactiveUserId(), applyTargetOverrides(), DEFAULTS, getTargetOverrides(), mergeOverrides(), PLAN_NUTRIENTS, ROW_COLUMNS, getProfile()

### Community 88 - "prisma-cli.js"
Cohesion: 0.20
Nodes (9): args, bin, cleanArgs, confirmed, path, prismaArgs, res, { spawnSync } (+1 more)

### Community 89 - "validate.js"
Cohesion: 0.08
Nodes (22): assign(), fieldLabel(), friendlyMessage(), SOURCES, toEntries(), validate(), express, router (+14 more)

### Community 90 - "settings.routes.js"
Cohesion: 0.16
Nodes (6): ALLOWED_THEMES, ALLOWED_UNITS, DEFAULTS, putSettingsSchema, assert, { describe, it }

### Community 91 - "password-policy.test.js"
Cohesion: 0.15
Nodes (13): postresetPassword(), bcrypt, checkPassword(), COMMON, isWeakPassword(), messageFor(), normalizeForCommon(), RULES (+5 more)

### Community 92 - "Topbar.jsx"
Cohesion: 0.08
Nodes (41): getCachedProfile(), NotificationOverlay(), _profileCache, setCachedProfile(), Topbar(), NotificationStreamContext, NotificationStreamProvider(), useNotificationStream() (+33 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.14
Nodes (19): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+11 more)

### Community 94 - "energy.service.js"
Cohesion: 0.12
Nodes (21): addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), workoutKcal(), getRemainingToday(), creditedKcal(), DIFFICULTY_FACTOR (+13 more)

### Community 95 - "sms.service.js"
Cohesion: 0.27
Nodes (11): getSmsStats(), getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId() (+3 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "AppError"
Cohesion: 0.12
Nodes (31): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), makeCode() (+23 more)

### Community 98 - "security.controller.js"
Cohesion: 0.18
Nodes (11): get(), logUserSession(), baseCookieOptions(), getCookieOptions(), isPlainHttpLoopback(), isSecureRequest(), ensureDeviceCookie(), getDeviceId() (+3 more)

### Community 99 - "react"
Cohesion: 0.16
Nodes (16): DOT, GpsBadge(), LABELS, LocationNotice(), RouteReplay(), RunAnalysisOverlay(), RunControls(), useRunControls() (+8 more)

### Community 100 - "workoutLogs.service.js"
Cohesion: 0.12
Nodes (17): attachSetSummary(), cleanExerciseName(), cleanWorkoutType(), createManualWorkout(), endWorkout(), listWorkouts(), listWorkoutsPage(), parseHistoryQuery() (+9 more)

### Community 101 - "HistoryTab.jsx"
Cohesion: 0.23
Nodes (18): ActivityCard(), formatActivityDate(), HistorySkeleton(), HistoryTab(), KudosButton(), RouteThumbnail(), RunSummaryOverlay(), activityTitle() (+10 more)

### Community 102 - "run-tests.js"
Cohesion: 0.19
Nodes (14): allTestFiles(), BACKEND, childEnv(), fs, globToRegExp(), JEST_BIN, main(), parseArgs() (+6 more)

### Community 103 - "MessengerPanel.jsx"
Cohesion: 0.07
Nodes (42): Conventions, ErrorState(), FullPageLoader(), LoadingState(), BrandLoader(), SIZES, AdminRoute(), Avatar() (+34 more)

### Community 104 - "notificationPrefs.service.js"
Cohesion: 0.31
Nodes (8): DEFAULTS, FLAG_KEYS, getPrefs(), isQuietNow(), localMinutes(), savePrefs(), shape(), validTimeZone()

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "CameraWorkout.jsx"
Cohesion: 0.10
Nodes (32): CorrectionBanner(), EarlyExitDialog(), ExerciseBriefing(), loadGuide(), METHOD, norm(), ExerciseChoiceModal(), formStatus() (+24 more)

### Community 107 - "task-notifications-wiring.test.js"
Cohesion: 0.18
Nodes (10): assert, { describe, it, before, beforeEach }, fakeConn, fakeDb, ok, path, sent, src() (+2 more)

### Community 108 - "frontend/.prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, jsxSingleQuote, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 109 - "ref_path"
Cohesion: 0.20
Nodes (7): path, root, folder, fs, path, slug, stamp

### Community 110 - "apiGet"
Cohesion: 0.12
Nodes (24): AdaptiveTipsCard(), TIP_ICONS, TIP_STYLES, INTENSITIES, PersonalPlanSheet(), TAGS, TabBar(), TrainingPrefsSheet() (+16 more)

### Community 111 - "geo.js"
Cohesion: 0.24
Nodes (11): EMPTY_METRICS, useRunTimer(), createGpsTrack(), DEFAULT_GATES, deg2rad(), EARTH_RADIUS_M, evaluateFix(), formatPace() (+3 more)

### Community 112 - "goal-activity-carry.test.js"
Cohesion: 0.33
Nodes (6): assert, base, change(), dbPath, { describe, it, mock }, mkRes()

### Community 113 - "backend/.prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 114 - "Dashboard.jsx"
Cohesion: 0.07
Nodes (62): CoachCard(), optionCopy(), STATUS, AiCoachCard(), CardHead(), DashboardGreeting(), DashboardHero(), EmptyPrompt() (+54 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.15
Nodes (16): createBrevoTransport(), configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage() (+8 more)

### Community 116 - "mapAdapter.js"
Cohesion: 0.14
Nodes (25): RecenterMap(), ROUTE_LAYOUT, RouteLayer(), FALLBACK_CENTER, VitalisMap(), markMapRemoved(), ACCURACY_LAYERS, ACCURACY_MAX_RADIUS_M (+17 more)

### Community 117 - "FoodLogRepo.js"
Cohesion: 0.11
Nodes (9): countForUser(), deleteOwned(), insert(), assert, { describe, it, before, after }, gemini, geminiPath, PLANS (+1 more)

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
Cohesion: 0.19
Nodes (12): CameraOffPlaceholder(), CoachFeedbackOverlay(), BONES, isFaceLandmark(), PoseSkeletonOverlay(), PoseStatusBadge(), RepCounterOverlay(), ScanLineOverlay() (+4 more)

### Community 122 - ".prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 123 - "lib/progression.js"
Cohesion: 0.27
Nodes (15): ChallengeResultCard(), Bar(), ChallengeCard(), LevelsPanel(), Requirement(), challengeBlockReason(), challengeResultText(), challengeTargetText() (+7 more)

### Community 124 - "MealTracker.jsx"
Cohesion: 0.20
Nodes (16): DailySummaryCard(), formatNumber(), MacroCards(), MACROS, pctOf(), buildMonthGrid(), CalendarPopup(), EMPTY_FORM (+8 more)

### Community 125 - "NotificationRepo.js"
Cohesion: 0.07
Nodes (35): ago(), days(), purge(), runOnce(), start(), tick(), deleteBatch(), inTx() (+27 more)

### Community 127 - "repositories-batch1.test.js"
Cohesion: 0.20
Nodes (5): COLUMNS, findByUserId(), upsert(), assert, { describe, it, before, after }

### Community 128 - "apiPost"
Cohesion: 0.16
Nodes (27): formatTime(), useActivityApi(), PushNotificationSettings(), ROWS, statusText(), toMinutes(), toTime(), usePushSubscription() (+19 more)

### Community 129 - "useNutritionTracker.js"
Cohesion: 0.42
Nodes (9): apiAnalyzeFoodImage(), apiDeleteFoodLog(), apiEstimateFoodDensity(), apiSaveFoodLog(), compressImageToBase64(), dataUrlToBlob(), toScanResult(), uniqueKey() (+1 more)

### Community 132 - "usePoseEngine.js"
Cohesion: 0.43
Nodes (7): loadFromFirstSource(), loadMediaPipe(), localCopyAvailable(), pickModelComplexity(), POSE_SOURCES, startScriptLoad(), usePoseEngine()

### Community 134 - "error-codes.test.js"
Cohesion: 0.25
Nodes (6): ERROR_CODES, assert, { describe, it }, fs, path, walk()

### Community 135 - "useGeoLocation.js"
Cohesion: 0.29
Nodes (6): DEFAULT_MAP_CENTER, statusFromError(), useGeolocation(), entries, GPS_DIAGNOSTICS_ENABLED, recordGpsFix()

### Community 137 - "errors.js"
Cohesion: 0.50
Nodes (3): asyncHandler(), assert, { describe, it }

### Community 138 - "Icon"
Cohesion: 0.07
Nodes (44): TONE, Icon(), CSSProperties, react, COARSE_ACCURACY_M, COARSE_COPY, COPY, paceToSeconds() (+36 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.15
Nodes (12): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), dayKeys() (+4 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.07
Nodes (36): aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter(), messageLimiter() (+28 more)

### Community 141 - "meal-notification.test.js"
Cohesion: 0.12
Nodes (18): adobo, adoboMeal, assert, { describe, it, before, beforeEach }, fakeDb, foodLogRepo, goalRepo, path (+10 more)

### Community 142 - "push.service.js"
Cohesion: 0.18
Nodes (19): isMissingSchema(), ALLOWED_HOST_SUFFIXES, allowedSuffixes(), countActive(), crypto, endpointHash(), hasSubscription(), isAllowedEndpoint() (+11 more)

### Community 143 - "Sidebar.jsx"
Cohesion: 0.19
Nodes (18): Sidebar(), SidebarAccount(), SidebarRow(), SidebarSection(), LogoutConfirmDialog(), ADMIN_GROUPS, AdminRow(), AdminSidebar() (+10 more)

### Community 144 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 145 - "foodInfo.test.js"
Cohesion: 0.47
Nodes (7): SugarSodiumCard(), goalIntakeNote(), LIMITS, limitStatus(), num(), status(), sugarSodiumTotals()

### Community 147 - "public.service.js"
Cohesion: 0.12
Nodes (11): isLocalHost, mysql, pool, sslFlag, cache, crypto, getLandingStats(), recordVisit() (+3 more)

### Community 148 - "check-syntax.js"
Cohesion: 0.22
Nodes (6): collect(), { execSync }, files, fs, path, migrate()

### Community 149 - "trainingInsights.service.js"
Cohesion: 0.14
Nodes (9): assertMode(), buildTips(), collectStats(), getInsights(), assert, { describe, it, before, after }, stamp, assert (+1 more)

### Community 150 - "auth-revocation.test.js"
Cohesion: 0.17
Nodes (12): signSession(), verifySession(), getme(), postDeactivate(), postlogout(), getClearCookieOptions(), assert, authedReq() (+4 more)

### Community 151 - "ActivityMap.jsx"
Cohesion: 0.11
Nodes (27): GOOGLE_CLIENT_ID, applyRootTheme(), fetchServerTheme(), persistServerTheme(), resolveEffective(), ThemeProvider(), AdminBottomNav(), ADMIN_NAV (+19 more)

### Community 152 - "goalProfile.test.js"
Cohesion: 0.31
Nodes (6): getGoalProfile(), GOAL_PROFILES, GOAL_TYPES, assert, BASE, { describe, it }

### Community 153 - "tsconfig.typecheck.json"
Cohesion: 0.29
Nodes (6): compilerOptions, noEmit, exclude, extends, include, ./jsconfig.json

### Community 155 - "devDependencies"
Cohesion: 0.25
Nodes (8): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, typescript@^5.9.3, @types/node, jest, typescript

### Community 156 - "ai-privacy.test.js"
Cohesion: 0.22
Nodes (8): assert, { describe, it }, end, fs, path, personalize, src, start

### Community 157 - "Database Migrations — Vitalis (Prisma Migrate)"
Cohesion: 0.25
Nodes (7): Adding a migration, Caveat — what Prisma's schema cannot express, Database Migrations — Vitalis (Prisma Migrate), Everyday commands (from `backend/`), Fresh DB vs existing DB, Legacy table, Verification

### Community 158 - "fuzzy-name.test.js"
Cohesion: 0.30
Nodes (12): searchUsers(), allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore() (+4 more)

### Community 159 - "plans-personal.test.js"
Cohesion: 0.15
Nodes (9): assert, dbPath, { describe, it, beforeEach }, executed, fakeDb, mockRes(), res, nutrientRepoPath (+1 more)

### Community 160 - "scanReview.js"
Cohesion: 0.20
Nodes (19): formatAmount(), isPer100(), kcalFromMacros(), MAX_GRAMS, normalizeGrams(), round1(), roundKcal(), scaleFromPer100() (+11 more)

### Community 162 - "MealTrackerDiary.jsx"
Cohesion: 0.42
Nodes (8): resolveAssetUrl(), DiarySkeleton(), formatNumber(), loggedTime(), MEAL_META, MealDiary(), MealItem(), MealThumbnail()

### Community 163 - "email-delivery.test.js"
Cohesion: 0.25
Nodes (5): assert, { it }, jwt, repoPath, rows

### Community 167 - "workoutGuide.js"
Cohesion: 0.07
Nodes (47): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), MobileWorkoutPills(), PICKER_OPTIONS, CardArt(), CHOOSER_FILTERS, CHOOSER_GROUPS (+39 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.32
Nodes (11): RoutineCard(), RoutinePlayer(), PlanDayRoutine(), useDayRoutine(), buildSteps(), currentSide(), formatDose(), formatSeconds() (+3 more)

### Community 169 - "validation-middleware.test.js"
Cohesion: 0.29
Nodes (6): app(), assert, { describe, it }, express, reached, request

### Community 171 - "coach.routes.js"
Cohesion: 0.18
Nodes (10): aiQuota(), aiRouteLimiter, aiSummaryLimiter, express, router, coachRouteLimiter, express, router (+2 more)

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.25
Nodes (7): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC

### Community 173 - "RightPanel.jsx"
Cohesion: 0.43
Nodes (4): NeuralStatusCard(), RightPanel(), SessionLog(), SessionLogRow()

### Community 174 - "reminderRules.js"
Cohesion: 0.16
Nodes (7): KIND_LABELS, DEFAULT_PREFS, dueReminders(), isQuietHour(), KINDS, nextVariant(), PREF_KEYS

### Community 175 - "email-verification.test.js"
Cohesion: 0.17
Nodes (6): assert, { it }, jwt, queries, tokens, welcome

### Community 176 - "ref_fs"
Cohesion: 0.29
Nodes (5): assert, bcrypt, fs, mysql, path

### Community 177 - "lib/fuzzyName.js"
Cohesion: 0.42
Nodes (9): allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore(), names() (+1 more)

### Community 178 - "BmiRecordRepo.js"
Cohesion: 0.20
Nodes (5): countForUser(), findLatestPositiveWeightKg(), findPreviousWeightKg(), insert(), latestWeightKg()

### Community 179 - "security.test.js"
Cohesion: 0.38
Nodes (5): app, request, assertNoSensitiveFields(), assertNoStackTrace(), SENSITIVE_KEYS

### Community 180 - "notification.service.js"
Cohesion: 0.24
Nodes (4): createNotification(), hasExtras(), insertExtended(), TYPES

### Community 181 - "google-avatar.test.js"
Cohesion: 0.29
Nodes (5): assert, dbPath, { describe, it, beforeEach }, gauthPath, servicePath

### Community 182 - "Frontend Architecture — Vitalis"
Cohesion: 0.29
Nodes (6): Build, Frontend Architecture — Vitalis, Principles, Related, State, Structure

### Community 183 - "feedback.routes.js"
Cohesion: 0.40
Nodes (3): express, router, feedbackSchema

### Community 184 - "utils/nutrition.js"
Cohesion: 0.21
Nodes (18): isMissingTable(), estimateFoodDensity(), readDensityCache(), writeDensityCache(), clamp(), DENSITY_WRAPPERS, kcalFromMacros(), normalizeFoodName() (+10 more)

### Community 185 - "ActivityMap/components/index.js"
Cohesion: 0.16
Nodes (17): AccuracyCircle(), FitRoute(), GeoJsonLayer(), createMarkerElement(), MapMarker(), MapZoomControls(), RecenterButton(), changeOwners() (+9 more)

### Community 186 - "socketHandler.js"
Cohesion: 0.47
Nodes (4): getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies()

### Community 187 - "plan-exercise-guides.test.js"
Cohesion: 0.29
Nodes (4): assert, { describe, it }, fs, path

### Community 188 - "generate-vapid-keys.js"
Cohesion: 0.40
Nodes (4): web-push@^4.0.0, keys, webpush, web-push

### Community 189 - "Notifications and Web Push"
Cohesion: 0.20
Nodes (9): Adding a notification type, Endpoints (all authenticated, all act only on `req.user.id`), Flow, Migration (not applied automatically by me), Notification matrix, Notifications and Web Push, Platform notes (not verified on physical devices), Scheduling (+1 more)

### Community 192 - "src/config/env.js"
Cohesion: 0.50
Nodes (3): _jwt, missing, required

### Community 194 - "migrations.test.js"
Cohesion: 0.24
Nodes (8): assert, { describe, it }, dir, fs, init(), path, read(), seeds()

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1597 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `react-router-dom` to `Log.jsx`, `Landing.jsx`, `main.jsx`, `Sidebar.jsx`, `AppRoutes.jsx`, `VerifyPhone.jsx`, `ActivityMap.jsx`, `Profile.jsx`, `frontend/package.json`, `Modal`, `workoutGuide.js`, `AdminOverview.jsx`, `DayTracker.jsx`, `src/components/index.js`, `Onboarding.jsx`, `ForgotPasswordModal.jsx`, `Topbar.jsx`, `react`, `MessengerPanel.jsx`, `CameraWorkout.jsx`, `apiGet`, `Dashboard.jsx`, `lib/progression.js`, `MealTracker.jsx`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `validation-schemas.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06854838709677419 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Icon` to `apiPost`, `useNutritionTracker.js`, `usePoseEngine.js`, `Log.jsx`, `useGeoLocation.js`, `Landing.jsx`, `main.jsx`, `AppRoutes.jsx`, `react-router-dom`, `Sidebar.jsx`, `ActivityMap.jsx`, `VerifyPhone.jsx`, `Profile.jsx`, `frontend/package.json`, `MealTrackerDiary.jsx`, `Modal`, `workoutGuide.js`, `RoutinePlayer.jsx`, `ScanResult.jsx`, `RightPanel.jsx`, `AdminOverview.jsx`, `DayTracker.jsx`, `src/components/index.js`, `ActivityMap/components/index.js`, `Onboarding.jsx`, `MealTrackerQuickLog.jsx`, `MacroCoachCard.jsx`, `ForgotPasswordModal.jsx`, `Topbar.jsx`, `react`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `CameraWorkout.jsx`, `apiGet`, `geo.js`, `Dashboard.jsx`, `mapAdapter.js`, `WebcamFeed.jsx`, `MealTracker.jsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `_helpers.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13230769230769232 - nodes in this community are weakly interconnected._
- **Why does `AppError` connect `AppError` to `pushNotification.controller.js`, `errors.js`, `clientDateFromQuery`, `push.service.js`, `progress.service.js`, `auth.service.js`, `trainingInsights.service.js`, `AppError`, `forgotpassword.service.js`, `progression.service.js`, `goals.service.js`, `upload.js`, `callGeminiWithFallback`, `routes/index.js`, `app.js`, `phoneVerification.service.js`, `utils/nutrition.js`, `trainingPrefs.service.js`, `messenger.controller.js`, `notification.controller.js`, `reminder.service.js`, `messenger.service.js`, `email.service.js`, `validate.js`, `workoutLogs.service.js`, `notificationPrefs.service.js`, `NotificationRepo.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._