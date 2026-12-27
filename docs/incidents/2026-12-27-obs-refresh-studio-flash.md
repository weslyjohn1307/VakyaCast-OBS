# 2026-12-27 — OBS Refresh Flashed Studio UI & Stale Live State on Program TV

- **Symptom:** Clicking `Refresh` on OBS Browser Source `VakyaCast Overlay` (`?mode=overlay`) rendered the entire dark Studio Control Panel (`#appRoot`) directly on OBS Preview & Program TV during Sunday service.
- **Root Cause:** `#appRoot` was visible in static HTML until `DOMContentLoaded` finished parsing Tailwind, 16 MB offline Bible bundles, and a render-blocking Google Fonts `<link>`; additionally, `?mode=overlay` cold boot restored stale `savedOverlayState.isLive` from `localStorage`.
- **Structural Fix:** Added synchronous 0.00ms `<head>` guard (`html.vc-boot-receiver`) hiding `#appRoot` and all non-overlay siblings pre-paint (`src/template/head.html`), made Google Fonts non-blocking (`media="print" onload`), and locked `?mode=overlay` cold boot unconditionally to `isLive = false` (`src/modules/10_init_events.js`).
- **Permanent Safeguards:** Owner Mandate `M-02` in `docs/USER_MANDATES.md`, Architecture Audit check (`Audit-Architecture.mjs`), Unit Test (`sunday-invariants.test.mjs`), and Live 4-Surface E2E `overlay.reload()` check (`Verify-MultiSurface-E2E.py`).
