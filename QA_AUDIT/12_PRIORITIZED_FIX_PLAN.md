# 12 — Prioritized Fix Plan (Template)

## How to use
Fill after evidence is collected. Prioritize by **impact × likelihood × defense risk**.

## P0 (Critical) — fix before any public/demo-critical use
| ID | Issue | Module | Fix summary | Effort | Owner |
|----|-------|--------|-------------|--------|-------|
| — | _TBD from testing_ | — | — | — | — |

## P1 (High)
| ID | Issue | Module | Fix summary | Effort |
|----|-------|--------|-------------|--------|
| — | TBD | — | — | — |

## P2 (Medium)
| ID | Issue | Module | Fix summary | Effort |
|----|-------|--------|-------------|--------|
| — | TBD | — | — | — |

## P3 (Low)
| ID | Issue | Module | Fix summary | Effort |
|----|-------|--------|-------------|--------|
| — | TBD | — | — | — |

## Quick wins (do first if low effort, high clarity)
- Document all health formulas with sources (Doc 05) and label estimates in UI copy.
- Ensure `.env` production checklist includes `ALLOW_DEV_LINKS=0`, strong `JWT_SECRET`, `TZ=UTC`.
- Verify default admin password changed in all non-local environments (operational).