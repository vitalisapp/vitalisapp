# Graph Report - vitalisapp  (2026-12-07)

## Corpus Check
- 972 files · ~1,275,202 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .css 25, (none) 3, .example 2)

## Summary
- 4638 nodes · 11358 edges · 206 communities (191 shown, 15 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 985 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ab38444f`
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
- push-notifications.test.js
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
- requireMember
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
- ai-privacy.test.js
- messenger.controller.js
- repositories-workouts.test.js
- app/config/env.js
- allergies.service.js
- planEngine.js
- taskNotifications.js
- auth-revocation.test.js
- tabTitle.js
- Vitalis
- compilerOptions
- generate-email-assets.js
- prisma.js
- notification.controller.js
- reminder.service.js
- messenger.service.js
- ref_path
- food-traits.test.js
- ForgotPasswordModal.jsx
- email.service.js
- build-database-sql.js
- ActivityMap/components/index.js
- endpoint-inventory.test.js
- errors.js
- progressInsights.js
- ExerciseBriefing.jsx
- settings.routes.js
- password-policy.test.js
- Notifications.jsx
- goal-personalization.test.js
- energy.service.js
- sms.service.js
- generate-endpoint-manifest.js
- accessGroups.service.js
- security.controller.js
- geo.js
- workoutLogs.service.js
- HistoryTab.jsx
- run-tests.js
- MessengerPanel.jsx
- Register.jsx
- controllers/README.md
- CameraWorkout.jsx
- task-notifications-wiring.test.js
- frontend/.prettierrc.json
- useMiddleware.jsx
- react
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
- Dashboard.jsx
- NotificationRepo.js
- reminderScheduler.js
- useToastStore
- apiPost
- useVitalisMap.js
- 13 — Defense Readiness Report (updated 2026-12-07)
- usePoseEngine.js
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
- password-login-compat.test.js
- email-verification.test.js
- useGeoLocation.js
- public.service.js
- check-syntax.js
- sms-verification.test.js
- MapMarker.jsx
- ActivityMap.jsx
- ProgressOverviewChart.jsx
- tsconfig.typecheck.json
- vercel.json
- devDependencies
- buildSampleDataset
- Database Migrations — Vitalis (Prisma Migrate)
- fuzzy-name.test.js
- plans-personal.test.js
- Seed questions (from static analysis so far)
- filipino/README.md
- profile.service.js
- email-delivery.test.js
- workoutGuide.js
- RoutinePlayer.jsx
- validation-middleware.test.js
- goalProfile.test.js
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
- plan-exercise-guides.test.js
- validate.js
- utils/nutrition.js
- Explore.jsx
- 03 — Functional Test Results
- 06 — AI and Camera/Pose Audit (Static + test plan)
- generate-vapid-keys.js
- Notifications and Web Push
- res
- getGroq
- migrations.test.js
- socketHandler.js
- brevo-transport.test.js
- repositories-workouts.test.js
- goal-date-carry.test.js
- 08 — Database Integrity and ACID (Analysis plan)
- reminder-rules.test.js
- 09 — UI/UX and Performance (Checklist)
- 10 — PWA, Notifications, Reliability (Checklist)
- unit/health.test.js
- css-custom-properties.d.ts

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
- `Q3` --references--> `verifyUser()`  [INFERRED]
  QA_AUDIT/11_PANELIST_QUESTIONS_AND_ANSWERS.md → backend/src/middleware/verifyUser.js
- `Camera & pose estimation (from repo signals)` --references--> `CameraWorkout()`  [INFERRED]
  QA_AUDIT/06_AI_AND_CAMERA_AUDIT.md → frontend/src/features/user/CameraWorkout/pages/CameraWorkout.jsx
- `7) Notable route groups (non-exhaustive, from `routes/index.js`)` --references--> `requireMember()`  [INFERRED]
  QA_AUDIT/02_SYSTEM_INVENTORY.md → backend/src/middleware/verifyUser.js
- `Observations (confirmed from code)` --references--> `requireMember()`  [INFERRED]
  QA_AUDIT/04_BUSINESS_LOGIC_AND_EDGE_CASES.md → backend/src/middleware/verifyUser.js

## Import Cycles
- None detected.

## Communities (206 total, 15 thin omitted)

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
Cohesion: 0.07
Nodes (48): analyzeFoodImage(), analyzeWithGeminiVision(), analyzeWithGroqVision(), analyzeWithOpenRouterVision(), ANCHOR_DB, anchorExpected(), backoffSleep(), BREADED_FOOD_KEYWORDS (+40 more)

### Community 5 - "backend/tests/unit/progression.test.js"
Cohesion: 0.09
Nodes (20): getPlansForUser(), activeWeeks(), avg(), evaluate(), INTENSITY_LEVEL, LEVELS, requiredLevelForPlan(), requirementsFor() (+12 more)

### Community 6 - "Log.jsx"
Cohesion: 0.08
Nodes (46): YearlyBmi(), downloadTextFile(), ExportTab(), fmtShortDate(), POSES, poseTitle(), ProgressPhotosTab(), RatingStars() (+38 more)

### Community 7 - "auth-api.test.js"
Cohesion: 0.11
Nodes (31): app, bcrypt, jwt, registered, request, app, request, app (+23 more)

### Community 8 - "backend/package.json"
Cohesion: 0.05
Nodes (50): author, dependencies, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.6, dotenv@^17.4.0, express@^5.2.1, express-rate-limit@^7.4.1 (+42 more)

### Community 9 - "warmupRecommender.js"
Cohesion: 0.12
Nodes (23): EXCLUSION_CATEGORIES, COOLDOWN_MOVES, WARMUP_MOVES, CONFIG, dayRegions(), dose(), EXCLUSION_KEYS, firstStrengthExercise() (+15 more)

### Community 10 - "Landing.jsx"
Cohesion: 0.13
Nodes (33): clearInstallEvent(), detectInstallPlatform(), getInstallEvent(), subscribers, subscribeToInstall(), Brand(), DownloadPhoneSet(), DownloadPhoneStatus() (+25 more)

### Community 11 - "push-notifications.test.js"
Cohesion: 0.29
Nodes (3): assert, { describe, it, afterEach, beforeEach }, realRepos

### Community 12 - "ActivityLogRepo.js"
Cohesion: 0.13
Nodes (21): aggregateForUser(), deleteOwned(), DETAIL, findById(), findOwnedBasic(), findOwnedDetail(), insert(), listBurnRows() (+13 more)

### Community 13 - "main.jsx"
Cohesion: 0.15
Nodes (12): @fontsource/manrope@^5.2.8, material-symbols@^0.44.0, installGlobalButtonLoading(), installChunkErrorRecovery(), isChunkLoadError(), lazyWithReload(), reloadForNewBuild(), installServiceWorkerUpdate() (+4 more)

### Community 14 - "client"
Cohesion: 0.10
Nodes (28): add(), countForActivity(), exists(), givenBy(), remove(), findStatus(), recordStatus(), client() (+20 more)

### Community 15 - "AppRoutes.jsx"
Cohesion: 0.10
Nodes (34): AccessRedirect, ActivityMap, AdminAccess, AdminAiUsage, AdminAudit, AdminContent, AdminMonitoring, AdminOverview (+26 more)

### Community 16 - "react-router-dom"
Cohesion: 0.11
Nodes (24): AccountPageShell(), PageHeader(), ThemeToggle(), VARIANTS, ThemeContext, Community(), SECTIONS, SectionTabs() (+16 more)

### Community 17 - "progress.service.js"
Cohesion: 0.10
Nodes (30): computeBmi(), activeMinutesExpr(), analyzePhoto(), assembleOverview(), buildDiary(), buildExportCsv(), cadenceLabel(), CADENCES (+22 more)

### Community 18 - "auth.controller.js"
Cohesion: 0.16
Nodes (12): getverifyEmail(), jwt, loginIpLimiter, notifyNewDevice(), postchangePassword(), postgoogleLogin(), postlogin(), postregister() (+4 more)

### Community 19 - "auth.service.js"
Cohesion: 0.11
Nodes (29): bcrypt, checkRateLimit(), clearAttempts(), createVerificationToken(), crypto, deactivateAccount(), fetchGooglePicture(), getMe() (+21 more)

### Community 20 - "vite.config.js"
Cohesion: 0.11
Nodes (15): @tailwindcss/vite@^4.2.2, browserslist@^4.29.6, lightningcss@^1.33.0, vite@^8.0.1, vite-plugin-pwa@^1.3.0, @vitejs/plugin-react@^6.0.1, CSS_TARGETS, __dirname (+7 more)

### Community 21 - "ai.service.js"
Cohesion: 0.13
Nodes (23): callGeminiWithFallback(), getGroqTextModel(), safeParseAI(), WORKOUT_TYPES, aiSummary(), buildNutritionSection(), buildProjection(), buildRuleSummary() (+15 more)

### Community 22 - "foodLogs.service.js"
Cohesion: 0.07
Nodes (19): stripDataUriPrefix(), buildFoodDensityPrompt(), isMissingTable(), analysisCache, analyzeAndClamp(), analyzeImage(), clampReference(), clampReview() (+11 more)

### Community 23 - "VerifyPhone.jsx"
Cohesion: 0.23
Nodes (13): VerificationLayout(), VerifyEmail(), VerifyPhone(), postVerifyRoute(), formatPhMobile(), isValidPhMobile(), livePhoneError(), maskPhMobile() (+5 more)

### Community 24 - "AppError"
Cohesion: 0.10
Nodes (33): ADJUST_NOTES, adjustLinkedPlan(), autoCreateFromGoal(), canSeePlan(), completeProgress(), createPersonalPlan(), deletePersonalPlan(), enroll() (+25 more)

### Community 25 - "devDependencies"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, @types/node@^26.6.5, @types/react@^19.2.14 (+9 more)

### Community 26 - "Profile.jsx"
Cohesion: 0.06
Nodes (62): FeedbackModal(), LogActivityModal(), Button(), ConfirmDialog(), Input(), Modal(), SIZES, WarningBadge() (+54 more)

### Community 27 - "project.yml"
Cohesion: 0.08
Nodes (25): activation_command, activation_command_timeout, added_modes, agent_interface, default_modes, encoding, excluded_apis, excluded_tools (+17 more)

### Community 28 - "frontend/package.json"
Cohesion: 0.06
Nodes (42): browserslist, dependencies, @bryllim/workout-guide@^1.0.0, chart.js@^4.5.1, @fontsource/bebas-neue@^5.3.0, @fontsource/dm-sans@^5.3.0, @fontsource/inter@^5.2.8, @fontsource/playfair-display@^5.3.0 (+34 more)

### Community 29 - "forgotpassword.service.js"
Cohesion: 0.21
Nodes (13): changePassword(), sendPasswordResetOtpEmail(), checkOtpLock(), clearOtpFailures(), crypto, normEmail(), otpFailures, recordOtpFailure() (+5 more)

### Community 30 - "progressOverview.js"
Cohesion: 0.18
Nodes (22): addDays(), aggregateOverview(), buildBuckets(), chooseBucket(), diffDays(), endOfMonthISO(), findBucket(), fmtShort() (+14 more)

### Community 31 - "ref_node_assert"
Cohesion: 0.06
Nodes (24): assert, { describe, it }, assert, { describe, it }, plan, assert, { test }, assert (+16 more)

### Community 32 - "progression.service.js"
Cohesion: 0.13
Nodes (16): BY_KEY, CHALLENGES, getChallenge(), assertCanStartPlan(), challengeView(), collectStats(), completeChallenge(), computeLevel() (+8 more)

### Community 33 - "coachEngine.js"
Cohesion: 0.16
Nodes (16): bcrypt, { createHash }, addDays(), buildWeek(), cleanTitle(), isoLocal(), parseIso(), proposeAdjust() (+8 more)

### Community 34 - "goals.service.js"
Cohesion: 0.15
Nodes (18): ACTIVITY_ALIASES, ACTIVITY_LEVELS, carriedBody(), computeProgress(), createGoal(), getActiveGoalRow(), getLatestBmiWeight(), GOAL_TYPES (+10 more)

### Community 35 - "activity.service.js"
Cohesion: 0.15
Nodes (16): downsampleRoute(), getActivityById(), getAllForUser(), getDetail(), getStats(), isPlausibleActivity(), paceFor(), resolveCalories() (+8 more)

### Community 36 - "filipinoDishes.js"
Cohesion: 0.16
Nodes (22): DIR, evaluate(), fs, main(), parse(), path, cleanName(), normalizedConfidence() (+14 more)

### Community 37 - "plans.controller.js"
Cohesion: 0.23
Nodes (11): deletePlanId(), getcontentPlanId(), getDayRoutine(), patchPlanId(), postActivate(), postAdjust(), postAutoFromGoal(), postCreate() (+3 more)

### Community 38 - "requireMember"
Cohesion: 0.09
Nodes (21): requireAdmin(), requireMember(), 01 — Executive Summary (Draft), Audit context, Deliverables produced in this audit folder, Early risk signals observed (evidence-based), High-level technology stack (from repo), Scoring (0–10) — preliminary, NOT final (+13 more)

### Community 39 - "adminMonitoring.service.js"
Cohesion: 0.07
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
Cohesion: 0.06
Nodes (64): resolveAssetUrl(), Spinner(), CatalogNameField(), FIT_LABEL, fmt(), FoodInfoCard(), FoodThumb(), TraitChips() (+56 more)

### Community 44 - "workoutRecommender.js"
Cohesion: 0.08
Nodes (25): EXERCISES, norm(), PLAN_GUIDES, planExerciseGuides(), getExerciseGuide(), availableEquipment(), BASE_DAYS, cleanList() (+17 more)

### Community 45 - "routes/index.js"
Cohesion: 0.07
Nodes (45): authenticate(), clearSessionCookie(), jwt, requireRole(), verifyUser(), withAuthenticatedUser(), express, router (+37 more)

### Community 46 - "createNotificationSound"
Cohesion: 0.11
Nodes (28): createNotificationSound(), announceUnread(), arm(), disarm(), dispose(), drain(), enqueue(), flushQueue() (+20 more)

### Community 47 - "AdminOverview.jsx"
Cohesion: 0.05
Nodes (112): Badge(), ConfirmDialog(), Kpi(), MiniStat(), PageHero(), Pager(), Panel(), SearchField() (+104 more)

### Community 48 - "DayTracker.jsx"
Cohesion: 0.14
Nodes (25): getAllGuideExercises(), DayTracker(), mapPlanSchedule(), WEEKDAY_LETTERS, ExerciseFrame(), ExerciseGuideModal(), LEVEL, load() (+17 more)

### Community 49 - "useAuth"
Cohesion: 0.07
Nodes (49): GOOGLE_CLIENT_ID, AppMobileTitle(), AppQuickJump(), AppTextLink(), AppTopbarLeft(), getPageTitle(), QUICK_LINKS, TITLES (+41 more)

### Community 50 - "piece-count.test.js"
Cohesion: 0.24
Nodes (9): findStatedCount(), reconcilePieceCount(), replaceCount(), SCALED_FIELDS, scaleTotals(), totalsBasis(), validCount(), assert (+1 more)

### Community 51 - "WorkoutLogRepo.js"
Cohesion: 0.06
Nodes (52): caloriesToday(), countForUser(), countOnDay(), deleteOwned(), distinctDaysAfter(), insert(), latestDay(), listPage() (+44 more)

### Community 52 - "app.js"
Cohesion: 0.10
Nodes (20): app, http, io, { Server }, cookieParser, cors, createApp(), express (+12 more)

### Community 53 - "phoneVerification.service.js"
Cohesion: 0.23
Nodes (12): cleanStr(), putupdate(), buildMessage(), crypto, hashValue(), safeEqualHex(), secondsUntil(), sendCode() (+4 more)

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

### Community 58 - "_helpers.js"
Cohesion: 0.09
Nodes (28): findBest(), listWithoutCalories(), listImageState(), saveImage(), search(), findByName(), saveEstimate(), compat() (+20 more)

### Community 59 - "common.schema.js"
Cohesion: 0.04
Nodes (71): CATEGORIES, ALLOWED, editSchema, idParams, nullableNumber(), saveSchema, accessCode, changeEmail (+63 more)

### Community 60 - "trainingPrefs.service.js"
Cohesion: 0.22
Nodes (13): cleanEquipment(), cleanPreferredDays(), cleanStringList(), DAY_NAMES, EQUIPMENT_OPTIONS, equipmentMatchesCatalog(), get(), LOCATION_OPTIONS (+5 more)

### Community 61 - "copy-plan-frames.mjs"
Cohesion: 0.08
Nodes (18): LANDING_MODULES, files, out, outRoot, root, SKIP, src, { version } (+10 more)

### Community 62 - "scripts"
Cohesion: 0.05
Nodes (42): scripts, db:create, db:diff, db:migrate, db:migrate:dry, db:sql, db:status, dev (+34 more)

### Community 63 - "Onboarding.jsx"
Cohesion: 0.08
Nodes (41): ActivityDetail(), BmiInsight(), SleepNote(), TONE, ACTIVITY_LEVELS, EXERCISE_FREQ, EXERCISE_FREQ_LABELS, FOCUSES (+33 more)

### Community 64 - "ai-privacy.test.js"
Cohesion: 0.12
Nodes (13): assert, { describe, it }, end, fs, path, personalize, src, start (+5 more)

### Community 65 - "messenger.controller.js"
Cohesion: 0.15
Nodes (15): deleteOne(), getMembers(), idParam(), patchUpdate(), getcontactsUserId(), getfriendsRequests(), getfriendsStatus(), getmessagesUserIdContactId() (+7 more)

### Community 66 - "repositories-workouts.test.js"
Cohesion: 0.08
Nodes (19): assert, { describe, it, before, after }, stamp, assert, { describe, it, before, after }, stamp, assert, { describe, it, before, after } (+11 more)

### Community 67 - "app/config/env.js"
Cohesion: 0.15
Nodes (8): App(), ENV_ERROR, rawApi, rawSocket, SMS_SENDER_ID, SOCKET_URL, ErrorBoundary, NetworkStatus()

### Community 68 - "allergies.service.js"
Cohesion: 0.29
Nodes (11): ALLERGEN_GROUPS, attachMatches(), escapeRegExp(), getAllergies(), groupIndex(), matchAllergies(), norm(), sanitizeList() (+3 more)

### Community 69 - "planEngine.js"
Cohesion: 0.10
Nodes (23): saveBmi(), summarizeYears(), yearlySummary(), BMI_CLASSES, classifyBmi(), healthyWeightRange(), parseSleepHours(), sleepGuidance() (+15 more)

### Community 70 - "taskNotifications.js"
Cohesion: 0.22
Nodes (12): getRemainingToday(), activityMessage(), fmtKcal(), fmtMinutes(), mealMessage(), MEASURE_LABELS, measurementMessage(), plural() (+4 more)

### Community 71 - "auth-revocation.test.js"
Cohesion: 0.17
Nodes (12): signSession(), verifySession(), getme(), postDeactivate(), postlogout(), getClearCookieOptions(), assert, authedReq() (+4 more)

### Community 72 - "tabTitle.js"
Cohesion: 0.40
Nodes (6): clearAppBadge(), normalizeBadgeCount(), updateAppBadge(), clearTabTitle(), formatTabTitle(), updateTabTitle()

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
Cohesion: 0.15
Nodes (10): t, coerceIds(), intIdCoercion, isIntIdKey(), { PrismaClient }, STRING_ID_COLUMNS, toInt(), assert (+2 more)

### Community 77 - "notification.controller.js"
Cohesion: 0.14
Nodes (24): addClient(), broadcast(), broadcastEvent(), clientCount(), clients, notifyUser(), post(), putIdRead() (+16 more)

### Community 78 - "reminder.service.js"
Cohesion: 0.20
Nodes (18): activityFacts(), claim(), dayDiff(), firstName(), getPrefs(), isMissingSchema(), notify(), reminderHistory() (+10 more)

### Community 79 - "messenger.service.js"
Cohesion: 0.14
Nodes (6): createMessage(), FRIEND_STATUSES, getMessagesBetween(), toWireMessage(), assert, { describe, it }

### Community 80 - "ref_path"
Cohesion: 0.09
Nodes (21): args, path, args, bin, cleanArgs, confirmed, path, prismaArgs (+13 more)

### Community 81 - "food-traits.test.js"
Cohesion: 0.13
Nodes (22): getFoodCatalog(), searchFoodCatalog(), CATEGORIES, dailyLimits(), describeFood(), foodTraits(), FRIED, goalFit() (+14 more)

### Community 82 - "ForgotPasswordModal.jsx"
Cohesion: 0.15
Nodes (21): PasswordChecklist(), ErrorBox(), ForgotPassword(), OtpInput(), post(), StepBar(), STEPS, SubmitBtn() (+13 more)

### Community 83 - "email.service.js"
Cohesion: 0.12
Nodes (18): fromAddress(), fromHeader(), mailConfigured(), nodemailer, settings, transportOptions, post(), changeEmail() (+10 more)

### Community 84 - "build-database-sql.js"
Cohesion: 0.21
Nodes (12): addMissingColumns(), addMissingForeignKeys(), conn, DEMO, dump(), esc(), { execFileSync }, fs (+4 more)

### Community 85 - "ActivityMap/components/index.js"
Cohesion: 0.25
Nodes (8): FitRoute(), DOT, LABELS, RecenterButton(), RecenterMap(), useVitalisMap(), boundsOf(), toLngLat()

### Community 86 - "endpoint-inventory.test.js"
Cohesion: 0.22
Nodes (8): agent(), app, { execFileSync }, fs, manifest, manifestPath, path, request

### Community 87 - "errors.js"
Cohesion: 0.14
Nodes (8): getactiveUserId(), applyTargetOverrides(), DEFAULTS, getTargetOverrides(), mergeOverrides(), PLAN_NUTRIENTS, ROW_COLUMNS, getProfile()

### Community 88 - "progressInsights.js"
Cohesion: 0.24
Nodes (19): addDays(), buildProgressSummary(), buildTimeline(), diffDays(), goalDirection(), isISO(), minutesInsight(), nutritionInsights() (+11 more)

### Community 89 - "ExerciseBriefing.jsx"
Cohesion: 0.23
Nodes (12): ExerciseBriefing(), loadGuide(), METHOD, norm(), briefingFor(), COUNTER_GUIDES, GENERIC_GUIDE, HOLD_GUIDE (+4 more)

### Community 90 - "settings.routes.js"
Cohesion: 0.14
Nodes (8): express, router, ALLOWED_THEMES, ALLOWED_UNITS, DEFAULTS, putSettingsSchema, assert, { describe, it }

### Community 91 - "password-policy.test.js"
Cohesion: 0.14
Nodes (16): postresetPassword(), syncPasswordHealth(), bcrypt, checkPassword(), COMMON, hashPassword(), isWeakPassword(), messageFor() (+8 more)

### Community 92 - "Notifications.jsx"
Cohesion: 0.13
Nodes (28): ErrorState(), BodyMeasurementsPanel(), EMPTY(), FIELDS, todayKey(), WeightSummary(), NotificationCard(), NotificationEmpty() (+20 more)

### Community 93 - "goal-personalization.test.js"
Cohesion: 0.17
Nodes (17): patchActiveUserId(), patchchangeUserId(), postUserId(), enumField(), numOrNull(), validDob(), checkTargetDate(), EXPERIENCE_LEVELS (+9 more)

### Community 94 - "energy.service.js"
Cohesion: 0.12
Nodes (21): activityKcal(), addDaysISO(), getActiveGoalType(), getBurnByDay(), getBurnForDay(), workoutKcal(), getDailyStats(), creditedKcal() (+13 more)

### Community 95 - "sms.service.js"
Cohesion: 0.27
Nodes (11): getSmsStats(), getAccount(), isConfigured(), isMock(), isUnsupportedNetwork(), providerDetail(), readJson(), senderId() (+3 more)

### Community 96 - "generate-endpoint-manifest.js"
Cohesion: 0.13
Nodes (12): APP_ENDPOINTS, endpoints, filesByVar, fs, mounts, OUT, path, payload (+4 more)

### Community 97 - "accessGroups.service.js"
Cohesion: 0.11
Nodes (24): cleanText(), create(), crypto, getById(), isMissingSchema(), KINDS, list(), makeCode() (+16 more)

### Community 98 - "security.controller.js"
Cohesion: 0.18
Nodes (11): get(), logUserSession(), baseCookieOptions(), getCookieOptions(), isPlainHttpLoopback(), isSecureRequest(), ensureDeviceCookie(), getDeviceId() (+3 more)

### Community 99 - "geo.js"
Cohesion: 0.28
Nodes (9): EMPTY_METRICS, useRunTimer(), DEFAULT_GATES, EARTH_RADIUS_M, evaluateFix(), formatPace(), haversineMeters(), isValidCoordinate() (+1 more)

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
Cohesion: 0.07
Nodes (43): Build, Conventions, Frontend Architecture — Vitalis, Principles, Related, State, Structure, EmptyState() (+35 more)

### Community 104 - "Register.jsx"
Cohesion: 0.23
Nodes (13): LegalDocument(), PrivacyPolicyModal(), TermsOfUseModal(), getAccessCode(), readCode(), useAccessInvite(), useRegister(), Field() (+5 more)

### Community 105 - "controllers/README.md"
Cohesion: 0.25
Nodes (7): const authService = require('../services/authService');, // controllers/authController.js, Controllers — keep route handlers thin, Current routes still contain SQL directly (intentional: no logic changed). Move logic here gradually., Each file should export async (req,res,next) functions and call services., Example:, exports.login = async (req,res,next) => { try { const user = await authService.login(req.body); res.json(user);} catch(e){ next(e);} }

### Community 106 - "CameraWorkout.jsx"
Cohesion: 0.15
Nodes (20): CorrectionBanner(), EarlyExitDialog(), ExerciseChoiceModal(), formStatus(), FormStatusPill(), RepProgressRing(), scoreChip(), WorkoutSummary() (+12 more)

### Community 107 - "task-notifications-wiring.test.js"
Cohesion: 0.18
Nodes (10): assert, { describe, it, before, beforeEach }, fakeConn, fakeDb, ok, path, sent, src() (+2 more)

### Community 108 - "frontend/.prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, jsxSingleQuote, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 109 - "useMiddleware.jsx"
Cohesion: 0.25
Nodes (9): FullPageLoader(), LoadingState(), BrandLoader(), SIZES, AdminRoute(), isCacheFresh(), MemberRoute(), ProtectedRoute() (+1 more)

### Community 110 - "react"
Cohesion: 0.07
Nodes (55): formatTime(), useActivityApi(), CheckEmail(), LEVELS, WorkoutFeedbackSheet(), useWorkoutSession(), dayNumber(), fullDateLabel() (+47 more)

### Community 111 - "goalSelection.js"
Cohesion: 0.11
Nodes (32): GoalMultiSelect(), EQUIPMENT_ICONS, LOCATIONS, MINS_PRESETS, CLASH, clashKey(), conflictFor(), describeGoalMix() (+24 more)

### Community 112 - "goal-activity-carry.test.js"
Cohesion: 0.33
Nodes (6): assert, base, change(), dbPath, { describe, it, mock }, mkRes()

### Community 113 - "backend/.prettierrc.json"
Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 114 - "Dashboard.jsx"
Cohesion: 0.10
Nodes (46): AiCoachCard(), CardHead(), DashboardGreeting(), DashboardHero(), EmptyPrompt(), GRID_LINES, IconTile(), MacroFocusCard() (+38 more)

### Community 115 - "foodImage.service.js"
Cohesion: 0.28
Nodes (10): configured(), fetchPhoto(), fillAll(), fillInBackground(), fillOne(), inflight, needsImage(), searchQuery() (+2 more)

### Community 116 - "mapAdapter.js"
Cohesion: 0.19
Nodes (18): AccuracyCircle(), GeoJsonLayer(), ROUTE_LAYOUT, RouteLayer(), ACCURACY_LAYERS, ACCURACY_MAX_RADIUS_M, accuracyCircleFeatureCollection(), EMPTY_FEATURE_COLLECTION (+10 more)

### Community 117 - "FitnessGoalRepo.js"
Cohesion: 0.11
Nodes (19): applyRecalibration(), archiveActive(), DATE_COLUMNS, findActive(), findActiveExperienceLevel(), findActiveGoalType(), findActiveTargets(), findActiveWeightKg() (+11 more)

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

### Community 124 - "Dashboard.jsx"
Cohesion: 0.07
Nodes (43): EMPTY, round1(), todayKey(), useTodayMeals(), EMPTY_LIST, EMPTY_MEALS, EMPTY_STATS, NUTRIENT_META (+35 more)

### Community 125 - "NotificationRepo.js"
Cohesion: 0.08
Nodes (31): ago(), days(), purge(), runOnce(), start(), tick(), deleteBatch(), inTx() (+23 more)

### Community 127 - "useToastStore"
Cohesion: 0.10
Nodes (26): ICONS, NotificationProvider(), Toast(), ToastContainer(), useToast(), Avatar(), CommunityFeed(), PostSkeleton() (+18 more)

### Community 128 - "apiPost"
Cohesion: 0.41
Nodes (12): usePushSubscription(), detachPushForLogout(), disablePush(), enablePush(), getCurrentSubscription(), getPermission(), getPushConfig(), getRegistration() (+4 more)

### Community 129 - "useVitalisMap.js"
Cohesion: 0.24
Nodes (11): FALLBACK_CENTER, VitalisMap(), changeOwners(), markMapRemoved(), owners, removedMaps, tryStyleEdit(), useMapStyleLayer() (+3 more)

### Community 130 - "13 — Defense Readiness Report (updated 2026-12-07)"
Cohesion: 0.15
Nodes (12): 10) Scores (0–10) — unchanged until more evidence, 11) Artifacts, 13 — Defense Readiness Report (updated 2026-12-07), 1) Executive verdict, 2) Quantitative summary (observed so far), 3) Issue counts by severity (from this pass only), 4) Major strengths (evidence-based), 5) Major limitations / risks (+4 more)

### Community 132 - "usePoseEngine.js"
Cohesion: 0.43
Nodes (7): loadFromFirstSource(), loadMediaPipe(), localCopyAvailable(), pickModelComplexity(), POSE_SOURCES, startScriptLoad(), usePoseEngine()

### Community 134 - "error-codes.test.js"
Cohesion: 0.25
Nodes (6): ERROR_CODES, assert, { describe, it }, fs, path, walk()

### Community 135 - "c_users_user_downloads_vitalisapp_backend_src_utils_errors_apperror"
Cohesion: 0.21
Nodes (6): assertMode(), buildTips(), collectStats(), getInsights(), assert, { describe, it }

### Community 137 - "admin.service.js"
Cohesion: 0.11
Nodes (16): isLocalHost, mysql, pool, sslFlag, assertMutableAdmin(), changeUserRole(), deleteCommunityPost(), deleteUser() (+8 more)

### Community 138 - "Icon"
Cohesion: 0.06
Nodes (51): Icon(), GpsBadge(), COARSE_ACCURACY_M, COARSE_COPY, COPY, LocationNotice(), MapZoomControls(), RunAnalysisOverlay() (+43 more)

### Community 139 - "clientDateFromQuery"
Cohesion: 0.12
Nodes (15): addDaysISO(), getDashboard(), getDaySnapshot(), getWeekCalendar(), weekdayIndex(), EMPTY_BURN, logDailyStats(), dayKeys() (+7 more)

### Community 140 - "rateLimits.js"
Cohesion: 0.07
Nodes (39): aiLimiter(), coachLimiter(), feedbackLimiter(), loginLimiter(), logoutLimiter(), makeLimiter(), meLimiter(), messageLimiter() (+31 more)

### Community 141 - "meal-notification.test.js"
Cohesion: 0.12
Nodes (18): adobo, adoboMeal, assert, { describe, it, before, beforeEach }, fakeDb, foodLogRepo, goalRepo, path (+10 more)

### Community 142 - "push.service.js"
Cohesion: 0.09
Nodes (28): subscribe(), isMissingSchema(), DEFAULTS, FLAG_KEYS, getPrefs(), isQuietNow(), localMinutes(), savePrefs() (+20 more)

### Community 143 - "coach.routes.js"
Cohesion: 0.20
Nodes (9): aiQuota(), coachRouteLimiter, express, router, weekLimiter, coachSchema, AI (from repo signals), Audit checklist (must verify) (+1 more)

### Community 144 - "password-login-compat.test.js"
Cohesion: 0.22
Nodes (5): assert, bcrypt, dbPath, { describe, it, beforeEach }, servicePath

### Community 145 - "email-verification.test.js"
Cohesion: 0.17
Nodes (6): assert, { it }, jwt, queries, tokens, welcome

### Community 146 - "useGeoLocation.js"
Cohesion: 0.24
Nodes (8): DEFAULT_MAP_CENTER, statusFromError(), useGeolocation(), createGpsTrack(), deg2rad(), entries, GPS_DIAGNOSTICS_ENABLED, recordGpsFix()

### Community 147 - "public.service.js"
Cohesion: 0.24
Nodes (7): cache, crypto, getLandingStats(), recordVisit(), safeActiveUserCount(), safeCount(), safeManualLogPct()

### Community 148 - "check-syntax.js"
Cohesion: 0.22
Nodes (6): collect(), { execSync }, files, fs, path, migrate()

### Community 149 - "sms-verification.test.js"
Cohesion: 0.25
Nodes (10): assert, createDb(), crypto, dbPath, { describe, it, beforeEach, afterEach }, installDb(), lastCode(), loadService() (+2 more)

### Community 150 - "MapMarker.jsx"
Cohesion: 0.29
Nodes (8): maplibre-gl@^6.19.0, createMarkerElement(), MapMarker(), RouteReplay(), isMapAlive(), REPLAY_DRAWN_LAYERS, REPLAY_GHOST_LAYERS, maplibre-gl

### Community 151 - "ActivityMap.jsx"
Cohesion: 0.14
Nodes (24): API_BASE_URL, AppProviders(), NotificationStreamContext, NotificationStreamProvider(), applyRootTheme(), fetchServerTheme(), persistServerTheme(), resolveEffective() (+16 more)

### Community 152 - "ProgressOverviewChart.jsx"
Cohesion: 0.16
Nodes (16): react-chartjs-2@^5.3.1, BUCKET_CAPTION, BUCKET_WORD, FALLBACK_PALETTE, fmtAxis(), fmtChange(), fmtNum(), fmtShortDate() (+8 more)

### Community 153 - "tsconfig.typecheck.json"
Cohesion: 0.29
Nodes (6): compilerOptions, noEmit, exclude, extends, include, ./jsconfig.json

### Community 155 - "devDependencies"
Cohesion: 0.25
Nodes (8): devDependencies, jest@^30.5.2, supertest@^6.3.4, @types/node@^26.6.4, typescript@^5.9.3, @types/node, jest, typescript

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

### Community 162 - "profile.service.js"
Cohesion: 0.28
Nodes (6): isUniqueViolation(), insertExtended(), claim(), listForUser(), recordBest(), updatePhone()

### Community 163 - "email-delivery.test.js"
Cohesion: 0.12
Nodes (10): crypto, jwt, normalizeId(), record(), trackingToken(), assert, { it }, jwt (+2 more)

### Community 167 - "workoutGuide.js"
Cohesion: 0.11
Nodes (30): DesktopWorkoutSelector(), PICKER_OPTIONS, statusOf(), MobileWorkoutPills(), PICKER_OPTIONS, CardArt(), CHOOSER_FILTERS, CHOOSER_GROUPS (+22 more)

### Community 168 - "RoutinePlayer.jsx"
Cohesion: 0.35
Nodes (11): RoutineCard(), RoutinePlayer(), PlanDayRoutine(), useDayRoutine(), buildSteps(), currentSide(), formatDose(), formatSeconds() (+3 more)

### Community 169 - "validation-middleware.test.js"
Cohesion: 0.14
Nodes (13): errorHandler(), app(), assert, { describe, it }, express, reached, request, 07 — Security Audit (Static + planned dynamic tests) (+5 more)

### Community 171 - "goalProfile.test.js"
Cohesion: 0.31
Nodes (6): getGoalProfile(), GOAL_PROFILES, GOAL_TYPES, assert, BASE, { describe, it }

### Community 172 - "sql-quotes.test.js"
Cohesion: 0.25
Nodes (7): assert, { describe, it }, DOUBLE_QUOTED_LITERAL, fs, jsFiles(), path, SRC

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
Cohesion: 0.15
Nodes (10): assert, bcrypt, fs, mysql, path, folder, fs, path (+2 more)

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

### Community 182 - "plan-exercise-guides.test.js"
Cohesion: 0.29
Nodes (4): assert, { describe, it }, fs, path

### Community 183 - "validate.js"
Cohesion: 0.08
Nodes (23): assign(), fieldLabel(), friendlyMessage(), SOURCES, toEntries(), validate(), commentLimiter, createPostLimiter (+15 more)

### Community 184 - "utils/nutrition.js"
Cohesion: 0.28
Nodes (14): clamp(), DENSITY_WRAPPERS, kcalFromMacros(), normalizeFoodName(), normalizeGrams(), per100FromServing(), round1(), roundKcal() (+6 more)

### Community 185 - "Explore.jsx"
Cohesion: 0.27
Nodes (8): EXPLORE_FILTERS, TAB_FILTER_PARAMS, CATEGORIES, DURATION_OPTIONS, FOCUS_OPTIONS, formatExerciseDetail(), formatSeconds(), INTENSITY_OPTIONS

### Community 186 - "03 — Functional Test Results"
Cohesion: 0.29
Nodes (6): 03 — Functional Test Results, Backend automated tests (run: `npm test` in `backend/`, 2026-12-07), Not tested (high priority next), Notes, Runtime evidence (observed, 2026-12-07), Test approach

### Community 187 - "06 — AI and Camera/Pose Audit (Static + test plan)"
Cohesion: 0.29
Nodes (6): 06 — AI and Camera/Pose Audit (Static + test plan), Audit checklist, Camera & pose estimation (from repo signals), Evidence rule, Status, Test assets (local)

### Community 188 - "generate-vapid-keys.js"
Cohesion: 0.40
Nodes (4): web-push@^4.0.0, keys, webpush, web-push

### Community 189 - "Notifications and Web Push"
Cohesion: 0.20
Nodes (9): Adding a notification type, Endpoints (all authenticated, all act only on `req.user.id`), Flow, Migration (not applied automatically by me), Notification matrix, Notifications and Web Push, Platform notes (not verified on physical devices), Scheduling (+1 more)

### Community 192 - "getGroq"
Cohesion: 0.33
Nodes (5): buildSuggestPlanPrompt(), getGroq(), groq(), suggestPlanForMeal(), suggestPlan()

### Community 194 - "migrations.test.js"
Cohesion: 0.24
Nodes (8): assert, { describe, it }, dir, fs, init(), path, read(), seeds()

### Community 195 - "socketHandler.js"
Cohesion: 0.47
Nodes (4): getSessionFromSocket(), getUserIdFromSocket(), jwt, parseCookies()

### Community 196 - "brevo-transport.test.js"
Cohesion: 0.28
Nodes (6): createBrevoTransport(), isRecord(), assert, { it }, message, options

### Community 198 - "repositories-workouts.test.js"
Cohesion: 0.40
Nodes (5): assert, { describe, it, before, after }, localDay(), pad(), stamp

### Community 199 - "goal-date-carry.test.js"
Cohesion: 0.33
Nodes (3): assert, dbPath, { describe, it, mock }

### Community 200 - "08 — Database Integrity and ACID (Analysis plan)"
Cohesion: 0.33
Nodes (5): 08 — Database Integrity and ACID (Analysis plan), Checks to perform, Red flags to look for (code search targets), Sources, Status

### Community 201 - "reminder-rules.test.js"
Cohesion: 0.33
Nodes (3): assert, base, { describe, it }

### Community 202 - "09 — UI/UX and Performance (Checklist)"
Cohesion: 0.33
Nodes (5): 09 — UI/UX and Performance (Checklist), Performance (static + safe runtime observations), PWA notes, Status, UI/UX (to verify via browser testing)

### Community 203 - "10 — PWA, Notifications, Reliability (Checklist)"
Cohesion: 0.33
Nodes (5): 10 — PWA, Notifications, Reliability (Checklist), Notifications & Push, PWA (from frontend deps/scripts), Reliability, Status

### Community 204 - "unit/health.test.js"
Cohesion: 0.50
Nodes (3): asyncHandler(), assert, { describe, it }

## Knowledge Gaps
- **1 isolated node(s):** `./jsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1647 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `useAuth` to `Log.jsx`, `Icon`, `Landing.jsx`, `main.jsx`, `AppRoutes.jsx`, `react-router-dom`, `VerifyPhone.jsx`, `Profile.jsx`, `frontend/package.json`, `workoutGuide.js`, `AdminOverview.jsx`, `DayTracker.jsx`, `copy-plan-frames.mjs`, `Onboarding.jsx`, `ForgotPasswordModal.jsx`, `Notifications.jsx`, `Register.jsx`, `CameraWorkout.jsx`, `useMiddleware.jsx`, `react`, `lib/progression.js`, `Dashboard.jsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **What connects `./jsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `validation-schemas.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06854838709677419 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `apiPost`, `useVitalisMap.js`, `usePoseEngine.js`, `Log.jsx`, `Icon`, `Landing.jsx`, `main.jsx`, `AppRoutes.jsx`, `react-router-dom`, `useGeoLocation.js`, `MapMarker.jsx`, `ActivityMap.jsx`, `VerifyPhone.jsx`, `ProgressOverviewChart.jsx`, `Profile.jsx`, `frontend/package.json`, `workoutGuide.js`, `RoutinePlayer.jsx`, `ScanResult.jsx`, `RightPanel.jsx`, `AdminOverview.jsx`, `DayTracker.jsx`, `useAuth`, `useProfileWarnings.js`, `Onboarding.jsx`, `app/config/env.js`, `css-custom-properties.d.ts`, `ForgotPasswordModal.jsx`, `ActivityMap/components/index.js`, `ExerciseBriefing.jsx`, `Notifications.jsx`, `geo.js`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `Register.jsx`, `CameraWorkout.jsx`, `goalSelection.js`, `Dashboard.jsx`, `mapAdapter.js`, `WebcamFeed.jsx`, `Dashboard.jsx`, `useToastStore`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Why does `Icon()` connect `Icon` to `useVitalisMap.js`, `Log.jsx`, `react-router-dom`, `ProgressOverviewChart.jsx`, `Profile.jsx`, `workoutGuide.js`, `RoutinePlayer.jsx`, `ScanResult.jsx`, `RightPanel.jsx`, `AdminOverview.jsx`, `DayTracker.jsx`, `useAuth`, `Onboarding.jsx`, `app/config/env.js`, `ActivityMap/components/index.js`, `ExerciseBriefing.jsx`, `Notifications.jsx`, `HistoryTab.jsx`, `MessengerPanel.jsx`, `CameraWorkout.jsx`, `react`, `goalSelection.js`, `Dashboard.jsx`, `WebcamFeed.jsx`, `lib/progression.js`, `Dashboard.jsx`, `useToastStore`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07621326042378673 - nodes in this community are weakly interconnected._