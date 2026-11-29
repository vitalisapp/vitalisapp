# Graph Report - vitalisapp  (2026-11-29)

## Corpus Check
- 706 files · ~513,181 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 3786 nodes · 9703 edges · 177 communities (162 shown, 15 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 726 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3b26b9d4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- WebcamFeed.jsx
- Register.jsx
- mapAdapter.js
- escapeHtml
- gemini.js
- ScanResult.jsx
- Log.jsx
- auth-api.test.js
- backend/package.json
- warmupRecommender.js
- Landing.jsx
- react
- Icon
- @fontsource/inter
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
- dependencies
- forgotpassword.service.js
- progressOverview.js
- ref_node_assert
- geo.js
- coachEngine.js
- AdminAccess.jsx
- activity.service.js
- filipinoDishes.js
- plans.controller.js
- react
- adminMonitoring.service.js
- upload.js
- coachPlan.service.js
- AdminMonitoring.jsx
- admin.service.js
- workoutRecommender.js
- owner.js
- copy-mediapipe.mjs
- useAuth.jsx
- DayTracker.jsx
- HistoryTab.jsx
- piece-count.test.js
- AdminOverview.jsx
- app.js
- sms-verification.test.js
- progress.controller.js
- progression.service.js
- compilerOptions
- package.json
- lib/fuzzyName.js
- goals.service.js
- trainingPrefs.service.js
- ActivityMap.jsx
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
- Explore.jsx
- reminder.service.js
- react-router-dom
- security.test.js
- food-traits.test.js
- messenger.service.js
- email.service.js
- generate-endpoint-manifest.js
- utils/nutrition.js
- migrate.js
- exportTable.js
- PlanWidgets.jsx
- emailDelivery.service.js
- zod
- password-policy.test.js
- migrations.test.js
- goal-personalization.test.js
- energy.service.js
- trainingInsights.service.js
- sms-verification.test.js
- accessGroups.service.js
- security.controller.js
- AdminShell.jsx
- workoutLogs.service.js
- backend/tests/unit/progression.test.js
- run-tests.js
- frontend/package.json
- settings.controller.js
- controllers/README.md
- CommunityFeed.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- foodInfo.test.js
- VITALIS — AI Integration and Technical Justification
- useUrlFilters
- goal-activity-carry.test.js
- backend/.prettierrc.json
- DashboardWidgets.jsx
- foodImage.service.js
- ActivityMap/components/index.js
- forgotpassword.routes.js
- Dashboard Redesign — Visual Specification (References A & B)
- scripts
- Vitalis Frontend
- email-delivery.test.js
- .prettierrc.json
- lib/progression.js
- ai-privacy.test.js
- MealTrackerDiary.jsx
- reminderScheduler.js
- accessGroups.controller.js
- ExerciseGuideModal.jsx
- brevo-transport.test.js
- Migrations — Vitalis (one table per file)
- useAuth
- Verification email delivery status
- community.routes.js
- streaks.test.js
- reminder.routes.js
- verifyUser.js
- clientDateFromQuery
- rateLimits.js
- workout-history-pagination.test.js
- sms.service.js
- macro-coach.test.js
- StatsTab.jsx
- auth-revocation.test.js
- plans-personal.test.js
- public.service.js
- build-database-sql.js
- fuzzy-name.test.js
- loadEnv.js
- endpoint-inventory.test.js
- usePresence
- StatsPanel.jsx
- vercel.json
- email-verification.test.js
- sessionFit.js
- CameraWorkout.jsx
- cookies.js
- apiFetch
- GpsBadge.jsx
- filipino/README.md
- supertest
- usePoseEngine.js
- framer-motion
- workoutGuide.js
- RoutinePlayer.jsx
- password-login-compat.test.js
- sql-quotes.test.js
- unit/health.test.js
- res
- src/config/env.js
- socket.io-client

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 267 edges
2. `react` - 159 edges
3. `AppError` - 98 edges
4. `apiGet()` - 76 edges
5. `apiPost()` - 74 edges
6. `useAuth()` - 74 edges
7. `apiFetch()` - 53 edges
8. `react-router-dom` - 49 edges
9. `Modal()` - 48 edges
10. `Dashboard()` - 43 edges

## Surprising Connections (you probably didn't know these)
- `4.3 Safety and data minimization` --references--> `personalize()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/ai.service.js
- `Conventions` --references--> `logout()`  [INFERRED]
  frontend/docs/architecture.md → backend/src/services/auth.service.js
- `1. What the AI does in VITALIS` --references--> `suggestPlanForMeal()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/config/gemini.js
- `4.2 Cost controls` --references--> `aiLimiter()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/middleware/rateLimits.js
- `4.2 Cost controls` --references--> `imageHash()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/foodLogs.service.js

## Import Cycles
- None detected.

## Communities (177 total, 15 thin omitted)

### Community 0 - "WebcamFeed.jsx"
Cohesion: 0.19
Nodes (12): CameraOffPlaceholder(), CoachFeedbackOverlay(), BONES, isFaceLandmark(), PoseSkeletonOverlay(), PoseStatusBadge(), RepCounterOverlay(), ScanLineOverlay() (+4 more)

### Community 1 - "Register.jsx"
Cohesion: 0.13
Nodes (23): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+15 more)

