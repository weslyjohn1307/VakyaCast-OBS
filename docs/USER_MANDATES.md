# VakyaCast LT — Wesly's Non-Negotiable Mandates (`docs/USER_MANDATES.md`)

> **Permanent Owner-Directive Registry.** Whenever Wesly states an important requirement, visual rule, or live church broadcast boundary, log it here immediately as `M-XX` and back it with an automated check in `scripts/Audit-*.mjs` or `tests/`. **NO agent may ever violate, dilute, or overwrite any mandate below.**

| ID | Mandate (Exact Requirement) | Automated Enforcement |
| :--- | :--- | :--- |
| **M-01** | **Scripture Reference ALWAYS Visibly Bigger Than Verse (`>= 1.16×`):** Across ALL 3 Bible modes (`Lower-Third`, `Scene Overlay`, `Full-Screen`), the Scripture Reference (e.g., `యోహాను 15:4`) MUST ALWAYS render visibly larger than the Verse body text — even after `autoFitFullScreenStage()` runs! | `tests/e2e/Verify-MultiSurface-E2E.py` (computed `refPx > versePx`) + `tests/unit/sunday-invariants.test.mjs` |
| **M-02** | **OBS Browser Source NEVER Shows Studio UI or Stale Graphics on Refresh/Boot:** `?mode=overlay` and `?mode=stage` MUST hide `#appRoot` synchronously in `<head>` at `t = 0.00ms` (`html.vc-boot-receiver`) BEFORE `<body>` parses, keep `background: transparent !important`, and cold-boot `isLive = false` / `mediaIsLive = false` / `lyricsIsLive = false` / `titlePhase = 'idle'` (never flash stale `localStorage` from a prior service!). | `scripts/Audit-Architecture.mjs` + `tests/e2e/Verify-MultiSurface-E2E.py` (`I-1` + `#appRoot` display none) |
| **M-03** | **3-Screen Audience Firewall ("Don't be dumb is the first rule"):** Congregation TV (`?mode=overlay`) NEVER renders `C1`/`V1`/`V2` pills, `[2/4]` counter boxes, `"Next:"`, `"▪ End"`, live clock, or operator chrome. Those belong strictly on `?mode=stage` and Studio/Dock. | `scripts/Audit-Architecture.mjs` + `tests/e2e/Verify-MultiSurface-E2E.py` (`I-4`) |
| **M-04** | **Zero Chrome / OBS GPU Freezes:** Strict single-`rAF` cancellation (`cancelAnimationFrame` + `ctrl.gen`), single-pass `evalScene()` per pixel (never 3×), `<video>` decoder disposal (`pause + removeAttribute('src') + load`), and pause WebGL when hidden, off-air, or occluded by opaque video. | `tests/unit/kinetic-and-shaders.test.mjs` + `Verify-MultiSurface-E2E.py` (`I-5`) |
| **M-05** | **Telugu OpenType Zero-Clip & Authentic Scripture:** Only **పరిశుద్ధ గ్రంథము (BSI O.V.)** + **1769 KJV**. Zero `overflow: hidden` or permanent `will-change: transform` on Telugu text; `padding-block >= 0.24em`, `line-height >= 1.40`, `letter-spacing: 0`; never `str.split('')` on Telugu. | `scripts/Audit-Design.mjs` + `tests/unit/kinetic-and-shaders.test.mjs` |
| **M-06** | **Zero AI Slop & Proportional Operator UI:** No eyebrows/kickers, no left `w-1` toothpick bars, no floating yellow dashes, no emojis on broadcast overlays, zero `font-mono` in Operator Studio/Dock (`Anek Latin` + `.vc-tabular`). | `scripts/Audit-Design.mjs` |
| **M-07** | **Preview-First Safety & Atomic Escape:** Passive clicks update Preview only; `Escape` atomically clears all planes with `<= 1` OBS `Center Stage` return switch. | `tests/unit/sunday-invariants.test.mjs` + `Verify-MultiSurface-E2E.py` (`I-2`, `I-6`) |
| **M-08** | **Zero Hymnal Cue Badges or Section Tags on Congregation TV (`?mode=overlay`):** NEVER render boxed return/repeat pills (`↩ దేవుని`, `↻ ×2`, `.vc-lyric-return-badge`, `.vc-lyric-repeat-badge`), section tags (`.vc-broadcast-tag`, `Chorus`/`పల్లవి`/`V1`), or raw songbook markers (`||...||`, `(2)`, `[x4]`, `[BRIDGE]`) on Congregation TV. Strip them cleanly on `?mode=overlay`; keep worship-leader cues strictly on `?mode=stage` and Studio slide cards. | `scripts/Audit-Architecture.mjs` + `src/core/invariants.js` + `tests/e2e/Verify-MultiSurface-E2E.py` (tested on Telugu song `te_1` `V1`) |

---

## Protocol for Capturing New Owner Mandates
Whenever Wesly voices a new permanent preference or live-service requirement:
1. Append a new row **`M-08`, `M-09`, …** to the table above in the same turn.
2. Add or update an automated check (`Audit-Architecture.mjs`, `Audit-Design.mjs`, `tests/unit/`, or `tests/e2e/`) so the mandate is **mechanically enforced**, not just remembered in prose.
3. Keep `AGENTS.md` pointing to `docs/USER_MANDATES.md` (do not bloat `AGENTS.md` past 180 lines).
