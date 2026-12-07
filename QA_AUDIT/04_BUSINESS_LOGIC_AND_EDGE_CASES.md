# 04 — Business Logic and Edge Cases (Static analysis + checklist)

## Method
- Findings below are from **code/config inspection** unless stated. Runtime confirmation required.
- Classify each as **Confirmed (code)** / **Suspected** / **Requires runtime test**.

## Observations (confirmed from code)
1. **Member vs Admin split**: `requireMember` returns 403 `FORBIDDEN_MEMBER` if `req.user.role === 'admin'` (`verifyUser.js`). This prevents admins from using member endpoints by API — **good** for separation, but product must ensure admins have equivalent admin tools; otherwise feature gaps appear.
2. **Deactivated accounts**: blocked with 403 `ACCOUNT_DEACTIVATED` in `authenticate()` — **confirmed** server-side gate.
3. **Session revocation**: `token_version` mismatch → 401 `SESSION_REVOKED` — **confirmed**.
4. **CSRF-like Origin guard**: state-changing requests with `Origin` header must be in allowlist → 403 `CSRF_BLOCKED` (`app.js`). This helps when browsers send Origin, but:
   - Non-browser clients or some requests may omit Origin; server allows if no Origin (see code: `if (!origin) return next()`) — **reduces protection for non-browser callers** (API clients). Must be documented/tested.
5. **Rate limits**: global limiter skips `/api/auth/me`, health/version routes; specific limiters exist (e.g. `loginLimiter`, `aiLimiter` referenced in routes/controllers patterns) — **needs enumeration + runtime verification** (limits, headers, 429 bodies).
6. **Body limits**: 10MB for `/api/food-logs/analyze-pic`, `/api/analyze-pose`, `/api/progress/photos`; default 2MB JSON — **large uploads allowed** in those paths; validate file type/size enforcement beyond JSON body where applicable (multer usage in routes/services).
7. **Removed modules return 410** — prevents silent failures; good. Verify frontend does not call these paths.

## Likely loopholes / risks to test (suspected / must verify)
| # | Area | Concern | Test idea |
|---|------|---------|-----------|
| BL-01 | Workout/activity logging | Can user log negative duration/distance/calories? unrealistic values? | Submit via API with negative/huge numbers; check validation + DB constraints |
| BL-02 | Food logs | Duplicate submissions on rapid click/double POST? | Network duplicate requests; idempotency |
| BL-03 | Goals/plans | Completing goals without meeting criteria? manipulating progress fields via API | Direct API calls to goal update endpoints |
| BL-04 | AI quotas | Bypass daily limit via multiple accounts/devices? clock skew? | Test `AI_DAILY_LIMIT`, timezone (`TZ` warnings) |
| BL-05 | Community | Spam, injection in text fields, like/comment duplicates | Rate limits, unique constraints, sanitization |
| BL-06 | Progress/history | Editing/deleting records affects aggregates incorrectly? | Compare dashboard totals before/after |
| BL-07 | Onboarding bypass | Accessing main app features before onboarding complete? | Test protected flows with incomplete profile |
| BL-08 | Concurrent requests | Double-create resources, race on counters (streaks, kudos) | Parallel API calls |
| BL-09 | Timestamps | Client-supplied dates vs server time; future dates allowed? | Post future `local_date`, `created_at` manipulation attempts |
| BL-10 | File uploads | MIME spoofing, oversized images, path traversal in stored names | Upload tests for food/progress photos |

## Business rules enforcement location (must verify)
- **Frontend validation** is not security; critical rules (ownership, limits, status transitions) must be enforced in **controllers/services + DB constraints**. This requires tracing each module (Phase 3–4 runtime + code review of services).