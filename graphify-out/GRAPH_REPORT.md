# Graph Report - vitalisapp  (2026-12-05)

## Corpus Check
- 909 files · ~755,710 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 4138 nodes · 10467 edges · 170 communities (157 shown, 13 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 797 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bf75589a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- admin.routes.js
- Register.jsx
- useNutritionTracker.js
- escapeHtml
- gemini.js
- backend/tests/unit/progression.test.js
- Log.jsx
- auth-api.test.js
- backend/package.json
- warmupRecommender.js
- Landing.jsx
- notification.controller.js
- ExerciseBriefing.jsx
- main.jsx
- dashboard.service.js
- AppRoutes.jsx
- coach.routes.js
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
- progression.routes.js
- coachEngine.js
- goals.service.js
- activity.service.js
- filipinoDishes.js
- plans.controller.js
- react
- adminMonitoring.service.js
- upload.js
- callGeminiWithFallback
- auth.schema.js
- AdminOverview.jsx
- workoutRecommender.js
- routes/index.js
- createNotificationSound
- auth.routes.js
- DayTracker.jsx
- AdminMonitoring.jsx
- piece-count.test.js
- StreakJourney.jsx
- app.js
- phoneVerification.service.js
- progress.controller.js
- formChecks.test.js
- compilerOptions
- package.json
- ai-privacy.test.js
- common.schema.js
- trainingPrefs.service.js
- copy-plan-frames.mjs
- scripts
- mapAdapter.js
- ref_crypto
- messenger.service.js
- email-delivery.test.js
- Onboarding.jsx
- allergies.service.js
- planEngine.js
- taskNotifications.js
- session-dedupe.test.js
- Vitalis
- compilerOptions
- generate-email-assets.js
- Topbar.jsx
- routePaths.test.js
- reminder.service.js
- ExerciseGuideModal.jsx
- prismaUrl.js
- food-traits.test.js
- google-avatar.test.js
- email.service.js
- ref_path
- goal-date-carry.test.js
- check-syntax.js
- unit/health.test.js
- Explore.jsx
- settings.routes.js
- password-policy.test.js
- apiClient.js
- goal-personalization.test.js
- energy.service.js
- generate-endpoint-manifest.js
- accessGroups.service.js
- security.controller.js
- workoutLogs.service.js
- HistoryTab.jsx
- run-tests.js
- MessengerPanel.jsx
- settings.controller.js
- controllers/README.md
- useAuth.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- VITALIS — AI Integration and Technical Justification
- geo.js
- goal-activity-carry.test.js
- backend/.prettierrc.json
- Dashboard.jsx
- foodImage.service.js
- react
- validate.js
- Dashboard Redesign — Visual Specification (References A & B)
- scripts
- Vitalis Frontend
- .prettierrc.json
- lib/progression.js
- MealTracker.jsx
- reminderScheduler.js
- ActivityMap.jsx
- AdminUsageChart.jsx
- apiGet
- Verification email delivery status
- ScanResult.jsx
- clientDateFromQuery
- rateLimits.js
- meal-notification.test.js
- push.service.js
- Preferences.jsx
- migrations.test.js
- email-verification.test.js
- plans-personal.test.js
- public.service.js
- build-database-sql.js
- useToastStore
- pushNotifications.js
- tsconfig.typecheck.json
- vercel.json
- usePoseEngine.js
- Database Migrations — Vitalis (Prisma Migrate)
- devDependencies
- MealTrackerQuickLog.jsx
- filipino/README.md
- useUrlFilters
- endpoint-inventory.test.js
- workoutGuide.js
- RoutinePlayer.jsx
- Icon
- password-login-compat.test.js
- sql-quotes.test.js
- reminderRules.js
- exportTable.js
- macro-coach.test.js
- notification.service.js
- StatsTab.jsx
- StatsPanel.jsx
- notificationPrefs.service.js
- utils/urlFilters.js
- foodInfo.test.js
- Notifications and Web Push
- pushNotification.controller.js

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 272 edges
2. `react` - 161 edges
3. `AppError` - 105 edges
4. `apiPost()` - 81 edges
5. `apiGet()` - 80 edges
6. `useAuth()` - 76 edges
7. `apiFetch()` - 55 edges
8. `Modal()` - 49 edges
9. `react-router-dom` - 49 edges
10. `Dashboard()` - 43 edges

## Surprising Connections (you probably didn't know these)
- `4.3 Safety and data minimization` --references--> `personalize()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/ai.service.js
- `Conventions` --references--> `logout()`  [INFERRED]
  frontend/docs/architecture.md → backend/src/services/auth.service.js
- `4.2 Cost controls` --references--> `aiLimiter()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/middleware/rateLimits.js
- `4.2 Cost controls` --references--> `imageHash()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/foodLogs.service.js
- `1. What the AI does in VITALIS` --references--> `analyzeFoodImage()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/config/gemini.js

## Import Cycles
- None detected.

## Communities (170 total, 13 thin omitted)

### Community 0 - "admin.routes.js"
Cohesion: 0.08
Nodes (12): express, read, router, express, router, write, postIdParams, roleSchema (+4 more)

### Community 1 - "Register.jsx"
Cohesion: 0.08
Nodes (44): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+36 more)

