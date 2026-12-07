# 03 — Functional Test Results

## Test approach
- Evidence from: static review + Playwright MCP runtime checks (2026-12-07) + backend automated test run (2026-12-07).
- Test account used (runtime smoke): `user5@gmail.com` (provided by project owner for this audit). **Do not publish passwords** in public artifacts; this note is local-only context.

## Backend automated tests (run: `npm test` in `backend/`, 2026-12-07)
- Command/result (from background output): **FAIL (suite=all)**.
- Summary (recorded): **tests 719, suites 186, pass 712, fail 7, cancelled 0, skipped 0, todo 0, duration ~122s**.
- Notable failure cluster observed in logs: **progression-related** tests (e.g. `progression.test.js` / challenge verification paths) showing failures such as locked/validation behavior (details in full log under `%LOCALAPPDATA%\...\opencode\shell\...sh_24fa1d163001cXnOY5ID8PVQWq.out`). Use that file for full stack traces.
- Many integration/unit suites passed (auth API, authorization, security, modules, validation, etc., per earlier output segments). This is **not** a green build.

## Runtime evidence (observed, 2026-12-07)

| Area | Status | Evidence (observed) | Notes |
|------|--------|---------------------|-------|
| Backend health/version | PASS | `GET http://localhost:3000/api/health` 200, `GET /api/version` 200 (MCP fetch) | Local dev. |
| Frontend loads | PASS | Vite at `http://localhost:5173`, login/dashboard pages rendered via Playwright | Early unauth bootstrap showed loading + `api/auth/me` 401 in snapshots (expected). |
| Login (happy path) | PASS (limited) | `/login` → submit `user5@gmail.com` → landed on `/dashboard` | Single account/browser. |
| Dashboard | PASS (observed) | Screenshot: `QA_AUDIT/evidence/dashboard_after_login_2026-12-07.png` | Text shows greeting “Good afternoon, user5.” and dashboard widgets. |
| Profile (`/profile`) | PARTIALLY WORKING / needs verification | Navigated to `/profile`, final URL `/profile`, page shell rendered | Full form save/validation not tested. |
| Plans (`/plans`) | PARTIALLY WORKING / needs verification | Navigated to `/plans`, final URL `/plans` | Content/actions not exercised. |
| Meal tracker (`/meal-tracker`) | PARTIALLY WORKING / needs verification | Navigated to `/meal-tracker`, final URL `/meal-tracker` | No upload/scan tested (see `testing-photo/`). |
| Activity (`/activity`) | FAIL (observed route) | Navigated to `/activity` → **404** (“Page not found”) | Verify frontend routes vs nav (`frontend/src/app`/router). |
| Settings (`/settings`) | FAIL (observed route) | Navigated to `/settings` → **404** | Verify actual settings route location. |

## Not tested (high priority next)
- Logout, registration, onboarding, password reset flows (beyond what suites cover).
- Food image analysis using `testing-photo/` assets; camera/pose flows.
- API authorization (IDOR) with a second user account (manual), beyond automated authorization suites already present in repo.
- Fix the **7 failing backend tests** (progression/challenge-related as observed) and re-run `npm test`.

## Notes
- 404s are observed in the tested dev server session; they are a demo/navigation risk if those paths are expected by users/panelists.