# Graph Report - vitalisapp  (2026-11-29)

## Corpus Check
- 934 files · ~743,215 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 3936 nodes · 9956 edges · 182 communities (171 shown, 11 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 749 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5ede9db6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- WebcamFeed.jsx
- ForgotPasswordModal.jsx
- ActivityMap.jsx
- escapeHtml
- gemini.js
- backend/tests/unit/progression.test.js
- Log.jsx
- auth-api.test.js
- backend/package.json
- warmupRecommender.js
- Landing.jsx
- CameraWorkout.jsx
- ExerciseBriefing.jsx
- main.jsx
- sms.service.js
- AppRoutes.jsx
- foodLogs.routes.js
- progress.service.js
- auth.controller.js
- auth.service.js
- vite.config.js
- ai.service.js
- foodLogs.service.js
- ScanResult.jsx
- AppError
- devDependencies
- Profile.jsx
- project.yml
- frontend/package.json
- forgotpassword.service.js
- progressOverview.js
- ref_node_assert
- AdminOverview.jsx
- coachEngine.js
- AdminMonitoring.jsx
- activity.service.js
- filipinoDishes.js
- plans.controller.js
- apiPost
- adminMonitoring.service.js
- upload.js
- callGeminiWithFallback
- progressInsights.js
- config/db.js
- workoutRecommender.js
- owner.js
- createNotificationSound
- ThemeContext.jsx
- DayTracker.jsx
- HistoryTab.jsx
- piece-count.test.js
- ai-privacy.test.js
- app.js
- phoneVerification.service.js
- progress.controller.js
- formChecks.test.js
- compilerOptions
- package.json
- Sidebar.jsx
- goals.service.js
- trainingPrefs.service.js
- copy-mediapipe.mjs
- scripts
- MacroCoachCard.jsx
- email-delivery.test.js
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
- Topbar.jsx
- useAuth
- reminder.service.js
- react-router-dom
- scanReview.js
- food-traits.test.js
- messenger.service.js
- email.service.js
- generate-endpoint-manifest.js
- apiClient.js
- migrate.js
- socketHandler.js
- Icon
- CommunityFeed.jsx
- forgotpassword.routes.js
- password-policy.test.js
- Button
- goal-personalization.test.js
- energy.service.js
- lib/fuzzyName.js
- generate-endpoint-manifest.js
- accessGroups.service.js
- security.controller.js
- react
- workoutLogs.service.js
- MealTrackerDiary.jsx
- run-tests.js
- nutrientGoals.service.js
- settings.controller.js
- controllers/README.md
- Preferences.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- progression.service.js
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
- goalSelection.js
- .prettierrc.json
- lib/progression.js
- MealTracker.jsx
- lib/goalSetup.js
- reminderScheduler.js
- buildSampleDataset
- foodLogs.routes.js
- utils/nutrition.js
- Migrations — Vitalis (one table per file)
- react-router-dom
- Verification email delivery status
- account-validation.test.js
- trainingInsights.service.js
- verifyUser.js
- clientDateFromQuery
- rateLimits.js
- meal-notification.test.js
- exportTable.js
- migrations.test.js
- emailDelivery.service.js
- auth-revocation.test.js
- plans-personal.test.js
- public.service.js
- build-database-sql.js
- fuzzy-name.test.js
- security.test.js
- callGeminiWithFallback
- Frontend Architecture — Vitalis
- tsconfig.typecheck.json
- vercel.json
- email-verification.test.js
- usePoseEngine.js
- foodInfo.test.js
- useUrlFilters
- react
- Database Migrations — Vitalis (ALTER-based)
- filipino/README.md
- devDependencies
- endpoint-inventory.test.js
- StatsTab.jsx
- workoutGuide.js
- RoutinePlayer.jsx
- password-login-compat.test.js
- sql-quotes.test.js
- utils/urlFilters.js
- Topbar.jsx
- src/config/env.js
- useProfileWarnings.js
- FoodInfoCard.jsx
- unit/health.test.js
- check-syntax.js
- estimateFoodDensity
- macro-coach.test.js

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 261 edges
2. `react` - 159 edges
3. `AppError` - 95 edges
4. `apiGet()` - 76 edges
5. `useAuth()` - 76 edges
6. `apiPost()` - 74 edges
7. `apiFetch()` - 53 edges
8. `Modal()` - 49 edges
9. `react-router-dom` - 49 edges
10. `Dashboard()` - 43 edges

## Surprising Connections (you probably didn't know these)
- `Conventions` --references--> `logout()`  [INFERRED]
  frontend/docs/architecture.md → backend/src/services/auth.service.js
- `4.3 Safety and data minimization` --references--> `personalize()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/ai.service.js
- `4.2 Cost controls` --references--> `aiLimiter()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/middleware/rateLimits.js
- `1. What the AI does in VITALIS` --references--> `suggestPlanForMeal()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/config/gemini.js
- `4.2 Cost controls` --references--> `imageHash()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/foodLogs.service.js

## Import Cycles
- None detected.

## Communities (182 total, 11 thin omitted)

### Community 0 - "WebcamFeed.jsx"
Cohesion: 0.19
Nodes (12): CameraOffPlaceholder(), CoachFeedbackOverlay(), BONES, isFaceLandmark(), PoseSkeletonOverlay(), PoseStatusBadge(), RepCounterOverlay(), ScanLineOverlay() (+4 more)

### Community 1 - "ForgotPasswordModal.jsx"
Cohesion: 0.12
Nodes (28): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+20 more)

