# 10 — PWA, Notifications, Reliability (Checklist)

## PWA (from frontend deps/scripts)
- `vite-plugin-pwa` in `frontend/package.json`; check `frontend/vite.config.js` and `public/manifest` files for manifest, icons, scope, start_url.
- Verify: installability, service worker registration, update flow, offline fallback pages/data behavior.
- **Risk**: caching authenticated API responses or user-specific pages incorrectly could leak data across sessions — must test logout + login as different user.

## Notifications & Push
- Backend: `web-push`, routes/controllers under notifications/push, jobs `notificationMaintenance`, VAPID env vars.
- Test: permission prompts, subscribe/unsubscribe, invalid/expired subscriptions, unread counts, mark read, duplicates, multi-tab behavior (limited).
- Email/SMS are separate channels (Brevo/UniSMS) — ensure no accidental sends in test env (`UNISMS_MOCK`, email test accounts).

## Reliability
- External dependencies: DB, AI providers, email/SMS, map tiles (OpenFreeMap), push services. Identify single points of failure.
- Timeouts: AI vision/text budgets in env — verify user sees actionable errors.
- Graceful degradation: app usable when AI down? when GPS denied?

## Status
**UNTESTED**.