### Community 2 - "mapAdapter.js"
Cohesion: 0.18
Nodes (19): FALLBACK_CENTER, VitalisMap(), markMapRemoved(), ACCURACY_MAX_RADIUS_M, accuracyCircleFeatureCollection(), boundsOf(), carryOverVitalisLayers(), EMPTY_FEATURE_COLLECTION (+11 more)

### Community 3 - "escapeHtml"
Cohesion: 0.08
Nodes (32): renderKeyValueTable(), emojiTile(), featureCell(), renderFeatureGrid(), renderSteps(), renderCode(), renderIconCallout(), renderPanel() (+24 more)

### Community 4 - "gemini.js"
Cohesion: 0.06
Nodes (52): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, anchorExpected(), backoffSleep(), BREADED_FOOD_KEYWORDS (+44 more)

### Community 5 - "ScanResult.jsx"
Cohesion: 0.18
Nodes (19): asItem(), EXTRA, FIELDS, NumberField(), ScanItemEditor(), toDraft(), withValues(), cleanFoodName() (+11 more)

### Community 6 - "Log.jsx"
Cohesion: 0.07
Nodes (54): YearlyBmi(), downloadTextFile(), ExportTab(), BUCKET_CAPTION, BUCKET_WORD, FALLBACK_PALETTE, fmtAxis(), fmtChange() (+46 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (31): app, bcrypt, jwt, registered, request, app, request, app (+23 more)

### Community 8 - "backend/package.json"
Cohesion: 0.06
Nodes (42): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, express@^5.2.1, express-rate-limit@^7.4.1, google-auth-library@^10.6.2 (+34 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.11
Nodes (24): EXCLUSION_CATEGORIES, EXERCISES, COOLDOWN_MOVES, WARMUP_MOVES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS (+16 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "react"
Cohesion: 0.10
Nodes (37): formatTime(), useActivityApi(), useActivityLogger(), useCoachWeek(), localTodayIso(), AdaptiveTipsCard(), PersonalPlanSheet(), TabBar() (+29 more)

### Community 12 - "Icon"
Cohesion: 0.13
Nodes (18): Icon(), TOAST_ICONS, COPY, CameraToggleButton(), CorrectionBanner(), NeuralStatusCard(), RightPanel(), SessionBottomBar() (+10 more)

### Community 14 - "MealTracker.jsx"
Cohesion: 0.17
Nodes (19): macroCoachMessage(), CameraScanner(), MacroCoachCard(), DailySummaryCard(), formatNumber(), MacroCards(), MACROS, pctOf() (+11 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.06
Nodes (51): App(), ENV_ERROR, AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent (+43 more)

### Community 16 - "foodLogs.routes.js"
Cohesion: 0.11
Nodes (17): aiQuota(), aiRouteLimiter, aiSummaryLimiter, express, router, coachRouteLimiter, express, router (+9 more)

### Community 17 - "progress.service.js"
Cohesion: 0.06
Nodes (63): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+55 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.10
Nodes (20): changeEmailSchema, changePasswordSchema, getverifyEmail(), googleLoginSchema, jwt, loginIpLimiter, loginSchema, notifyNewDevice() (+12 more)

### Community 19 - "auth.service.js"
Cohesion: 0.12
Nodes (28): bcrypt, changePassword(), checkRateLimit(), clearAttempts(), createVerificationToken(), crypto, deactivateAccount(), getMe() (+20 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.11
Nodes (25): safeParseAI(), aiSummary(), buildNutritionSection(), buildProjection(), buildRuleSummary(), coachTip(), dailySummary(), fitnessAnalysis() (+17 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.11
Nodes (20): stripDataUriPrefix(), buildFoodDensityPrompt(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview(), cleanPer100() (+12 more)

### Community 23 - "scanReview.js"
Cohesion: 0.22
Nodes (17): isPer100(), kcalFromMacros(), MAX_GRAMS, normalizeGrams(), round1(), roundKcal(), scaleFromPer100(), scalePortion() (+9 more)

### Community 24 - "AppError"
Cohesion: 0.11
Nodes (32): ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan(), deletePersonalPlan(), enroll() (+24 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.07
Nodes (48): PageHeader(), BottomNav(), WarningBadge(), Community(), SECTIONS, SectionTabs(), GoalDetailSheet(), goalIcon() (+40 more)

### Community 27 - "project.yml"
Cohesion: 0.08
Nodes (25): activation_command, activation_command_timeout, added_modes, agent_interface, default_modes, encoding, excluded_apis, excluded_tools (+17 more)

### Community 28 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, @bryllim/workout-guide@^1.0.0, chart.js@^4.5.1, @fontsource/bebas-neue@^5.3.0, @fontsource/dm-sans@^5.3.0, @fontsource/manrope@^5.2.8, @fontsource/playfair-display@^5.3.0, @fontsource/poppins@^5.3.0 (+17 more)

### Community 29 - "forgotpassword.service.js"
Cohesion: 0.31
Nodes (9): sendPasswordResetOtpEmail(), checkOtpLock(), clearOtpFailures(), crypto, normEmail(), otpFailures, recordOtpFailure(), requestResetCode() (+1 more)

### Community 30 - "progressOverview.js"
Cohesion: 0.18
Nodes (22): addDays(), aggregateOverview(), buildBuckets(), chooseBucket(), diffDays(), endOfMonthISO(), findBucket(), fmtShort() (+14 more)

### Community 31 - "ref_node_assert"
Cohesion: 0.08
Nodes (16): assert, { describe, it }, assert, { describe, it }, plan, assert, { test }, assert (+8 more)

### Community 32 - "geo.js"
Cohesion: 0.14
Nodes (17): DEFAULT_MAP_CENTER, statusFromError(), useGeolocation(), EMPTY_METRICS, useRunTimer(), createGpsTrack(), DEFAULT_GATES, deg2rad() (+9 more)

### Community 33 - "coachEngine.js"
Cohesion: 0.16
Nodes (16): bcrypt, { createHash }, addDays(), buildWeek(), cleanTitle(), isoLocal(), parseIso(), proposeAdjust() (+8 more)

### Community 34 - "AdminAccess.jsx"
Cohesion: 0.21
Nodes (32): Badge(), ConfirmDialog(), Kpi(), PageHero(), Pager(), Panel(), StateBlock(), TableSkeleton() (+24 more)

### Community 35 - "activity.service.js"
Cohesion: 0.14
Nodes (19): downsampleRoute(), getActivityById(), getAllForUser(), getDetail(), getStats(), isPlausibleActivity(), paceFor(), resolveCalories() (+11 more)

### Community 36 - "filipinoDishes.js"
Cohesion: 0.23
Nodes (16): cleanName(), normalizedConfidence(), REVIEW_REASONS, reviewDish(), ALIAS_INDEX, BY_KEY, DISHES, findDish() (+8 more)

### Community 37 - "plans.controller.js"
Cohesion: 0.12
Nodes (20): createPersonalSchema, deletePlanId(), enrollSchema, FOCUS_OPTIONS, getcontentPlanId(), getDayRoutine(), INTENSITY_OPTIONS, patchPlanId() (+12 more)

### Community 38 - "react"
Cohesion: 0.13
Nodes (25): FeedbackModal(), LogActivityModal(), Button(), ConfirmDialog(), Input(), Modal(), SIZES, CSSProperties (+17 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.07
Nodes (31): listUsers(), byAttention(), FLAG_GROUPS, fmt(), getEngagement(), getMonitoring(), getStatusMap(), getUserActivity() (+23 more)

### Community 40 - "upload.js"
Cohesion: 0.08
Nodes (34): sharp@^0.35.5, DIR, evaluate(), fs, main(), parse(), path, postanalyzePic() (+26 more)

### Community 41 - "coachPlan.service.js"
Cohesion: 0.15
Nodes (20): aiConfigured(), callGeminiWithFallback(), callOpenRouter(), withTimeout(), analyzePose(), getCoachingCue(), applyChoice(), CHOICES (+12 more)

### Community 42 - "AdminMonitoring.jsx"
Cohesion: 0.17
Nodes (20): MiniStat(), SearchField(), STATUS_META, StatusDot(), confirmLabel(), confirmMessage(), confirmTitle(), humanize() (+12 more)

### Community 43 - "admin.service.js"
Cohesion: 0.19
Nodes (13): assertMutableAdmin(), changeUserRole(), deleteCommunityPost(), deleteUser(), forceSignout(), getSmsStats(), _getTargetUser(), getUserDetail() (+5 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.08
Nodes (25): norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS (+17 more)

### Community 45 - "owner.js"
Cohesion: 0.08
Nodes (26): writeLimiter(), express, router, write, express, router, write, express (+18 more)

### Community 46 - "copy-mediapipe.mjs"
Cohesion: 0.12
Nodes (12): assert, conn, { describe, it, before }, path, table, files, out, outRoot (+4 more)

### Community 47 - "useAuth.jsx"
Cohesion: 0.08
Nodes (38): API_BASE_URL, AppProviders(), AccountPageShell(), ThemeToggle(), VARIANTS, NotificationStreamContext, NotificationStreamProvider(), applyRootTheme() (+30 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.17
Nodes (20): names, pkgDir, require, root, slugs, getAllGuideExercises(), DayTracker(), mapPlanSchedule() (+12 more)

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
Cohesion: 0.14
Nodes (15): app, http, io, { Server }, cookieParser, cors, createApp(), express (+7 more)

### Community 53 - "sms-verification.test.js"
Cohesion: 0.23
Nodes (12): cleanStr(), putupdate(), buildMessage(), crypto, hashValue(), safeEqualHex(), secondsUntil(), sendCode() (+4 more)

### Community 54 - "progress.controller.js"
Cohesion: 0.12
Nodes (3): getOverview(), getSummary(), wantsSample()

### Community 55 - "progression.service.js"
Cohesion: 0.22
Nodes (17): BY_KEY, CHALLENGES, getChallenge(), assertCanStartPlan(), challengeView(), collectStats(), completeChallenge(), computeLevel() (+9 more)

### Community 56 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowJs, baseUrl, checkJs, jsx, lib, module, moduleResolution (+7 more)

### Community 57 - "package.json"
Cohesion: 0.12
Nodes (15): author, bugs, url, description, homepage, keywords, license, main (+7 more)

### Community 58 - "lib/fuzzyName.js"
Cohesion: 0.42
Nodes (9): allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore(), names() (+1 more)

### Community 59 - "goals.service.js"
Cohesion: 0.18
Nodes (19): ACTIVITY_ALIASES, ACTIVITY_LEVELS, carriedBody(), computeProgress(), createGoal(), getActiveGoalRow(), getLatestBmiWeight(), GOAL_TYPES (+11 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.22
Nodes (14): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+6 more)

### Community 61 - "ActivityMap.jsx"
Cohesion: 0.17
Nodes (18): FitRoute(), GpsBadge(), LocationNotice(), RecenterButton(), RecenterMap(), RunAnalysisOverlay(), RunControls(), useRunControls() (+10 more)

### Community 62 - "scripts"
Cohesion: 0.06
Nodes (35): scripts, db:create, db:migrate, db:migrate:dry, db:sql, db:status, dev, eval:filipino (+27 more)

### Community 63 - "MealTrackerQuickLog.jsx"
Cohesion: 0.23
Nodes (14): Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips(), ManualMealForm() (+6 more)

### Community 64 - "account-validation.test.js"
Cohesion: 0.15
Nodes (9): VALID_GENDERS, makeCode(), validDob(), ageOn(), checkDob(), assert, { describe, it }, NOW (+1 more)

### Community 65 - "validId"
Cohesion: 0.06
Nodes (23): addComment(), ALLOWED_TAGS, createCommentSchema, createPostSchema, listComments(), paginationSchema, remove(), toggleLike() (+15 more)

### Community 66 - "MessengerPanel.jsx"
Cohesion: 0.08
Nodes (36): Build, Conventions, Frontend Architecture — Vitalis, Principles, Related, State, Structure, EmptyState() (+28 more)

### Community 67 - "Onboarding.jsx"
Cohesion: 0.05
Nodes (69): GoalMultiSelect(), ActivityDetail(), BmiInsight(), SleepNote(), TONE, ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS (+61 more)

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
Nodes (22): express, read, router, router, express, router, express, router (+14 more)

### Community 72 - "workoutLogs.controller.js"
Cohesion: 0.27
Nodes (6): getId(), parseLogId(), patchFeedback(), patchIdEnd(), postPause(), postResume()

### Community 73 - "Vitalis"
Cohesion: 0.14
Nodes (13): Docs, Environment, Features, Frontend, License, Prerequisites, Scripts, Setup — backend (+5 more)

### Community 74 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, allowJs, checkJs, lib, module, resolveJsonModule, strict, target (+3 more)

### Community 75 - "generate-email-assets.js"
Cohesion: 0.24
Nodes (9): COLORS, fs, GLYPHS, LOGO_SRC, main(), OUT_DIR, path, sharp (+1 more)

### Community 76 - "Notifications.jsx"
Cohesion: 0.17
Nodes (23): NotificationOverlay(), NotificationCard(), NotificationEmpty(), NotificationSkeleton(), CATEGORY_META, dayDiff(), formatFullTime(), formatRelativeTime() (+15 more)

### Community 77 - "Explore.jsx"
Cohesion: 0.29
Nodes (9): EXPLORE_FILTERS, TAB_FILTER_PARAMS, CATEGORIES, DURATION_OPTIONS, FOCUS_OPTIONS, formatExerciseDetail(), formatSeconds(), INTENSITY_OPTIONS (+1 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.06
Nodes (38): addClient(), broadcast(), clientCount(), clients, notifyUser(), post(), removeClient(), stream() (+30 more)

### Community 79 - "react-router-dom"
Cohesion: 0.06
Nodes (46): GOOGLE_CLIENT_ID, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, useLogin(), Login(), AcknowledgeFooter() (+38 more)

### Community 80 - "security.test.js"
Cohesion: 0.38
Nodes (5): app, request, assertNoSensitiveFields(), assertNoStackTrace(), SENSITIVE_KEYS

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
Cohesion: 0.06
Nodes (26): fs, main(), path, APP_ENDPOINTS, endpoints, filesByVar, fs, mounts (+18 more)

### Community 85 - "utils/nutrition.js"
Cohesion: 0.28
Nodes (14): clamp(), DENSITY_WRAPPERS, kcalFromMacros(), normalizeFoodName(), normalizeGrams(), per100FromServing(), round1(), roundKcal() (+6 more)

### Community 86 - "migrate.js"
Cohesion: 0.13
Nodes (15): isLocalHost, mysql, pool, sslFlag, ensureMigrationsTable(), fs, getApplied(), getFiles() (+7 more)

### Community 87 - "exportTable.js"
Cohesion: 0.32
Nodes (11): ExportMenu(), csvCell(), download(), exportCsv(), exportXlsx(), fmtDateText(), normalize(), pad() (+3 more)

### Community 88 - "PlanWidgets.jsx"
Cohesion: 0.24
Nodes (13): ContinueTrainingCard(), Explore(), GoalPlansPanel(), GoalLinkBanner(), humanizeGoalType(), MyPlans(), PlanDetailOverlay(), FilterPill() (+5 more)

### Community 89 - "emailDelivery.service.js"
Cohesion: 0.22
Nodes (5): crypto, jwt, normalizeId(), record(), trackingToken()

### Community 90 - "zod"
Cohesion: 0.14
Nodes (8): zod@^3.23.8, coachSchema, WORKOUT_TYPES, { z }, completeSchema, keySchema, { z }, zod

### Community 91 - "password-policy.test.js"
Cohesion: 0.13
Nodes (17): postresetPassword(), syncPasswordHealth(), resetPassword(), bcrypt, checkPassword(), COMMON, hashPassword(), isWeakPassword() (+9 more)

### Community 92 - "migrations.test.js"
Cohesion: 0.15
Nodes (7): assert, { describe, it }, dir, EXPECTED, fs, path, html

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.15
Nodes (17): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), checkTargetDate(), EXPERIENCE_LEVELS, GOAL_KEYS, isoDay() (+9 more)

### Community 94 - "energy.service.js"
Cohesion: 0.15
Nodes (21): addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), queryWithLocalDate(), workoutKcal(), getDailyStats(), creditedKcal() (+13 more)

### Community 95 - "trainingInsights.service.js"
Cohesion: 0.24
Nodes (6): assertMode(), buildTips(), collectStats(), getInsights(), assert, { describe, it }

### Community 96 - "sms-verification.test.js"
Cohesion: 0.25
Nodes (10): assert, createDb(), crypto, dbPath, { describe, it, beforeEach, afterEach }, installDb(), lastCode(), loadService() (+2 more)

### Community 97 - "accessGroups.service.js"
Cohesion: 0.18
Nodes (19): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), members() (+11 more)

### Community 98 - "security.controller.js"
Cohesion: 0.16
Nodes (8): get(), logUserSession(), UAParser, ensureDeviceCookie(), getDeviceId(), { randomUUID }, assert, { test }

### Community 99 - "AdminShell.jsx"
Cohesion: 0.22
Nodes (13): AdminBottomNav(), ADMIN_NAV, AdminShell(), AdminTopbarSearch(), useAdminFilters(), ADMIN_FILTERS, normalize(), page (+5 more)

### Community 100 - "workoutLogs.service.js"
Cohesion: 0.18
Nodes (14): attachSetSummary(), cleanExerciseName(), cleanWorkoutType(), createManualWorkout(), endWorkout(), listWorkouts(), listWorkoutsPage(), recordCalories() (+6 more)

### Community 101 - "backend/tests/unit/progression.test.js"
Cohesion: 0.13
Nodes (17): activeWeeks(), avg(), evaluate(), INTENSITY_LEVEL, LEVELS, requirementsFor(), round1(), weekIndex() (+9 more)

### Community 102 - "run-tests.js"
Cohesion: 0.19
Nodes (14): allTestFiles(), BACKEND, childEnv(), fs, globToRegExp(), JEST_BIN, main(), parseArgs() (+6 more)

### Community 103 - "frontend/package.json"
Cohesion: 0.11
Nodes (17): browserslist, material-symbols@^0.44.0, @mediapipe/pose@0.5.1675469404, qrcode.react@^4.2.0, react-chartjs-2@^5.3.1, react-webcam@^7.2.0, zustand@^5.0.15, name (+9 more)

### Community 104 - "settings.controller.js"
Cohesion: 0.14
Nodes (7): putSettingsSchema, { z }, ALLOWED_THEMES, ALLOWED_UNITS, DEFAULTS, assert, { describe, it }

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "CommunityFeed.jsx"
Cohesion: 0.09
Nodes (28): ErrorState(), ICONS, NotificationProvider(), Toast(), ToastContainer(), Avatar(), CommunityFeed(), PostSkeleton() (+20 more)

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
Cohesion: 0.15
Nodes (12): 1. What the AI does in VITALIS, 2. Evaluation criteria, 3. Platform comparison, 4.1 Provider fallback chain, 4.2 Cost controls, 4.3 Safety and data minimization, 4. How it is built (reliability and cost controls), 5. Internet connectivity requirements (+4 more)

### Community 111 - "useUrlFilters"
Cohesion: 0.47
Nodes (7): useUrlFilters(), fromSlug(), readFilters(), toSlug(), writeFilters(), CONFIG, EQUIPMENT

### Community 112 - "goal-activity-carry.test.js"
Cohesion: 0.33
Nodes (6): assert, base, change(), dbPath, { describe, it, mock }, mkRes()

### Community 113 - "backend/.prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 114 - "DashboardWidgets.jsx"
Cohesion: 0.07
Nodes (63): AppQuickJump(), CoachCard(), optionCopy(), STATUS, AiCoachCard(), CardHead(), DashboardGreeting(), DashboardHero() (+55 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.32
Nodes (10): configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage(), searchQuery() (+2 more)

### Community 116 - "ActivityMap/components/index.js"
Cohesion: 0.15
Nodes (20): AccuracyCircle(), GeoJsonLayer(), createMarkerElement(), MapMarker(), MapZoomControls(), ROUTE_LAYOUT, RouteLayer(), RouteReplay() (+12 more)

### Community 117 - "forgotpassword.routes.js"
Cohesion: 0.08
Nodes (26): Community + Settings endpoints (in baseline), Database Migrations — Vitalis (ALTER-based), Fresh DB vs Existing DB, Frontend, Known drift (resolved — do not re-introduce), Layout, Running, Verification (+18 more)

### Community 118 - "Dashboard Redesign — Visual Specification (References A & B)"
Cohesion: 0.29
Nodes (6): Audit baseline (before redesign), Dashboard Redesign — Visual Specification (References A & B), Desktop specification (Reference B), Guardrails for implementation, Mobile specification (Reference A), Reference-to-implementation mapping

### Community 119 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, copy:mediapipe, dev, frames, lint, prebuild, predev (+3 more)

### Community 120 - "Vitalis Frontend"
Cohesion: 0.29
Nodes (6): Conventions, Env, Requirements, Setup, Structure, Vitalis Frontend

### Community 121 - "email-delivery.test.js"
Cohesion: 0.25
Nodes (5): assert, dbPath, { it }, jwt, rows

### Community 122 - ".prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 123 - "lib/progression.js"
Cohesion: 0.27
Nodes (15): ChallengeResultCard(), Bar(), ChallengeCard(), LevelsPanel(), Requirement(), challengeBlockReason(), challengeResultText(), challengeTargetText() (+7 more)

### Community 124 - "ai-privacy.test.js"
Cohesion: 0.22
Nodes (8): assert, { describe, it }, end, fs, path, personalize, src, start

### Community 125 - "MealTrackerDiary.jsx"
Cohesion: 0.42
Nodes (8): resolveAssetUrl(), DiarySkeleton(), formatNumber(), loggedTime(), MEAL_META, MealDiary(), MealItem(), MealThumbnail()

### Community 127 - "accessGroups.controller.js"
Cohesion: 0.36
Nodes (4): deleteOne(), getMembers(), idParam(), patchUpdate()

### Community 128 - "ExerciseGuideModal.jsx"
Cohesion: 0.46
Nodes (6): ExerciseFrame(), ExerciseGuideModal(), LEVEL, load(), norm(), useExerciseGuide()

### Community 129 - "brevo-transport.test.js"
Cohesion: 0.33
Nodes (5): createBrevoTransport(), assert, { it }, message, options

### Community 130 - "Migrations — Vitalis (one table per file)"
Cohesion: 0.50
Nodes (3): History, Migrations — Vitalis (one table per file), Rules

### Community 132 - "useAuth"
Cohesion: 0.06
Nodes (49): LANDING_MODULES, AppMobileTitle(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES, isDismissed() (+41 more)

### Community 134 - "community.routes.js"
Cohesion: 0.29
Nodes (6): commentLimiter, createPostLimiter, express, likeLimiter, router, write

### Community 135 - "streaks.test.js"
Cohesion: 0.29
Nodes (5): assert, dbPath, { describe, it, beforeEach }, fakeDb, scenario

### Community 137 - "reminder.routes.js"
Cohesion: 0.40
Nodes (4): express, router, testLimiter, write

### Community 138 - "verifyUser.js"
Cohesion: 0.25
Nodes (12): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+4 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.17
Nodes (12): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), dayKeys() (+4 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.13
Nodes (23): aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter(), messageLimiter() (+15 more)

### Community 141 - "workout-history-pagination.test.js"
Cohesion: 0.33
Nodes (3): parseHistoryQuery(), assert, { describe, it }

### Community 142 - "sms.service.js"
Cohesion: 0.31
Nodes (10): getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId(), sendSms() (+2 more)

### Community 143 - "macro-coach.test.js"
Cohesion: 0.33
Nodes (5): assert, { describe, it, before, after }, gemini, geminiPath, PLANS

### Community 144 - "StatsTab.jsx"
Cohesion: 0.60
Nodes (5): formatBestDate(), LoadingState(), ProgressArt(), StatCard(), StatsTab()

### Community 145 - "auth-revocation.test.js"
Cohesion: 0.15
Nodes (14): signSession(), verifySession(), getme(), postlogout(), getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies() (+6 more)

### Community 146 - "plans-personal.test.js"
Cohesion: 0.17
Nodes (8): assert, dbPath, { describe, it, beforeEach }, executed, fakeDb, mockRes(), res, queue

### Community 147 - "public.service.js"
Cohesion: 0.24
Nodes (7): cache, crypto, getLandingStats(), recordVisit(), safeActiveUserCount(), safeCount(), safeManualLogPct()

### Community 148 - "build-database-sql.js"
Cohesion: 0.12
Nodes (17): addMissingColumns(), addMissingForeignKeys(), conn, DEMO, dump(), esc(), { execFileSync }, fs (+9 more)

### Community 149 - "fuzzy-name.test.js"
Cohesion: 0.30
Nodes (12): searchUsers(), allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore() (+4 more)

### Community 150 - "loadEnv.js"
Cohesion: 0.40
Nodes (4): dotenv@^17.4.0, path, root, dotenv

### Community 151 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 152 - "usePresence"
Cohesion: 0.70
Nodes (3): Dropdown(), prefersReducedMotion(), usePresence()

### Community 153 - "StatsPanel.jsx"
Cohesion: 0.70
Nodes (4): paceToSeconds(), SplitRows(), StatsPanel(), StatusPill()

### Community 155 - "email-verification.test.js"
Cohesion: 0.17
Nodes (6): assert, { it }, jwt, queries, tokens, welcome

### Community 156 - "sessionFit.js"
Cohesion: 0.83
Nodes (3): estimateDayMinutes(), estimateExerciseSeconds(), fitDayToMinutes()

### Community 157 - "CameraWorkout.jsx"
Cohesion: 0.08
Nodes (44): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), EarlyExitDialog(), ExerciseBriefing(), loadGuide(), METHOD, norm() (+36 more)

### Community 158 - "cookies.js"
Cohesion: 0.48
Nodes (6): postDeactivate(), baseCookieOptions(), getClearCookieOptions(), getCookieOptions(), isPlainHttpLoopback(), isSecureRequest()

### Community 159 - "apiFetch"
Cohesion: 0.25
Nodes (14): EMPTY, apiAnalyzeFoodImage(), apiDeleteFoodLog(), apiEstimateFoodDensity(), apiSaveFoodLog(), compressImageToBase64(), dataUrlToBlob(), toScanResult() (+6 more)

### Community 162 - "supertest"
Cohesion: 0.17
Nodes (11): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, @types/node, app, assert, { describe, it } (+3 more)

### Community 163 - "usePoseEngine.js"
Cohesion: 0.43
Nodes (7): loadFromFirstSource(), loadMediaPipe(), localCopyAvailable(), pickModelComplexity(), POSE_SOURCES, startScriptLoad(), usePoseEngine()

### Community 167 - "workoutGuide.js"
Cohesion: 0.15
Nodes (19): CHOOSER_FILTERS, CHOOSER_GROUPS, CHOOSER_OPTS, BRYL_CREDIT, counterTypeFor(), EXERCISE_TYPE_LABELS, exerciseTypeLabel(), getWorkoutMode() (+11 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.46
Nodes (9): RoutineCard(), RoutinePlayer(), buildSteps(), currentSide(), formatDose(), formatSeconds(), playerReducer(), routineSeconds() (+1 more)

### Community 171 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.25
Nodes (7): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC

### Community 173 - "unit/health.test.js"
Cohesion: 0.50
Nodes (3): asyncHandler(), assert, { describe, it }

### Community 175 - "src/config/env.js"
Cohesion: 0.50
Nodes (3): _jwt, missing, required

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `react-router-dom` to `Register.jsx`, `useAuth`, `Log.jsx`, `Landing.jsx`, `react`, `MealTracker.jsx`, `AppRoutes.jsx`, `Profile.jsx`, `dependencies`, `CameraWorkout.jsx`, `react`, `workoutGuide.js`, `useAuth.jsx`, `DayTracker.jsx`, `AdminOverview.jsx`, `ActivityMap.jsx`, `Onboarding.jsx`, `Notifications.jsx`, `AdminShell.jsx`, `frontend/package.json`, `useUrlFilters`, `DashboardWidgets.jsx`, `lib/progression.js`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `Register.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12903225806451613 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `WebcamFeed.jsx`, `Register.jsx`, `mapAdapter.js`, `ExerciseGuideModal.jsx`, `useAuth`, `ScanResult.jsx`, `Log.jsx`, `Landing.jsx`, `react`, `Icon`, `MealTracker.jsx`, `AppRoutes.jsx`, `StatsTab.jsx`, `usePresence`, `StatsPanel.jsx`, `Profile.jsx`, `dependencies`, `CameraWorkout.jsx`, `apiFetch`, `GpsBadge.jsx`, `geo.js`, `AdminAccess.jsx`, `usePoseEngine.js`, `workoutGuide.js`, `RoutinePlayer.jsx`, `AdminMonitoring.jsx`, `useAuth.jsx`, `DayTracker.jsx`, `HistoryTab.jsx`, `AdminOverview.jsx`, `ActivityMap.jsx`, `MealTrackerQuickLog.jsx`, `MessengerPanel.jsx`, `Onboarding.jsx`, `Notifications.jsx`, `Explore.jsx`, `react-router-dom`, `exportTable.js`, `PlanWidgets.jsx`, `AdminShell.jsx`, `frontend/package.json`, `CommunityFeed.jsx`, `useUrlFilters`, `DashboardWidgets.jsx`, `ActivityMap/components/index.js`, `MealTrackerDiary.jsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07621326042378673 - nodes in this community are weakly interconnected._
- **Why does `Icon()` connect `Icon` to `WebcamFeed.jsx`, `mapAdapter.js`, `useAuth`, `ScanResult.jsx`, `Log.jsx`, `react`, `MealTracker.jsx`, `AppRoutes.jsx`, `StatsTab.jsx`, `StatsPanel.jsx`, `Profile.jsx`, `CameraWorkout.jsx`, `AdminAccess.jsx`, `react`, `workoutGuide.js`, `RoutinePlayer.jsx`, `AdminMonitoring.jsx`, `useAuth.jsx`, `DayTracker.jsx`, `HistoryTab.jsx`, `AdminOverview.jsx`, `ActivityMap.jsx`, `MealTrackerQuickLog.jsx`, `MessengerPanel.jsx`, `Onboarding.jsx`, `Notifications.jsx`, `Explore.jsx`, `react-router-dom`, `exportTable.js`, `PlanWidgets.jsx`, `AdminShell.jsx`, `CommunityFeed.jsx`, `foodInfo.test.js`, `DashboardWidgets.jsx`, `ActivityMap/components/index.js`, `lib/progression.js`, `MealTrackerDiary.jsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `gemini.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06291591046581972 - nodes in this community are weakly interconnected._
- **Should `Log.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06779661016949153 - nodes in this community are weakly interconnected._