### Community 2 - "ActivityMap.jsx"
Cohesion: 0.14
Nodes (23): GpsBadge(), LocationNotice(), RouteReplay(), formatTime(), useActivityApi(), useRunControls(), useWindowWidth(), ACTIVITY_TABS (+15 more)

### Community 3 - "escapeHtml"
Cohesion: 0.08
Nodes (32): renderKeyValueTable(), emojiTile(), featureCell(), renderFeatureGrid(), renderSteps(), renderCode(), renderIconCallout(), renderPanel() (+24 more)

### Community 4 - "gemini.js"
Cohesion: 0.07
Nodes (48): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, anchorExpected(), backoffSleep(), BREADED_FOOD_KEYWORDS (+40 more)

### Community 5 - "backend/tests/unit/progression.test.js"
Cohesion: 0.13
Nodes (17): activeWeeks(), avg(), evaluate(), INTENSITY_LEVEL, LEVELS, requirementsFor(), round1(), weekIndex() (+9 more)

### Community 6 - "Log.jsx"
Cohesion: 0.07
Nodes (52): YearlyBmi(), BUCKET_CAPTION, BUCKET_WORD, FALLBACK_PALETTE, fmtAxis(), fmtChange(), fmtNum(), fmtShortDate() (+44 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (32): app, bcrypt, jwt, registered, request, app, request, app (+24 more)

### Community 8 - "backend/package.json"
Cohesion: 0.06
Nodes (43): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, express@^5.2.1, express-rate-limit@^7.4.1, google-auth-library@^10.6.2 (+35 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.11
Nodes (24): EXCLUSION_CATEGORIES, EXERCISES, COOLDOWN_MOVES, WARMUP_MOVES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS (+16 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "CameraWorkout.jsx"
Cohesion: 0.12
Nodes (24): CorrectionBanner(), EarlyExitDialog(), ExerciseChoiceModal(), formStatus(), FormStatusPill(), RepProgressRing(), WorkoutFeedbackSheet(), scoreChip() (+16 more)

### Community 12 - "ExerciseBriefing.jsx"
Cohesion: 0.23
Nodes (12): ExerciseBriefing(), loadGuide(), METHOD, norm(), briefingFor(), COUNTER_GUIDES, GENERIC_GUIDE, HOLD_GUIDE (+4 more)

### Community 13 - "main.jsx"
Cohesion: 0.12
Nodes (16): @fontsource/bebas-neue@^5.3.0, @fontsource/inter@^5.2.8, material-symbols@^0.44.0, @react-oauth/google@^0.13.4, installGlobalButtonLoading(), installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload() (+8 more)

### Community 14 - "sms.service.js"
Cohesion: 0.31
Nodes (10): getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId(), sendSms() (+2 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.09
Nodes (40): AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent, AdminMonitoring, AdminOverview (+32 more)

### Community 16 - "foodLogs.routes.js"
Cohesion: 0.15
Nodes (12): aiQuota(), aiRouteLimiter, aiSummaryLimiter, express, router, coachRouteLimiter, express, router (+4 more)

### Community 17 - "progress.service.js"
Cohesion: 0.10
Nodes (32): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+24 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.10
Nodes (20): changeEmailSchema, changePasswordSchema, getverifyEmail(), googleLoginSchema, jwt, loginIpLimiter, loginSchema, notifyNewDevice() (+12 more)

### Community 19 - "auth.service.js"
Cohesion: 0.12
Nodes (30): bcrypt, changePassword(), checkRateLimit(), clearAttempts(), crypto, deactivateAccount(), getMe(), getRateLimit() (+22 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.12
Nodes (24): safeParseAI(), aiSummary(), buildNutritionSection(), buildProjection(), buildRuleSummary(), dailySummary(), fitnessAnalysis(), FOOD_POOL (+16 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.07
Nodes (17): stripDataUriPrefix(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview(), cleanPer100(), crypto (+9 more)

### Community 23 - "ScanResult.jsx"
Cohesion: 0.18
Nodes (19): asItem(), EXTRA, FIELDS, NumberField(), ScanItemEditor(), toDraft(), withValues(), cleanFoodName() (+11 more)

### Community 24 - "AppError"
Cohesion: 0.11
Nodes (32): ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan(), deletePersonalPlan(), enroll() (+24 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.09
Nodes (37): BmiInsight(), TONE, WarningBadge(), activityLabel(), Toast(), VARIANTS, useAvatar(), activityFactors (+29 more)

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
Nodes (24): assert, { describe, it }, assert, { describe, it }, plan, assert, { test }, assert (+16 more)

### Community 32 - "AdminOverview.jsx"
Cohesion: 0.11
Nodes (32): AdminCalendar(), DOW, MONTHS, monthStart(), sameDay(), AdminSmsPanel(), LEVEL, AdminUsageChart() (+24 more)

### Community 33 - "coachEngine.js"
Cohesion: 0.16
Nodes (16): bcrypt, { createHash }, addDays(), buildWeek(), cleanTitle(), isoLocal(), parseIso(), proposeAdjust() (+8 more)

### Community 34 - "AdminMonitoring.jsx"
Cohesion: 0.13
Nodes (53): Badge(), ConfirmDialog(), Kpi(), MiniStat(), PageHero(), Pager(), Panel(), SearchField() (+45 more)

### Community 35 - "activity.service.js"
Cohesion: 0.13
Nodes (21): downsampleRoute(), getActivityById(), getAllForUser(), getDetail(), getStats(), isPlausibleActivity(), paceFor(), resolveCalories() (+13 more)

### Community 36 - "filipinoDishes.js"
Cohesion: 0.16
Nodes (22): DIR, evaluate(), fs, main(), parse(), path, cleanName(), normalizedConfidence() (+14 more)

### Community 37 - "plans.controller.js"
Cohesion: 0.12
Nodes (20): createPersonalSchema, deletePlanId(), enrollSchema, FOCUS_OPTIONS, getcontentPlanId(), getDayRoutine(), INTENSITY_OPTIONS, patchPlanId() (+12 more)

### Community 38 - "apiPost"
Cohesion: 0.11
Nodes (28): Modal(), SIZES, GroupForm(), toLocalInput(), RunAnalysisOverlay(), useToast(), GoalDetailSheet(), goalIcon() (+20 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.13
Nodes (31): listUsers(), byAttention(), FLAG_GROUPS, fmt(), getEngagement(), getMonitoring(), getStatusMap(), getUserActivity() (+23 more)

### Community 40 - "upload.js"
Cohesion: 0.12
Nodes (26): main(), postanalyzePic(), postUserId(), ALLOWED_CATEGORIES, categoryDir(), compressAndStore(), compressBufferAndStore(), compressImageBase64() (+18 more)

### Community 41 - "callGeminiWithFallback"
Cohesion: 0.16
Nodes (18): aiConfigured(), withTimeout(), analyzePose(), applyChoice(), CHOICES, computeWeek(), getWeek(), loadActivity() (+10 more)

### Community 42 - "progressInsights.js"
Cohesion: 0.24
Nodes (19): addDays(), buildProgressSummary(), buildTimeline(), diffDays(), goalDirection(), isISO(), minutesInsight(), nutritionInsights() (+11 more)

### Community 43 - "config/db.js"
Cohesion: 0.22
Nodes (4): isLocalHost, mysql, pool, sslFlag

### Community 44 - "workoutRecommender.js"
Cohesion: 0.08
Nodes (25): norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS (+17 more)

### Community 45 - "owner.js"
Cohesion: 0.08
Nodes (28): writeLimiter(), express, router, write, express, router, write, express (+20 more)

### Community 46 - "createNotificationSound"
Cohesion: 0.10
Nodes (29): createNotificationSound(), announceUnread(), arm(), disarm(), dispose(), drain(), enqueue(), flushQueue() (+21 more)

### Community 47 - "ThemeContext.jsx"
Cohesion: 0.11
Nodes (16): App(), AppProviders(), ErrorBoundary, NetworkStatus(), ICONS, NotificationProvider(), Toast(), ToastContainer() (+8 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.11
Nodes (29): names, pkgDir, require, root, slugs, getAllGuideExercises(), DayTracker(), mapPlanSchedule() (+21 more)

### Community 49 - "HistoryTab.jsx"
Cohesion: 0.23
Nodes (18): ActivityCard(), formatActivityDate(), HistorySkeleton(), HistoryTab(), KudosButton(), RouteThumbnail(), RunSummaryOverlay(), activityTitle() (+10 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.24
Nodes (9): findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount(), assert (+1 more)

### Community 51 - "ai-privacy.test.js"
Cohesion: 0.22
Nodes (8): assert, { describe, it }, end, fs, path, personalize, src, start

### Community 52 - "app.js"
Cohesion: 0.11
Nodes (18): app, http, io, { Server }, cookieParser, cors, createApp(), express (+10 more)

### Community 53 - "phoneVerification.service.js"
Cohesion: 0.10
Nodes (23): crypto, cleanStr(), putupdate(), buildMessage(), crypto, hashValue(), safeEqualHex(), secondsUntil() (+15 more)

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

### Community 58 - "Sidebar.jsx"
Cohesion: 0.12
Nodes (22): LANDING_MODULES, normalize(), Sidebar(), SidebarAccount(), SidebarRow(), SidebarSection(), LogoutConfirmDialog(), ACTIVE_NAV_KEY (+14 more)

### Community 59 - "goals.service.js"
Cohesion: 0.14
Nodes (19): ACTIVITY_ALIASES, ACTIVITY_LEVELS, carriedBody(), computeProgress(), createGoal(), getActiveGoalRow(), getLatestBmiWeight(), GOAL_TYPES (+11 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.22
Nodes (14): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+6 more)

### Community 61 - "copy-mediapipe.mjs"
Cohesion: 0.12
Nodes (12): assert, conn, { describe, it, before }, path, table, files, out, outRoot (+4 more)

### Community 62 - "scripts"
Cohesion: 0.06
Nodes (36): scripts, db:create, db:migrate, db:migrate:dry, db:sql, db:status, dev, eval:filipino (+28 more)

### Community 63 - "MacroCoachCard.jsx"
Cohesion: 0.25
Nodes (10): EMPTY, round1(), todayKey(), useTodayMeals(), macroCoachMessage(), MacroCoachCard(), useActiveGoal(), qk (+2 more)

### Community 64 - "email-delivery.test.js"
Cohesion: 0.25
Nodes (5): assert, dbPath, { it }, jwt, rows

### Community 65 - "validId"
Cohesion: 0.07
Nodes (25): deleteOne(), getMembers(), idParam(), patchUpdate(), addComment(), ALLOWED_TAGS, createCommentSchema, createPostSchema (+17 more)

### Community 66 - "MessengerPanel.jsx"
Cohesion: 0.13
Nodes (23): Conventions, EmptyState(), BrandLoader(), SIZES, useDashboardData(), buildThread(), ContactAvatar(), ContactSkeleton() (+15 more)

### Community 67 - "Onboarding.jsx"
Cohesion: 0.09
Nodes (33): ActivityDetail(), SleepNote(), ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS, FOCUSES, humanizeOption(), PACES (+25 more)

### Community 68 - "allergies.service.js"
Cohesion: 0.29
Nodes (11): ALLERGEN_GROUPS, attachMatches(), escapeRegExp(), getAllergies(), groupIndex(), matchAllergies(), norm(), sanitizeList() (+3 more)

### Community 69 - "planEngine.js"
Cohesion: 0.11
Nodes (23): saveBmi(), summarizeYears(), yearlySummary(), BMI_CLASSES, classifyBmi(), healthyWeightRange(), parseSleepHours(), sleepGuidance() (+15 more)

### Community 70 - "taskNotifications.js"
Cohesion: 0.22
Nodes (11): activityMessage(), fmtKcal(), fmtMinutes(), mealMessage(), MEASURE_LABELS, measurementMessage(), notifyTask(), plural() (+3 more)

### Community 71 - "verifyUser.js"
Cohesion: 0.09
Nodes (20): router, express, router, router, router, router, router, express (+12 more)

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

### Community 76 - "Topbar.jsx"
Cohesion: 0.15
Nodes (23): PageHeader(), ErrorState(), NotificationCard(), NotificationSkeleton(), CATEGORY_META, dayDiff(), formatFullTime(), formatRelativeTime() (+15 more)

### Community 77 - "useAuth"
Cohesion: 0.19
Nodes (16): AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES, isDismissed() (+8 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.06
Nodes (39): addClient(), broadcast(), clientCount(), clients, notifyUser(), post(), removeClient(), stream() (+31 more)

### Community 79 - "react-router-dom"
Cohesion: 0.08
Nodes (39): API_BASE_URL, ENV_ERROR, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, AcknowledgeFooter(), DOCS (+31 more)

### Community 80 - "scanReview.js"
Cohesion: 0.16
Nodes (23): ManualMealForm(), MEAL_TYPES, MealInput(), WEIGHT_CHIPS, formatAmount(), isPer100(), kcalFromMacros(), MAX_GRAMS (+15 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.12
Nodes (22): getFoodCatalog(), searchFoodCatalog(), CATEGORIES, dailyLimits(), describeFood(), foodTraits(), FRIED, goalFit() (+14 more)

### Community 82 - "messenger.service.js"
Cohesion: 0.14
Nodes (6): createMessage(), FRIEND_STATUSES, getMessagesBetween(), toWireMessage(), assert, { describe, it }

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (17): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), deliver() (+9 more)

### Community 84 - "generate-endpoint-manifest.js"
Cohesion: 0.09
Nodes (17): dotenv@^17.4.0, fs, path, assert, bcrypt, fs, mysql, path (+9 more)

### Community 85 - "apiClient.js"
Cohesion: 0.14
Nodes (25): apiAnalyzeFoodImage(), apiDeleteFoodLog(), apiEstimateFoodDensity(), apiSaveFoodLog(), compressImageToBase64(), dataUrlToBlob(), toScanResult(), uniqueKey() (+17 more)

### Community 86 - "migrate.js"
Cohesion: 0.23
Nodes (11): ensureMigrationsTable(), fs, getApplied(), getFiles(), IGNORED_ERRNOS, MIGRATIONS_DIR, path, run() (+3 more)

### Community 87 - "socketHandler.js"
Cohesion: 0.26
Nodes (9): verifySession(), getme(), postDeactivate(), postlogout(), getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies() (+1 more)

### Community 88 - "Icon"
Cohesion: 0.13
Nodes (23): Icon(), RunControls(), CameraToggleButton(), NeuralStatusCard(), RightPanel(), SessionBottomBar(), SessionHeader(), SessionLog() (+15 more)

### Community 89 - "CommunityFeed.jsx"
Cohesion: 0.14
Nodes (19): LoadingState(), Avatar(), CommunityFeed(), PostSkeleton(), previewText(), renderRichText(), SCOPES, TAG_ICONS (+11 more)

### Community 90 - "forgotpassword.routes.js"
Cohesion: 0.08
Nodes (17): zod@^3.23.8, coachSchema, WORKOUT_TYPES, { z }, completeSchema, keySchema, { z }, emailSchema (+9 more)

### Community 91 - "password-policy.test.js"
Cohesion: 0.14
Nodes (14): postresetPassword(), bcrypt, checkPassword(), COMMON, isWeakPassword(), messageFor(), needsRehash(), normalizeForCommon() (+6 more)

### Community 92 - "Button"
Cohesion: 0.17
Nodes (16): FeedbackModal(), LogActivityModal(), Button(), Input(), BodyMeasurementsPanel(), EMPTY(), FIELDS, todayKey() (+8 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.14
Nodes (19): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+11 more)

### Community 94 - "energy.service.js"
Cohesion: 0.16
Nodes (19): addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), queryWithLocalDate(), workoutKcal(), getDailyStats(), creditedKcal() (+11 more)

### Community 95 - "lib/fuzzyName.js"
Cohesion: 0.42
Nodes (9): allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore(), names() (+1 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "accessGroups.service.js"
Cohesion: 0.11
Nodes (32): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), makeCode() (+24 more)

### Community 98 - "security.controller.js"
Cohesion: 0.15
Nodes (11): get(), logUserSession(), baseCookieOptions(), getCookieOptions(), isPlainHttpLoopback(), isSecureRequest(), ensureDeviceCookie(), getDeviceId() (+3 more)

### Community 99 - "react"
Cohesion: 0.18
Nodes (10): CSSProperties, react, DOT, LABELS, COPY, paceToSeconds(), SplitRows(), StatsPanel() (+2 more)

### Community 100 - "workoutLogs.service.js"
Cohesion: 0.12
Nodes (17): attachSetSummary(), cleanExerciseName(), cleanWorkoutType(), createManualWorkout(), endWorkout(), listWorkouts(), listWorkoutsPage(), parseHistoryQuery() (+9 more)

### Community 101 - "MealTrackerDiary.jsx"
Cohesion: 0.30
Nodes (10): resolveAssetUrl(), Spinner(), DiarySkeleton(), formatNumber(), loggedTime(), MEAL_META, MealDiary(), MealItem() (+2 more)

### Community 102 - "run-tests.js"
Cohesion: 0.19
Nodes (14): allTestFiles(), BACKEND, childEnv(), fs, globToRegExp(), JEST_BIN, main(), parseArgs() (+6 more)

### Community 103 - "nutrientGoals.service.js"
Cohesion: 0.11
Nodes (10): getactiveUserId(), ALLOWED, applyTargetOverrides(), DEFAULTS, getTargetOverrides(), mergeOverrides(), PLAN_NUTRIENTS, ROW_COLUMNS (+2 more)

### Community 104 - "settings.controller.js"
Cohesion: 0.18
Nodes (5): putSettingsSchema, { z }, ALLOWED_THEMES, ALLOWED_UNITS, DEFAULTS

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "Preferences.jsx"
Cohesion: 0.18
Nodes (14): AccountPageShell(), ThemeToggle(), VARIANTS, FAQS, HelpSupport(), URL_FILTERS, clampStepGoal(), GOAL_PRESETS (+6 more)

### Community 107 - "task-notifications-wiring.test.js"
Cohesion: 0.18
Nodes (10): assert, { describe, it, before, beforeEach }, fakeConn, fakeDb, ok, path, sent, src() (+2 more)

### Community 108 - "frontend/.prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, jsxSingleQuote, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 109 - "progression.service.js"
Cohesion: 0.22
Nodes (17): BY_KEY, CHALLENGES, getChallenge(), assertCanStartPlan(), challengeView(), collectStats(), completeChallenge(), computeLevel() (+9 more)

### Community 110 - "VITALIS — AI Integration and Technical Justification"
Cohesion: 0.15
Nodes (12): 1. What the AI does in VITALIS, 2. Evaluation criteria, 3. Platform comparison, 4.1 Provider fallback chain, 4.2 Cost controls, 4.3 Safety and data minimization, 4. How it is built (reliability and cost controls), 5. Internet connectivity requirements (+4 more)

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
Cohesion: 0.07
Nodes (62): CoachCard(), optionCopy(), STATUS, AiCoachCard(), CardHead(), DashboardGreeting(), DashboardHero(), EmptyPrompt() (+54 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.16
Nodes (16): createBrevoTransport(), configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage() (+8 more)

### Community 116 - "mapAdapter.js"
Cohesion: 0.10
Nodes (41): AccuracyCircle(), FitRoute(), GeoJsonLayer(), createMarkerElement(), MapMarker(), MapZoomControls(), RecenterButton(), RecenterMap() (+33 more)

### Community 117 - "forgotpassword.routes.js"
Cohesion: 0.14
Nodes (14): fieldLabel(), friendlyMessage(), validate(), commentLimiter, createPostLimiter, express, likeLimiter, router (+6 more)

### Community 118 - "Dashboard Redesign — Visual Specification (References A & B)"
Cohesion: 0.29
Nodes (6): Audit baseline (before redesign), Dashboard Redesign — Visual Specification (References A & B), Desktop specification (Reference B), Guardrails for implementation, Mobile specification (Reference A), Reference-to-implementation mapping

### Community 119 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, copy:mediapipe, dev, frames, lint, prebuild, predev (+3 more)

### Community 120 - "Vitalis Frontend"
Cohesion: 0.29
Nodes (6): Conventions, Env, Requirements, Setup, Structure, Vitalis Frontend

### Community 121 - "goalSelection.js"
Cohesion: 0.24
Nodes (16): GoalMultiSelect(), CLASH, clashKey(), conflictFor(), describeGoalMix(), fromList(), makeMain(), MAX_GOALS (+8 more)

### Community 122 - ".prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 123 - "lib/progression.js"
Cohesion: 0.33
Nodes (13): Bar(), ChallengeCard(), LevelsPanel(), Requirement(), challengeBlockReason(), challengeTargetText(), challengeWorkoutState(), LEVEL_ICON (+5 more)

### Community 124 - "MealTracker.jsx"
Cohesion: 0.18
Nodes (16): DailySummaryCard(), formatNumber(), MacroCards(), MACROS, pctOf(), buildMonthGrid(), CalendarPopup(), EMPTY_FORM (+8 more)

### Community 125 - "lib/goalSetup.js"
Cohesion: 0.17
Nodes (16): EQUIPMENT_ICONS, LOCATIONS, MINS_PRESETS, checkTargetDate(), cleanExtraGoals(), EXCLUSION_CATEGORIES, EXPERIENCE_LEVELS, extraGoalBlockReason() (+8 more)

### Community 127 - "buildSampleDataset"
Cohesion: 0.31
Nodes (12): addDays(), between(), buildSampleDataset(), daySeed(), MEALS, pad(), parseISO(), pick() (+4 more)

### Community 128 - "foodLogs.routes.js"
Cohesion: 0.12
Nodes (6): postUserIdSuggestPlan(), analyzeUpload, express, mealUpload, write, normalizeMulterError()

### Community 129 - "utils/nutrition.js"
Cohesion: 0.28
Nodes (14): clamp(), DENSITY_WRAPPERS, kcalFromMacros(), normalizeFoodName(), normalizeGrams(), per100FromServing(), round1(), roundKcal() (+6 more)

### Community 130 - "Migrations — Vitalis (one table per file)"
Cohesion: 0.50
Nodes (3): History, Migrations — Vitalis (one table per file), Rules

### Community 132 - "react-router-dom"
Cohesion: 0.25
Nodes (11): GOOGLE_CLIENT_ID, AdminBottomNav(), ADMIN_NAV, AdminShell(), AdminTopbarSearch(), useLogin(), Login(), readInitialState() (+3 more)

### Community 135 - "account-validation.test.js"
Cohesion: 0.17
Nodes (7): VALID_GENDERS, ageOn(), checkDob(), assert, { describe, it }, NOW, { z }

### Community 137 - "trainingInsights.service.js"
Cohesion: 0.24
Nodes (6): assertMode(), buildTips(), collectStats(), getInsights(), assert, { describe, it }

### Community 138 - "verifyUser.js"
Cohesion: 0.18
Nodes (14): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+6 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.12
Nodes (17): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), dayKeys() (+9 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.10
Nodes (26): aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter(), messageLimiter() (+18 more)

### Community 141 - "meal-notification.test.js"
Cohesion: 0.16
Nodes (14): adobo, adoboMeal, assert, { describe, it, before, beforeEach }, fakeDb, path, res(), save() (+6 more)

### Community 142 - "exportTable.js"
Cohesion: 0.32
Nodes (11): ExportMenu(), csvCell(), download(), exportCsv(), exportXlsx(), fmtDateText(), normalize(), pad() (+3 more)

### Community 143 - "migrations.test.js"
Cohesion: 0.15
Nodes (7): assert, { describe, it }, dir, EXPECTED, fs, path, html

### Community 144 - "emailDelivery.service.js"
Cohesion: 0.29
Nodes (8): changeEmail(), createVerificationToken(), resendVerification(), sendVerificationEmail(), jwt, normalizeId(), record(), trackingToken()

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

### Community 151 - "callGeminiWithFallback"
Cohesion: 0.24
Nodes (9): buildSuggestPlanPrompt(), callGeminiWithFallback(), getGroq(), getGroqTextModel(), groq(), suggestPlanForMeal(), coachTip(), getCoachingCue() (+1 more)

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

### Community 157 - "foodInfo.test.js"
Cohesion: 0.47
Nodes (7): SugarSodiumCard(), goalIntakeNote(), LIMITS, limitStatus(), num(), status(), sugarSodiumTotals()

### Community 158 - "useUrlFilters"
Cohesion: 0.47
Nodes (7): useUrlFilters(), fromSlug(), readFilters(), toSlug(), writeFilters(), CONFIG, EQUIPMENT

### Community 159 - "react"
Cohesion: 0.08
Nodes (41): ConfirmDialog(), AdaptiveTipsCard(), TIP_ICONS, TIP_STYLES, ContinueTrainingCard(), Explore(), INTENSITIES, PersonalPlanSheet() (+33 more)

### Community 160 - "Database Migrations — Vitalis (ALTER-based)"
Cohesion: 0.20
Nodes (9): Community + Settings endpoints (in baseline), Database Migrations — Vitalis (ALTER-based), Fresh DB vs Existing DB, Frontend, Known drift (resolved — do not re-introduce), Layout, Running, Verification (+1 more)

### Community 162 - "devDependencies"
Cohesion: 0.25
Nodes (8): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, typescript@^5.9.3, @types/node, jest, typescript

### Community 163 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 166 - "StatsTab.jsx"
Cohesion: 0.60
Nodes (5): formatBestDate(), LoadingState(), ProgressArt(), StatCard(), StatsTab()

### Community 167 - "workoutGuide.js"
Cohesion: 0.11
Nodes (30): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), MobileWorkoutPills(), PICKER_OPTIONS, CardArt(), CHOOSER_FILTERS, CHOOSER_GROUPS (+22 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.32
Nodes (11): RoutineCard(), RoutinePlayer(), PlanDayRoutine(), useDayRoutine(), buildSteps(), currentSide(), formatDose(), formatSeconds() (+3 more)

### Community 171 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.25
Nodes (7): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC

### Community 173 - "utils/urlFilters.js"
Cohesion: 0.38
Nodes (7): normalize(), page, readAdminFilters(), windowDays, writeAdminFilters(), change(), read()

### Community 174 - "Topbar.jsx"
Cohesion: 0.15
Nodes (17): getCachedProfile(), NotificationOverlay(), _profileCache, setCachedProfile(), Topbar(), Dropdown(), getSettingsItems(), NotificationStreamContext (+9 more)

### Community 175 - "src/config/env.js"
Cohesion: 0.50
Nodes (3): _jwt, missing, required

### Community 176 - "useProfileWarnings.js"
Cohesion: 0.36
Nodes (5): _cache, getCached(), setCached(), useProfileWarnings(), collectProfileIssues()

### Community 177 - "FoodInfoCard.jsx"
Cohesion: 0.50
Nodes (6): CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips()

### Community 178 - "unit/health.test.js"
Cohesion: 0.50
Nodes (3): asyncHandler(), assert, { describe, it }

### Community 179 - "check-syntax.js"
Cohesion: 0.29
Nodes (5): collect(), { execSync }, files, fs, path

### Community 180 - "estimateFoodDensity"
Cohesion: 0.40
Nodes (5): buildFoodDensityPrompt(), estimateFoodDensity(), isMissingTableError(), readDensityCache(), writeDensityCache()

### Community 181 - "macro-coach.test.js"
Cohesion: 0.33
Nodes (5): assert, { describe, it, before, after }, gemini, geminiPath, PLANS

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1338 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `react-router-dom` to `ForgotPasswordModal.jsx`, `ActivityMap.jsx`, `Log.jsx`, `Landing.jsx`, `CameraWorkout.jsx`, `main.jsx`, `AppRoutes.jsx`, `Profile.jsx`, `frontend/package.json`, `useUrlFilters`, `react`, `AdminOverview.jsx`, `apiPost`, `workoutGuide.js`, `utils/urlFilters.js`, `Topbar.jsx`, `DayTracker.jsx`, `Sidebar.jsx`, `Onboarding.jsx`, `Topbar.jsx`, `useAuth`, `react-router-dom`, `apiClient.js`, `Preferences.jsx`, `Dashboard.jsx`, `lib/progression.js`, `MealTracker.jsx`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ForgotPasswordModal.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11923076923076924 - nodes in this community are weakly interconnected._
- **Why does `AppError` connect `accessGroups.service.js` to `foodLogs.routes.js`, `trainingInsights.service.js`, `clientDateFromQuery`, `emailDelivery.service.js`, `progress.service.js`, `auth.service.js`, `foodLogs.service.js`, `AppError`, `forgotpassword.service.js`, `plans.controller.js`, `upload.js`, `callGeminiWithFallback`, `owner.js`, `unit/health.test.js`, `app.js`, `estimateFoodDensity`, `phoneVerification.service.js`, `goals.service.js`, `trainingPrefs.service.js`, `validId`, `reminder.service.js`, `messenger.service.js`, `workoutLogs.service.js`, `nutrientGoals.service.js`, `progression.service.js`, `forgotpassword.routes.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `ActivityMap.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14193548387096774 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `WebcamFeed.jsx`, `ForgotPasswordModal.jsx`, `ActivityMap.jsx`, `react-router-dom`, `Log.jsx`, `Landing.jsx`, `CameraWorkout.jsx`, `ExerciseBriefing.jsx`, `main.jsx`, `exportTable.js`, `AppRoutes.jsx`, `ScanResult.jsx`, `Profile.jsx`, `frontend/package.json`, `usePoseEngine.js`, `useUrlFilters`, `react`, `AdminOverview.jsx`, `AdminMonitoring.jsx`, `apiPost`, `StatsTab.jsx`, `RoutinePlayer.jsx`, `workoutGuide.js`, `Topbar.jsx`, `ThemeContext.jsx`, `DayTracker.jsx`, `HistoryTab.jsx`, `FoodInfoCard.jsx`, `useProfileWarnings.js`, `Sidebar.jsx`, `MacroCoachCard.jsx`, `MessengerPanel.jsx`, `Onboarding.jsx`, `Topbar.jsx`, `useAuth`, `react-router-dom`, `apiClient.js`, `Icon`, `CommunityFeed.jsx`, `Button`, `MealTrackerDiary.jsx`, `Preferences.jsx`, `geo.js`, `Dashboard.jsx`, `mapAdapter.js`, `goalSelection.js`, `MealTracker.jsx`, `lib/goalSetup.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07621326042378673 - nodes in this community are weakly interconnected._