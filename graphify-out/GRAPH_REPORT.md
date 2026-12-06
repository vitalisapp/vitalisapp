# Graph Report - vitalisapp  (2026-12-06)

## Corpus Check
- 954 files · ~770,285 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 4530 nodes · 11246 edges · 204 communities (188 shown, 16 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 968 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e25b9e67`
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
- useAuth
- piece-count.test.js
- WorkoutLogRepo.js
- app.js
- phoneVerification.service.js
- progress.controller.js
- formChecks.test.js
- compilerOptions
- package.json
- _helpers.js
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
- Topbar.jsx
- Vitalis
- compilerOptions
- generate-email-assets.js
- streaks.service.js
- notification.controller.js
- reminder.service.js
- messenger.service.js
- ref_path
- food-traits.test.js
- ForgotPasswordModal.jsx
- email.service.js
- build-database-sql.js
- react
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
- ActivityMap.jsx
- workoutLogs.service.js
- HistoryTab.jsx
- run-tests.js
- MessengerPanel.jsx
- Register.jsx
- controllers/README.md
- CameraWorkout.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- CommunityFeed.jsx
- apiGet
- goalSelection.js
- goal-activity-carry.test.js
- backend/.prettierrc.json
- Dashboard.jsx
- foodImage.service.js
- mapAdapter.js
- FitnessGoalRepo.js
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
- apiClient.js
- pushNotification.controller.js
- usePoseEngine.js
- Verification email delivery status
- error-codes.test.js
- lib/goalSetup.js
- admin.service.js
- Icon
- clientDateFromQuery
- rateLimits.js
- meal-notification.test.js
- push.service.js
- Sidebar.jsx
- password-login-compat.test.js
- foodInfo.test.js
- lib/avatar.js
- public.service.js
- check-syntax.js
- sms-verification.test.js
- planEngine.js
- ActivityMap.jsx
- ProgressOverviewChart.jsx
- tsconfig.typecheck.json
- vercel.json
- devDependencies
- buildSampleDataset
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
- StreakJourney.jsx
- sql-quotes.test.js
- RightPanel.jsx
- reminderRules.js
- auth.routes.js
- ref_fs
- lib/fuzzyName.js
- BmiRecordRepo.js
- security.test.js
- notification.service.js
- bmi.js
- Frontend Architecture — Vitalis
- validate.js
- utils/nutrition.js
- Explore.jsx
- WeekCalendarCard.jsx
- useUrlFilters
- generate-vapid-keys.js
- Notifications and Web Push
- res
- src/config/env.js
- migrations.test.js
- config/db.js
- brevo-transport.test.js
- LegalModals.jsx
- notificationMaintenance.js
- ForgotPassword.jsx
- reminder-rules.test.js
- lazyWithReload.js

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 253 edges
2. `react` - 162 edges
3. `client()` - 142 edges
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

## Communities (204 total, 16 thin omitted)

### Community 0 - "validation-schemas.test.js"
Cohesion: 0.06
Nodes (21): postIdParams, roleSchema, statusSchema, userIdParams, createFoodLogSchema, mealParams, userParams, userParams (+13 more)

### Community 1 - "_helpers.js"
Cohesion: 0.10
Nodes (18): insert(), addToDay(), findForToday(), listBurnBetween(), dbToday(), { Prisma }, toDateOnly(), claim() (+10 more)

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
Cohesion: 0.09
Nodes (21): getPlansForUser(), assertCanStartPlan(), activeWeeks(), avg(), evaluate(), INTENSITY_LEVEL, LEVELS, requiredLevelForPlan() (+13 more)

### Community 6 - "Log.jsx"
Cohesion: 0.10
Nodes (41): API_BASE_URL, YearlyBmi(), downloadTextFile(), ExportTab(), STATUS, SummaryInsights(), SummaryStats(), Trend() (+33 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (33): jsonwebtoken@^9.0.3, app, bcrypt, jwt, registered, request, app, request (+25 more)

### Community 8 - "backend/package.json"
Cohesion: 0.05
Nodes (48): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, dotenv@^17.4.0, express@^5.2.1, express-rate-limit@^7.4.1 (+40 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.11
Nodes (24): EXCLUSION_CATEGORIES, EXERCISES, COOLDOWN_MOVES, WARMUP_MOVES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS (+16 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "notification.controller.js"
Cohesion: 0.16
Nodes (12): dispatch(), CATEGORY_FALLBACK, DEFAULT_TEMPLATE, describePush(), GROUPS, NEVER_PUSH_SOURCES, PRIORITIES, safeUrl() (+4 more)

### Community 12 - "ActivityLogRepo.js"
Cohesion: 0.19
Nodes (13): aggregateForUser(), deleteOwned(), DETAIL, findBest(), findById(), findOwnedBasic(), findOwnedDetail(), listBurnRows() (+5 more)

### Community 13 - "main.jsx"
Cohesion: 0.10
Nodes (17): @fontsource/bebas-neue@^5.3.0, @fontsource/dm-sans@^5.3.0, @fontsource/inter@^5.2.8, @fontsource/manrope@^5.2.8, material-symbols@^0.44.0, @react-oauth/google@^0.13.4, GOOGLE_CLIENT_ID, installGlobalButtonLoading() (+9 more)

### Community 14 - "client"
Cohesion: 0.07
Nodes (41): add(), countForActivity(), exists(), givenBy(), remove(), findStatus(), recordStatus(), client() (+33 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.07
Nodes (45): App(), AppProviders(), AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent (+37 more)

### Community 16 - "react-router-dom"
Cohesion: 0.16
Nodes (17): AccountPageShell(), PageHeader(), ThemeToggle(), VARIANTS, ThemeContext, FAQS, HelpSupport(), URL_FILTERS (+9 more)

### Community 17 - "progress.service.js"
Cohesion: 0.10
Nodes (31): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+23 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.07
Nodes (30): signSession(), verifySession(), getme(), getverifyEmail(), jwt, loginIpLimiter, notifyNewDevice(), postchangePassword() (+22 more)

### Community 19 - "auth.service.js"
Cohesion: 0.12
Nodes (26): bcrypt, checkRateLimit(), clearAttempts(), crypto, deactivateAccount(), fetchGooglePicture(), getMe(), getRateLimit() (+18 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.12
Nodes (24): safeParseAI(), aiSummary(), buildNutritionSection(), buildProjection(), buildRuleSummary(), coachTip(), dailySummary(), fitnessAnalysis() (+16 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.07
Nodes (19): stripDataUriPrefix(), buildFoodDensityPrompt(), isMissingTable(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview() (+11 more)

### Community 23 - "VerifyPhone.jsx"
Cohesion: 0.18
Nodes (15): NetworkNotice(), SUPPORTED, UNSUPPORTED, VerifyPhone(), postVerifyRoute(), OtpInput(), formatPhMobile(), isValidPhMobile() (+7 more)

### Community 24 - "AppError"
Cohesion: 0.10
Nodes (31): ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan(), deletePersonalPlan(), enroll() (+23 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.09
Nodes (34): WarningBadge(), activityLabel(), Toast(), VARIANTS, useAvatar(), activityFactors, bmiCategory(), BodyMetricsPanel() (+26 more)

### Community 27 - "project.yml"
Cohesion: 0.08
Nodes (25): activation_command, activation_command_timeout, added_modes, agent_interface, default_modes, encoding, excluded_apis, excluded_tools (+17 more)

### Community 28 - "frontend/package.json"
Cohesion: 0.07
Nodes (38): browserslist, dependencies, @bryllim/workout-guide@^1.0.0, chart.js@^4.5.1, @fontsource/playfair-display@^5.3.0, @fontsource/poppins@^5.3.0, framer-motion@^12.40.0, maplibre-gl@^6.19.0 (+30 more)

### Community 29 - "forgotpassword.service.js"
Cohesion: 0.21
Nodes (14): changePassword(), sendPasswordResetOtpEmail(), checkOtpLock(), clearOtpFailures(), crypto, normEmail(), otpFailures, recordOtpFailure() (+6 more)

### Community 30 - "progressOverview.js"
Cohesion: 0.18
Nodes (22): addDays(), aggregateOverview(), buildBuckets(), chooseBucket(), diffDays(), endOfMonthISO(), findBucket(), fmtShort() (+14 more)

### Community 31 - "ref_node_assert"
Cohesion: 0.05
Nodes (32): asyncHandler(), assert, { describe, it }, assert, { describe, it }, plan, assert, { describe, it, beforeEach, afterEach } (+24 more)

### Community 32 - "progression.service.js"
Cohesion: 0.12
Nodes (15): BY_KEY, CHALLENGES, getChallenge(), challengeView(), collectStats(), completeChallenge(), computeLevel(), currentLevel() (+7 more)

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

### Community 38 - "Modal"
Cohesion: 0.18
Nodes (17): Button(), ConfirmDialog(), Modal(), SIZES, RunAnalysisOverlay(), GoalDetailSheet(), goalIcon(), QuickLog() (+9 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.07
Nodes (31): listUsers(), byAttention(), FLAG_GROUPS, fmt(), getEngagement(), getMonitoring(), getStatusMap(), getUserActivity() (+23 more)

### Community 40 - "upload.js"
Cohesion: 0.11
Nodes (25): fs, main(), path, postanalyzePic(), postUserId(), postUserIdSuggestPlan(), ALLOWED_CATEGORIES, categoryDir() (+17 more)

### Community 41 - "callGeminiWithFallback"
Cohesion: 0.16
Nodes (21): aiConfigured(), callGeminiWithFallback(), callOpenRouter(), withTimeout(), WORKOUT_TYPES, analyzePose(), getCoachingCue(), applyChoice() (+13 more)

### Community 42 - "foodLogs.routes.js"
Cohesion: 0.09
Nodes (16): express, read, router, analyzeUpload, express, mealUpload, router, write (+8 more)

### Community 43 - "ScanResult.jsx"
Cohesion: 0.14
Nodes (22): asItem(), EXTRA, FIELDS, NumberField(), ScanItemEditor(), toDraft(), withValues(), cleanFoodName() (+14 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.07
Nodes (26): norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS (+18 more)

### Community 45 - "routes/index.js"
Cohesion: 0.05
Nodes (56): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+48 more)

### Community 46 - "createNotificationSound"
Cohesion: 0.10
Nodes (29): createNotificationSound(), announceUnread(), arm(), disarm(), dispose(), drain(), enqueue(), flushQueue() (+21 more)

### Community 47 - "AdminOverview.jsx"
Cohesion: 0.06
Nodes (106): Badge(), ConfirmDialog(), Kpi(), MiniStat(), PageHero(), Pager(), Panel(), SearchField() (+98 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.14
Nodes (26): DayTracker(), mapPlanSchedule(), WEEKDAY_LETTERS, ExerciseFrame(), ExerciseGuideModal(), LEVEL, load(), norm() (+18 more)

### Community 49 - "useAuth"
Cohesion: 0.09
Nodes (29): LANDING_MODULES, AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES (+21 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.24
Nodes (9): findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount(), assert (+1 more)

### Community 51 - "WorkoutLogRepo.js"
Cohesion: 0.06
Nodes (52): caloriesToday(), countForUser(), countOnDay(), deleteOwned(), distinctDaysAfter(), insert(), latestDay(), listPage() (+44 more)

### Community 52 - "app.js"
Cohesion: 0.11
Nodes (18): app, http, io, { Server }, cookieParser, cors, createApp(), express (+10 more)

### Community 53 - "phoneVerification.service.js"
Cohesion: 0.25
Nodes (12): cleanStr(), putupdate(), buildMessage(), crypto, hashValue(), safeEqualHex(), secondsUntil(), sendCode() (+4 more)

### Community 54 - "progress.controller.js"
Cohesion: 0.12
Nodes (3): getOverview(), getSummary(), wantsSample()

### Community 55 - "formChecks.test.js"
Cohesion: 0.44
Nodes (7): blank(), pt(), pushupPose(), rad(), side, squatPose(), squatRep()

### Community 56 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowJs, baseUrl, checkJs, jsx, lib, module, moduleResolution (+7 more)

### Community 57 - "package.json"
Cohesion: 0.12
Nodes (15): author, bugs, url, description, homepage, keywords, license, main (+7 more)

### Community 58 - "_helpers.js"
Cohesion: 0.08
Nodes (29): getactiveUserId(), listImageState(), saveImage(), search(), findByName(), saveEstimate(), compat(), isUniqueViolation() (+21 more)

### Community 59 - "common.schema.js"
Cohesion: 0.04
Nodes (69): CATEGORIES, ALLOWED, editSchema, idParams, nullableNumber(), saveSchema, accessCode, changeEmail (+61 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.13
Nodes (17): assertMode(), buildTips(), collectStats(), getInsights(), cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES (+9 more)

### Community 61 - "copy-plan-frames.mjs"
Cohesion: 0.06
Nodes (26): assert, { describe, it }, end, fs, path, personalize, src, start (+18 more)

### Community 62 - "scripts"
Cohesion: 0.05
Nodes (42): scripts, db:create, db:diff, db:migrate, db:migrate:dry, db:sql, db:status, dev (+34 more)

### Community 63 - "Onboarding.jsx"
Cohesion: 0.09
Nodes (34): ActivityDetail(), SleepNote(), ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS, FOCUSES, GOAL_TYPES, humanizeOption() (+26 more)

### Community 64 - "ref_crypto"
Cohesion: 0.29
Nodes (8): changeEmail(), createVerificationToken(), resendVerification(), sendVerificationEmail(), jwt, normalizeId(), record(), trackingToken()

### Community 65 - "messenger.controller.js"
Cohesion: 0.15
Nodes (15): deleteOne(), getMembers(), idParam(), patchUpdate(), getcontactsUserId(), getfriendsRequests(), getfriendsStatus(), getmessagesUserIdContactId() (+7 more)

### Community 66 - "repositories-workouts.test.js"
Cohesion: 0.06
Nodes (28): t, coerceIds(), intIdCoercion, isIntIdKey(), { PrismaClient }, STRING_ID_COLUMNS, toInt(), assert (+20 more)

### Community 67 - "MealTrackerQuickLog.jsx"
Cohesion: 0.27
Nodes (12): Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips(), ManualMealForm() (+4 more)

### Community 68 - "allergies.service.js"
Cohesion: 0.29
Nodes (11): ALLERGEN_GROUPS, attachMatches(), escapeRegExp(), getAllergies(), groupIndex(), matchAllergies(), norm(), sanitizeList() (+3 more)

### Community 69 - "planEngine.js"
Cohesion: 0.16
Nodes (11): saveBmi(), summarizeYears(), yearlySummary(), BMI_CLASSES, classifyBmi(), healthyWeightRange(), parseSleepHours(), sleepGuidance() (+3 more)

### Community 70 - "taskNotifications.js"
Cohesion: 0.22
Nodes (12): getRemainingToday(), activityMessage(), fmtKcal(), fmtMinutes(), mealMessage(), MEASURE_LABELS, measurementMessage(), plural() (+4 more)

### Community 71 - "MacroCoachCard.jsx"
Cohesion: 0.25
Nodes (10): EMPTY, round1(), todayKey(), useTodayMeals(), macroCoachMessage(), MacroCoachCard(), useActiveGoal(), qk (+2 more)

### Community 72 - "Topbar.jsx"
Cohesion: 0.16
Nodes (18): getCachedProfile(), NotificationOverlay(), _profileCache, setCachedProfile(), Topbar(), Dropdown(), getSettingsItems(), NotificationStreamContext (+10 more)

### Community 73 - "Vitalis"
Cohesion: 0.14
Nodes (13): Docs, Environment, Features, Frontend, License, Prerequisites, Scripts, Setup — backend (+5 more)

### Community 74 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowJs, checkJs, lib, maxNodeModuleJsDepth, module, moduleResolution, resolveJsonModule (+6 more)

### Community 75 - "generate-email-assets.js"
Cohesion: 0.20
Nodes (11): sharp@^0.35.5, COLORS, fs, GLYPHS, LOGO_SRC, main(), OUT_DIR, path (+3 more)

### Community 76 - "streaks.service.js"
Cohesion: 0.29
Nodes (7): dayKeys(), getStreakSummary(), shiftDay(), weekdayIndex(), assert, { describe, it, beforeEach }, scenario

### Community 77 - "notification.controller.js"
Cohesion: 0.22
Nodes (15): addClient(), broadcast(), broadcastEvent(), clientCount(), clients, notifyUser(), post(), putIdRead() (+7 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.20
Nodes (18): activityFacts(), claim(), dayDiff(), firstName(), getPrefs(), isMissingSchema(), notify(), reminderHistory() (+10 more)

### Community 79 - "messenger.service.js"
Cohesion: 0.12
Nodes (10): createMessage(), FRIEND_STATUSES, getMessagesBetween(), getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies(), toWireMessage() (+2 more)

### Community 80 - "ref_path"
Cohesion: 0.09
Nodes (21): args, path, args, bin, cleanArgs, confirmed, path, prismaArgs (+13 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.13
Nodes (22): getFoodCatalog(), searchFoodCatalog(), CATEGORIES, dailyLimits(), describeFood(), foodTraits(), FRIED, goalFit() (+14 more)

### Community 82 - "ForgotPasswordModal.jsx"
Cohesion: 0.16
Nodes (20): ChangePasswordModal(), ForgotPasswordModal(), STEP_LABELS, STEP_META, PasswordField(), PasswordStrength(), post(), useForgotPassword() (+12 more)

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (17): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), deliver() (+9 more)

### Community 84 - "build-database-sql.js"
Cohesion: 0.21
Nodes (12): addMissingColumns(), addMissingForeignKeys(), conn, DEMO, dump(), esc(), { execFileSync }, fs (+4 more)

### Community 85 - "react"
Cohesion: 0.11
Nodes (17): LogActivityModal(), Input(), CSSProperties, react, DOT, LABELS, COARSE_ACCURACY_M, COARSE_COPY (+9 more)

### Community 86 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 87 - "errors.js"
Cohesion: 0.14
Nodes (7): getActiveGoalForSummary(), applyTargetOverridesToRow(), DEFAULTS, getTargetOverrides(), mergeOverrides(), PLAN_NUTRIENTS, ROW_COLUMNS

### Community 88 - "progressInsights.js"
Cohesion: 0.24
Nodes (19): addDays(), buildProgressSummary(), buildTimeline(), diffDays(), goalDirection(), isISO(), minutesInsight(), nutritionInsights() (+11 more)

### Community 89 - "account-validation.test.js"
Cohesion: 0.17
Nodes (7): makeCode(), ageOn(), checkDob(), assert, { describe, it }, NOW, { z }

### Community 90 - "settings.routes.js"
Cohesion: 0.18
Nodes (6): express, router, ALLOWED_THEMES, ALLOWED_UNITS, DEFAULTS, putSettingsSchema

### Community 91 - "password-policy.test.js"
Cohesion: 0.14
Nodes (15): postresetPassword(), syncPasswordHealth(), bcrypt, checkPassword(), COMMON, isWeakPassword(), messageFor(), needsRehash() (+7 more)

### Community 92 - "Notifications.jsx"
Cohesion: 0.17
Nodes (22): NotificationCard(), NotificationEmpty(), NotificationSkeleton(), CATEGORY_META, dayDiff(), formatFullTime(), formatRelativeTime(), getCategory() (+14 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.14
Nodes (19): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+11 more)

### Community 94 - "energy.service.js"
Cohesion: 0.12
Nodes (20): addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), workoutKcal(), getDailyStats(), creditedKcal(), DIFFICULTY_FACTOR (+12 more)

### Community 95 - "sms.service.js"
Cohesion: 0.27
Nodes (11): getSmsStats(), getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId() (+3 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "accessGroups.service.js"
Cohesion: 0.24
Nodes (17): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), members() (+9 more)

### Community 98 - "security.controller.js"
Cohesion: 0.13
Nodes (13): get(), logUserSession(), baseCookieOptions(), getCookieOptions(), isPlainHttpLoopback(), isSecureRequest(), ensureDeviceCookie(), getDeviceId() (+5 more)

### Community 99 - "ActivityMap.jsx"
Cohesion: 0.09
Nodes (31): GpsBadge(), LocationNotice(), MapZoomControls(), RunControls(), DEFAULT_MAP_CENTER, statusFromError(), useGeolocation(), useRunControls() (+23 more)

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
Cohesion: 0.12
Nodes (25): logout(), Conventions, EmptyState(), BrandLoader(), SIZES, useNotificationStream(), useDashboardData(), buildThread() (+17 more)

### Community 104 - "Register.jsx"
Cohesion: 0.17
Nodes (13): ENV_ERROR, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, PasswordChecklist(), getAccessCode(), readCode() (+5 more)

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "CameraWorkout.jsx"
Cohesion: 0.09
Nodes (42): CorrectionBanner(), EarlyExitDialog(), ExerciseBriefing(), loadGuide(), METHOD, norm(), formStatus(), FormStatusPill() (+34 more)

### Community 107 - "task-notifications-wiring.test.js"
Cohesion: 0.18
Nodes (10): assert, { describe, it, before, beforeEach }, fakeConn, fakeDb, ok, path, sent, src() (+2 more)

### Community 108 - "frontend/.prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, jsxSingleQuote, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 109 - "CommunityFeed.jsx"
Cohesion: 0.17
Nodes (16): ErrorState(), LoadingState(), Avatar(), CommunityFeed(), PostSkeleton(), previewText(), renderRichText(), SCOPES (+8 more)

### Community 110 - "apiGet"
Cohesion: 0.11
Nodes (28): formatTime(), useActivityApi(), useWorkoutSession(), AdaptiveTipsCard(), TIP_ICONS, TIP_STYLES, INTENSITIES, PersonalPlanSheet() (+20 more)

### Community 111 - "goalSelection.js"
Cohesion: 0.24
Nodes (16): GoalMultiSelect(), CLASH, clashKey(), conflictFor(), describeGoalMix(), fromList(), makeMain(), MAX_GOALS (+8 more)

### Community 112 - "goal-activity-carry.test.js"
Cohesion: 0.33
Nodes (6): assert, base, change(), dbPath, { describe, it, mock }, mkRes()

### Community 113 - "backend/.prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 114 - "Dashboard.jsx"
Cohesion: 0.11
Nodes (38): AiCoachCard(), CardHead(), DashboardGreeting(), DashboardHero(), EmptyPrompt(), GRID_LINES, IconTile(), MacroFocusCard() (+30 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.28
Nodes (10): configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage(), searchQuery() (+2 more)

### Community 116 - "mapAdapter.js"
Cohesion: 0.10
Nodes (40): AccuracyCircle(), FitRoute(), GeoJsonLayer(), createMarkerElement(), MapMarker(), RecenterButton(), RecenterMap(), ROUTE_LAYOUT (+32 more)

### Community 117 - "FitnessGoalRepo.js"
Cohesion: 0.11
Nodes (20): applyRecalibration(), archiveActive(), createActive(), DATE_COLUMNS, findActive(), findActiveExperienceLevel(), findActiveGoalType(), findActiveTargets() (+12 more)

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
Cohesion: 0.19
Nodes (17): CameraScanner(), DailySummaryCard(), formatNumber(), MacroCards(), MACROS, pctOf(), buildMonthGrid(), CalendarPopup() (+9 more)

### Community 125 - "NotificationRepo.js"
Cohesion: 0.16
Nodes (16): inTx(), isMissingColumn(), countUnread(), countUnreadBySource(), EXTENDED_SELECT, insertBasic(), insertExtended(), LEGACY_SELECT (+8 more)

### Community 127 - "useToastStore"
Cohesion: 0.17
Nodes (15): ICONS, NotificationProvider(), Toast(), ToastContainer(), useToast(), AddWorkoutModal(), clampReps(), clampSets() (+7 more)

### Community 128 - "apiPost"
Cohesion: 0.23
Nodes (19): useCoachWeek(), PushNotificationSettings(), ROWS, statusText(), toMinutes(), toTime(), usePushSubscription(), apiPost() (+11 more)

### Community 129 - "apiClient.js"
Cohesion: 0.19
Nodes (19): apiAnalyzeFoodImage(), apiDeleteFoodLog(), apiEstimateFoodDensity(), apiSaveFoodLog(), compressImageToBase64(), dataUrlToBlob(), toScanResult(), uniqueKey() (+11 more)

### Community 132 - "usePoseEngine.js"
Cohesion: 0.43
Nodes (7): loadFromFirstSource(), loadMediaPipe(), localCopyAvailable(), pickModelComplexity(), POSE_SOURCES, startScriptLoad(), usePoseEngine()

### Community 134 - "error-codes.test.js"
Cohesion: 0.25
Nodes (6): ERROR_CODES, assert, { describe, it }, fs, path, walk()

### Community 135 - "lib/goalSetup.js"
Cohesion: 0.17
Nodes (16): EQUIPMENT_ICONS, LOCATIONS, MINS_PRESETS, checkTargetDate(), cleanExtraGoals(), EXCLUSION_CATEGORIES, EXPERIENCE_LEVELS, extraGoalBlockReason() (+8 more)

### Community 137 - "admin.service.js"
Cohesion: 0.20
Nodes (12): assertMutableAdmin(), changeUserRole(), deleteCommunityPost(), deleteUser(), forceSignout(), _getTargetUser(), getUserDetail(), ROLES (+4 more)

### Community 138 - "Icon"
Cohesion: 0.10
Nodes (33): Icon(), paceToSeconds(), SplitRows(), StatsPanel(), StatusPill(), formatBestDate(), LoadingState(), ProgressArt() (+25 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.17
Nodes (8): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), clientDateFromQuery()

### Community 140 - "rateLimits.js"
Cohesion: 0.09
Nodes (28): aiQuota(), aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter() (+20 more)

### Community 141 - "meal-notification.test.js"
Cohesion: 0.12
Nodes (18): adobo, adoboMeal, assert, { describe, it, before, beforeEach }, fakeDb, foodLogRepo, goalRepo, path (+10 more)

### Community 142 - "push.service.js"
Cohesion: 0.12
Nodes (27): isMissingSchema(), DEFAULTS, FLAG_KEYS, getPrefs(), isQuietNow(), localMinutes(), savePrefs(), shape() (+19 more)

### Community 143 - "Sidebar.jsx"
Cohesion: 0.23
Nodes (14): FeedbackModal(), Sidebar(), SidebarAccount(), SidebarRow(), SidebarSection(), LogoutConfirmDialog(), AdminBottomNav(), ADMIN_NAV (+6 more)

### Community 144 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 145 - "foodInfo.test.js"
Cohesion: 0.47
Nodes (7): SugarSodiumCard(), goalIntakeNote(), LIMITS, limitStatus(), num(), status(), sugarSodiumTotals()

### Community 146 - "lib/avatar.js"
Cohesion: 0.20
Nodes (14): GOAL_KEYS, prettyBio(), toE164Phone(), toLocalPhone(), useProfile(), AVATAR_SURFACES, avatarGradient(), avatarSurface() (+6 more)

### Community 147 - "public.service.js"
Cohesion: 0.24
Nodes (7): cache, crypto, getLandingStats(), recordVisit(), safeActiveUserCount(), safeCount(), safeManualLogPct()

### Community 148 - "check-syntax.js"
Cohesion: 0.22
Nodes (6): collect(), { execSync }, files, fs, path, migrate()

### Community 149 - "sms-verification.test.js"
Cohesion: 0.16
Nodes (11): crypto, assert, createDb(), crypto, dbPath, { describe, it, beforeEach, afterEach }, installDb(), lastCode() (+3 more)

### Community 150 - "planEngine.js"
Cohesion: 0.19
Nodes (12): ACTIVITY_FACTORS, ageFromDob(), calcBmi(), calcBmr(), generatePlan(), PROTEIN_PER_KG, proteinPerKgFor(), assert (+4 more)

### Community 151 - "ActivityMap.jsx"
Cohesion: 0.15
Nodes (21): applyRootTheme(), fetchServerTheme(), persistServerTheme(), resolveEffective(), ThemeProvider(), useLogin(), Login(), AuthContext (+13 more)

### Community 152 - "ProgressOverviewChart.jsx"
Cohesion: 0.19
Nodes (14): BUCKET_CAPTION, BUCKET_WORD, FALLBACK_PALETTE, fmtAxis(), fmtChange(), fmtNum(), fmtShortDate(), fmtValue() (+6 more)

### Community 153 - "tsconfig.typecheck.json"
Cohesion: 0.29
Nodes (6): compilerOptions, noEmit, exclude, extends, include, ./jsconfig.json

### Community 155 - "devDependencies"
Cohesion: 0.25
Nodes (8): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, typescript@^5.9.3, @types/node, jest, typescript

### Community 156 - "buildSampleDataset"
Cohesion: 0.27
Nodes (13): getSampleHistory(), addDays(), between(), buildSampleDataset(), daySeed(), MEALS, pad(), parseISO() (+5 more)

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
Cohesion: 0.25
Nodes (16): formatAmount(), isPer100(), kcalFromMacros(), MAX_GRAMS, normalizeGrams(), round1(), roundKcal(), scaleFromPer100() (+8 more)

### Community 162 - "MealTrackerDiary.jsx"
Cohesion: 0.42
Nodes (8): resolveAssetUrl(), DiarySkeleton(), formatNumber(), loggedTime(), MEAL_META, MealDiary(), MealItem(), MealThumbnail()

### Community 163 - "email-delivery.test.js"
Cohesion: 0.25
Nodes (5): assert, { it }, jwt, repoPath, rows

### Community 167 - "workoutGuide.js"
Cohesion: 0.12
Nodes (30): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), ExerciseChoiceModal(), MobileWorkoutPills(), PICKER_OPTIONS, CardArt(), CHOOSER_FILTERS (+22 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.32
Nodes (11): RoutineCard(), RoutinePlayer(), PlanDayRoutine(), useDayRoutine(), buildSteps(), currentSide(), formatDose(), formatSeconds() (+3 more)

### Community 169 - "validation-middleware.test.js"
Cohesion: 0.29
Nodes (6): app(), assert, { describe, it }, express, reached, request

### Community 171 - "StreakJourney.jsx"
Cohesion: 0.26
Nodes (13): DOW, DOW_SHORT, Flame(), formatLongDate(), HeatGrid(), MILESTONES, monthDay(), parseISO() (+5 more)

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.15
Nodes (11): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC, assert (+3 more)

### Community 173 - "RightPanel.jsx"
Cohesion: 0.43
Nodes (4): NeuralStatusCard(), RightPanel(), SessionLog(), SessionLogRow()

### Community 174 - "reminderRules.js"
Cohesion: 0.16
Nodes (7): KIND_LABELS, DEFAULT_PREFS, dueReminders(), isQuietHour(), KINDS, nextVariant(), PREF_KEYS

### Community 175 - "auth.routes.js"
Cohesion: 0.15
Nodes (12): changeEmailLimiter, changePasswordLimiter, deactivateLimiter, express, googleLoginLimiter, reactivateLimiter, registerLimiter, router (+4 more)

### Community 176 - "ref_fs"
Cohesion: 0.15
Nodes (10): assert, bcrypt, fs, mysql, path, folder, fs, path (+2 more)

### Community 177 - "lib/fuzzyName.js"
Cohesion: 0.42
Nodes (9): allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore(), names() (+1 more)

### Community 178 - "BmiRecordRepo.js"
Cohesion: 0.09
Nodes (19): countForUser(), countOnDay(), findLatestPositiveWeightKg(), findPreviousWeightKg(), insert(), latestWeightKg(), listForYearlySummary(), listPage() (+11 more)

### Community 179 - "security.test.js"
Cohesion: 0.38
Nodes (5): app, request, assertNoSensitiveFields(), assertNoStackTrace(), SENSITIVE_KEYS

### Community 180 - "notification.service.js"
Cohesion: 0.24
Nodes (4): createNotification(), hasExtras(), insertExtended(), TYPES

### Community 181 - "bmi.js"
Cohesion: 0.37
Nodes (8): BmiInsight(), TONE, BMI_CLASSES, bmiScalePosition(), calcBmi(), classifyBmi(), distanceToHealthy(), healthyWeightRange()

### Community 182 - "Frontend Architecture — Vitalis"
Cohesion: 0.29
Nodes (6): Build, Frontend Architecture — Vitalis, Principles, Related, State, Structure

### Community 183 - "validate.js"
Cohesion: 0.13
Nodes (15): assign(), fieldLabel(), friendlyMessage(), SOURCES, toEntries(), validate(), commentLimiter, createPostLimiter (+7 more)

### Community 184 - "utils/nutrition.js"
Cohesion: 0.28
Nodes (14): clamp(), DENSITY_WRAPPERS, kcalFromMacros(), normalizeFoodName(), normalizeGrams(), per100FromServing(), round1(), roundKcal() (+6 more)

### Community 185 - "Explore.jsx"
Cohesion: 0.28
Nodes (9): EXPLORE_FILTERS, GUIDE_OPTS, LIBRARY_FILTERS, TAB_FILTER_PARAMS, CATEGORIES, DURATION_OPTIONS, FOCUS_OPTIONS, INTENSITY_OPTIONS (+1 more)

### Community 186 - "WeekCalendarCard.jsx"
Cohesion: 0.33
Nodes (9): dayNumber(), fullDateLabel(), monthShort(), parseISO(), rangeLabel(), WeekCalendarCard(), WEEKDAYS, useActivityLogger() (+1 more)

### Community 187 - "useUrlFilters"
Cohesion: 0.47
Nodes (7): useUrlFilters(), fromSlug(), readFilters(), toSlug(), writeFilters(), CONFIG, EQUIPMENT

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

### Community 195 - "config/db.js"
Cohesion: 0.22
Nodes (4): isLocalHost, mysql, pool, sslFlag

### Community 196 - "brevo-transport.test.js"
Cohesion: 0.28
Nodes (6): createBrevoTransport(), isRecord(), assert, { it }, message, options

### Community 198 - "LegalModals.jsx"
Cohesion: 0.39
Nodes (8): AcknowledgeFooter(), DOCS, LegalCenterModal(), LegalDocument(), PRIVACY_SECTIONS, PrivacyPolicyModal(), TERMS_SECTIONS, TermsOfUseModal()

### Community 199 - "notificationMaintenance.js"
Cohesion: 0.43
Nodes (6): ago(), days(), purge(), runOnce(), start(), tick()

### Community 200 - "ForgotPassword.jsx"
Cohesion: 0.43
Nodes (7): ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn()

### Community 201 - "reminder-rules.test.js"
Cohesion: 0.33
Nodes (3): assert, base, { describe, it }

### Community 202 - "lazyWithReload.js"
Cohesion: 0.60
Nodes (4): installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload(), reloadForNewBuild()

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1561 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `react-router-dom` to `Log.jsx`, `Landing.jsx`, `main.jsx`, `Sidebar.jsx`, `AppRoutes.jsx`, `lib/avatar.js`, `VerifyPhone.jsx`, `ActivityMap.jsx`, `Profile.jsx`, `frontend/package.json`, `Modal`, `workoutGuide.js`, `AdminOverview.jsx`, `DayTracker.jsx`, `useAuth`, `useUrlFilters`, `Onboarding.jsx`, `Topbar.jsx`, `ForgotPassword.jsx`, `react`, `Notifications.jsx`, `ActivityMap.jsx`, `Register.jsx`, `CameraWorkout.jsx`, `apiGet`, `Dashboard.jsx`, `lib/progression.js`, `MealTracker.jsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `validation-schemas.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06456456456456457 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `apiPost`, `apiClient.js`, `usePoseEngine.js`, `Log.jsx`, `lib/goalSetup.js`, `Icon`, `Landing.jsx`, `main.jsx`, `AppRoutes.jsx`, `Sidebar.jsx`, `react-router-dom`, `lib/avatar.js`, `ActivityMap.jsx`, `VerifyPhone.jsx`, `ProgressOverviewChart.jsx`, `Profile.jsx`, `frontend/package.json`, `MealTrackerDiary.jsx`, `Modal`, `workoutGuide.js`, `RoutinePlayer.jsx`, `StreakJourney.jsx`, `ScanResult.jsx`, `RightPanel.jsx`, `AdminOverview.jsx`, `DayTracker.jsx`, `useAuth`, `bmi.js`, `Explore.jsx`, `WeekCalendarCard.jsx`, `useUrlFilters`, `Onboarding.jsx`, `MealTrackerQuickLog.jsx`, `LegalModals.jsx`, `MacroCoachCard.jsx`, `Topbar.jsx`, `ForgotPassword.jsx`, `lazyWithReload.js`, `ForgotPasswordModal.jsx`, `Notifications.jsx`, `ActivityMap.jsx`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `Register.jsx`, `CameraWorkout.jsx`, `CommunityFeed.jsx`, `apiGet`, `goalSelection.js`, `Dashboard.jsx`, `mapAdapter.js`, `WebcamFeed.jsx`, `MealTracker.jsx`, `useToastStore`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `_helpers.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10052910052910052 - nodes in this community are weakly interconnected._
- **Why does `Icon()` connect `Icon` to `apiPost`, `Log.jsx`, `lib/goalSetup.js`, `AppRoutes.jsx`, `Sidebar.jsx`, `react-router-dom`, `foodInfo.test.js`, `ProgressOverviewChart.jsx`, `MealTrackerDiary.jsx`, `Modal`, `workoutGuide.js`, `RoutinePlayer.jsx`, `StreakJourney.jsx`, `ScanResult.jsx`, `RightPanel.jsx`, `AdminOverview.jsx`, `DayTracker.jsx`, `useAuth`, `bmi.js`, `Explore.jsx`, `WeekCalendarCard.jsx`, `Onboarding.jsx`, `MealTrackerQuickLog.jsx`, `LegalModals.jsx`, `MacroCoachCard.jsx`, `ForgotPasswordModal.jsx`, `react`, `Notifications.jsx`, `ActivityMap.jsx`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `CameraWorkout.jsx`, `CommunityFeed.jsx`, `apiGet`, `goalSelection.js`, `mapAdapter.js`, `WebcamFeed.jsx`, `lib/progression.js`, `MealTracker.jsx`, `useToastStore`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._