# Graph Report - vitalisapp  (2026-12-05)

## Corpus Check
- 915 files · ~759,205 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 4210 nodes · 10553 edges · 186 communities (171 shown, 15 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 797 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5a7de482`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validation-schemas.test.js
- Register.jsx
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
- ExerciseBriefing.jsx
- main.jsx
- AppRoutes.jsx
- useAuth.jsx
- progress.service.js
- auth.controller.js
- auth.service.js
- vite.config.js
- ai.service.js
- foodLogs.service.js
- ForgotPassword.jsx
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
- react
- adminMonitoring.service.js
- upload.js
- callGeminiWithFallback
- foodLogs.routes.js
- AdminOverview.jsx
- workoutRecommender.js
- routes/index.js
- createNotificationSound
- Topbar.jsx
- DayTracker.jsx
- Plans.jsx
- piece-count.test.js
- StreakJourney.jsx
- app.js
- phoneVerification.service.js
- progress.controller.js
- formChecks.test.js
- compilerOptions
- package.json
- goalSelection.js
- common.schema.js
- trainingPrefs.service.js
- copy-plan-frames.mjs
- scripts
- mapAdapter.js
- ref_crypto
- messenger.controller.js
- app/config/env.js
- Onboarding.jsx
- allergies.service.js
- planEngine.js
- taskNotifications.js
- admin.service.js
- Vitalis
- compilerOptions
- generate-email-assets.js
- Topbar.jsx
- useAuth
- reminder.service.js
- messenger.service.js
- prismaUrl.js
- food-traits.test.js
- routePaths.test.js
- email.service.js
- ref_path
- ProgressOverviewChart.jsx
- prisma-cli.js
- errors.js
- Explore.jsx
- account-validation.test.js
- settings.routes.js
- password-policy.test.js
- apiClient.js
- goal-personalization.test.js
- energy.service.js
- sms.service.js
- generate-endpoint-manifest.js
- accessGroups.service.js
- security.controller.js
- fuzzy-name.test.js
- workoutLogs.service.js
- HistoryTab.jsx
- run-tests.js
- MessengerPanel.jsx
- config/db.js
- controllers/README.md
- useAuth.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- bmi.js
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
- lib/goalSetup.js
- .prettierrc.json
- lib/progression.js
- apiGet
- cookies.js
- reminderScheduler.js
- notification.controller.js
- ActivityMap.jsx
- email-verification.test.js
- Conventions
- lib/fuzzyName.js
- Verification email delivery status
- error-codes.test.js
- useProfileWarnings.js
- validation-middleware.test.js
- RightPanel.jsx
- clientDateFromQuery
- rateLimits.js
- meal-notification.test.js
- push.service.js
- Preferences.jsx
- migrations.test.js
- auth-revocation.test.js
- plans-personal.test.js
- public.service.js
- build-database-sql.js
- trainingInsights.service.js
- notificationMaintenance.js
- apiPost
- pushNotifications.js
- tsconfig.typecheck.json
- vercel.json
- security.test.js
- streaks.test.js
- Database Migrations — Vitalis (Prisma Migrate)
- devDependencies
- VitalisMap.jsx
- ScanResult.jsx
- filipino/README.md
- useUrlFilters
- endpoint-inventory.test.js
- workoutGuide.js
- RoutinePlayer.jsx
- Icon
- password-login-compat.test.js
- sql-quotes.test.js
- socketHandler.js
- reminderRules.js
- generate-vapid-keys.js
- res
- src/config/env.js
- coach.controller.js
- notification.service.js
- StatsTab.jsx
- StatsPanel.jsx
- notificationPrefs.service.js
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
- `1. What the AI does in VITALIS` --references--> `suggestPlanForMeal()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/config/gemini.js
- `4.2 Cost controls` --references--> `aiLimiter()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/middleware/rateLimits.js
- `4.2 Cost controls` --references--> `imageHash()`  [INFERRED]
  docs/AI_INTEGRATION.md → backend/src/services/foodLogs.service.js

## Import Cycles
- None detected.

## Communities (186 total, 15 thin omitted)

### Community 0 - "validation-schemas.test.js"
Cohesion: 0.06
Nodes (21): postIdParams, roleSchema, statusSchema, userIdParams, createFoodLogSchema, mealParams, userParams, userParams (+13 more)

### Community 1 - "Register.jsx"
Cohesion: 0.10
Nodes (33): AcknowledgeFooter(), DOCS, LegalCenterModal(), LegalDocument(), PRIVACY_SECTIONS, PrivacyPolicyModal(), TERMS_SECTIONS, TermsOfUseModal() (+25 more)

### Community 2 - "env"
Cohesion: 0.05
Nodes (40): run, DB_HOST, DB_NAME, DB_PASS, DB_POOL_MAX, DB_PORT, DB_SSL, DB_TEST_NAME (+32 more)

### Community 3 - "escapeHtml"
Cohesion: 0.08
Nodes (32): renderKeyValueTable(), emojiTile(), featureCell(), renderFeatureGrid(), renderSteps(), renderCode(), renderIconCallout(), renderPanel() (+24 more)

### Community 4 - "gemini.js"
Cohesion: 0.06
Nodes (57): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, anchorExpected(), backoffSleep(), BREADED_FOOD_KEYWORDS (+49 more)

### Community 5 - "backend/tests/unit/progression.test.js"
Cohesion: 0.13
Nodes (17): activeWeeks(), avg(), evaluate(), INTENSITY_LEVEL, LEVELS, requirementsFor(), round1(), weekIndex() (+9 more)

### Community 6 - "Log.jsx"
Cohesion: 0.11
Nodes (37): STATUS, SummaryInsights(), SummaryStats(), Trend(), BodyTab(), DAYS, dayTag(), EmptyPanel() (+29 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (32): app, bcrypt, jwt, registered, request, app, request, app (+24 more)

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
Cohesion: 0.17
Nodes (15): Scheduling, notifyUser(), CATEGORY_FALLBACK, cleanPriority(), cleanText(), DEFAULT_TEMPLATE, describePush(), GROUPS (+7 more)

### Community 12 - "ExerciseBriefing.jsx"
Cohesion: 0.08
Nodes (42): CorrectionBanner(), EarlyExitDialog(), ExerciseBriefing(), loadGuide(), METHOD, norm(), formStatus(), FormStatusPill() (+34 more)

### Community 13 - "main.jsx"
Cohesion: 0.12
Nodes (16): @fontsource/bebas-neue@^5.3.0, @fontsource/inter@^5.2.8, material-symbols@^0.44.0, @react-oauth/google@^0.13.4, installGlobalButtonLoading(), installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload() (+8 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.09
Nodes (39): AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent, AdminMonitoring, AdminOverview (+31 more)

### Community 16 - "useAuth.jsx"
Cohesion: 0.10
Nodes (20): App(), AppProviders(), ErrorBoundary, NetworkStatus(), NotificationStreamProvider(), applyRootTheme(), fetchServerTheme(), persistServerTheme() (+12 more)

### Community 17 - "progress.service.js"
Cohesion: 0.06
Nodes (63): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+55 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.16
Nodes (12): getverifyEmail(), jwt, loginIpLimiter, notifyNewDevice(), postchangePassword(), postgoogleLogin(), postlogin(), postregister() (+4 more)

### Community 19 - "auth.service.js"
Cohesion: 0.11
Nodes (33): bcrypt, changePassword(), checkRateLimit(), clearAttempts(), createVerificationToken(), crypto, deactivateAccount(), fetchGooglePicture() (+25 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.11
Nodes (27): aiConfigured(), getVisionModels(), safeParseAI(), aiSummary(), analyzePose(), buildNutritionSection(), buildProjection(), buildRuleSummary() (+19 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.09
Nodes (36): stripDataUriPrefix(), buildFoodDensityPrompt(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview(), cleanPer100() (+28 more)

### Community 23 - "ForgotPassword.jsx"
Cohesion: 0.14
Nodes (23): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+15 more)

### Community 24 - "AppError"
Cohesion: 0.14
Nodes (26): ADJUST_NOTES, autoCreateFromGoal(), canSeePlan(), createPersonalPlan(), enroll(), generateForAllGoals(), getDayRoutine(), getGoalStatus() (+18 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.09
Nodes (36): activityLabel(), GOAL_TYPES, Toast(), VARIANTS, useAvatar(), GOAL_KEYS, prettyBio(), toE164Phone() (+28 more)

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
Cohesion: 0.04
Nodes (33): parseHistoryQuery(), assert, { describe, it }, assert, { describe, it }, plan, assert, { describe, it, beforeEach, afterEach } (+25 more)

### Community 32 - "progression.service.js"
Cohesion: 0.15
Nodes (19): BY_KEY, CHALLENGES, getChallenge(), getPlansForUser(), assertCanStartPlan(), challengeView(), collectStats(), completeChallenge() (+11 more)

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
Cohesion: 0.23
Nodes (11): deletePlanId(), getcontentPlanId(), getDayRoutine(), patchPlanId(), postActivate(), postAdjust(), postAutoFromGoal(), postCreate() (+3 more)

### Community 38 - "react"
Cohesion: 0.12
Nodes (28): API_BASE_URL, FeedbackModal(), LogActivityModal(), Button(), ConfirmDialog(), Input(), Modal(), SIZES (+20 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.07
Nodes (31): listUsers(), byAttention(), FLAG_GROUPS, fmt(), getEngagement(), getMonitoring(), getStatusMap(), getUserActivity() (+23 more)

### Community 40 - "upload.js"
Cohesion: 0.13
Nodes (22): postanalyzePic(), postUserId(), postUserIdSuggestPlan(), ALLOWED_CATEGORIES, categoryDir(), compressAndStore(), compressBufferAndStore(), compressImageBase64() (+14 more)

### Community 41 - "callGeminiWithFallback"
Cohesion: 0.16
Nodes (17): withTimeout(), applyChoice(), CHOICES, computeWeek(), getWeek(), loadActivity(), loadContext(), loadStats() (+9 more)

### Community 42 - "foodLogs.routes.js"
Cohesion: 0.09
Nodes (16): express, read, router, analyzeUpload, express, mealUpload, router, write (+8 more)

### Community 43 - "AdminOverview.jsx"
Cohesion: 0.06
Nodes (101): Badge(), ConfirmDialog(), Kpi(), MiniStat(), PageHero(), Pager(), Panel(), SearchField() (+93 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.08
Nodes (25): norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList(), DAY_DESCRIPTIONS (+17 more)

### Community 45 - "routes/index.js"
Cohesion: 0.06
Nodes (51): authenticate(), clearSessionCookie(), jwt, requireAdmin(), requireMember(), requireRole(), verifyUser(), withAuthenticatedUser() (+43 more)

### Community 46 - "createNotificationSound"
Cohesion: 0.11
Nodes (26): createNotificationSound(), announceUnread(), arm(), disarm(), dispose(), drain(), enqueue(), flushQueue() (+18 more)

### Community 47 - "Topbar.jsx"
Cohesion: 0.14
Nodes (18): getCachedProfile(), _profileCache, setCachedProfile(), Topbar(), Dropdown(), WarningBadge(), getSettingsItems(), NotificationStreamContext (+10 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.18
Nodes (21): getAllGuideExercises(), DayTracker(), mapPlanSchedule(), WEEKDAY_LETTERS, ExerciseFrame(), ExerciseGuideModal(), LEVEL, aliasIndex (+13 more)

### Community 49 - "Plans.jsx"
Cohesion: 0.16
Nodes (17): AdaptiveTipsCard(), TIP_ICONS, TIP_STYLES, PersonalPlanSheet(), TabBar(), TrainingPrefsSheet(), formatDuration(), historyDayKey() (+9 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.24
Nodes (9): findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount(), assert (+1 more)

### Community 51 - "StreakJourney.jsx"
Cohesion: 0.26
Nodes (13): DOW, DOW_SHORT, Flame(), formatLongDate(), HeatGrid(), MILESTONES, monthDay(), parseISO() (+5 more)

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
Nodes (17): buildFormTracker(), pushupFrame(), squatFrame(), deg(), finite(), FORM_LIMITS, MESSAGES, scoreFor() (+9 more)

### Community 56 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowJs, baseUrl, checkJs, jsx, lib, module, moduleResolution (+7 more)

### Community 57 - "package.json"
Cohesion: 0.12
Nodes (15): author, bugs, url, description, homepage, keywords, license, main (+7 more)

### Community 58 - "goalSelection.js"
Cohesion: 0.23
Nodes (17): GoalMultiSelect(), CLASH, clashKey(), conflictFor(), describeGoalMix(), fromList(), makeMain(), MAX_GOALS (+9 more)

### Community 59 - "common.schema.js"
Cohesion: 0.04
Nodes (69): CATEGORIES, ALLOWED, editSchema, idParams, nullableNumber(), saveSchema, accessCode, changeEmail (+61 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.22
Nodes (14): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+6 more)

### Community 61 - "copy-plan-frames.mjs"
Cohesion: 0.06
Nodes (26): assert, { describe, it }, end, fs, path, personalize, src, start (+18 more)

### Community 62 - "scripts"
Cohesion: 0.05
Nodes (42): scripts, db:create, db:diff, db:migrate, db:migrate:dry, db:sql, db:status, dev (+34 more)

### Community 63 - "mapAdapter.js"
Cohesion: 0.16
Nodes (20): FitRoute(), ROUTE_LAYOUT, RouteLayer(), ACCURACY_LAYERS, ACCURACY_MAX_RADIUS_M, accuracyCircleFeatureCollection(), boundsOf(), EMPTY_FEATURE_COLLECTION (+12 more)

### Community 64 - "ref_crypto"
Cohesion: 0.12
Nodes (10): crypto, jwt, normalizeId(), record(), trackingToken(), assert, dbPath, { it } (+2 more)

### Community 65 - "messenger.controller.js"
Cohesion: 0.16
Nodes (15): deleteOne(), getMembers(), idParam(), patchUpdate(), getcontactsUserId(), getfriendsRequests(), getfriendsStatus(), getmessagesUserIdContactId() (+7 more)

### Community 66 - "app/config/env.js"
Cohesion: 0.17
Nodes (13): ENV_ERROR, GOOGLE_CLIENT_ID, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, useLogin(), Login() (+5 more)

### Community 67 - "Onboarding.jsx"
Cohesion: 0.10
Nodes (32): ActivityDetail(), SleepNote(), ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS, FOCUSES, humanizeOption(), PACES (+24 more)

### Community 68 - "allergies.service.js"
Cohesion: 0.29
Nodes (11): ALLERGEN_GROUPS, attachMatches(), escapeRegExp(), getAllergies(), groupIndex(), matchAllergies(), norm(), sanitizeList() (+3 more)

### Community 69 - "planEngine.js"
Cohesion: 0.12
Nodes (22): summarizeYears(), yearlySummary(), BMI_CLASSES, classifyBmi(), healthyWeightRange(), parseSleepHours(), sleepGuidance(), ACTIVITY_FACTORS (+14 more)

### Community 70 - "taskNotifications.js"
Cohesion: 0.27
Nodes (10): activityMessage(), fmtKcal(), fmtMinutes(), mealMessage(), MEASURE_LABELS, measurementMessage(), plural(), round1() (+2 more)

### Community 71 - "admin.service.js"
Cohesion: 0.20
Nodes (12): assertMutableAdmin(), changeUserRole(), deleteCommunityPost(), deleteUser(), forceSignout(), _getTargetUser(), getUserDetail(), ROLES (+4 more)

### Community 73 - "Vitalis"
Cohesion: 0.14
Nodes (13): Docs, Environment, Features, Frontend, License, Prerequisites, Scripts, Setup — backend (+5 more)

### Community 74 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowJs, checkJs, lib, maxNodeModuleJsDepth, module, moduleResolution, resolveJsonModule (+6 more)

### Community 75 - "generate-email-assets.js"
Cohesion: 0.20
Nodes (11): sharp@^0.35.5, COLORS, fs, GLYPHS, LOGO_SRC, main(), OUT_DIR, path (+3 more)

### Community 76 - "Topbar.jsx"
Cohesion: 0.13
Nodes (29): AccountPageShell(), PageHeader(), NotificationOverlay(), FAQS, HelpSupport(), URL_FILTERS, NotificationCard(), NotificationEmpty() (+21 more)

### Community 77 - "useAuth"
Cohesion: 0.12
Nodes (29): AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES, isDismissed() (+21 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.17
Nodes (20): activityFacts(), claim(), firstName(), getPrefs(), isMissingSchema(), notify(), reminderHistory(), runOnce() (+12 more)

### Community 79 - "messenger.service.js"
Cohesion: 0.14
Nodes (6): createMessage(), FRIEND_STATUSES, getMessagesBetween(), toWireMessage(), assert, { describe, it }

### Community 80 - "prismaUrl.js"
Cohesion: 0.15
Nodes (12): args, path, t, create(), { PrismaClient }, buildDatabaseUrl(), crypto, envInt() (+4 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.13
Nodes (22): getFoodCatalog(), searchFoodCatalog(), CATEGORIES, dailyLimits(), describeFood(), foodTraits(), FRIED, goalFit() (+14 more)

### Community 82 - "routePaths.test.js"
Cohesion: 0.15
Nodes (12): LANDING_MODULES, ACTIVE_NAV_KEY, MAIN_NAV, MOBILE_MAIN_NAV, MOBILE_MORE_NAV, NAV_GROUPS, NAV_ITEMS, SIDEBAR_BOTTOM_NAV (+4 more)

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (19): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), changeEmail() (+11 more)

### Community 84 - "ref_path"
Cohesion: 0.10
Nodes (15): fs, main(), path, assert, bcrypt, fs, mysql, path (+7 more)

### Community 85 - "ProgressOverviewChart.jsx"
Cohesion: 0.19
Nodes (14): BUCKET_CAPTION, BUCKET_WORD, FALLBACK_PALETTE, fmtAxis(), fmtChange(), fmtNum(), fmtShortDate(), fmtValue() (+6 more)

### Community 86 - "prisma-cli.js"
Cohesion: 0.11
Nodes (15): collect(), { execSync }, files, fs, path, args, bin, cleanArgs (+7 more)

### Community 87 - "errors.js"
Cohesion: 0.10
Nodes (11): getactiveUserId(), applyTargetOverrides(), DEFAULTS, mergeOverrides(), PLAN_NUTRIENTS, ROW_COLUMNS, getProfile(), updatePhone() (+3 more)

### Community 88 - "Explore.jsx"
Cohesion: 0.26
Nodes (10): EXPLORE_FILTERS, TAB_FILTER_PARAMS, CATEGORIES, DURATION_OPTIONS, FOCUS_OPTIONS, formatExerciseDetail(), formatSeconds(), INTENSITY_OPTIONS (+2 more)

### Community 89 - "account-validation.test.js"
Cohesion: 0.19
Nodes (6): ageOn(), checkDob(), assert, { describe, it }, NOW, { z }

### Community 90 - "settings.routes.js"
Cohesion: 0.14
Nodes (8): express, router, ALLOWED_THEMES, ALLOWED_UNITS, DEFAULTS, putSettingsSchema, assert, { describe, it }

### Community 91 - "password-policy.test.js"
Cohesion: 0.14
Nodes (14): postresetPassword(), bcrypt, checkPassword(), COMMON, isWeakPassword(), messageFor(), needsRehash(), normalizeForCommon() (+6 more)

### Community 92 - "apiClient.js"
Cohesion: 0.12
Nodes (29): useWorkoutSession(), BodyMeasurementsPanel(), EMPTY(), FIELDS, todayKey(), WeightSummary(), apiAnalyzeFoodImage(), apiDeleteFoodLog() (+21 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.14
Nodes (19): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+11 more)

### Community 94 - "energy.service.js"
Cohesion: 0.18
Nodes (21): activityKcal(), addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), queryWithLocalDate(), workoutKcal(), creditedKcal() (+13 more)

### Community 95 - "sms.service.js"
Cohesion: 0.27
Nodes (11): getSmsStats(), getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId() (+3 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "accessGroups.service.js"
Cohesion: 0.17
Nodes (23): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), makeCode() (+15 more)

### Community 98 - "security.controller.js"
Cohesion: 0.17
Nodes (7): get(), logUserSession(), ensureDeviceCookie(), getDeviceId(), { randomUUID }, assert, { test }

### Community 99 - "fuzzy-name.test.js"
Cohesion: 0.30
Nodes (12): searchUsers(), allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore() (+4 more)

### Community 100 - "workoutLogs.service.js"
Cohesion: 0.18
Nodes (14): attachSetSummary(), cleanExerciseName(), cleanWorkoutType(), createManualWorkout(), endWorkout(), listWorkouts(), listWorkoutsPage(), recordCalories() (+6 more)

### Community 101 - "HistoryTab.jsx"
Cohesion: 0.23
Nodes (18): ActivityCard(), formatActivityDate(), HistorySkeleton(), HistoryTab(), KudosButton(), RouteThumbnail(), RunSummaryOverlay(), activityTitle() (+10 more)

### Community 102 - "run-tests.js"
Cohesion: 0.19
Nodes (14): allTestFiles(), BACKEND, childEnv(), fs, globToRegExp(), JEST_BIN, main(), parseArgs() (+6 more)

### Community 103 - "MessengerPanel.jsx"
Cohesion: 0.09
Nodes (34): ErrorState(), FullPageLoader(), LoadingState(), BrandLoader(), SIZES, AdminRoute(), Avatar(), CommunityFeed() (+26 more)

### Community 104 - "config/db.js"
Cohesion: 0.15
Nodes (5): isLocalHost, mysql, pool, sslFlag, getDailyStats()

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "useAuth.jsx"
Cohesion: 0.11
Nodes (22): BottomNav(), normalize(), CameraOffPlaceholder(), CoachFeedbackOverlay(), BONES, isFaceLandmark(), PoseSkeletonOverlay(), PoseStatusBadge() (+14 more)

### Community 107 - "task-notifications-wiring.test.js"
Cohesion: 0.18
Nodes (10): assert, { describe, it, before, beforeEach }, fakeConn, fakeDb, ok, path, sent, src() (+2 more)

### Community 108 - "frontend/.prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, jsxSingleQuote, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 109 - "bmi.js"
Cohesion: 0.32
Nodes (10): BmiInsight(), TONE, YearlyBmi(), BMI_CLASSES, bmiScalePosition(), calcBmi(), classifyBmi(), distanceToHealthy() (+2 more)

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
Cohesion: 0.11
Nodes (45): AiCoachCard(), CardHead(), DashboardGreeting(), DashboardHero(), EmptyPrompt(), GRID_LINES, IconTile(), MacroFocusCard() (+37 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.16
Nodes (16): createBrevoTransport(), configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage() (+8 more)

### Community 116 - "react"
Cohesion: 0.20
Nodes (14): AccuracyCircle(), GeoJsonLayer(), createMarkerElement(), MapMarker(), RecenterButton(), RecenterMap(), changeOwners(), isMapAlive() (+6 more)

### Community 117 - "validate.js"
Cohesion: 0.10
Nodes (20): assign(), fieldLabel(), friendlyMessage(), SOURCES, toEntries(), validate(), commentLimiter, createPostLimiter (+12 more)

### Community 118 - "Dashboard Redesign — Visual Specification (References A & B)"
Cohesion: 0.29
Nodes (6): Audit baseline (before redesign), Dashboard Redesign — Visual Specification (References A & B), Desktop specification (Reference B), Guardrails for implementation, Mobile specification (Reference A), Reference-to-implementation mapping

### Community 119 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, copy:mediapipe, dev, frames, lint, prebuild, predev (+3 more)

### Community 120 - "Vitalis Frontend"
Cohesion: 0.29
Nodes (6): Conventions, Env, Requirements, Setup, Structure, Vitalis Frontend

### Community 121 - "lib/goalSetup.js"
Cohesion: 0.20
Nodes (11): EQUIPMENT_ICONS, LOCATIONS, MINS_PRESETS, cleanExtraGoals(), EXCLUSION_CATEGORIES, EXPERIENCE_LEVELS, extraGoalBlockReason(), MAX_EXTRA_GOALS (+3 more)

### Community 122 - ".prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 123 - "lib/progression.js"
Cohesion: 0.21
Nodes (18): ChallengeResultCard(), Bar(), ChallengeCard(), LevelsPanel(), Requirement(), UnlockCelebration(), progressionKey(), useProgression() (+10 more)

### Community 124 - "apiGet"
Cohesion: 0.11
Nodes (29): formatTime(), useActivityApi(), EMPTY, round1(), todayKey(), useTodayMeals(), macroCoachMessage(), CameraScanner() (+21 more)

### Community 125 - "cookies.js"
Cohesion: 0.24
Nodes (8): postDeactivate(), baseCookieOptions(), getClearCookieOptions(), getCookieOptions(), isPlainHttpLoopback(), isSecureRequest(), assert, { test }

### Community 127 - "notification.controller.js"
Cohesion: 0.30
Nodes (10): addClient(), broadcast(), broadcastEvent(), clientCount(), clients, post(), putIdRead(), putreadAllUserId() (+2 more)

### Community 128 - "ActivityMap.jsx"
Cohesion: 0.16
Nodes (17): DOT, GpsBadge(), LABELS, LocationNotice(), MapZoomControls(), RouteReplay(), RunAnalysisOverlay(), RunControls() (+9 more)

### Community 129 - "email-verification.test.js"
Cohesion: 0.17
Nodes (6): assert, { it }, jwt, queries, tokens, welcome

### Community 130 - "Conventions"
Cohesion: 0.18
Nodes (9): logout(), Build, Conventions, Frontend Architecture — Vitalis, Principles, Related, State, Structure (+1 more)

### Community 132 - "lib/fuzzyName.js"
Cohesion: 0.42
Nodes (9): allowedTypos(), editDistance(), isTightSubsequence(), normalize(), rankByName(), scoreName(), tokenScore(), names() (+1 more)

### Community 134 - "error-codes.test.js"
Cohesion: 0.25
Nodes (6): ERROR_CODES, assert, { describe, it }, fs, path, walk()

### Community 135 - "useProfileWarnings.js"
Cohesion: 0.36
Nodes (5): _cache, getCached(), setCached(), useProfileWarnings(), collectProfileIssues()

### Community 137 - "validation-middleware.test.js"
Cohesion: 0.29
Nodes (6): app(), assert, { describe, it }, express, reached, request

### Community 138 - "RightPanel.jsx"
Cohesion: 0.43
Nodes (4): NeuralStatusCard(), RightPanel(), SessionLog(), SessionLogRow()

### Community 139 - "clientDateFromQuery"
Cohesion: 0.17
Nodes (12): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), dayKeys() (+4 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.06
Nodes (40): aiQuota(), aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter() (+32 more)

### Community 141 - "meal-notification.test.js"
Cohesion: 0.16
Nodes (14): adobo, adoboMeal, assert, { describe, it, before, beforeEach }, fakeDb, path, res(), save() (+6 more)

### Community 142 - "push.service.js"
Cohesion: 0.18
Nodes (19): ALLOWED_HOST_SUFFIXES, allowedSuffixes(), countActive(), crypto, endpointHash(), hasSubscription(), isAllowedEndpoint(), isConfigured() (+11 more)

### Community 143 - "Preferences.jsx"
Cohesion: 0.19
Nodes (13): ThemeToggle(), VARIANTS, hourLabel(), ReminderSettings(), ROWS, clampStepGoal(), GOAL_PRESETS, Preferences() (+5 more)

### Community 144 - "migrations.test.js"
Cohesion: 0.24
Nodes (8): assert, { describe, it }, dir, fs, init(), path, read(), seeds()

### Community 145 - "auth-revocation.test.js"
Cohesion: 0.20
Nodes (10): signSession(), verifySession(), getme(), postlogout(), assert, authedReq(), dbPath, { describe, it } (+2 more)

### Community 146 - "plans-personal.test.js"
Cohesion: 0.17
Nodes (8): assert, dbPath, { describe, it, beforeEach }, executed, fakeDb, mockRes(), res, queue

### Community 147 - "public.service.js"
Cohesion: 0.24
Nodes (7): cache, crypto, getLandingStats(), recordVisit(), safeActiveUserCount(), safeCount(), safeManualLogPct()

### Community 148 - "build-database-sql.js"
Cohesion: 0.21
Nodes (12): addMissingColumns(), addMissingForeignKeys(), conn, DEMO, dump(), esc(), { execFileSync }, fs (+4 more)

### Community 149 - "trainingInsights.service.js"
Cohesion: 0.38
Nodes (4): assertMode(), buildTips(), collectStats(), getInsights()

### Community 150 - "notificationMaintenance.js"
Cohesion: 0.48
Nodes (5): days(), purge(), runOnce(), start(), tick()

### Community 151 - "apiPost"
Cohesion: 0.11
Nodes (26): useToast(), CoachCard(), optionCopy(), STATUS, GoalDetailSheet(), goalIcon(), useCoachWeek(), AddWorkoutModal() (+18 more)

### Community 152 - "pushNotifications.js"
Cohesion: 0.41
Nodes (12): usePushSubscription(), detachPushForLogout(), disablePush(), enablePush(), getCurrentSubscription(), getPermission(), getPushConfig(), getRegistration() (+4 more)

### Community 153 - "tsconfig.typecheck.json"
Cohesion: 0.29
Nodes (6): compilerOptions, noEmit, exclude, extends, include, ./jsconfig.json

### Community 155 - "security.test.js"
Cohesion: 0.38
Nodes (5): app, request, assertNoSensitiveFields(), assertNoStackTrace(), SENSITIVE_KEYS

### Community 156 - "streaks.test.js"
Cohesion: 0.29
Nodes (5): assert, dbPath, { describe, it, beforeEach }, fakeDb, scenario

### Community 157 - "Database Migrations — Vitalis (Prisma Migrate)"
Cohesion: 0.25
Nodes (7): Adding a migration, Caveat — what Prisma's schema cannot express, Database Migrations — Vitalis (Prisma Migrate), Everyday commands (from `backend/`), Fresh DB vs existing DB, Legacy table, Verification

### Community 158 - "devDependencies"
Cohesion: 0.25
Nodes (8): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, typescript@^5.9.3, @types/node, jest, typescript

### Community 159 - "VitalisMap.jsx"
Cohesion: 0.43
Nodes (6): FALLBACK_CENTER, VitalisMap(), markMapRemoved(), VitalisMapContext, carryOverVitalisLayers(), mapStyleUrl()

### Community 160 - "ScanResult.jsx"
Cohesion: 0.06
Nodes (65): resolveAssetUrl(), Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips() (+57 more)

### Community 162 - "useUrlFilters"
Cohesion: 0.27
Nodes (11): normalize(), readAdminFilters(), writeAdminFilters(), fromSlug(), readFilters(), toSlug(), writeFilters(), change() (+3 more)

### Community 163 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 167 - "workoutGuide.js"
Cohesion: 0.11
Nodes (31): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), ExerciseChoiceModal(), MobileWorkoutPills(), PICKER_OPTIONS, CardArt(), CHOOSER_FILTERS (+23 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.35
Nodes (11): RoutineCard(), RoutinePlayer(), PlanDayRoutine(), useDayRoutine(), buildSteps(), currentSide(), formatDose(), formatSeconds() (+3 more)

### Community 169 - "Icon"
Cohesion: 0.13
Nodes (27): Icon(), ICONS, NotificationProvider(), Toast(), ToastContainer(), CameraToggleButton(), SessionBottomBar(), SessionHeader() (+19 more)

### Community 171 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.15
Nodes (11): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC, assert (+3 more)

### Community 173 - "socketHandler.js"
Cohesion: 0.47
Nodes (4): getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies()

### Community 174 - "reminderRules.js"
Cohesion: 0.16
Nodes (7): KIND_LABELS, DEFAULT_PREFS, dueReminders(), isQuietHour(), KINDS, nextVariant(), PREF_KEYS

### Community 175 - "generate-vapid-keys.js"
Cohesion: 0.40
Nodes (4): web-push@^4.0.0, keys, webpush, web-push

### Community 177 - "src/config/env.js"
Cohesion: 0.50
Nodes (3): _jwt, missing, required

### Community 180 - "notification.service.js"
Cohesion: 0.17
Nodes (7): createNotification(), hasExtras(), insertExtended(), insertIdOf(), TYPES, assert, { describe, it, afterEach }

### Community 181 - "StatsTab.jsx"
Cohesion: 0.27
Nodes (8): COARSE_ACCURACY_M, COARSE_COPY, COPY, formatBestDate(), LoadingState(), ProgressArt(), StatCard(), StatsTab()

### Community 183 - "StatsPanel.jsx"
Cohesion: 0.70
Nodes (4): paceToSeconds(), SplitRows(), StatsPanel(), StatusPill()

### Community 184 - "notificationPrefs.service.js"
Cohesion: 0.36
Nodes (9): DEFAULTS, FLAG_KEYS, getPrefs(), isMissingSchema(), isQuietNow(), localMinutes(), savePrefs(), shape() (+1 more)

### Community 189 - "Notifications and Web Push"
Cohesion: 0.22
Nodes (8): Adding a notification type, Endpoints (all authenticated, all act only on `req.user.id`), Flow, Migration (not applied automatically by me), Notification matrix, Notifications and Web Push, Platform notes (not verified on physical devices), Setup

### Community 192 - "pushNotification.controller.js"
Cohesion: 0.22
Nodes (3): sendTest(), subscribe(), dispatch()

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1468 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `useAuth` to `ActivityMap.jsx`, `Register.jsx`, `Log.jsx`, `Landing.jsx`, `ExerciseBriefing.jsx`, `main.jsx`, `AppRoutes.jsx`, `Preferences.jsx`, `ForgotPassword.jsx`, `apiPost`, `Profile.jsx`, `frontend/package.json`, `useUrlFilters`, `react`, `workoutGuide.js`, `AdminOverview.jsx`, `Topbar.jsx`, `DayTracker.jsx`, `Plans.jsx`, `app/config/env.js`, `Onboarding.jsx`, `Topbar.jsx`, `routePaths.test.js`, `MessengerPanel.jsx`, `useAuth.jsx`, `Dashboard.jsx`, `lib/progression.js`, `apiGet`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `validation-schemas.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06456456456456457 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `ActivityMap.jsx`, `Register.jsx`, `Log.jsx`, `useProfileWarnings.js`, `RightPanel.jsx`, `Landing.jsx`, `ExerciseBriefing.jsx`, `main.jsx`, `AppRoutes.jsx`, `useAuth.jsx`, `Preferences.jsx`, `apiPost`, `ForgotPassword.jsx`, `pushNotifications.js`, `Profile.jsx`, `frontend/package.json`, `VitalisMap.jsx`, `ScanResult.jsx`, `useUrlFilters`, `workoutGuide.js`, `RoutinePlayer.jsx`, `Icon`, `AdminOverview.jsx`, `Topbar.jsx`, `DayTracker.jsx`, `Plans.jsx`, `StreakJourney.jsx`, `StatsTab.jsx`, `StatsPanel.jsx`, `goalSelection.js`, `mapAdapter.js`, `app/config/env.js`, `Onboarding.jsx`, `Topbar.jsx`, `useAuth`, `ProgressOverviewChart.jsx`, `Explore.jsx`, `apiClient.js`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `useAuth.jsx`, `bmi.js`, `geo.js`, `Dashboard.jsx`, `react`, `lib/goalSetup.js`, `lib/progression.js`, `apiGet`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `Register.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09898989898989899 - nodes in this community are weakly interconnected._
- **Why does `AppError` connect `accessGroups.service.js` to `clientDateFromQuery`, `push.service.js`, `progress.service.js`, `auth.service.js`, `trainingInsights.service.js`, `foodLogs.service.js`, `AppError`, `forgotpassword.service.js`, `progression.service.js`, `goals.service.js`, `plans.controller.js`, `upload.js`, `callGeminiWithFallback`, `routes/index.js`, `app.js`, `phoneVerification.service.js`, `notificationPrefs.service.js`, `trainingPrefs.service.js`, `pushNotification.controller.js`, `messenger.controller.js`, `admin.service.js`, `reminder.service.js`, `messenger.service.js`, `email.service.js`, `errors.js`, `workoutLogs.service.js`, `validate.js`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._