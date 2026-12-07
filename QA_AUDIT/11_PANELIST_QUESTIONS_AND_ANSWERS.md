# 11 — Capstone Panelist Simulation (Living document)

## Instructions
Generate **≥30** challenging questions tied to actual implementation/risks found. For each: question, why asked, evidence, suggested truthful defense, acknowledged limitations, fix-before-defense? (Y/N/Optional).

## Seed questions (from static analysis so far)

### Q1
- **Question**: “Why is AI necessary when many features (logs, goals, charts) are rule-based?”
- **Why asked**: Panelists will test if “AI-powered” is marketing vs substance.
- **Evidence**: Repo shows both AI services and deterministic logic (e.g. plan engines, recommenders in services). Need to point to specific AI-only value (food image analysis, coaching narratives) and what fails without AI.
- **Suggested defense (truthful)**: Describe concrete AI touchpoints (e.g. food photo analysis, coach insights) and explicit fallbacks (static messages) when unavailable.
- **Limitations**: If fallbacks are generic, say so; if accuracy not clinically validated, say so.
- **Fix before defense?**: Optional — prepare a clear slide/answer mapping “AI vs rules”.

### Q2
- **Question**: “How do you prevent users from gaming workout/activity data to fake progress?”
- **Why asked**: Gamification and self-reported data are easy to abuse.
- **Evidence**: Check for server-side validations (max duration/distance, GPS sanity checks in `activity.service`/controllers), camera rep validation limits.
- **Suggested defense**: Explain validations that exist; be honest about what’s not verified (e.g. no wearable proof).
- **Limitations**: Self-report and GPS can be spoofed in general; camera has constraints.
- **Fix before defense?**: **Y** if critical validations missing for core metrics.

### Q3
- **Question**: “What happens to user data and sessions if the JWT secret is rotated or token_version logic fails?”
- **Why asked**: Auth is foundational.
- **Evidence**: `verifyUser` uses `token_version` and DB lookup per request (observed). Secret rotation invalidates tokens — expected behavior?
- **Suggested defense**: Explain revocation strategy and operational procedure.
- **Limitations**: DB hit per authenticated request (performance/security tradeoff noted) — acceptable? document.
- **Fix before defense?**: Optional (document operationally).

### Q4
- **Question**: “Show me proof that calorie/BMI calculations are correct — what references/formulas?”
- **Why asked**: Health-adjacent claims require credibility.
- **Evidence**: Point to implementation files once audited (Doc 05). No formula citations found in quick scan — risk.
- **Suggested defense**: Only after verifying formulas; cite standard equations (e.g. Mifflin-St Jeor) if used.
- **Limitations**: Many fitness calories are estimates; must not claim medical accuracy.
- **Fix before defense?**: **Y** if formulas wrong or undocumented for defense Q&A.

### Q5
- **Question**: “Can a member access another member’s data by changing IDs in API requests?”
- **Why asked**: Classic IDOR.
- **Evidence**: Requires runtime tests + code review of ownership checks in services.
- **Suggested defense**: Describe ownership enforcement pattern (e.g. `user_id` from `req.user`, not body).
- **Limitations**: Any missed endpoint is a finding.
- **Fix before defense?**: **Y** for any confirmed IDOR.

*(Add Q6–Q30+ after runtime testing: AI hallucinations, camera spoofing, GPS drift corruption, offline/PWA data leaks, admin abuse, rate limit bypass, CSRF edge cases without Origin, file upload RCE/malware storage concerns, timezone bugs breaking streaks/quotas, etc.)*

## Status
**Seed only** — expand significantly during/after testing.