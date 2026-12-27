# Changelog

All notable changes to **VakyaCast LT** are documented here following SemVer.

## [3.0.0] — 2026-12-27
### Added
- **SDLC Governance & Self-Auditing Engine (`vibe-sdlc-kit`):**
  - Lean root `AGENTS.md` (<180 lines), thin canonical `GEMINI.md` / `.cursorrules` pointers, 5 glob-scoped `.cursor/rules/*.mdc` domain contracts, `docs/blueprint/*`, `docs/adr/ADR-001..007.md`, and 1-page `docs/runbooks/SUNDAY_RECOVERY_RUNBOOK.md`.
  - Master 5-tier verification runner `scripts/Run-SelfAudit.mjs` (`--fast` pre-commit mode `<1s` + full live Bridge & 4-surface Playwright Chromium E2E).
  - Architecture & Design automated linters (`scripts/Audit-Architecture.mjs`, `scripts/Audit-Design.mjs`), Sunday-invariant FSM unit suite (`tests/unit/sunday-invariants.test.mjs`), live Bridge contract tests (`tests/contract/bridge.test.mjs`), and real 4-surface browser soak (`tests/e2e/Verify-MultiSurface-E2E.py`).
- **True ES-Module Vertical Slices & 4-Surface Firewall (`esbuild`):**
  - `src/core/` (`tokens.css`, `schema.js`, `fsm.js`, `invariants.js`, `store.js`, `typography.js`, `dom-guards.js`) + `src/features/{bible,lyrics,backdrop,obs-sync}/` + `src/surfaces/{overlay,stage,studio,dock}/` bundled cleanly via dev-only `esbuild` into the single 100%-offline `bible_lower_third_studio.html`.
- **Unified Apple HIG + Google Material 3 + Telugu Zero-Clip Token System:**
  - Single-source `src/core/tokens.css` (OKLCH tonal elevation surface ladder, concentric radii, proximity spacing, Fitts target minimums, `prefers-reduced-motion`, focus-visible keyboard rings, screen-reader `aria-live` status announcer).
  - Eliminated all 34 legacy `font-mono` occurrences from Studio/Dock UI in favor of proportional `Anek Latin` + `.vc-tabular`.

### Changed & Hardened
- Fixed Windows CRLF `--check` drift via LF normalization in `scripts/Build-VakyaCast.mjs` + `.gitattributes`.
- Retired duplicate `src/bible_lower_third_studio.html` and legacy `src/v2/` wrappers.
- Sanitized all hardcoded user paths across `scripts/` for clean cross-machine cloning.
- Locked all Sunday-morning production hotfixes (`0e938fe..2e32f57` & `7ca99b8`) into permanent unit, contract, and 4-surface E2E tests.
