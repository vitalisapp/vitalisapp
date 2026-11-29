# Graph Report - vitalisapp  (2026-11-29)

## Corpus Check
- 854 files · ~641,417 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 3838 nodes · 9823 edges · 180 communities (167 shown, 13 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 737 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e94dce48`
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
- lib/avatar.js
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
- ai-privacy.test.js
- useAuth.jsx
- DayTracker.jsx
- HistoryTab.jsx
- piece-count.test.js
- AdminOverview.jsx
- app.js
- sms-verification.test.js
- progress.controller.js
- CameraWorkout.jsx
- compilerOptions
- package.json
- nutrientGoals.service.js
- goals.service.js
- trainingPrefs.service.js
- useToastStore
- scripts
- MealTrackerQuickLog.jsx
- bmi.routes.js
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
- VerifyPhone.jsx
- Register.jsx
- food-traits.test.js
- messenger.service.js
- email.service.js
- generate-endpoint-manifest.js
- utils/nutrition.js
- migrate.js
- exportTable.js
- PlanWidgets.jsx
- plan-exercise-guides.test.js
- zod
- password-policy.test.js
- apiPost
- goal-personalization.test.js
- energy.service.js
- community.controller.js
- generate-endpoint-manifest.js
- accessGroups.service.js
- security.controller.js
- AdminShell.jsx
- workoutLogs.service.js
- progression.service.js
- run-tests.js
- admin.service.js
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
- Dashboard.jsx
- foodImage.service.js
- mapAdapter.js
- forgotpassword.routes.js
- Dashboard Redesign — Visual Specification (References A & B)
- scripts
- Vitalis Frontend
- warmup-recommender.test.js
- .prettierrc.json
- lib/progression.js
- App.jsx
- MealTrackerDiary.jsx
- reminderScheduler.js
- buildSampleDataset
- MacroCoachCard.jsx
- Migrations — Vitalis (one table per file)
- Preferences.jsx
- Verification email delivery status
- goalProfile.test.js
- streaks.test.js
- formChecks.test.js
- verifyUser.js
- clientDateFromQuery
- rateLimits.js
- accessGroups.controller.js
- sms.service.js
- email-delivery.test.js
- Topbar.jsx
- auth-revocation.test.js
- plans-personal.test.js
- public.service.js
- build-database-sql.js
- fuzzy-name.test.js
- AdminUsageChart.jsx
- endpoint-inventory.test.js
- VerifyEmail.jsx
- tsconfig.typecheck.json
- vercel.json
- email-verification.test.js
- usePoseEngine.js
- CameraWorkout.jsx
- jwt.js
- apiFetch
- goal-date-carry.test.js
- filipino/README.md
- devDependencies
- check-syntax.js
- socketHandler.js
- workoutGuide.js
- RoutinePlayer.jsx
- password-login-compat.test.js
- sql-quotes.test.js
- unit/health.test.js
- StatsTab.jsx
- src/config/env.js
- lazyWithReload.js
- reminder.routes.js
- cookies.js
- planExerciseGuides.js

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 270 edges
2. `react` - 159 edges
3. `AppError` - 98 edges
4. `apiGet()` - 76 edges
5. `useAuth()` - 74 edges
6. `apiPost()` - 74 edges
7. `apiFetch()` - 53 edges
8. `react-router-dom` - 49 edges
9. `Modal()` - 49 edges
10. `Dashboard()` - 43 edges

## Surprising Connections (you probably didn't know these)
- `4.3 Safety and data minimization` --references--> `personalize()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/ai.service.js
- `Backend (Jest + Supertest)` --references--> `createApp()`  [INFERRED]
  README.md → backend/src/app.js
- `4.2 Cost controls` --references--> `validateAndCorrectMacros()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/config/gemini.js
- `1. What the AI does in VITALIS` --references--> `analyzeFoodImage()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/config/gemini.js
- `4.2 Cost controls` --references--> `aiLimiter()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/middleware/rateLimits.js

## Import Cycles
- None detected.

## Communities (180 total, 13 thin omitted)

### Community 0 - "WebcamFeed.jsx"
Cohesion: 0.19
Nodes (12): CameraOffPlaceholder(), CoachFeedbackOverlay(), BONES, isFaceLandmark(), PoseSkeletonOverlay(), PoseStatusBadge(), RepCounterOverlay(), ScanLineOverlay() (+4 more)

### Community 1 - "Register.jsx"
Cohesion: 0.12
Nodes (27): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+19 more)

### Community 2 - "ActivityMap.jsx"
Cohesion: 0.10
Nodes (27): AccuracyCircle(), GpsBadge(), LocationNotice(), MapZoomControls(), RouteReplay(), RunAnalysisOverlay(), RunControls(), paceToSeconds() (+19 more)

### Community 3 - "escapeHtml"
Cohesion: 0.08
Nodes (32): renderKeyValueTable(), emojiTile(), featureCell(), renderFeatureGrid(), renderSteps(), renderCode(), renderIconCallout(), renderPanel() (+24 more)

### Community 4 - "gemini.js"
Cohesion: 0.06
Nodes (50): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, anchorExpected(), backoffSleep(), BREADED_FOOD_KEYWORDS (+42 more)

### Community 5 - "ScanResult.jsx"
Cohesion: 0.19
Nodes (18): asItem(), EXTRA, FIELDS, NumberField(), ScanItemEditor(), toDraft(), withValues(), cleanFoodName() (+10 more)

### Community 6 - "Log.jsx"
Cohesion: 0.07
Nodes (54): YearlyBmi(), downloadTextFile(), ExportTab(), BUCKET_CAPTION, BUCKET_WORD, FALLBACK_PALETTE, fmtAxis(), fmtChange() (+46 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (32): app, bcrypt, jwt, registered, request, app, request, app (+24 more)

### Community 8 - "backend/package.json"
Cohesion: 0.06
Nodes (46): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, dotenv@^17.4.0, express@^5.2.1, express-rate-limit@^7.4.1 (+38 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.17
Nodes (16): EXCLUSION_CATEGORIES, EXERCISES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS, firstStrengthExercise(), isRestDay() (+8 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "WorkoutHistory.jsx"
Cohesion: 0.48
Nodes (6): formatDuration(), historyDayKey(), historyDayLabel(), prettyExercise(), STATUS_LABEL, WorkoutHistory()

### Community 12 - "Icon"
Cohesion: 0.19
Nodes (12): Icon(), CameraToggleButton(), NeuralStatusCard(), RightPanel(), SessionBottomBar(), SessionHeader(), SessionLog(), SessionLogRow() (+4 more)

### Community 13 - "main.jsx"
Cohesion: 0.12
Nodes (14): @fontsource/dm-sans@^5.3.0, @fontsource/inter@^5.2.8, @fontsource/manrope@^5.2.8, material-symbols@^0.44.0, @react-oauth/google@^0.13.4, installGlobalButtonLoading(), installServiceWorkerUpdate(), isTyping() (+6 more)

### Community 14 - "MealTracker.jsx"
Cohesion: 0.20
Nodes (16): CameraScanner(), DailySummaryCard(), formatNumber(), MacroCards(), MACROS, pctOf(), buildMonthGrid(), CalendarPopup() (+8 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.08
Nodes (43): AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent, AdminMonitoring, AdminOverview (+35 more)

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
Cohesion: 0.10
Nodes (36): bcrypt, changePassword(), checkRateLimit(), clearAttempts(), createVerificationToken(), crypto, deactivateAccount(), getMe() (+28 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.13
Nodes (28): aiConfigured(), callGeminiWithFallback(), getVisionModels(), safeParseAI(), withTimeout(), aiSummary(), analyzePose(), buildNutritionSection() (+20 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.11
Nodes (20): stripDataUriPrefix(), buildFoodDensityPrompt(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview(), cleanPer100() (+12 more)

### Community 23 - "scanReview.js"
Cohesion: 0.19
Nodes (20): formatAmount(), isPer100(), kcalFromMacros(), MAX_GRAMS, normalizeGrams(), round1(), roundKcal(), scaleFromPer100() (+12 more)

### Community 24 - "AppError"
Cohesion: 0.12
Nodes (33): ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan(), deletePersonalPlan(), enroll() (+25 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.12
Nodes (28): WarningBadge(), activityLabel(), goalLabel(), Toast(), VARIANTS, activityFactors, bmiCategory(), BodyMetricsPanel() (+20 more)

### Community 27 - "project.yml"
Cohesion: 0.08
Nodes (25): activation_command, activation_command_timeout, added_modes, agent_interface, default_modes, encoding, excluded_apis, excluded_tools (+17 more)

### Community 28 - "frontend/package.json"
Cohesion: 0.07
Nodes (38): browserslist, dependencies, @bryllim/workout-guide@^1.0.0, chart.js@^4.5.1, @fontsource/bebas-neue@^5.3.0, @fontsource/playfair-display@^5.3.0, @fontsource/poppins@^5.3.0, framer-motion@^12.40.0 (+30 more)

### Community 29 - "forgotpassword.service.js"
Cohesion: 0.18
Nodes (13): sendPasswordResetOtpEmail(), checkOtpLock(), clearOtpFailures(), crypto, normEmail(), otpFailures, recordOtpFailure(), requestResetCode() (+5 more)

### Community 30 - "progressOverview.js"
Cohesion: 0.18
Nodes (22): addDays(), aggregateOverview(), buildBuckets(), chooseBucket(), diffDays(), endOfMonthISO(), findBucket(), fmtShort() (+14 more)

### Community 31 - "ref_node_assert"
Cohesion: 0.05
Nodes (27): parseHistoryQuery(), assert, { describe, it }, assert, { describe, it }, plan, assert, { test } (+19 more)

### Community 32 - "lib/avatar.js"
Cohesion: 0.20
Nodes (14): GOAL_KEYS, prettyBio(), toE164Phone(), toLocalPhone(), useProfile(), AVATAR_SURFACES, avatarGradient(), avatarSurface() (+6 more)

### Community 33 - "coachEngine.js"
Cohesion: 0.16
Nodes (16): bcrypt, { createHash }, addDays(), buildWeek(), cleanTitle(), isoLocal(), parseIso(), proposeAdjust() (+8 more)

### Community 34 - "AdminAccess.jsx"
Cohesion: 0.18
Nodes (29): Badge(), ConfirmDialog(), Kpi(), PageHero(), Pager(), StateBlock(), TableSkeleton(), useAdminResource() (+21 more)

### Community 35 - "activity.service.js"
Cohesion: 0.14
Nodes (19): downsampleRoute(), getActivityById(), getAllForUser(), getDetail(), getStats(), isPlausibleActivity(), paceFor(), resolveCalories() (+11 more)

### Community 36 - "filipinoDishes.js"
Cohesion: 0.16
Nodes (22): DIR, evaluate(), fs, main(), parse(), path, cleanName(), normalizedConfidence() (+14 more)

### Community 37 - "plans.controller.js"
Cohesion: 0.12
Nodes (20): createPersonalSchema, deletePlanId(), enrollSchema, FOCUS_OPTIONS, getcontentPlanId(), getDayRoutine(), INTENSITY_OPTIONS, patchPlanId() (+12 more)

### Community 38 - "Modal"
Cohesion: 0.15
Nodes (20): FeedbackModal(), LogActivityModal(), Button(), ConfirmDialog(), Input(), Modal(), SIZES, QuickLog() (+12 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.13
Nodes (31): listUsers(), byAttention(), FLAG_GROUPS, fmt(), getEngagement(), getMonitoring(), getStatusMap(), getUserActivity() (+23 more)

### Community 40 - "upload.js"
Cohesion: 0.10
Nodes (29): fs, main(), path, postanalyzePic(), postUserId(), postUserIdSuggestPlan(), ALLOWED_CATEGORIES, categoryDir() (+21 more)

### Community 41 - "coachPlan.service.js"
Cohesion: 0.20
Nodes (13): applyChoice(), CHOICES, computeWeek(), getWeek(), loadActivity(), loadContext(), loadStats(), loadStored() (+5 more)

### Community 42 - "progressInsights.js"
Cohesion: 0.24
Nodes (19): addDays(), buildProgressSummary(), buildTimeline(), diffDays(), goalDirection(), isISO(), minutesInsight(), nutritionInsights() (+11 more)

### Community 43 - "AdminMonitoring.jsx"
Cohesion: 0.18
Nodes (24): MiniStat(), SearchField(), STATUS_META, StatusDot(), confirmLabel(), confirmMessage(), confirmTitle(), humanize() (+16 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.16
Nodes (16): availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS, EQUIP_FROM_PREF, EXCLUSION_KEYS, exercisesPerSession(), FALLBACK (+8 more)

### Community 45 - "owner.js"
Cohesion: 0.08
Nodes (26): writeLimiter(), express, router, write, express, router, write, express (+18 more)

### Community 46 - "ai-privacy.test.js"
Cohesion: 0.05
Nodes (27): assert, { describe, it }, end, fs, path, personalize, src, start (+19 more)

### Community 47 - "useAuth.jsx"
Cohesion: 0.12
Nodes (27): API_BASE_URL, GOOGLE_CLIENT_ID, AppProviders(), NotificationStreamContext, NotificationStreamProvider(), applyRootTheme(), fetchServerTheme(), persistServerTheme() (+19 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.11
Nodes (29): names, pkgDir, require, root, slugs, getAllGuideExercises(), DayTracker(), mapPlanSchedule() (+21 more)

### Community 49 - "HistoryTab.jsx"
Cohesion: 0.23
Nodes (18): ActivityCard(), formatActivityDate(), HistorySkeleton(), HistoryTab(), KudosButton(), RouteThumbnail(), RunSummaryOverlay(), activityTitle() (+10 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.24
Nodes (9): findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount(), assert (+1 more)

### Community 51 - "AdminOverview.jsx"
Cohesion: 0.13
Nodes (26): Panel(), AdminCalendar(), DOW, MONTHS, monthStart(), sameDay(), AdminSmsPanel(), LEVEL (+18 more)

### Community 52 - "app.js"
Cohesion: 0.09
Nodes (23): app, http, io, { Server }, cookieParser, cors, createApp(), express (+15 more)

### Community 53 - "sms-verification.test.js"
Cohesion: 0.10
Nodes (23): crypto, cleanStr(), putupdate(), buildMessage(), crypto, hashValue(), safeEqualHex(), secondsUntil() (+15 more)

### Community 54 - "progress.controller.js"
Cohesion: 0.12
Nodes (3): getOverview(), getSummary(), wantsSample()

### Community 55 - "CameraWorkout.jsx"
Cohesion: 0.11
Nodes (31): CorrectionBanner(), DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), EarlyExitDialog(), ExerciseChoiceModal(), formStatus(), MobileWorkoutPills() (+23 more)

### Community 56 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowJs, baseUrl, checkJs, jsx, lib, module, moduleResolution (+7 more)

### Community 57 - "package.json"
Cohesion: 0.12
Nodes (15): author, bugs, url, description, homepage, keywords, license, main (+7 more)

### Community 58 - "nutrientGoals.service.js"
Cohesion: 0.09
Nodes (11): getactiveUserId(), ALLOWED, applyTargetOverrides(), DEFAULTS, mergeOverrides(), PLAN_NUTRIENTS, ROW_COLUMNS, getProfile() (+3 more)

### Community 59 - "goals.service.js"
Cohesion: 0.18
Nodes (19): ACTIVITY_ALIASES, ACTIVITY_LEVELS, carriedBody(), computeProgress(), createGoal(), getActiveGoalRow(), getLatestBmiWeight(), GOAL_TYPES (+11 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.24
Nodes (13): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+5 more)

### Community 61 - "useToastStore"
Cohesion: 0.17
Nodes (13): ICONS, NotificationProvider(), Toast(), ToastContainer(), useToast(), GoalDetailSheet(), goalIcon(), GOAL_TYPES (+5 more)

### Community 62 - "scripts"
Cohesion: 0.06
Nodes (36): scripts, db:create, db:migrate, db:migrate:dry, db:sql, db:status, dev, eval:filipino (+28 more)

### Community 63 - "MealTrackerQuickLog.jsx"
Cohesion: 0.27
Nodes (12): Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips(), ManualMealForm() (+4 more)

### Community 65 - "validId"
Cohesion: 0.26
Nodes (11): getcontactsUserId(), getfriendsRequests(), getfriendsStatus(), getmessagesUserIdContactId(), postfriendsAccept(), postfriendsAdd(), postfriendsDecline(), postfriendsRequest() (+3 more)

### Community 66 - "MessengerPanel.jsx"
Cohesion: 0.08
Nodes (38): logout(), Build, Conventions, Frontend Architecture — Vitalis, Principles, Related, State, Structure (+30 more)

### Community 67 - "Onboarding.jsx"
Cohesion: 0.05
Nodes (74): GoalMultiSelect(), ActivityDetail(), BmiInsight(), SleepNote(), TONE, ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS (+66 more)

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
Cohesion: 0.24
Nodes (9): COLORS, fs, GLYPHS, LOGO_SRC, main(), OUT_DIR, path, sharp (+1 more)

### Community 76 - "Notifications.jsx"
Cohesion: 0.17
Nodes (22): NotificationCard(), NotificationEmpty(), NotificationSkeleton(), CATEGORY_META, dayDiff(), formatFullTime(), formatRelativeTime(), getCategory() (+14 more)

### Community 77 - "useAuth"
Cohesion: 0.08
Nodes (39): LANDING_MODULES, AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES (+31 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.06
Nodes (38): addClient(), broadcast(), clientCount(), clients, notifyUser(), post(), removeClient(), stream() (+30 more)

### Community 79 - "VerifyPhone.jsx"
Cohesion: 0.15
Nodes (18): ENV_ERROR, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, getAccessCode(), useRegister(), VerifyPhone() (+10 more)

### Community 80 - "Register.jsx"
Cohesion: 0.19
Nodes (16): AcknowledgeFooter(), DOCS, LegalCenterModal(), LegalDocument(), PRIVACY_SECTIONS, PrivacyPolicyModal(), TERMS_SECTIONS, TermsOfUseModal() (+8 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.13
Nodes (22): getFoodCatalog(), searchFoodCatalog(), CATEGORIES, dailyLimits(), describeFood(), foodTraits(), FRIED, goalFit() (+14 more)

### Community 82 - "messenger.service.js"
Cohesion: 0.14
Nodes (6): createMessage(), FRIEND_STATUSES, getMessagesBetween(), toWireMessage(), assert, { describe, it }

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (19): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), changeEmail() (+11 more)

### Community 84 - "generate-endpoint-manifest.js"
Cohesion: 0.12
Nodes (13): assert, bcrypt, fs, mysql, path, path, root, dir (+5 more)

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
Cohesion: 0.10
Nodes (32): AdaptiveTipsCard(), TIP_ICONS, TIP_STYLES, ContinueTrainingCard(), Explore(), GoalPlansPanel(), GoalLinkBanner(), humanizeGoalType() (+24 more)

### Community 89 - "plan-exercise-guides.test.js"
Cohesion: 0.13
Nodes (8): planExerciseGuides(), getExerciseGuide(), exerciseGuide(), EXPERIENCE_LEVELS, assert, { describe, it }, fs, path

### Community 90 - "zod"
Cohesion: 0.14
Nodes (8): zod@^3.23.8, coachSchema, WORKOUT_TYPES, { z }, completeSchema, keySchema, { z }, zod

### Community 91 - "password-policy.test.js"
Cohesion: 0.15
Nodes (13): postresetPassword(), bcrypt, checkPassword(), COMMON, isWeakPassword(), messageFor(), normalizeForCommon(), RULES (+5 more)

### Community 92 - "apiPost"
Cohesion: 0.24
Nodes (11): useWorkoutSession(), AddWorkoutModal(), clampReps(), clampSets(), clampWeight(), Field(), performedAtToIso(), TYPE_SUGGESTIONS (+3 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.14
Nodes (19): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+11 more)

### Community 94 - "energy.service.js"
Cohesion: 0.15
Nodes (21): addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), queryWithLocalDate(), workoutKcal(), getDailyStats(), creditedKcal() (+13 more)

### Community 95 - "community.controller.js"
Cohesion: 0.15
Nodes (10): addComment(), ALLOWED_TAGS, createCommentSchema, createPostSchema, listComments(), paginationSchema, remove(), toggleLike() (+2 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "accessGroups.service.js"
Cohesion: 0.17
Nodes (23): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), makeCode() (+15 more)

### Community 98 - "security.controller.js"
Cohesion: 0.17
Nodes (7): get(), logUserSession(), ensureDeviceCookie(), getDeviceId(), { randomUUID }, assert, { test }

### Community 99 - "AdminShell.jsx"
Cohesion: 0.33
Nodes (9): useAdminFilters(), ADMIN_FILTERS, normalize(), page, readAdminFilters(), windowDays, writeAdminFilters(), change() (+1 more)

### Community 100 - "workoutLogs.service.js"
Cohesion: 0.18
Nodes (14): attachSetSummary(), cleanExerciseName(), cleanWorkoutType(), createManualWorkout(), endWorkout(), listWorkouts(), listWorkoutsPage(), recordCalories() (+6 more)

### Community 101 - "progression.service.js"
Cohesion: 0.09
Nodes (36): BY_KEY, CHALLENGES, getChallenge(), getPlansForUser(), assertCanStartPlan(), challengeView(), collectStats(), completeChallenge() (+28 more)

### Community 102 - "run-tests.js"
Cohesion: 0.19
Nodes (14): allTestFiles(), BACKEND, childEnv(), fs, globToRegExp(), JEST_BIN, main(), parseArgs() (+6 more)

### Community 103 - "admin.service.js"
Cohesion: 0.08
Nodes (12): assertMutableAdmin(), changeUserRole(), deleteCommunityPost(), deleteUser(), forceSignout(), getSmsStats(), _getTargetUser(), getUserDetail() (+4 more)

### Community 104 - "settings.controller.js"
Cohesion: 0.10
Nodes (9): isLocalHost, mysql, pool, sslFlag, putSettingsSchema, { z }, ALLOWED_THEMES, ALLOWED_UNITS (+1 more)

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "CommunityFeed.jsx"
Cohesion: 0.18
Nodes (15): ErrorState(), Avatar(), CommunityFeed(), PostSkeleton(), previewText(), renderRichText(), SCOPES, TAG_ICONS (+7 more)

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
Nodes (15): buildSuggestPlanPrompt(), suggestPlanForMeal(), suggestPlan(), 1. What the AI does in VITALIS, 2. Evaluation criteria, 3. Platform comparison, 4.1 Provider fallback chain, 4.2 Cost controls (+7 more)

### Community 111 - "geo.js"
Cohesion: 0.28
Nodes (9): EMPTY_METRICS, useRunTimer(), DEFAULT_GATES, EARTH_RADIUS_M, evaluateFix(), formatPace(), haversineMeters(), isValidCoordinate() (+1 more)

### Community 112 - "goal-activity-carry.test.js"
Cohesion: 0.33
Nodes (6): assert, base, change(), dbPath, { describe, it, mock }, mkRes()

### Community 113 - "backend/.prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 114 - "Dashboard.jsx"
Cohesion: 0.07
Nodes (64): formatTime(), useActivityApi(), CoachCard(), optionCopy(), STATUS, AiCoachCard(), CardHead(), DashboardGreeting() (+56 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.16
Nodes (16): createBrevoTransport(), configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage() (+8 more)

### Community 116 - "mapAdapter.js"
Cohesion: 0.08
Nodes (47): maplibre-gl@^6.19.0, CSSProperties, react, FitRoute(), GeoJsonLayer(), DOT, LABELS, COPY (+39 more)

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

### Community 121 - "warmup-recommender.test.js"
Cohesion: 0.22
Nodes (8): COOLDOWN_MOVES, WARMUP_MOVES, assert, byKey, CARDIO, { describe, it }, LOWER, UPPER

### Community 122 - ".prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 123 - "lib/progression.js"
Cohesion: 0.21
Nodes (18): ChallengeResultCard(), Bar(), ChallengeCard(), LevelsPanel(), Requirement(), progressionKey(), useProgression(), useRefreshProgression() (+10 more)

### Community 124 - "App.jsx"
Cohesion: 0.25
Nodes (3): App(), ErrorBoundary, NetworkStatus()

### Community 125 - "MealTrackerDiary.jsx"
Cohesion: 0.42
Nodes (8): resolveAssetUrl(), DiarySkeleton(), formatNumber(), loggedTime(), MEAL_META, MealDiary(), MealItem(), MealThumbnail()

### Community 127 - "buildSampleDataset"
Cohesion: 0.31
Nodes (12): addDays(), between(), buildSampleDataset(), daySeed(), MEALS, pad(), parseISO(), pick() (+4 more)

### Community 129 - "MacroCoachCard.jsx"
Cohesion: 0.23
Nodes (11): EMPTY, round1(), todayKey(), useTodayMeals(), macroCoachMessage(), MacroCoachCard(), useActiveGoal(), qk (+3 more)

### Community 130 - "Migrations — Vitalis (one table per file)"
Cohesion: 0.50
Nodes (3): History, Migrations — Vitalis (one table per file), Rules

### Community 132 - "Preferences.jsx"
Cohesion: 0.14
Nodes (18): AccountPageShell(), PageHeader(), ThemeToggle(), VARIANTS, Community(), SECTIONS, SectionTabs(), FAQS (+10 more)

### Community 134 - "goalProfile.test.js"
Cohesion: 0.31
Nodes (6): getGoalProfile(), GOAL_PROFILES, GOAL_TYPES, assert, BASE, { describe, it }

### Community 135 - "streaks.test.js"
Cohesion: 0.29
Nodes (5): assert, dbPath, { describe, it, beforeEach }, fakeDb, scenario

### Community 137 - "formChecks.test.js"
Cohesion: 0.44
Nodes (7): blank(), pt(), pushupPose(), rad(), side, squatPose(), squatRep()

### Community 138 - "verifyUser.js"
Cohesion: 0.18
Nodes (15): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+7 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.17
Nodes (12): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), dayKeys() (+4 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.11
Nodes (24): aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter(), messageLimiter() (+16 more)

### Community 141 - "accessGroups.controller.js"
Cohesion: 0.36
Nodes (4): deleteOne(), getMembers(), idParam(), patchUpdate()

### Community 142 - "sms.service.js"
Cohesion: 0.31
Nodes (10): getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId(), sendSms() (+2 more)

### Community 143 - "email-delivery.test.js"
Cohesion: 0.25
Nodes (5): assert, dbPath, { it }, jwt, rows

### Community 144 - "Topbar.jsx"
Cohesion: 0.16
Nodes (15): getCachedProfile(), NotificationOverlay(), _profileCache, setCachedProfile(), Topbar(), Dropdown(), LogoutConfirmDialog(), getSettingsItems() (+7 more)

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

### Community 150 - "AdminUsageChart.jsx"
Cohesion: 0.43
Nodes (7): AdminUsageChart(), compactNumber(), FALLBACK, readPalette(), usePalette(), withAlpha(), fmtDay()

### Community 151 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 152 - "VerifyEmail.jsx"
Cohesion: 0.46
Nodes (4): VerificationLayout(), CheckEmail(), VerifyEmail(), postVerifyRoute()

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
Cohesion: 0.14
Nodes (22): ExerciseBriefing(), loadGuide(), METHOD, norm(), briefingFor(), COUNTER_GUIDES, GENERIC_GUIDE, HOLD_GUIDE (+14 more)

### Community 158 - "jwt.js"
Cohesion: 0.53
Nodes (5): verifySession(), getme(), postDeactivate(), postlogout(), getClearCookieOptions()

### Community 159 - "apiFetch"
Cohesion: 0.15
Nodes (24): apiAnalyzeFoodImage(), apiDeleteFoodLog(), apiEstimateFoodDensity(), apiSaveFoodLog(), compressImageToBase64(), dataUrlToBlob(), toScanResult(), uniqueKey() (+16 more)

### Community 160 - "goal-date-carry.test.js"
Cohesion: 0.33
Nodes (3): assert, dbPath, { describe, it, mock }

### Community 162 - "devDependencies"
Cohesion: 0.25
Nodes (8): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, typescript@^5.9.3, @types/node, jest, typescript

### Community 163 - "check-syntax.js"
Cohesion: 0.29
Nodes (5): collect(), { execSync }, files, fs, path

### Community 166 - "socketHandler.js"
Cohesion: 0.47
Nodes (4): getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies()

### Community 167 - "workoutGuide.js"
Cohesion: 0.11
Nodes (28): CardArt(), CHOOSER_FILTERS, CHOOSER_GROUPS, CHOOSER_OPTS, BRYL_CREDIT, counterTypeFor(), EXERCISE_TYPE_LABELS, exerciseTypeLabel() (+20 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.35
Nodes (11): RoutineCard(), RoutinePlayer(), PlanDayRoutine(), useDayRoutine(), buildSteps(), currentSide(), formatDose(), formatSeconds() (+3 more)

### Community 171 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.25
Nodes (7): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC

### Community 173 - "unit/health.test.js"
Cohesion: 0.50
Nodes (3): asyncHandler(), assert, { describe, it }

### Community 174 - "StatsTab.jsx"
Cohesion: 0.60
Nodes (5): formatBestDate(), LoadingState(), ProgressArt(), StatCard(), StatsTab()

### Community 175 - "src/config/env.js"
Cohesion: 0.50
Nodes (3): _jwt, missing, required

### Community 176 - "lazyWithReload.js"
Cohesion: 0.60
Nodes (4): installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload(), reloadForNewBuild()

### Community 177 - "reminder.routes.js"
Cohesion: 0.40
Nodes (4): express, router, testLimiter, write

### Community 178 - "cookies.js"
Cohesion: 0.70
Nodes (4): baseCookieOptions(), getCookieOptions(), isPlainHttpLoopback(), isSecureRequest()

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1293 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `useAuth` to `Register.jsx`, `ActivityMap.jsx`, `Preferences.jsx`, `Log.jsx`, `Landing.jsx`, `Icon`, `main.jsx`, `MealTracker.jsx`, `AppRoutes.jsx`, `Topbar.jsx`, `VerifyEmail.jsx`, `Profile.jsx`, `frontend/package.json`, `lib/avatar.js`, `Modal`, `workoutGuide.js`, `useAuth.jsx`, `DayTracker.jsx`, `AdminOverview.jsx`, `CameraWorkout.jsx`, `useToastStore`, `Onboarding.jsx`, `Notifications.jsx`, `VerifyPhone.jsx`, `Register.jsx`, `PlanWidgets.jsx`, `AdminShell.jsx`, `Dashboard.jsx`, `lib/progression.js`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Register.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11522048364153627 - nodes in this community are weakly interconnected._
- **Why does `react` connect `mapAdapter.js` to `WebcamFeed.jsx`, `Register.jsx`, `ActivityMap.jsx`, `MacroCoachCard.jsx`, `Preferences.jsx`, `ScanResult.jsx`, `Log.jsx`, `Landing.jsx`, `WorkoutHistory.jsx`, `Icon`, `main.jsx`, `MealTracker.jsx`, `AppRoutes.jsx`, `Topbar.jsx`, `AdminUsageChart.jsx`, `VerifyEmail.jsx`, `Profile.jsx`, `frontend/package.json`, `CameraWorkout.jsx`, `usePoseEngine.js`, `apiFetch`, `lib/avatar.js`, `AdminAccess.jsx`, `Modal`, `workoutGuide.js`, `RoutinePlayer.jsx`, `AdminMonitoring.jsx`, `StatsTab.jsx`, `useAuth.jsx`, `DayTracker.jsx`, `HistoryTab.jsx`, `lazyWithReload.js`, `AdminOverview.jsx`, `CameraWorkout.jsx`, `useToastStore`, `MealTrackerQuickLog.jsx`, `MessengerPanel.jsx`, `Onboarding.jsx`, `Notifications.jsx`, `useAuth`, `VerifyPhone.jsx`, `Register.jsx`, `exportTable.js`, `PlanWidgets.jsx`, `apiPost`, `CommunityFeed.jsx`, `geo.js`, `Dashboard.jsx`, `lib/progression.js`, `App.jsx`, `MealTrackerDiary.jsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `ActivityMap.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `AppError` connect `AppError` to `clientDateFromQuery`, `accessGroups.controller.js`, `progress.service.js`, `auth.service.js`, `foodLogs.service.js`, `forgotpassword.service.js`, `plans.controller.js`, `upload.js`, `coachPlan.service.js`, `owner.js`, `unit/health.test.js`, `app.js`, `sms-verification.test.js`, `nutrientGoals.service.js`, `goals.service.js`, `trainingPrefs.service.js`, `reminder.service.js`, `messenger.service.js`, `email.service.js`, `accessGroups.service.js`, `workoutLogs.service.js`, `progression.service.js`, `admin.service.js`, `forgotpassword.routes.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07621326042378673 - nodes in this community are weakly interconnected._