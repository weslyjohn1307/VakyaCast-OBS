# VakyaCast LT — Incident Log & Self-Improvement Loop

Every live or rehearsal bug MUST produce a short 5-line entry here (`YYYY-MM-DD-<slug>.md`) AND close the loop:
1. **Repro Test:** Add 1 permanent failing-before-fix test in `tests/unit/`, `tests/contract/`, or `tests/e2e/`.
2. **Structural Fix:** Fix the root FSM/invariant cause (never a fragile symptom patch).
3. **Scoped Guardrail:** Add 1 crisp rule line to the matching `.cursor/rules/*.mdc` or `docs/adr/` if structural.
4. **Monthly Prune:** Once automated in `Run-SelfAudit.mjs`, remove redundant prose rules to keep agent context lean.

## Baseline Codified Production Incidents (Pre-M0)
- `2026-12-26-audience-screen-firewall` (`7ca99b8`) → Locked in `ADR-002` + `tests/e2e/Verify-MultiSurface-E2E.py`.
- `2026-12-27-sunday-live-bridge-gpu-sync` (`0e938fe..2e32f57`) → Locked in `ADR-003`, `ADR-004`, `ADR-005` + `tests/unit/sunday-invariants.test.mjs` + `tests/contract/bridge.test.mjs`.
