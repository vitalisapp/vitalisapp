# Notifications and Web Push

In-app notifications (DB row + live SSE) already existed. This adds Web Push for closed or
background apps, user preferences, quiet hours, dedupe, read-sync across tabs, and retention.
In-app delivery never depends on push: if push is off, blocked or unconfigured, the bell works as before.

## Flow

```
any module ──► notifyUser(userId, {message, category, source, url?, pushBody?, dedupeKey?})   controllers/notification.controller.js
                 ├─ createNotification()   persist (dedupe via UNIQUE(user_id, dedupe_key))   services/notification.service.js
                 ├─ broadcast()            live SSE to every open tab/device
                 └─ dispatch()  (fire & forget, never throws)                                 services/notificationDispatch.service.js
                      pushable? → push configured? → user prefs → quiet hours → push.sendToUser   services/push.service.js
```

| Piece | File |
|---|---|
| Templates, safe URLs, push text | `src/utils/notificationTemplates.js` |
| Preferences, quiet hours | `src/services/notificationPrefs.service.js` |
| Subscriptions, VAPID, retries | `src/services/push.service.js` |
| Endpoints + Zod | `src/routes/notification.routes.js`, `src/controllers/pushNotification.controller.js`, `src/validations/notification.schema.js` |
| Retention job | `src/jobs/notificationMaintenance.js` |
| Browser worker handlers | `frontend/public/push-sw.js` (imported by the generated Workbox worker) |
| Browser logic / UI | `frontend/src/lib/pushNotifications.js`, `hooks/usePushSubscription.js`, `features/user/Preferences/components/PushNotificationSettings.jsx` |

## Endpoints (all authenticated, all act only on `req.user.id`)

`GET /api/notifications/push/config` · `POST /push/subscribe` · `POST /push/unsubscribe` · `POST /push/test` (5 per 10 min) ·
`GET|PUT /preferences` · `GET /history?limit&before&filter=all|unread&category` · `GET /unread-count`.
The older `GET /:userId`, `PUT /:id/read`, `PUT /read-all/:userId` and the SSE stream are unchanged.

## Notification matrix

| Event | Source tag | Group (pref) | Priority | Push by default | Class |
|---|---|---|---|---|---|
| New message | `message` | messages | normal | yes | essential |
| Friend request / accepted | `friend` | friends | normal | yes | essential |
| New-device sign-in | `auth` | system | high (passes quiet hours) | yes | essential |
| Smart reminders | `reminder` | reminders | low | yes, user can disable | recommended |
| Workout day, plan ready (8 AM, scheduled training day) | `reminder` kind `plan_day` | reminders (Workout days switch) | low | yes | recommended |
| Streak at risk (7 PM, 3+ day streak, no workout yet) | `reminder` kind `streak_risk` | reminders (Motivation switch) | low | yes | recommended |
| Whole plan completed (once per plan) | `plan` | goals | normal | yes | recommended |
| Goal / progress (non-task) | category GOAL/PROGRESS | goals | normal | yes | recommended |
| Workout/meal/weigh-in confirmations | `task` | none | none | **never** (in-app only) | unnecessary as push |
| Post likes / comments | not implemented | none | none | none | optional, deliberately left out |

## Setup

1. `cd backend && npm run push:keys` — run **once**; store the values as environment variables
   (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`). Never regenerate them or commit the private key.
2. Apply the migration `prisma/migrations/20261205000000_notifications_push` (see below), then
   `npm run db:sql` to refresh `database.sql`.
3. Deploy the backend, then the frontend (HTTPS is required for push).

### Migration (not applied automatically by me)

It is additive only: new nullable/defaulted columns on `notifications`, and new tables
`push_subscriptions`, `push_deliveries`, `notification_preferences`. Until it is applied the code falls back
to the old schema and push endpoints answer `503 NEEDS_MIGRATION`.
**`start-prod.js` runs `prisma migrate deploy` on every boot.** If the live database has no recorded Prisma
baseline, record it first (`migrate resolve --applied 0_init` and `1_seed_reference_data`, see MIGRATIONS.md)
or the next boot will try to re-run `0_init`.

## Scheduling

Unchanged: the existing DB-idempotent in-process reminder scheduler (every 10 min, `reminder_log` unique key).
It needs an always-on host (Render paid). Reminders reach the push pipeline through `notifyUser`, so quiet hours
and category switches apply. Limitation: reminder times still use the global `REMINDER_TZ`; the per-user
`timezone` column is used for quiet hours only.

## Platform notes (not verified on physical devices)

Android Chrome, Windows Chrome/Edge and Firefox support Web Push; Safari 16+ on macOS and iOS/iPadOS 16.4+ only for
**Home Screen web apps**. Delivery is never guaranteed: force-stopped browsers, battery savers, OS
notification settings and blocked permission all stop it. The service worker only exists in the built app
(`vite build` / `vite preview`), not the Vite dev server. A `sent` delivery means the push service accepted it,
not that it was displayed or read.

## Adding a notification type

1. Call `notifyUser(userId, { message, category, source: 'my_event', url: '/page', pushBody: 'Generic text', dedupeKey })`.
2. Add `my_event` to `TEMPLATES` in `notificationTemplates.js` (group, title, generic body, url, priority, ttl).
3. If it needs its own switch, add a `push_<group>` column and a row in `PushNotificationSettings.jsx`.
4. Never put health measurements or AI assessments in `pushBody`.
