# 07 — Security Audit (Static + planned dynamic tests)

## Scope
Authorized, non-destructive testing on **isolated dev/test environment only**. No production attacks.

## Static findings (confirmed)
1. **Helmet** enabled with CSP in `app.js` (includes Google accounts/fonts/CDN/connect sources as configured). HSTS disabled in non-production — acceptable for local dev; ensure production sets HTTPS/HSTS appropriately (deployment config outside repo).
2. **CORS** via `src/config/cors` + Socket.io origin wrapper (logs blocked origins in dev). Credentials allowed? Must verify `corsOptions` (not fully read here) — cookie auth requires correct CORS/credentials.
3. **Cookie auth** (`COOKIE_NAME`), session verified server-side with DB checks (deactivated, token_version). `clearSessionCookie` on failures — good.
4. **Origin guard for state-changing requests** when Origin present: rejects if not allowed (`CSRF_BLOCKED`). Does **not** protect requests without Origin header — API tools/certain clients bypass this check.
5. **Rate limiting**: global + specific limiters referenced (login, AI, etc.). Must verify coverage on auth, password reset, registration, AI-heavy endpoints.
6. **Input validation**: Zod schemas present (`validations/*`, `common.schema.js`). Mass assignment mitigated by stripping unknown keys in normal objects; some schemas use `.strict()` (e.g. auth writes mentioned in comments) — verify per endpoint.
7. **Secrets**: `.env.example` only committed (per README). Must ensure no secrets in repo/history in practice (out of scope to scan git history deeply here unless asked).
8. **Error handling**: central `errorHandler`; must verify no stack traces/secrets in production JSON responses (test in `NODE_ENV=production` mode locally).

## Dynamic test plan (checklist)
- [ ] Unauthenticated access to protected APIs (expect 401)
- [ ] IDOR: user A accesses user B’s resources by ID (activities, food logs, plans, messages, etc.)
- [ ] Horizontal privilege: member cannot call admin routes (expect 403)
- [ ] Vertical: ensure no “admin via role tampering” if role comes only from DB/session — confirm role not taken from client input
- [ ] JWT/token: expired/invalid/tampered cookie behavior
- [ ] SQL injection probes on query/body params (parameterized queries via mysql2/Prisma — verify patterns)
- [ ] XSS: stored XSS in community/messages/profile fields reflected in UI
- [ ] CORS misconfiguration tests (disallowed origin)
- [ ] File upload abuse (type, size, polyglot) on meal/progress uploads
- [ ] Password reset / verification flows: token reuse, expiry, enumeration risks
- [ ] Rate limit bypass attempts (IP spoofing considerations behind proxy — `trust proxy` set)

## Files to deep-dive next
- `backend/src/config/cors.js`
- `backend/src/utils/cookies.js`
- `backend/src/middleware/errorHandler.js`
- Auth controllers/services (reset, verify email, OAuth)
- File upload middleware (multer config)

## Status
**UNTESTED (dynamic)**; static review shows reasonable baselines but several high-risk areas require hands-on verification.