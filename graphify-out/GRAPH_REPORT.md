# Graph Report - vitalisapp  (2026-11-29)

## Corpus Check
- 877 files · ~657,540 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 3845 nodes · 9816 edges · 176 communities (164 shown, 12 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 737 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6a62e3a5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- WebcamFeed.jsx
- Register.jsx
- ActivityMap.jsx
- escapeHtml
- gemini.js
- ScanResult.jsx
- Log.jsx
- auth-api.test.js
- backend/package.json
- warmupRecommender.js
- Landing.jsx
- WorkoutHistory.jsx
- Icon
- main.jsx
- MealTracker.jsx
- AppRoutes.jsx
- foodLogs.routes.js
- progress.service.js
- auth.controller.js
- auth.service.js
- vite.config.js
- ai.service.js
- foodLogs.service.js
- scanReview.js
- AppError
- devDependencies
- Profile.jsx
- project.yml
- frontend/package.json
- forgotpassword.service.js
- progressOverview.js
- ref_node_assert
- Topbar.jsx
- coachEngine.js
- AdminAccess.jsx
- activity.service.js
- filipinoDishes.js
- plans.controller.js
- Modal
- adminMonitoring.service.js
- upload.js
- coachPlan.service.js
- progressInsights.js
- AdminMonitoring.jsx
- workoutRecommender.js
- owner.js
- migrations.test.js
- useAuth.jsx
- DayTracker.jsx
- HistoryTab.jsx
- piece-count.test.js
- AdminOverview.jsx
- app.js
- sms-verification.test.js
- progress.controller.js
- formChecks.test.js
- compilerOptions
- package.json
- nutrientGoals.service.js
- goals.service.js
- trainingPrefs.service.js
- copy-plan-frames.mjs
- scripts
- MealTrackerQuickLog.jsx
- account-validation.test.js
- validId
- MessengerPanel.jsx
- Onboarding.jsx
- allergies.service.js
- planEngine.js
- taskNotifications.js
- verifyUser.js
- workoutLogs.controller.js
- Vitalis
- compilerOptions
- generate-email-assets.js
- Notifications.jsx
- useAuth
- reminder.service.js
- react-router-dom
- errors.js
- food-traits.test.js
- messenger.service.js
- email.service.js
- generate-endpoint-manifest.js
- utils/nutrition.js
- migrate.js
- exportTable.js
- PlanWidgets.jsx
- StreakJourney.jsx
- zod
- password-policy.test.js
- callGeminiWithFallback
- goal-personalization.test.js
- energy.service.js
- lib/fuzzyName.js
- generate-endpoint-manifest.js
- AppError
- security.controller.js
- AdminShell.jsx
- workoutLogs.service.js
- progression.service.js
- run-tests.js
- settings.controller.js
- controllers/README.md
- CommunityFeed.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- foodInfo.test.js
- VITALIS — AI Integration and Technical Justification
- geo.js
- goal-activity-carry.test.js
- backend/.prettierrc.json
- Dashboard
- foodImage.service.js
- mapAdapter.js
- forgotpassword.routes.js
- Dashboard Redesign — Visual Specification (References A & B)
- scripts
- Vitalis Frontend
- emailDelivery.service.js
- .prettierrc.json
- lib/progression.js
- App.jsx
- MealTrackerDiary.jsx
- reminderScheduler.js
- buildSampleDataset
- useNutritionTracker.js
- MacroCoachCard.jsx
- Migrations — Vitalis (one table per file)
- useUrlFilters
- Verification email delivery status
- goalProfile.test.js
- streaks.test.js
- ai-privacy.test.js
- verifyUser.js
- clientDateFromQuery
- rateLimits.js
- LoadingState.jsx
- sms.service.js
- WeekCalendarCard.jsx
- eval-filipino-scans.js
- auth-revocation.test.js
- plans-personal.test.js
- public.service.js
- build-database-sql.js
- fuzzy-name.test.js
- security.test.js
- endpoint-inventory.test.js
- Frontend Architecture — Vitalis
- tsconfig.typecheck.json
- vercel.json
- email-verification.test.js
- usePoseEngine.js
- CameraWorkout.jsx
- socketHandler.js
- apiClient.js
- goal-date-carry.test.js
- filipino/README.md
- devDependencies
- check-syntax.js
- workoutGuide.js
- RoutinePlayer.jsx
- password-login-compat.test.js
- sql-quotes.test.js
- unit/health.test.js
- src/config/env.js
- reminder.routes.js

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 266 edges
2. `react` - 159 edges
3. `AppError` - 97 edges
4. `apiGet()` - 76 edges
5. `useAuth()` - 74 edges
6. `apiPost()` - 74 edges
7. `apiFetch()` - 53 edges
8. `Modal()` - 49 edges
9. `react-router-dom` - 49 edges
10. `Dashboard()` - 43 edges

## Surprising Connections (you probably didn't know these)
- `4.3 Safety and data minimization` --references--> `personalize()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/ai.service.js
- `4.2 Cost controls` --references--> `aiLimiter()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/middleware/rateLimits.js
- `4.2 Cost controls` --references--> `imageHash()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/foodLogs.service.js
- `1. What the AI does in VITALIS` --references--> `analyzeFoodImage()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/config/gemini.js
- `Backend (Jest + Supertest)` --references--> `createApp()`  [INFERRED]
  README.md → backend/src/app.js

## Import Cycles
- None detected.

## Communities (176 total, 12 thin omitted)

### Community 0 - "WebcamFeed.jsx"
Cohesion: 0.19
Nodes (12): CameraOffPlaceholder(), CoachFeedbackOverlay(), BONES, isFaceLandmark(), PoseSkeletonOverlay(), PoseStatusBadge(), RepCounterOverlay(), ScanLineOverlay() (+4 more)

### Community 1 - "Register.jsx"
Cohesion: 0.12
Nodes (28): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+20 more)

