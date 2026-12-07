# 01 — Executive Summary (Draft)

## Audit context
- **Project**: VITALIS (monorepo: `backend/` Express 5 + MySQL/Prisma, `frontend/` Vite/React PWA)
- **Audit type**: Pre-defense QA + adversarial testing (analysis + safe interaction), **no code changes**.
- **Date (audit session)**: 2026-12-07 (local)
- **Status**: **IN PROGRESS** (Phase 1 discovery complete in-repo; runtime + browser automation not yet executed in this session)

## What was reviewed (so far)
- Root docs: `README.md`, `package.json`
- Backend: `server.js`, `src/app.js`, `src/routes/index.js`, `src/routes/*`, `src/controllers/*`, `src/middleware/*`, key configs (`.env.example`), Prisma schema/migrations presence, `database.sql` header/shape
- Frontend: `package.json`, scripts (Vite + PWA), top-level structure (`src/app`, `src/pages`, `src/features`, `src/components`, `src/lib`)
- Graph report: `graphify-out/GRAPH_REPORT.md` (for navigation context)

## High-level technology stack (from repo)
- **Backend**: Node.js (engines >=20), Express 5, MySQL (mysql2), Prisma 6 (`@prisma/client`), JWT (cookie-based), bcryptjs, Socket.io, Helmet, CORS middleware, express-rate-limit, Zod validation patterns in routes/validators, Nodemailer + Brevo options, Multer + Sharp for uploads, web-push, google-auth-library, AI SDKs (Gemini/Groq/OpenRouter packages present).
- **Frontend**: React 19, Vite 8, React Router 7, Tailwind CSS 4, PWA (vite-plugin-pwa), Zustand, TanStack Query, Chart.js/react-chartjs-2, MapLibre GL, MediaPipe pose libs, Socket.io client.
- **DB**: MySQL 8/MariaDB-oriented SQL export (`database.sql`) with Prisma migrations under `backend/prisma/migrations/`.

## Early risk signals observed (evidence-based)
1. **Auth/session model is cookie JWT + middleware** (`verifyUser` family) — must verify HttpOnly/SameSite/secure flags, CSRF posture, and role gates in practice (Phase 7). Routes show `requireMember` used in several places; some routes mount with mixed gating patterns (needs endpoint-by-endpoint verification). Backend code shows cookie options depend on request security/loopback handling (`cookies.js`) and Origin guard for state-changing requests when `Origin` present (`app.js`).
2. **Large surface area**: many route modules (30+ files) and controllers; removed modules return 410 (good hygiene) but must confirm no dead UI paths remain.
3. **AI + camera + GPS are core claims** — dependencies and folders exist (`ai.routes`, pose libs in frontend) but accuracy/safety/hallucination controls require runtime + code trace (Phases 7–9).
4. **`database.sql` is large and procedural** (dynamic ALTERs) — integrity/ACID analysis must compare Prisma schema + migrations + actual runtime behavior (Phase 11).
5. **`.env.example` documents many secrets/providers** — audit must never print real secrets; ensure defaults are safe (Phase 7). Local env files exist (`backend/.env`, `frontend/.env`) — not modified; values not printed.
6. **Runtime (observed in this session, 2026-12-07):**
   - Backend reachable on `http://localhost:3000`: `GET /api/health` → 200 OK, `GET /api/version` → 200 OK (verified via fetch from MCP runtime).  
   - Frontend reachable on `http://localhost:5173` (Vite). Playwright (MCP) navigated to `/` and `/login`; early snapshots showed **“Loading Vitalis…”** with `GET /api/auth/me` → 401 (unauthenticated) during bootstrap in that context — consistent with auth-gated UI behavior.
   - **Authenticated smoke (with provided test credentials):** navigated to `/login`, filled email `user5@gmail.com` / password `12345678`, submitted “SIGN IN”; browser ended at **`http://localhost:5173/dashboard`** (page title “Vitalis”) with dashboard content rendered (e.g. greeting “Good afternoon, user5.”, Today’s Dashboard widgets visible in extracted text). This is **limited evidence** (one successful login path) — not a full regression pass.
   - **Not completed in this session:** full journey testing (onboarding edge cases, all modules), API negative tests from UI, IDOR/role testing with two accounts, camera/GPS/AI live validation, production build/PWA checks beyond observation.
7. **Seed/admin note (from `database.sql`):** default admin `admin@gmail.com` / `12345678` is documented in dump comments — **operational risk** if present in any non-local/shared DB; must be rotated/removed per policy. Protect test credentials in reports (do not log real passwords in shared artifacts beyond this controlled audit note).

## Deliverables produced in this audit folder
See `QA_AUDIT/` files 01–13 and `evidence/` (add screenshots/log exports there).

## Scoring (0–10) — preliminary, NOT final
Scores remain **TBD** until runtime E2E + API security/functional tests are executed with evidence. Based on static review only, **do not** assign high scores to untested areas (per audit rules).

## Top immediate actions for the team (before defense) — hypotheses to validate
- Execute full manual + automated browser flows against a **test DB** and capture evidence.
- Verify authorization on every protected endpoint (IDOR/BOLA) with two accounts.
- Validate all health/fitness formulas with independent calculations (documented).
- Run AI failure-mode tests (timeouts, malformed JSON, hallucination prompts).
- Validate camera/gps edge cases on real devices or document limits precisely.

*This file will be updated as testing proceeds.*