# 09 — UI/UX and Performance (Checklist)

## UI/UX (to verify via browser testing)
- Navigation clarity, active states, breadcrumbs where needed
- Forms: labels, validation messages, disabled states, loading spinners
- Empty states (no data) and error states (API failure)
- Responsive: mobile vs desktop breakpoints (Tailwind) — test key flows on small viewport
- Accessibility quick pass: keyboard navigation, focus rings, color contrast on critical text, form labels, alt text for meaningful images
- Modals: focus trap, ESC close, backdrop click behavior
- Charts: readability, legends, empty data handling
- Consistency of terminology (calories/kcal, steps, etc.)

## Performance (static + safe runtime observations)
- **Static concerns**:
  - Large dependency set (MediaPipe, MapLibre, Chart.js) — bundle size impact; verify code splitting/lazy routes.
  - Vite 8 + React 19 — ensure production build optimized.
  - Many API calls on dashboard? Check for N+1 patterns in backend and redundant fetches in frontend (React Query usage helps if configured).
- **Runtime to measure (safe)**:
  - Initial load time (dev vs prod build)
  - API response times for key endpoints (dashboard, lists)
  - Socket.io connection overhead
  - Camera/pose page memory/leak on repeated start/stop
  - Large history lists: pagination present?

## PWA notes
- `vite-plugin-pwa` present; manifest/service worker behavior should be tested in Phase 14 context, but performance impact (caching strategy) matters here too.

## Status
**UNTESTED** — requires running frontend and browser DevTools/Lighthouse-style checks plus user-flow testing.