### Community 2 - "ActivityMap.jsx"
Cohesion: 0.17
Nodes (16): AccuracyCircle(), FitRoute(), DOT, GpsBadge(), LABELS, MapZoomControls(), RecenterMap(), RouteReplay() (+8 more)

### Community 3 - "escapeHtml"
Cohesion: 0.08
Nodes (32): renderKeyValueTable(), emojiTile(), featureCell(), renderFeatureGrid(), renderSteps(), renderCode(), renderIconCallout(), renderPanel() (+24 more)

### Community 4 - "gemini.js"
Cohesion: 0.08
Nodes (42): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, backoffSleep(), BREADED_FOOD_KEYWORDS, callOpenRouter() (+34 more)

### Community 5 - "ScanResult.jsx"
Cohesion: 0.18
Nodes (19): asItem(), EXTRA, FIELDS, NumberField(), ScanItemEditor(), toDraft(), withValues(), cleanFoodName() (+11 more)

### Community 6 - "Log.jsx"
Cohesion: 0.06
Nodes (61): YearlyBmi(), AddWorkoutModal(), clampReps(), clampSets(), clampWeight(), Field(), performedAtToIso(), TYPE_SUGGESTIONS (+53 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (32): app, bcrypt, jwt, registered, request, app, request, app (+24 more)

### Community 8 - "backend/package.json"
Cohesion: 0.06
Nodes (44): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, dotenv@^17.4.0, express@^5.2.1, express-rate-limit@^7.4.1 (+36 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.11
Nodes (24): EXCLUSION_CATEGORIES, EXERCISES, COOLDOWN_MOVES, WARMUP_MOVES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS (+16 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "WorkoutHistory.jsx"
Cohesion: 0.48
Nodes (6): formatDuration(), historyDayKey(), historyDayLabel(), prettyExercise(), STATUS_LABEL, WorkoutHistory()

### Community 12 - "Icon"
Cohesion: 0.10
Nodes (28): Icon(), COPY, LocationNotice(), RecenterButton(), RunControls(), paceToSeconds(), SplitRows(), StatsPanel() (+20 more)

### Community 13 - "main.jsx"
Cohesion: 0.12
Nodes (16): @fontsource/bebas-neue@^5.3.0, @fontsource/inter@^5.2.8, material-symbols@^0.44.0, @react-oauth/google@^0.13.4, installGlobalButtonLoading(), installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload() (+8 more)

### Community 14 - "MealTracker.jsx"
Cohesion: 0.18
Nodes (16): DailySummaryCard(), formatNumber(), MacroCards(), MACROS, pctOf(), buildMonthGrid(), CalendarPopup(), EMPTY_FORM (+8 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.10
Nodes (37): AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent, AdminMonitoring, AdminOverview (+29 more)

### Community 16 - "foodLogs.routes.js"
Cohesion: 0.11
Nodes (17): aiQuota(), aiRouteLimiter, aiSummaryLimiter, express, router, coachRouteLimiter, express, router (+9 more)

### Community 17 - "progress.service.js"
Cohesion: 0.10
Nodes (32): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+24 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.10
Nodes (20): changeEmailSchema, changePasswordSchema, getverifyEmail(), googleLoginSchema, jwt, loginIpLimiter, loginSchema, notifyNewDevice() (+12 more)

### Community 19 - "auth.service.js"
Cohesion: 0.12
Nodes (34): bcrypt, changeEmail(), changePassword(), checkRateLimit(), clearAttempts(), createVerificationToken(), crypto, getMe() (+26 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.16
Nodes (22): aiConfigured(), getVisionModels(), safeParseAI(), aiSummary(), analyzePose(), buildNutritionSection(), buildProjection(), buildRuleSummary() (+14 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.11
Nodes (20): stripDataUriPrefix(), buildFoodDensityPrompt(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview(), cleanPer100() (+12 more)

### Community 23 - "scanReview.js"
Cohesion: 0.20
Nodes (19): formatAmount(), isPer100(), kcalFromMacros(), MAX_GRAMS, normalizeGrams(), round1(), roundKcal(), scaleFromPer100() (+11 more)

### Community 24 - "AppError"
Cohesion: 0.12
Nodes (30): ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan(), deletePersonalPlan(), enroll() (+22 more)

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
Cohesion: 0.06
Nodes (42): browserslist, dependencies, @bryllim/workout-guide@^1.0.0, chart.js@^4.5.1, @fontsource/dm-sans@^5.3.0, @fontsource/manrope@^5.2.8, @fontsource/playfair-display@^5.3.0, @fontsource/poppins@^5.3.0 (+34 more)

### Community 29 - "forgotpassword.service.js"
Cohesion: 0.31
Nodes (9): sendPasswordResetOtpEmail(), checkOtpLock(), clearOtpFailures(), crypto, normEmail(), otpFailures, recordOtpFailure(), requestResetCode() (+1 more)

### Community 30 - "progressOverview.js"
Cohesion: 0.18
Nodes (22): addDays(), aggregateOverview(), buildBuckets(), chooseBucket(), diffDays(), endOfMonthISO(), findBucket(), fmtShort() (+14 more)

### Community 31 - "ref_node_assert"
Cohesion: 0.06
Nodes (27): assert, dbPath, { it }, jwt, rows, assert, { describe, it }, assert (+19 more)

### Community 32 - "Topbar.jsx"
Cohesion: 0.12
Nodes (28): API_BASE_URL, Sidebar(), SidebarAccount(), SidebarRow(), SidebarSection(), getCachedProfile(), NotificationOverlay(), _profileCache (+20 more)

### Community 33 - "coachEngine.js"
Cohesion: 0.16
Nodes (16): bcrypt, { createHash }, addDays(), buildWeek(), cleanTitle(), isoLocal(), parseIso(), proposeAdjust() (+8 more)

### Community 34 - "AdminAccess.jsx"
Cohesion: 0.23
Nodes (10): TOAST_ICONS, downloadPng(), GroupForm(), PUBLIC_ORIGIN, QrCard(), qrUrl(), slug(), STATUS_LABEL (+2 more)

### Community 35 - "activity.service.js"
Cohesion: 0.14
Nodes (19): downsampleRoute(), getActivityById(), getAllForUser(), getDetail(), getStats(), isPlausibleActivity(), paceFor(), resolveCalories() (+11 more)

### Community 36 - "filipinoDishes.js"
Cohesion: 0.23
Nodes (16): cleanName(), normalizedConfidence(), REVIEW_REASONS, reviewDish(), ALIAS_INDEX, BY_KEY, DISHES, findDish() (+8 more)

### Community 37 - "plans.controller.js"
Cohesion: 0.12
Nodes (20): createPersonalSchema, deletePlanId(), enrollSchema, FOCUS_OPTIONS, getcontentPlanId(), getDayRoutine(), INTENSITY_OPTIONS, patchPlanId() (+12 more)

### Community 38 - "Modal"
Cohesion: 0.10
Nodes (32): FeedbackModal(), LogActivityModal(), Button(), ConfirmDialog(), Dropdown(), Input(), Modal(), SIZES (+24 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.13
Nodes (31): listUsers(), byAttention(), FLAG_GROUPS, fmt(), getEngagement(), getMonitoring(), getStatusMap(), getUserActivity() (+23 more)

### Community 40 - "upload.js"
Cohesion: 0.13
Nodes (23): main(), postanalyzePic(), postUserId(), postUserIdSuggestPlan(), ALLOWED_CATEGORIES, categoryDir(), compressAndStore(), compressBufferAndStore() (+15 more)

### Community 41 - "coachPlan.service.js"
Cohesion: 0.18
Nodes (15): withTimeout(), applyChoice(), CHOICES, computeWeek(), getWeek(), loadActivity(), loadContext(), loadStats() (+7 more)

### Community 42 - "progressInsights.js"
Cohesion: 0.24
Nodes (19): addDays(), buildProgressSummary(), buildTimeline(), diffDays(), goalDirection(), isISO(), minutesInsight(), nutritionInsights() (+11 more)

### Community 43 - "AdminMonitoring.jsx"
Cohesion: 0.17
Nodes (43): Badge(), ConfirmDialog(), Kpi(), MiniStat(), PageHero(), Pager(), Panel(), SearchField() (+35 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.08
Nodes (25): norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS (+17 more)

### Community 45 - "owner.js"
Cohesion: 0.08
Nodes (26): writeLimiter(), express, router, write, express, router, write, express (+18 more)

### Community 46 - "migrations.test.js"
Cohesion: 0.12
Nodes (11): assert, { describe, it }, dir, EXPECTED, fs, path, assert, conn (+3 more)

### Community 47 - "useAuth.jsx"
Cohesion: 0.17
Nodes (21): applyRootTheme(), fetchServerTheme(), persistServerTheme(), resolveEffective(), ThemeProvider(), AuthContext, AuthProvider(), isCacheFresh() (+13 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.13
Nodes (26): getAllGuideExercises(), DayTracker(), mapPlanSchedule(), WEEKDAY_LETTERS, ExerciseFrame(), ExerciseGuideModal(), LEVEL, PlanDayRoutine() (+18 more)

### Community 49 - "HistoryTab.jsx"
Cohesion: 0.23
Nodes (18): ActivityCard(), formatActivityDate(), HistorySkeleton(), HistoryTab(), KudosButton(), RouteThumbnail(), RunSummaryOverlay(), activityTitle() (+10 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.24
Nodes (9): findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount(), assert (+1 more)

### Community 51 - "AdminOverview.jsx"
Cohesion: 0.10
Nodes (33): AdminCalendar(), DOW, MONTHS, monthStart(), sameDay(), AdminSmsPanel(), LEVEL, AdminUsageChart() (+25 more)

### Community 52 - "app.js"
Cohesion: 0.11
Nodes (18): app, http, io, { Server }, cookieParser, cors, createApp(), express (+10 more)

### Community 53 - "sms-verification.test.js"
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

### Community 58 - "nutrientGoals.service.js"
Cohesion: 0.15
Nodes (8): ALLOWED, applyTargetOverridesToRow(), DEFAULTS, getTargetOverrides(), PLAN_NUTRIENTS, ROW_COLUMNS, assert, { describe, it, afterEach }

### Community 59 - "goals.service.js"
Cohesion: 0.13
Nodes (19): ACTIVITY_ALIASES, ACTIVITY_LEVELS, carriedBody(), computeProgress(), createGoal(), getActiveGoalRow(), getLatestBmiWeight(), GOAL_TYPES (+11 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.22
Nodes (14): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+6 more)

### Community 61 - "copy-plan-frames.mjs"
Cohesion: 0.10
Nodes (13): files, out, outRoot, root, SKIP, src, { version }, names (+5 more)

### Community 62 - "scripts"
Cohesion: 0.06
Nodes (36): scripts, db:create, db:migrate, db:migrate:dry, db:sql, db:status, dev, eval:filipino (+28 more)

### Community 63 - "MealTrackerQuickLog.jsx"
Cohesion: 0.27
Nodes (12): Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips(), ManualMealForm() (+4 more)

### Community 64 - "account-validation.test.js"
Cohesion: 0.17
Nodes (7): VALID_GENDERS, ageOn(), checkDob(), assert, { describe, it }, NOW, { z }

### Community 65 - "validId"
Cohesion: 0.07
Nodes (25): deleteOne(), getMembers(), idParam(), patchUpdate(), addComment(), ALLOWED_TAGS, createCommentSchema, createPostSchema (+17 more)

### Community 66 - "MessengerPanel.jsx"
Cohesion: 0.13
Nodes (23): logout(), Conventions, EmptyState(), ErrorState(), useDashboardData(), buildThread(), ContactAvatar(), ContactSkeleton() (+15 more)

### Community 67 - "Onboarding.jsx"
Cohesion: 0.05
Nodes (73): GoalMultiSelect(), ActivityDetail(), BmiInsight(), SleepNote(), TONE, ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS (+65 more)

### Community 68 - "allergies.service.js"
Cohesion: 0.29
Nodes (11): ALLERGEN_GROUPS, attachMatches(), escapeRegExp(), getAllergies(), groupIndex(), matchAllergies(), norm(), sanitizeList() (+3 more)

### Community 69 - "planEngine.js"
Cohesion: 0.11
Nodes (23): saveBmi(), summarizeYears(), yearlySummary(), BMI_CLASSES, classifyBmi(), healthyWeightRange(), parseSleepHours(), sleepGuidance() (+15 more)

### Community 70 - "taskNotifications.js"
Cohesion: 0.33
Nodes (8): activityMessage(), fmtMinutes(), MEASURE_LABELS, measurementMessage(), plural(), round1(), weighInMessage(), workoutMessage()

### Community 71 - "verifyUser.js"
Cohesion: 0.09
Nodes (20): router, router, express, router, write, express, landingLimiter, router (+12 more)

### Community 72 - "workoutLogs.controller.js"
Cohesion: 0.27
Nodes (6): getId(), parseLogId(), patchFeedback(), patchIdEnd(), postPause(), postResume()

### Community 73 - "Vitalis"
Cohesion: 0.14
Nodes (13): Docs, Environment, Features, Frontend, License, Prerequisites, Scripts, Setup — backend (+5 more)

### Community 74 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowJs, checkJs, lib, maxNodeModuleJsDepth, module, moduleResolution, resolveJsonModule (+6 more)

### Community 75 - "generate-email-assets.js"
Cohesion: 0.20
Nodes (11): sharp@^0.35.5, COLORS, fs, GLYPHS, LOGO_SRC, main(), OUT_DIR, path (+3 more)

### Community 76 - "Notifications.jsx"
Cohesion: 0.09
Nodes (38): AccountPageShell(), PageHeader(), ThemeToggle(), VARIANTS, ThemeContext, FAQS, HelpSupport(), URL_FILTERS (+30 more)

### Community 77 - "useAuth"
Cohesion: 0.08
Nodes (33): LANDING_MODULES, AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES (+25 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.06
Nodes (38): addClient(), broadcast(), clientCount(), clients, notifyUser(), post(), removeClient(), stream() (+30 more)

### Community 79 - "react-router-dom"
Cohesion: 0.09
Nodes (33): GOOGLE_CLIENT_ID, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, useLogin(), Login(), getAccessCode() (+25 more)

### Community 80 - "errors.js"
Cohesion: 0.15
Nodes (11): getactiveUserId(), applyTargetOverrides(), mergeOverrides(), getProfile(), updatePhone(), assertMode(), buildTips(), collectStats() (+3 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.13
Nodes (22): getFoodCatalog(), searchFoodCatalog(), CATEGORIES, dailyLimits(), describeFood(), foodTraits(), FRIED, goalFit() (+14 more)

### Community 82 - "messenger.service.js"
Cohesion: 0.14
Nodes (6): createMessage(), FRIEND_STATUSES, getMessagesBetween(), toWireMessage(), assert, { describe, it }

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (17): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), deliver() (+9 more)

### Community 84 - "generate-endpoint-manifest.js"
Cohesion: 0.10
Nodes (15): fs, path, assert, bcrypt, fs, mysql, path, path (+7 more)

### Community 85 - "utils/nutrition.js"
Cohesion: 0.28
Nodes (14): clamp(), DENSITY_WRAPPERS, kcalFromMacros(), normalizeFoodName(), normalizeGrams(), per100FromServing(), round1(), roundKcal() (+6 more)

### Community 86 - "migrate.js"
Cohesion: 0.23
Nodes (11): ensureMigrationsTable(), fs, getApplied(), getFiles(), IGNORED_ERRNOS, MIGRATIONS_DIR, path, run() (+3 more)

### Community 87 - "exportTable.js"
Cohesion: 0.32
Nodes (11): ExportMenu(), csvCell(), download(), exportCsv(), exportXlsx(), fmtDateText(), normalize(), pad() (+3 more)

### Community 88 - "PlanWidgets.jsx"
Cohesion: 0.11
Nodes (30): AdaptiveTipsCard(), TIP_ICONS, TIP_STYLES, ContinueTrainingCard(), Explore(), GoalPlansPanel(), GoalLinkBanner(), humanizeGoalType() (+22 more)

### Community 89 - "StreakJourney.jsx"
Cohesion: 0.26
Nodes (13): DOW, DOW_SHORT, Flame(), formatLongDate(), HeatGrid(), MILESTONES, monthDay(), parseISO() (+5 more)

### Community 90 - "zod"
Cohesion: 0.29
Nodes (5): zod@^3.23.8, coachSchema, WORKOUT_TYPES, { z }, zod

### Community 91 - "password-policy.test.js"
Cohesion: 0.15
Nodes (12): postresetPassword(), bcrypt, checkPassword(), COMMON, messageFor(), normalizeForCommon(), RULES, strongPassword() (+4 more)

### Community 92 - "callGeminiWithFallback"
Cohesion: 0.21
Nodes (10): buildSuggestPlanPrompt(), callGeminiWithFallback(), getGroq(), getGroqTextModel(), groq(), suggestPlanForMeal(), coachTip(), getCoachingCue() (+2 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.14
Nodes (19): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+11 more)

### Community 94 - "energy.service.js"
Cohesion: 0.15
Nodes (21): addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), queryWithLocalDate(), workoutKcal(), getDailyStats(), creditedKcal() (+13 more)

### Community 95 - "lib/fuzzyName.js"
Cohesion: 0.42
Nodes (9): allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore(), names() (+1 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "AppError"
Cohesion: 0.11
Nodes (34): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), makeCode() (+26 more)

### Community 98 - "security.controller.js"
Cohesion: 0.15
Nodes (11): get(), logUserSession(), baseCookieOptions(), getCookieOptions(), isPlainHttpLoopback(), isSecureRequest(), ensureDeviceCookie(), getDeviceId() (+3 more)

### Community 99 - "AdminShell.jsx"
Cohesion: 0.23
Nodes (12): AdminBottomNav(), ADMIN_NAV, AdminShell(), AdminTopbarSearch(), ADMIN_FILTERS, normalize(), page, readAdminFilters() (+4 more)

### Community 100 - "workoutLogs.service.js"
Cohesion: 0.12
Nodes (17): attachSetSummary(), cleanExerciseName(), cleanWorkoutType(), createManualWorkout(), endWorkout(), listWorkouts(), listWorkoutsPage(), parseHistoryQuery() (+9 more)

### Community 101 - "progression.service.js"
Cohesion: 0.07
Nodes (39): BY_KEY, CHALLENGES, getChallenge(), completeSchema, keySchema, { z }, getPlansForUser(), assertCanStartPlan() (+31 more)

### Community 102 - "run-tests.js"
Cohesion: 0.19
Nodes (14): allTestFiles(), BACKEND, childEnv(), fs, globToRegExp(), JEST_BIN, main(), parseArgs() (+6 more)

### Community 104 - "settings.controller.js"
Cohesion: 0.10
Nodes (9): isLocalHost, mysql, pool, sslFlag, putSettingsSchema, { z }, ALLOWED_THEMES, ALLOWED_UNITS (+1 more)

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "CommunityFeed.jsx"
Cohesion: 0.18
Nodes (13): useToast(), Avatar(), CommunityFeed(), PostSkeleton(), previewText(), renderRichText(), SCOPES, TAG_ICONS (+5 more)

### Community 107 - "task-notifications-wiring.test.js"
Cohesion: 0.18
Nodes (10): assert, { describe, it, before, beforeEach }, fakeConn, fakeDb, ok, path, sent, src() (+2 more)

### Community 108 - "frontend/.prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, jsxSingleQuote, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 109 - "foodInfo.test.js"
Cohesion: 0.47
Nodes (7): SugarSodiumCard(), goalIntakeNote(), LIMITS, limitStatus(), num(), status(), sugarSodiumTotals()

### Community 110 - "VITALIS — AI Integration and Technical Justification"
Cohesion: 0.12
Nodes (16): anchorExpected(), isMainDish(), isMeatyFood(), parseServingQuantity(), validateAndCorrectMacros(), 2. Evaluation criteria, 3. Platform comparison, 4.1 Provider fallback chain (+8 more)

### Community 111 - "geo.js"
Cohesion: 0.14
Nodes (17): DEFAULT_MAP_CENTER, statusFromError(), useGeolocation(), EMPTY_METRICS, useRunTimer(), createGpsTrack(), DEFAULT_GATES, deg2rad() (+9 more)

### Community 112 - "goal-activity-carry.test.js"
Cohesion: 0.33
Nodes (6): assert, base, change(), dbPath, { describe, it, mock }, mkRes()

### Community 113 - "backend/.prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 114 - "Dashboard"
Cohesion: 0.16
Nodes (32): AiCoachCard(), CardHead(), DashboardGreeting(), DashboardHero(), EmptyPrompt(), GRID_LINES, IconTile(), MacroFocusCard() (+24 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.16
Nodes (16): createBrevoTransport(), configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage() (+8 more)

### Community 116 - "mapAdapter.js"
Cohesion: 0.11
Nodes (36): GeoJsonLayer(), createMarkerElement(), MapMarker(), ROUTE_LAYOUT, RouteLayer(), FALLBACK_CENTER, VitalisMap(), changeOwners() (+28 more)

### Community 117 - "forgotpassword.routes.js"
Cohesion: 0.07
Nodes (30): Community + Settings endpoints (in baseline), Database Migrations — Vitalis (ALTER-based), Fresh DB vs Existing DB, Frontend, Known drift (resolved — do not re-introduce), Layout, Running, Verification (+22 more)

### Community 118 - "Dashboard Redesign — Visual Specification (References A & B)"
Cohesion: 0.29
Nodes (6): Audit baseline (before redesign), Dashboard Redesign — Visual Specification (References A & B), Desktop specification (Reference B), Guardrails for implementation, Mobile specification (Reference A), Reference-to-implementation mapping

### Community 119 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, copy:mediapipe, dev, frames, lint, prebuild, predev (+3 more)

### Community 120 - "Vitalis Frontend"
Cohesion: 0.29
Nodes (6): Conventions, Env, Requirements, Setup, Structure, Vitalis Frontend

### Community 121 - "emailDelivery.service.js"
Cohesion: 0.22
Nodes (4): crypto, jwt, normalizeId(), record()

### Community 122 - ".prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 123 - "lib/progression.js"
Cohesion: 0.27
Nodes (15): ChallengeResultCard(), Bar(), ChallengeCard(), LevelsPanel(), Requirement(), challengeBlockReason(), challengeResultText(), challengeTargetText() (+7 more)

### Community 124 - "App.jsx"
Cohesion: 0.16
Nodes (9): App(), ENV_ERROR, AppProviders(), ErrorBoundary, NetworkStatus(), ICONS, NotificationProvider(), Toast() (+1 more)

### Community 125 - "MealTrackerDiary.jsx"
Cohesion: 0.42
Nodes (8): resolveAssetUrl(), DiarySkeleton(), formatNumber(), loggedTime(), MEAL_META, MealDiary(), MealItem(), MealThumbnail()

### Community 127 - "buildSampleDataset"
Cohesion: 0.31
Nodes (12): addDays(), between(), buildSampleDataset(), daySeed(), MEALS, pad(), parseISO(), pick() (+4 more)

### Community 128 - "useNutritionTracker.js"
Cohesion: 0.42
Nodes (9): apiAnalyzeFoodImage(), apiDeleteFoodLog(), apiEstimateFoodDensity(), apiSaveFoodLog(), compressImageToBase64(), dataUrlToBlob(), toScanResult(), uniqueKey() (+1 more)

### Community 129 - "MacroCoachCard.jsx"
Cohesion: 0.16
Nodes (15): CoachCard(), optionCopy(), STATUS, EMPTY, round1(), todayKey(), useTodayMeals(), EMPTY_LIST (+7 more)

### Community 130 - "Migrations — Vitalis (one table per file)"
Cohesion: 0.50
Nodes (3): History, Migrations — Vitalis (one table per file), Rules

### Community 132 - "useUrlFilters"
Cohesion: 0.47
Nodes (7): useUrlFilters(), fromSlug(), readFilters(), toSlug(), writeFilters(), CONFIG, EQUIPMENT

### Community 134 - "goalProfile.test.js"
Cohesion: 0.32
Nodes (5): GOAL_PROFILES, GOAL_TYPES, assert, BASE, { describe, it }

### Community 135 - "streaks.test.js"
Cohesion: 0.29
Nodes (5): assert, dbPath, { describe, it, beforeEach }, fakeDb, scenario

### Community 137 - "ai-privacy.test.js"
Cohesion: 0.22
Nodes (8): assert, { describe, it }, end, fs, path, personalize, src, start

### Community 138 - "verifyUser.js"
Cohesion: 0.18
Nodes (15): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+7 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.17
Nodes (12): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), dayKeys() (+4 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.11
Nodes (24): aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter(), messageLimiter() (+16 more)

### Community 141 - "LoadingState.jsx"
Cohesion: 0.36
Nodes (5): FullPageLoader(), LoadingState(), BrandLoader(), SIZES, AdminRoute()

### Community 142 - "sms.service.js"
Cohesion: 0.31
Nodes (10): getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId(), sendSms() (+2 more)

### Community 143 - "WeekCalendarCard.jsx"
Cohesion: 0.46
Nodes (7): dayNumber(), fullDateLabel(), monthShort(), parseISO(), rangeLabel(), WeekCalendarCard(), WEEKDAYS

### Community 144 - "eval-filipino-scans.js"
Cohesion: 0.38
Nodes (6): DIR, evaluate(), fs, main(), parse(), path

### Community 145 - "auth-revocation.test.js"
Cohesion: 0.14
Nodes (9): signSession(), assert, authedReq(), dbPath, { describe, it }, jwtLib, mockRes(), res (+1 more)

### Community 146 - "plans-personal.test.js"
Cohesion: 0.17
Nodes (8): assert, dbPath, { describe, it, beforeEach }, executed, fakeDb, mockRes(), res, queue

### Community 147 - "public.service.js"
Cohesion: 0.24
Nodes (7): cache, crypto, getLandingStats(), recordVisit(), safeActiveUserCount(), safeCount(), safeManualLogPct()

### Community 148 - "build-database-sql.js"
Cohesion: 0.21
Nodes (12): addMissingColumns(), addMissingForeignKeys(), conn, DEMO, dump(), esc(), { execFileSync }, fs (+4 more)

### Community 149 - "fuzzy-name.test.js"
Cohesion: 0.30
Nodes (12): searchUsers(), allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore() (+4 more)

### Community 150 - "security.test.js"
Cohesion: 0.38
Nodes (5): app, request, assertNoSensitiveFields(), assertNoStackTrace(), SENSITIVE_KEYS

### Community 151 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 152 - "Frontend Architecture — Vitalis"
Cohesion: 0.29
Nodes (6): Build, Frontend Architecture — Vitalis, Principles, Related, State, Structure

### Community 153 - "tsconfig.typecheck.json"
Cohesion: 0.29
Nodes (6): compilerOptions, noEmit, exclude, extends, include, ./jsconfig.json

### Community 155 - "email-verification.test.js"
Cohesion: 0.17
Nodes (6): assert, { it }, jwt, queries, tokens, welcome

### Community 156 - "usePoseEngine.js"
Cohesion: 0.43
Nodes (7): loadFromFirstSource(), loadMediaPipe(), localCopyAvailable(), pickModelComplexity(), POSE_SOURCES, startScriptLoad(), usePoseEngine()

### Community 157 - "CameraWorkout.jsx"
Cohesion: 0.12
Nodes (30): CorrectionBanner(), EarlyExitDialog(), ExerciseBriefing(), loadGuide(), METHOD, norm(), formStatus(), FormStatusPill() (+22 more)

### Community 158 - "socketHandler.js"
Cohesion: 0.26
Nodes (9): verifySession(), getme(), postDeactivate(), postlogout(), getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies() (+1 more)

### Community 159 - "apiClient.js"
Cohesion: 0.09
Nodes (45): formatTime(), useActivityApi(), useWorkoutSession(), GoalDetailSheet(), goalIcon(), useActivityLogger(), useCoachWeek(), localTodayIso() (+37 more)

### Community 160 - "goal-date-carry.test.js"
Cohesion: 0.33
Nodes (3): assert, dbPath, { describe, it, mock }

### Community 162 - "devDependencies"
Cohesion: 0.25
Nodes (8): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, typescript@^5.9.3, @types/node, jest, typescript

### Community 163 - "check-syntax.js"
Cohesion: 0.29
Nodes (5): collect(), { execSync }, files, fs, path

### Community 167 - "workoutGuide.js"
Cohesion: 0.11
Nodes (31): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), ExerciseChoiceModal(), MobileWorkoutPills(), PICKER_OPTIONS, CardArt(), CHOOSER_FILTERS (+23 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.46
Nodes (9): RoutineCard(), RoutinePlayer(), buildSteps(), currentSide(), formatDose(), formatSeconds(), playerReducer(), routineSeconds() (+1 more)

### Community 171 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.15
Nodes (11): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC, assert (+3 more)

### Community 173 - "unit/health.test.js"
Cohesion: 0.50
Nodes (3): asyncHandler(), assert, { describe, it }

### Community 175 - "src/config/env.js"
Cohesion: 0.50
Nodes (3): _jwt, missing, required

### Community 177 - "reminder.routes.js"
Cohesion: 0.40
Nodes (4): express, router, testLimiter, write

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1299 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `react-router-dom` to `Register.jsx`, `ActivityMap.jsx`, `MacroCoachCard.jsx`, `useUrlFilters`, `Log.jsx`, `Landing.jsx`, `LoadingState.jsx`, `MealTracker.jsx`, `AppRoutes.jsx`, `main.jsx`, `Profile.jsx`, `frontend/package.json`, `CameraWorkout.jsx`, `apiClient.js`, `Topbar.jsx`, `Modal`, `workoutGuide.js`, `DayTracker.jsx`, `AdminOverview.jsx`, `Onboarding.jsx`, `Notifications.jsx`, `useAuth`, `PlanWidgets.jsx`, `AdminShell.jsx`, `lib/progression.js`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Register.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11923076923076924 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Modal` to `WebcamFeed.jsx`, `Register.jsx`, `ActivityMap.jsx`, `MacroCoachCard.jsx`, `useNutritionTracker.js`, `ScanResult.jsx`, `Log.jsx`, `useUrlFilters`, `Landing.jsx`, `WorkoutHistory.jsx`, `Icon`, `main.jsx`, `MealTracker.jsx`, `AppRoutes.jsx`, `WeekCalendarCard.jsx`, `Profile.jsx`, `frontend/package.json`, `CameraWorkout.jsx`, `usePoseEngine.js`, `apiClient.js`, `Topbar.jsx`, `AdminAccess.jsx`, `workoutGuide.js`, `RoutinePlayer.jsx`, `AdminMonitoring.jsx`, `useAuth.jsx`, `DayTracker.jsx`, `HistoryTab.jsx`, `AdminOverview.jsx`, `MealTrackerQuickLog.jsx`, `MessengerPanel.jsx`, `Onboarding.jsx`, `Notifications.jsx`, `useAuth`, `react-router-dom`, `exportTable.js`, `PlanWidgets.jsx`, `StreakJourney.jsx`, `AdminShell.jsx`, `CommunityFeed.jsx`, `geo.js`, `mapAdapter.js`, `App.jsx`, `MealTrackerDiary.jsx`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07621326042378673 - nodes in this community are weakly interconnected._
- **Why does `AppError` connect `AppError` to `clientDateFromQuery`, `progress.service.js`, `auth.service.js`, `foodLogs.service.js`, `AppError`, `forgotpassword.service.js`, `plans.controller.js`, `upload.js`, `coachPlan.service.js`, `owner.js`, `unit/health.test.js`, `app.js`, `sms-verification.test.js`, `goals.service.js`, `trainingPrefs.service.js`, `validId`, `reminder.service.js`, `errors.js`, `messenger.service.js`, `workoutLogs.service.js`, `progression.service.js`, `forgotpassword.routes.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `gemini.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07585568917668825 - nodes in this community are weakly interconnected._