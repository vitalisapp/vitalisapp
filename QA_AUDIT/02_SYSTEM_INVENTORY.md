# 02 — System Inventory (Phase 1)

## 1) Repository layout (high level)
- **Root**: `README.md`, `database.sql`, `package.json` (root scripts minimal), `.github/`, `QA_AUDIT/` (this audit), `graphify-out/`
- **Backend** (`backend/`): Express API, Prisma, Jest + node:test harness (`npm test` orchestrated), migrations in `prisma/migrations/`, `database.sql` generated from migrations + seeds (per header)
- **Frontend** (`frontend/`): Vite + React PWA

## 2) Backend runtime entrypoints
- `backend/server.js`: HTTP server + Socket.io (`corsOptions`), loads `src/sockets/socketHandler`, starts `jobs/reminderScheduler`, `jobs/notificationMaintenance`, graceful error handlers.
- `backend/src/app.js`: `createApp(io?)`, Helmet CSP, CORS via `src/config/cors`, cookie parser, origin CSRF guard for non-GET/HEAD/OPTIONS with JSON POST/PUT/PATCH/DELETE (rejects disallowed Origin with 403 `CSRF_BLOCKED` when Origin header present), body limits (10MB for specific routes, else 2MB), static `/uploads`, global rate limit (skips some paths), routes mount via `mountRoutes(app)`, 404 for `/api/*`, central error handler.
- `backend/src/routes/index.js`: registers all API route prefixes (see full list in file). Includes 410 responses for removed modules (`/api/clinic`, `/api/atelier`, `/api/live-coaching`, `/api/workout-sessions`, `/api/nutrition`). Debug `GET /api/_routes` only when `NODE_ENV !== 'production'`.

## 3) Authentication & authorization (observed)
- **Session**: cookie name from `utils/cookies` (`COOKIE_NAME`), JWT verified in `middleware/verifyUser.authenticate` via `config/jwt.verifySession`. Token must include `id`; checks DB: user exists, `status !== 'deactivated'` → 403 `ACCOUNT_DEACTIVATED`, `token_version` must match (`tv`) → 401 `SESSION_REVOKED`. Populates `req.user` `{ id,email,is_verified,role,status,accepted_terms_* }`.
- **Role gates**: `requireAdmin`, `requireMember`, `requireRole` in `verifyUser.js` (can authenticate if not already set). `requireMember` blocks admins with 403 `FORBIDDEN_MEMBER` on member-only endpoints (by design per comments).
- **CSRF**: custom origin check for state-changing requests when `Origin` is present and not allowed → 403 `CSRF_BLOCKED` (complements cookies). Not a full CSRF token system; relies on Origin + CORS allowlist.
- **Password policy**: `validations/common.schema.js` uses `strongPassword` from `utils/passwordPolicy` for `newPassword`; `currentPassword` only requires non-empty (max 128).

## 4) Key environment variables (from `.env.example`, backend)
- Core: `PORT`, `NODE_ENV`, `ALLOWED_ORIGINS`, `FRONTEND_URL`, DB vars (`DB_HOST..DB_NAME`, SSL options), `JWT_SECRET` (must be >=32, not example in practice enforced).
- AI: `GEMINI_*`, `GROQ_*`, `OPENROUTER_*`, timeouts/budgets, `AI_DAILY_LIMIT`.
- Email: Brevo/SMTP options, `MAIL_FROM*`, `ALLOW_DEV_LINKS` (danger if 1 in prod), `RECEIVER_EMAIL`.
- SMS: UniSMS vars, `UNISMS_MOCK`, `SMS_VERIFY_DEV`.
- Reminders/push: `REMINDERS_ENABLED`, `REMINDER_TZ`, `VAPID_*`, retention vars.
- Other: `GLOBAL_RATE_LIMIT`, `TZ` warnings, optional `IP_HASH_SALT`, `ALLOWED_ORIGIN_REGEX`.

## 5) Frontend stack (from `frontend/package.json`)
- React 19, Router 7, Vite 8, Tailwind 4, PWA plugin, React Query, Zustand, MapLibre, MediaPipe (`@mediapipe/pose`, `@bryllim/workout-guide`, webcam), Socket.io client, Chart.js. Scripts: `dev/build/preview/lint/test` (lint + node tests).

## 6) Database (from `database.sql` header + Prisma presence)
- Export states: “full schema + seed data” generated from Prisma migrations (`0_init`, `1_seed_reference_data`, `20261205000000_notifications_push` mentioned). Many tables present (50+ in dump excerpt shown). Default admin seed noted in header (must be verified/rotated in real deployments — **operational risk**).
- Integrity/ACID deep verification requires reading Prisma schema + migrations + service transaction usage (Phase 11). 

## 7) Notable route groups (non-exhaustive, from `routes/index.js`)
- Public: `/api/public/*`
- Auth: `/api/auth/*` (many subroutes)
- Member-gated (examples): logs, plans, coach, workout-logs, activity (with `requireMember` in mount), reminders, training prefs/insights, progression, progress
- Mixed: `food-logs` mounted as `/api/food-logs` (comment notes admins can use; route-level guards inside), `messenger/dashboard/profile/ai/*` mounted under `/api` with internal guards
- Admin: `/api/admin/*` (module 7)
- Removed (410): clinic, atelier, live-coaching, workout-sessions, nutrition

## 8) Testing assets present (repo)
- Backend: `backend/tests/` (integration/jest/unit), scripts for suites (auth, authorization, security, db, smoke, etc.), endpoint manifest tools.
- Frontend: `frontend/tests/unit/*` and lint in `npm test`.

## 9) Unknowns / must verify at runtime
- Actual deployed env values, email/SMS provider connectivity, AI keys behavior, push VAPID state.
- Whether default admin credentials still exist in any real/staging DB (must not be used).
- Real browser flows, camera/GPS behavior on devices, Socket.io auth in practice.
- Concrete OpenAPI/route contract drift vs implementation (beyond `/_routes` debug).