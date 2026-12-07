# 06 — AI and Camera/Pose Audit (Static + test plan)

## AI (from repo signals)
- Dependencies: `@google/generative-ai`, `groq-sdk`, `@openrouter/sdk` in backend; routes/controllers/services: `ai.routes.js`, `ai.controller.js`, `ai.service.js`, plus `foodLogs` image analysis paths.
- `.env.example`: Gemini/Groq/OpenRouter keys, model overrides, timeouts, vision budget, daily limits (`AI_DAILY_LIMIT`), quota middleware `aiQuota`.
- Features mentioned: AI coach/insights, food image analysis (`/api/food-logs/analyze-pic`, 10MB limit), pose analysis route referenced in `app.js` (`/api/analyze-pose`).

### Audit checklist (must verify)
- Where AI is called (server-only vs any client exposure of keys?) — **keys must stay server-side** (`OPENROUTER_API_KEY` note says “never expose as VITE_*”).
- Inputs sent to providers (PII, health data, images) — data minimization.
- Output validation/sanitization before storing/showing (Zod/JSON schema parsing?).
- Fallback chain behavior when providers fail/time out/rate-limit.
- Daily quota enforcement correctness (per user, timezone/day boundary `TZ=UTC` note).
- Hallucination risks: AI inventing logs/goals? prompts constrain to provided context?
- Unsafe health advice filtering? disclaimers in UI?
- Prompt injection via user text (food names, chat messages to coach)?

### Test cases (runtime)
1. Invalid/malformed AI JSON response → graceful error, no crash.
2. Provider timeout → user-facing message, fallback if designed.
3. Empty response → handled.
4. Extremely long input → truncation or rejection.
5. Missing profile data → does AI still answer responsibly?
6. Conflicting data (stated allergies vs suggested foods) — if applicable.

## Camera & pose estimation (from repo signals)
- Frontend deps: `@mediapipe/pose`, `@bryllim/workout-guide`, `react-webcam`. Features: camera workout UI (`CameraWorkout` in routes/pages structure per graph hints), pose analysis endpoint `/api/analyze-pose`.

### Audit checklist
- Landmark confidence thresholds before counting reps/scoring?
- Behavior with poor lighting, multiple people, partial occlusion, fast motion — **likely degraded**; must be documented as limitations.
- Camera permission denial UX.
- Whether rep counts can be gamed (rapid arm waves) — requires testing with real movement patterns.
- Privacy: video processed client-side? frames sent to server? (inspect `analyze-pose` implementation)

### Evidence rule
If physical scenarios cannot be reproduced, label findings as **code review only** vs **empirically verified**.

## Test assets (local)
- `testing-photo/` (repo root): contains sample images (e.g. `download (1).jfif`, `images (22).jfif`) and `filipino/` subfolder (`manifest.example.json`, `README.md`). Can be used for **manual upload tests** of meal/food image analysis flows where file upload is allowed (do not commit new sensitive images).

## Status
**PARTIALLY OBSERVED (static) + UNTESTED (runtime behavior)** — runtime smoke login succeeded but no food image/pose/camera API or UI upload test was executed in this session. Needs code deep-dive into `ai.service.js`, `foodLogs.service.js`, pose analysis handler, and frontend camera components plus live tests (including files from `testing-photo/` if applicable).