### Community 2 - "useNutritionTracker.js"
Cohesion: 0.19
Nodes (17): EMPTY, round1(), todayKey(), useTodayMeals(), apiAnalyzeFoodImage(), apiDeleteFoodLog(), apiEstimateFoodDensity(), apiSaveFoodLog() (+9 more)

### Community 3 - "escapeHtml"
Cohesion: 0.08
Nodes (32): renderKeyValueTable(), emojiTile(), featureCell(), renderFeatureGrid(), renderSteps(), renderCode(), renderIconCallout(), renderPanel() (+24 more)

### Community 4 - "gemini.js"
Cohesion: 0.06
Nodes (50): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, anchorExpected(), backoffSleep(), BREADED_FOOD_KEYWORDS (+42 more)

### Community 5 - "backend/tests/unit/progression.test.js"
Cohesion: 0.09
Nodes (34): BY_KEY, CHALLENGES, getChallenge(), assertCanStartPlan(), challengeView(), collectStats(), completeChallenge(), computeLevel() (+26 more)

### Community 6 - "Log.jsx"
Cohesion: 0.07
Nodes (55): API_BASE_URL, YearlyBmi(), downloadTextFile(), ExportTab(), BUCKET_CAPTION, BUCKET_WORD, FALLBACK_PALETTE, fmtAxis() (+47 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (30): app, bcrypt, jwt, registered, request, app, request, app (+22 more)

### Community 8 - "backend/package.json"
Cohesion: 0.05
Nodes (51): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, dotenv@^17.4.0, express@^5.2.1, express-rate-limit@^7.4.1 (+43 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.11
Nodes (24): EXCLUSION_CATEGORIES, EXERCISES, COOLDOWN_MOVES, WARMUP_MOVES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS (+16 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "notification.controller.js"
Cohesion: 0.12
Nodes (27): Scheduling, addClient(), broadcast(), broadcastEvent(), clientCount(), clients, notifyUser(), post() (+19 more)

### Community 12 - "ExerciseBriefing.jsx"
Cohesion: 0.11
Nodes (32): CorrectionBanner(), EarlyExitDialog(), ExerciseBriefing(), loadGuide(), METHOD, norm(), formStatus(), FormStatusPill() (+24 more)

### Community 13 - "main.jsx"
Cohesion: 0.12
Nodes (16): @fontsource/bebas-neue@^5.3.0, @fontsource/inter@^5.2.8, material-symbols@^0.44.0, @react-oauth/google@^0.13.4, installGlobalButtonLoading(), installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload() (+8 more)

### Community 14 - "dashboard.service.js"
Cohesion: 0.15
Nodes (8): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, getBurnForDay(), getDailyStats()

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.05
Nodes (58): App(), ENV_ERROR, GOOGLE_CLIENT_ID, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, AppProviders() (+50 more)

### Community 16 - "coach.routes.js"
Cohesion: 0.33
Nodes (5): coachRouteLimiter, express, router, weekLimiter, coachSchema

### Community 17 - "progress.service.js"
Cohesion: 0.06
Nodes (63): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+55 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.10
Nodes (20): getverifyEmail(), jwt, loginIpLimiter, notifyNewDevice(), postchangePassword(), postDeactivate(), postgoogleLogin(), postlogin() (+12 more)

### Community 19 - "auth.service.js"
Cohesion: 0.12
Nodes (30): bcrypt, changePassword(), checkRateLimit(), clearAttempts(), createVerificationToken(), crypto, fetchGooglePicture(), getMe() (+22 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.09
Nodes (34): aiConfigured(), callGeminiWithFallback(), getVisionModels(), safeParseAI(), withTimeout(), WORKOUT_TYPES, aiSummary(), analyzePose() (+26 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.09
Nodes (36): stripDataUriPrefix(), buildFoodDensityPrompt(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview(), cleanPer100() (+28 more)

### Community 23 - "scanReview.js"
Cohesion: 0.20
Nodes (19): formatAmount(), isPer100(), kcalFromMacros(), MAX_GRAMS, normalizeGrams(), round1(), roundKcal(), scaleFromPer100() (+11 more)

### Community 24 - "AppError"
Cohesion: 0.11
Nodes (35): deactivateAccount(), reactivateAccount(), ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan() (+27 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.06
Nodes (56): Sidebar(), SidebarAccount(), SidebarRow(), SidebarSection(), LogoutConfirmDialog(), WarningBadge(), ADMIN_GROUPS, AdminRow() (+48 more)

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
Cohesion: 0.09
Nodes (16): assert, { describe, it }, assert, { describe, it }, plan, assert, { describe, it, beforeEach, afterEach }, assert (+8 more)

### Community 32 - "progression.routes.js"
Cohesion: 0.25
Nodes (3): express, router, write

### Community 33 - "coachEngine.js"
Cohesion: 0.16
Nodes (16): bcrypt, { createHash }, addDays(), buildWeek(), cleanTitle(), isoLocal(), parseIso(), proposeAdjust() (+8 more)

### Community 34 - "goals.service.js"
Cohesion: 0.19
Nodes (19): ACTIVITY_ALIASES, ACTIVITY_LEVELS, carriedBody(), computeProgress(), createGoal(), getActiveGoalRow(), getLatestBmiWeight(), GOAL_TYPES (+11 more)

### Community 35 - "activity.service.js"
Cohesion: 0.15
Nodes (18): downsampleRoute(), getActivityById(), getAllForUser(), getDetail(), getStats(), isPlausibleActivity(), paceFor(), resolveCalories() (+10 more)

### Community 36 - "filipinoDishes.js"
Cohesion: 0.16
Nodes (22): DIR, evaluate(), fs, main(), parse(), path, cleanName(), normalizedConfidence() (+14 more)

### Community 37 - "plans.controller.js"
Cohesion: 0.13
Nodes (16): getactiveUserId(), deletePlanId(), getcontentPlanId(), getDayRoutine(), patchPlanId(), postActivate(), postAdjust(), postAutoFromGoal() (+8 more)

### Community 38 - "react"
Cohesion: 0.08
Nodes (40): FeedbackModal(), LogActivityModal(), Button(), ConfirmDialog(), Dropdown(), Input(), Modal(), SIZES (+32 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.05
Nodes (44): assertMutableAdmin(), changeUserRole(), deleteCommunityPost(), deleteUser(), forceSignout(), getSmsStats(), _getTargetUser(), getUserDetail() (+36 more)

### Community 40 - "upload.js"
Cohesion: 0.09
Nodes (32): sharp@^0.35.5, fs, main(), path, postanalyzePic(), postUserId(), postUserIdSuggestPlan(), sendMealSummaryEmail() (+24 more)

### Community 41 - "callGeminiWithFallback"
Cohesion: 0.08
Nodes (20): applyChoice(), CHOICES, computeWeek(), getWeek(), loadActivity(), loadContext(), loadStats(), loadStored() (+12 more)

### Community 42 - "auth.schema.js"
Cohesion: 0.12
Nodes (16): accessCode, changeEmail, changePassword, googleLogin, login, register, resetPassword, sendOtp (+8 more)

### Community 43 - "AdminOverview.jsx"
Cohesion: 0.14
Nodes (43): Badge(), ConfirmDialog(), Kpi(), MiniStat(), PageHero(), Pager(), StateBlock(), TableSkeleton() (+35 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.08
Nodes (25): norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS (+17 more)

### Community 45 - "routes/index.js"
Cohesion: 0.07
Nodes (48): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+40 more)

### Community 46 - "createNotificationSound"
Cohesion: 0.11
Nodes (28): createNotificationSound(), announceUnread(), arm(), disarm(), dispose(), drain(), enqueue(), flushQueue() (+20 more)

### Community 47 - "auth.routes.js"
Cohesion: 0.15
Nodes (12): changeEmailLimiter, changePasswordLimiter, deactivateLimiter, express, googleLoginLimiter, reactivateLimiter, registerLimiter, router (+4 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.21
Nodes (17): DayTracker(), mapPlanSchedule(), WEEKDAY_LETTERS, aliasIndex, matchExercise(), MUSCLE_HINTS, muscleFor(), _nameIndex() (+9 more)

### Community 49 - "AdminMonitoring.jsx"
Cohesion: 0.27
Nodes (10): SearchField(), TOAST_ICONS, useAdminToast(), AdminMonitoring(), daysLabel(), EXPORT_COLUMNS, FLAG_GROUPS, FlagList() (+2 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.24
Nodes (9): findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount(), assert (+1 more)

### Community 51 - "StreakJourney.jsx"
Cohesion: 0.26
Nodes (13): DOW, DOW_SHORT, Flame(), formatLongDate(), HeatGrid(), MILESTONES, monthDay(), parseISO() (+5 more)

### Community 52 - "app.js"
Cohesion: 0.07
Nodes (26): app, http, io, { Server }, cookieParser, cors, createApp(), express (+18 more)

### Community 53 - "phoneVerification.service.js"
Cohesion: 0.10
Nodes (32): cleanStr(), putupdate(), buildMessage(), crypto, hashValue(), safeEqualHex(), secondsUntil(), sendCode() (+24 more)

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

### Community 58 - "ai-privacy.test.js"
Cohesion: 0.22
Nodes (8): assert, { describe, it }, end, fs, path, personalize, src, start

### Community 59 - "common.schema.js"
Cohesion: 0.04
Nodes (58): CATEGORIES, ALLOWED, editSchema, idParams, nullableNumber(), saveSchema, listQuery, recordSchema (+50 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.22
Nodes (14): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+6 more)

### Community 61 - "copy-plan-frames.mjs"
Cohesion: 0.11
Nodes (13): files, out, outRoot, root, SKIP, src, { version }, names (+5 more)

### Community 62 - "scripts"
Cohesion: 0.05
Nodes (42): scripts, db:create, db:diff, db:migrate, db:migrate:dry, db:sql, db:status, dev (+34 more)

### Community 63 - "mapAdapter.js"
Cohesion: 0.17
Nodes (21): FitRoute(), RecenterButton(), FALLBACK_CENTER, VitalisMap(), markMapRemoved(), ACCURACY_MAX_RADIUS_M, accuracyCircleFeatureCollection(), boundsOf() (+13 more)

### Community 64 - "ref_crypto"
Cohesion: 0.22
Nodes (5): crypto, jwt, normalizeId(), record(), trackingToken()

### Community 65 - "messenger.service.js"
Cohesion: 0.06
Nodes (33): deleteOne(), getMembers(), idParam(), patchUpdate(), getcontactsUserId(), getfriendsRequests(), getfriendsStatus(), getmessagesUserIdContactId() (+25 more)

### Community 66 - "email-delivery.test.js"
Cohesion: 0.25
Nodes (5): assert, dbPath, { it }, jwt, rows

### Community 67 - "Onboarding.jsx"
Cohesion: 0.05
Nodes (74): GoalMultiSelect(), ActivityDetail(), BmiInsight(), SleepNote(), TONE, ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS (+66 more)

### Community 68 - "allergies.service.js"
Cohesion: 0.29
Nodes (11): ALLERGEN_GROUPS, attachMatches(), escapeRegExp(), getAllergies(), groupIndex(), matchAllergies(), norm(), sanitizeList() (+3 more)

### Community 69 - "planEngine.js"
Cohesion: 0.12
Nodes (22): summarizeYears(), yearlySummary(), BMI_CLASSES, classifyBmi(), healthyWeightRange(), parseSleepHours(), sleepGuidance(), ACTIVITY_FACTORS (+14 more)

### Community 70 - "taskNotifications.js"
Cohesion: 0.27
Nodes (10): activityMessage(), fmtKcal(), fmtMinutes(), mealMessage(), MEASURE_LABELS, measurementMessage(), plural(), round1() (+2 more)

### Community 71 - "session-dedupe.test.js"
Cohesion: 0.25
Nodes (5): assert, conn, { describe, it, before }, path, table

### Community 73 - "Vitalis"
Cohesion: 0.14
Nodes (13): Docs, Environment, Features, Frontend, License, Prerequisites, Scripts, Setup — backend (+5 more)

### Community 74 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowJs, checkJs, lib, maxNodeModuleJsDepth, module, moduleResolution, resolveJsonModule (+6 more)

### Community 75 - "generate-email-assets.js"
Cohesion: 0.24
Nodes (9): COLORS, fs, GLYPHS, LOGO_SRC, main(), OUT_DIR, path, sharp (+1 more)

### Community 76 - "Topbar.jsx"
Cohesion: 0.09
Nodes (39): getCachedProfile(), NotificationOverlay(), _profileCache, setCachedProfile(), Topbar(), getSettingsItems(), NotificationStreamContext, useNotificationStream() (+31 more)

### Community 77 - "routePaths.test.js"
Cohesion: 0.09
Nodes (29): LANDING_MODULES, AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES (+21 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.17
Nodes (20): activityFacts(), claim(), firstName(), getPrefs(), isMissingSchema(), notify(), reminderHistory(), runOnce() (+12 more)

### Community 79 - "ExerciseGuideModal.jsx"
Cohesion: 0.46
Nodes (6): ExerciseFrame(), ExerciseGuideModal(), LEVEL, load(), norm(), useExerciseGuide()

### Community 80 - "prismaUrl.js"
Cohesion: 0.09
Nodes (21): args, path, t, args, bin, cleanArgs, confirmed, path (+13 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.13
Nodes (22): getFoodCatalog(), searchFoodCatalog(), CATEGORIES, dailyLimits(), describeFood(), foodTraits(), FRIED, goalFit() (+14 more)

### Community 82 - "google-avatar.test.js"
Cohesion: 0.29
Nodes (5): assert, dbPath, { describe, it, beforeEach }, gauthPath, servicePath

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (18): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), changeEmail() (+10 more)

### Community 84 - "ref_path"
Cohesion: 0.12
Nodes (12): assert, bcrypt, fs, mysql, path, path, root, folder (+4 more)

### Community 85 - "goal-date-carry.test.js"
Cohesion: 0.33
Nodes (3): assert, dbPath, { describe, it, mock }

### Community 86 - "check-syntax.js"
Cohesion: 0.22
Nodes (6): collect(), { execSync }, files, fs, path, migrate()

### Community 87 - "unit/health.test.js"
Cohesion: 0.50
Nodes (3): asyncHandler(), assert, { describe, it }

### Community 88 - "Explore.jsx"
Cohesion: 0.20
Nodes (13): guideFilterOptions(), EXPLORE_FILTERS, GUIDE_OPTS, LIBRARY_FILTERS, TAB_FILTER_PARAMS, CATEGORIES, DURATION_OPTIONS, FOCUS_OPTIONS (+5 more)

### Community 90 - "settings.routes.js"
Cohesion: 0.17
Nodes (5): express, router, ALLOWED_THEMES, ALLOWED_UNITS, DEFAULTS

### Community 91 - "password-policy.test.js"
Cohesion: 0.13
Nodes (16): postresetPassword(), syncPasswordHealth(), bcrypt, checkPassword(), COMMON, isWeakPassword(), messageFor(), needsRehash() (+8 more)

### Community 92 - "apiClient.js"
Cohesion: 0.09
Nodes (44): CheckEmail(), LEVELS, useWorkoutSession(), BodyMeasurementsPanel(), EMPTY(), FIELDS, todayKey(), WeightSummary() (+36 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.14
Nodes (19): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+11 more)

### Community 94 - "energy.service.js"
Cohesion: 0.18
Nodes (20): activityKcal(), addDaysISO(), getActiveGoalType(), getBurnByDay(), queryWithLocalDate(), workoutKcal(), creditedKcal(), DIFFICULTY_FACTOR (+12 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "accessGroups.service.js"
Cohesion: 0.11
Nodes (24): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), makeCode() (+16 more)

### Community 98 - "security.controller.js"
Cohesion: 0.17
Nodes (7): get(), logUserSession(), ensureDeviceCookie(), getDeviceId(), { randomUUID }, assert, { test }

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
Cohesion: 0.08
Nodes (37): logout(), Build, Conventions, Frontend Architecture — Vitalis, Principles, Related, State, Structure (+29 more)

### Community 104 - "settings.controller.js"
Cohesion: 0.09
Nodes (15): isLocalHost, mysql, pool, sslFlag, days(), purge(), runOnce(), start() (+7 more)

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "useAuth.jsx"
Cohesion: 0.09
Nodes (32): NotificationStreamProvider(), applyRootTheme(), fetchServerTheme(), persistServerTheme(), resolveEffective(), ThemeContext, ThemeProvider(), CameraOffPlaceholder() (+24 more)

### Community 107 - "task-notifications-wiring.test.js"
Cohesion: 0.18
Nodes (10): assert, { describe, it, before, beforeEach }, fakeConn, fakeDb, ok, path, sent, src() (+2 more)

### Community 108 - "frontend/.prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, jsxSingleQuote, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 110 - "VITALIS — AI Integration and Technical Justification"
Cohesion: 0.12
Nodes (15): buildSuggestPlanPrompt(), suggestPlanForMeal(), suggestPlan(), 1. What the AI does in VITALIS, 2. Evaluation criteria, 3. Platform comparison, 4.1 Provider fallback chain, 4.2 Cost controls (+7 more)

### Community 111 - "geo.js"
Cohesion: 0.14
Nodes (17): DEFAULT_MAP_CENTER, statusFromError(), useGeolocation(), EMPTY_METRICS, useRunTimer(), createGpsTrack(), DEFAULT_GATES, deg2rad() (+9 more)

### Community 112 - "goal-activity-carry.test.js"
Cohesion: 0.33
Nodes (6): assert, base, change(), dbPath, { describe, it, mock }, mkRes()

### Community 113 - "backend/.prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 114 - "Dashboard.jsx"
Cohesion: 0.12
Nodes (41): CoachCard(), optionCopy(), STATUS, AiCoachCard(), CardHead(), DashboardGreeting(), DashboardHero(), EmptyPrompt() (+33 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.16
Nodes (16): createBrevoTransport(), configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage() (+8 more)

### Community 116 - "react"
Cohesion: 0.15
Nodes (20): AccuracyCircle(), GeoJsonLayer(), createMarkerElement(), MapMarker(), MapZoomControls(), RecenterMap(), ROUTE_LAYOUT, RouteLayer() (+12 more)

### Community 117 - "validate.js"
Cohesion: 0.08
Nodes (22): assign(), fieldLabel(), friendlyMessage(), SOURCES, toEntries(), validate(), commentLimiter, createPostLimiter (+14 more)

### Community 118 - "Dashboard Redesign — Visual Specification (References A & B)"
Cohesion: 0.29
Nodes (6): Audit baseline (before redesign), Dashboard Redesign — Visual Specification (References A & B), Desktop specification (Reference B), Guardrails for implementation, Mobile specification (Reference A), Reference-to-implementation mapping

### Community 119 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, copy:mediapipe, dev, frames, lint, prebuild, predev (+3 more)

### Community 120 - "Vitalis Frontend"
Cohesion: 0.29
Nodes (6): Conventions, Env, Requirements, Setup, Structure, Vitalis Frontend

### Community 122 - ".prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 123 - "lib/progression.js"
Cohesion: 0.27
Nodes (15): ChallengeResultCard(), Bar(), ChallengeCard(), LevelsPanel(), Requirement(), challengeBlockReason(), challengeResultText(), challengeTargetText() (+7 more)

### Community 124 - "MealTracker.jsx"
Cohesion: 0.17
Nodes (18): macroCoachMessage(), MacroCoachCard(), DailySummaryCard(), formatNumber(), MacroCards(), MACROS, pctOf(), buildMonthGrid() (+10 more)

### Community 128 - "ActivityMap.jsx"
Cohesion: 0.12
Nodes (22): DOT, GpsBadge(), LABELS, COARSE_ACCURACY_M, COARSE_COPY, COPY, LocationNotice(), RunAnalysisOverlay() (+14 more)

### Community 129 - "AdminUsageChart.jsx"
Cohesion: 0.11
Nodes (33): Panel(), AdminCalendar(), DOW, MONTHS, monthStart(), sameDay(), AdminSmsPanel(), LEVEL (+25 more)

### Community 132 - "apiGet"
Cohesion: 0.46
Nodes (7): dayNumber(), fullDateLabel(), monthShort(), parseISO(), rangeLabel(), WeekCalendarCard(), WEEKDAYS

### Community 138 - "ScanResult.jsx"
Cohesion: 0.18
Nodes (19): asItem(), EXTRA, FIELDS, NumberField(), ScanItemEditor(), toDraft(), withValues(), cleanFoodName() (+11 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.14
Nodes (11): logDailyStats(), dayKeys(), getStreakSummary(), shiftDay(), weekdayIndex(), clientDateFromQuery(), assert, dbPath (+3 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.09
Nodes (32): aiQuota(), aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter() (+24 more)

### Community 141 - "meal-notification.test.js"
Cohesion: 0.16
Nodes (14): adobo, adoboMeal, assert, { describe, it, before, beforeEach }, fakeDb, path, res(), save() (+6 more)

### Community 142 - "push.service.js"
Cohesion: 0.18
Nodes (19): ALLOWED_HOST_SUFFIXES, allowedSuffixes(), countActive(), crypto, endpointHash(), hasSubscription(), isAllowedEndpoint(), isConfigured() (+11 more)

### Community 143 - "Preferences.jsx"
Cohesion: 0.10
Nodes (28): AccountPageShell(), PageHeader(), ErrorState(), ThemeToggle(), VARIANTS, Avatar(), CommunityFeed(), PostSkeleton() (+20 more)

### Community 144 - "migrations.test.js"
Cohesion: 0.24
Nodes (8): assert, { describe, it }, dir, fs, init(), path, read(), seeds()

### Community 145 - "email-verification.test.js"
Cohesion: 0.07
Nodes (25): jsonwebtoken@^9.0.3, signSession(), verifySession(), getme(), postlogout(), getSessionFromSocket(), getUserIdFromSocket(), jwt (+17 more)

### Community 146 - "plans-personal.test.js"
Cohesion: 0.17
Nodes (8): assert, dbPath, { describe, it, beforeEach }, executed, fakeDb, mockRes(), res, queue

### Community 147 - "public.service.js"
Cohesion: 0.24
Nodes (7): cache, crypto, getLandingStats(), recordVisit(), safeActiveUserCount(), safeCount(), safeManualLogPct()

### Community 148 - "build-database-sql.js"
Cohesion: 0.21
Nodes (12): addMissingColumns(), addMissingForeignKeys(), conn, DEMO, dump(), esc(), { execFileSync }, fs (+4 more)

### Community 151 - "useToastStore"
Cohesion: 0.17
Nodes (15): ICONS, NotificationProvider(), Toast(), ToastContainer(), useToast(), AddWorkoutModal(), clampReps(), clampSets() (+7 more)

### Community 152 - "pushNotifications.js"
Cohesion: 0.41
Nodes (12): usePushSubscription(), detachPushForLogout(), disablePush(), enablePush(), getCurrentSubscription(), getPermission(), getPushConfig(), getRegistration() (+4 more)

### Community 153 - "tsconfig.typecheck.json"
Cohesion: 0.29
Nodes (6): compilerOptions, noEmit, exclude, extends, include, ./jsconfig.json

### Community 156 - "usePoseEngine.js"
Cohesion: 0.43
Nodes (7): loadFromFirstSource(), loadMediaPipe(), localCopyAvailable(), pickModelComplexity(), POSE_SOURCES, startScriptLoad(), usePoseEngine()

### Community 157 - "Database Migrations — Vitalis (Prisma Migrate)"
Cohesion: 0.25
Nodes (7): Adding a migration, Caveat — what Prisma's schema cannot express, Database Migrations — Vitalis (Prisma Migrate), Everyday commands (from `backend/`), Fresh DB vs existing DB, Legacy table, Verification

### Community 158 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, typescript@^5.9.3, @types/node, app, request (+6 more)

### Community 160 - "MealTrackerQuickLog.jsx"
Cohesion: 0.17
Nodes (20): resolveAssetUrl(), Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips() (+12 more)

### Community 162 - "useUrlFilters"
Cohesion: 0.47
Nodes (7): useUrlFilters(), fromSlug(), readFilters(), toSlug(), writeFilters(), CONFIG, EQUIPMENT

### Community 163 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 167 - "workoutGuide.js"
Cohesion: 0.12
Nodes (29): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), ExerciseChoiceModal(), MobileWorkoutPills(), PICKER_OPTIONS, CardArt(), CHOOSER_FILTERS (+21 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.35
Nodes (11): RoutineCard(), RoutinePlayer(), PlanDayRoutine(), useDayRoutine(), buildSteps(), currentSide(), formatDose(), formatSeconds() (+3 more)

### Community 169 - "Icon"
Cohesion: 0.12
Nodes (26): Icon(), CameraToggleButton(), NeuralStatusCard(), RightPanel(), SessionBottomBar(), SessionHeader(), SessionLog(), SessionLogRow() (+18 more)

### Community 171 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.25
Nodes (7): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC

### Community 174 - "reminderRules.js"
Cohesion: 0.16
Nodes (7): KIND_LABELS, DEFAULT_PREFS, dueReminders(), isQuietHour(), KINDS, nextVariant(), PREF_KEYS

### Community 175 - "exportTable.js"
Cohesion: 0.32
Nodes (11): ExportMenu(), csvCell(), download(), exportCsv(), exportXlsx(), fmtDateText(), normalize(), pad() (+3 more)

### Community 178 - "macro-coach.test.js"
Cohesion: 0.33
Nodes (5): assert, { describe, it, before, after }, gemini, geminiPath, PLANS

### Community 180 - "notification.service.js"
Cohesion: 0.25
Nodes (5): createNotification(), hasExtras(), insertExtended(), insertIdOf(), TYPES

### Community 181 - "StatsTab.jsx"
Cohesion: 0.60
Nodes (5): formatBestDate(), LoadingState(), ProgressArt(), StatCard(), StatsTab()

### Community 183 - "StatsPanel.jsx"
Cohesion: 0.70
Nodes (4): paceToSeconds(), SplitRows(), StatsPanel(), StatusPill()

### Community 184 - "notificationPrefs.service.js"
Cohesion: 0.36
Nodes (9): DEFAULTS, FLAG_KEYS, getPrefs(), isMissingSchema(), isQuietNow(), localMinutes(), savePrefs(), shape() (+1 more)

### Community 185 - "utils/urlFilters.js"
Cohesion: 0.22
Nodes (13): AdminBottomNav(), ADMIN_NAV, AdminShell(), AdminTopbarSearch(), useAdminFilters(), ADMIN_FILTERS, normalize(), page (+5 more)

### Community 187 - "foodInfo.test.js"
Cohesion: 0.40
Nodes (8): SugarSodiumCard(), goalIntakeNote(), LIMITS, limitStatus(), num(), status(), sugarSodiumTotals(), calorieBudget()

### Community 189 - "Notifications and Web Push"
Cohesion: 0.22
Nodes (8): Adding a notification type, Endpoints (all authenticated, all act only on `req.user.id`), Flow, Migration (not applied automatically by me), Notification matrix, Notifications and Web Push, Platform notes (not verified on physical devices), Setup

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1420 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `AppRoutes.jsx` to `ActivityMap.jsx`, `AdminUsageChart.jsx`, `Register.jsx`, `Log.jsx`, `Landing.jsx`, `ExerciseBriefing.jsx`, `main.jsx`, `Preferences.jsx`, `Profile.jsx`, `frontend/package.json`, `useUrlFilters`, `react`, `workoutGuide.js`, `DayTracker.jsx`, `utils/urlFilters.js`, `Onboarding.jsx`, `Topbar.jsx`, `routePaths.test.js`, `apiClient.js`, `Dashboard.jsx`, `lib/progression.js`, `MealTracker.jsx`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `admin.routes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07977207977207977 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `ActivityMap.jsx`, `AdminUsageChart.jsx`, `Register.jsx`, `useNutritionTracker.js`, `apiGet`, `Log.jsx`, `ScanResult.jsx`, `Landing.jsx`, `ExerciseBriefing.jsx`, `main.jsx`, `AppRoutes.jsx`, `Preferences.jsx`, `useToastStore`, `pushNotifications.js`, `Profile.jsx`, `frontend/package.json`, `usePoseEngine.js`, `MealTrackerQuickLog.jsx`, `useUrlFilters`, `workoutGuide.js`, `RoutinePlayer.jsx`, `Icon`, `AdminOverview.jsx`, `exportTable.js`, `DayTracker.jsx`, `AdminMonitoring.jsx`, `StreakJourney.jsx`, `StatsTab.jsx`, `StatsPanel.jsx`, `utils/urlFilters.js`, `mapAdapter.js`, `Onboarding.jsx`, `Topbar.jsx`, `routePaths.test.js`, `ExerciseGuideModal.jsx`, `Explore.jsx`, `apiClient.js`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `useAuth.jsx`, `geo.js`, `Dashboard.jsx`, `react`, `MealTracker.jsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `Register.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07595628415300547 - nodes in this community are weakly interconnected._
- **Why does `Icon()` connect `Icon` to `ActivityMap.jsx`, `AdminUsageChart.jsx`, `apiGet`, `Log.jsx`, `ScanResult.jsx`, `ExerciseBriefing.jsx`, `AppRoutes.jsx`, `Preferences.jsx`, `useToastStore`, `Profile.jsx`, `MealTrackerQuickLog.jsx`, `react`, `workoutGuide.js`, `RoutinePlayer.jsx`, `AdminOverview.jsx`, `exportTable.js`, `DayTracker.jsx`, `AdminMonitoring.jsx`, `StreakJourney.jsx`, `StatsTab.jsx`, `StatsPanel.jsx`, `utils/urlFilters.js`, `foodInfo.test.js`, `mapAdapter.js`, `Onboarding.jsx`, `Topbar.jsx`, `routePaths.test.js`, `ExerciseGuideModal.jsx`, `Explore.jsx`, `apiClient.js`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `useAuth.jsx`, `Dashboard.jsx`, `react`, `lib/progression.js`, `MealTracker.jsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07621326042378673 - nodes in this community are weakly interconnected._