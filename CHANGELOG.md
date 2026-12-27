# Changelog

All notable changes to **VakyaCast LT** are documented here following SemVer.

## [3.1.0] — 2026-12-27
### Added
- **12 Optical Sanctuary Shader Families (`vendor/vakyacast_shader_engine.js`):** Expanded from 6 to 12 distinct single-pass OBS-safe GLSL optical engines adding **Living Water** (Voronoi F2-F1 caustics), **Watercolor** (wet-on-wet capillary blooms), **Liquid Prism** (`@paper-design` metallic wave folds), **Wind & Fire** (rising curl embers), **Aurora Veil** (vertical curtain ribbons), and **Prism Bokeh** (anamorphic flares + 50mm f/1.4 bokeh).
- **GPU Quality Tiers, Explicit Pause Motion & Tap-Tempo BPM:** Added `Eco (iGPU)` / `Light (30fps)` / `Cinema (RTX)` render scaling, WCAG 2.2.2 `Pause Motion` (0% GPU burn freeze), and optional `Tap BPM` half-note sanctuary glow (`<= 1.2Hz`, WCAG 2.3.1 safe).
- **8-Preset Telugu Zero-Clip Kinetic Lyrics Engine (`src/features/lyrics/kinetic.js`):** Added *Sanctuary Breath*, *Word Cadence* (whitespace-only word tokens preserving Telugu conjuncts), *Cornelius Slit* (bleed-safe `-0.35em` track matte), *Cinema Focus Rack*, *3D Stage Lift*, *Anthem Ignite*, *Chorus Bloom* (section-aware), and *Instant Cut*.
- **Modern Web Guidance Platform Polish & Seamless Loop Baker:** Added CSS `linear()` physics spring tokens, `@starting-style` + `transition-behavior: allow-discrete` popover transitions, `canTransitionDisplay()` & `runScopedTransition()` helpers, clean per-rule `prefers-reduced-motion` (replacing global `0.01ms`), and 1-click FFmpeg `scripts/Bake-Seamless-Loop.ps1`.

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
