# VakyaCast LT — Project Constitution (`AGENTS.md`)

> **Lean Agent Entrypoint (<180 lines).** **READ `docs/USER_MANDATES.md` FIRST** for Wesly's non-negotiable rules (append any new owner mandate there + add an automated test!). Detailed specs live on demand in `docs/blueprint/`, permanent decisions in `docs/adr/`, and path-scoped rules in `.cursor/rules/*.mdc`. Never bloat this file with directory trees, phase diaries, or append-only bug logs.

## 1. Identity & Runtime
- **What:** Offline-first church broadcast presenter (**Bible Lower-Third / Full-Screen / Scene Overlay + Worship Lyrics + Sermon Media + Playable Message Title + Rear Stage Monitor**) for **OBS Studio (CEF)** and **Chrome/Edge**.
- **Single Compiled Output:** `bible_lower_third_studio.html` (100% offline `file:///` + Port `8765` Bridge). **NEVER hand-edit `bible_lower_third_studio.html`** — edit `src/` and run `node scripts/Build-VakyaCast.mjs`.
- **Vendor & Offline Data:** Local `vendor/` (`Tailwind 3.4.17`, `GSAP 3.12.5`, `vakyacast_shader_engine.js`, lazy-loaded `#139` 3D WebGL bundle `vandanambu_139_webgl.js`), pre-baked ink-trimmed `#139` Anu 7.0 textures (`assets/vandanambu_tex/`), seamless `#139` video loops (`backgrounds/vandanambu/`), offline 66-book **BSI Telugu O.V.** + **1769 KJV** (`bibles/`), offline church songbook (`songs/`). Church PCs run with **zero internet & zero `npm install`**.
- **Song `#139` Dedicated 3D WebGL Engine (`M-12`):** Source in `src/features/lyrics/vandanambu-{webgl,slides,props}.js` -> compiled by `Build-VakyaCast.mjs` to `vendor/vandanambu_139_webgl.js` (strictly isolated to `te_139`, lazy-loaded on demand, 12 FPS Studio preview / 60 FPS Overlay, Altar Hold on Clear Text, instant GPU teardown on other songs/Bible/`Escape`). On `file:///` OBS sources, loads assets via local Bridge (`http://127.0.0.1:8765`, CORS `*`) with graceful HTML fallback.
- **Bridge Server:** `scripts/Bridge-Server.ps1` (concurrent C# `.NET HttpListener` on `http://127.0.0.1:8765`, PNA headers, QuickEdit disabled, atomic `vakyacast_prefs.json`, HTTP 206 video Range streaming).

## 2. Authoritative Commands
- **Compile single-file studio:** `node scripts/Build-VakyaCast.mjs`
- **Verify build determinism:** `node scripts/Build-VakyaCast.mjs --check`
- **Fast self-audit (Build + Arch + Design + Units):** `node scripts/Run-SelfAudit.mjs --fast`
- **Full self-audit (+ Bridge contract + Real 3-Tab E2E):** `node scripts/Run-SelfAudit.mjs`
- **Install cleanly to OBS (`C:\OBS-VakyaCast\`):** `scripts\Setup-VakyaCast-OBS.bat --no-pause`

## 3. Non-Inferable Broadcast Gotchas (Hard Red Lines)
1. **3-Screen Audience Firewall (`ADR-002`):** Congregation TV (`?mode=overlay`) MUST NEVER render operator or worship-band metadata (`C1`/`V1`/`V2` pills, `[2/4]` counter boxes, `"Next:"`, `"▪ End"`, live clock, shortcuts). Those belong strictly on `?mode=stage` and Operator Studio/Dock.
2. **Zero-Flash Overlay Cold Boot (`ADR-004`, `M-02`):** `?mode=overlay` and `?mode=stage` hide `#appRoot` synchronously at `0ms` in `<head>` (`html.vc-boot-receiver`), ALWAYS cold-boot `isLive = false` + `visibility: hidden` (never restore live state from stale `localStorage`), and NEVER call `broadcastStateToOverlays()`.
3. **0ms Broadcast & Atomic Escape (`ADR-004`):** Emit sync packet and trigger OBS scene switch at `t = 0ms` BEFORE local exit animation. `Escape` clears all planes and executes at most **1** OBS `Center Stage` return switch.
4. **Monotonic Sync Timestamps (`ADR-003`):** Reject incoming sync packets with `timestamp <= lastAppliedSyncTs`; sender stamps `Math.max(Date.now(), lastLocalMutationTs + 1)`.
5. **GPU & Video Decoder Budget (`ADR-005`):** Always dispose outgoing `<video>` decoders (`pause() + removeAttribute('src') + load()`). WebGL rAF MUST pause when `document.hidden`, when off-air, or when covered by opaque video (`fsBgBlend === 'normal'`). Keep WebGL DPR/FPS lightweight for OBS encoder headroom.
6. **Preview-First Safety:** Passive clicks (Books/Chapters/Verses, History, Queue, Songs, Media search) update `staged` Preview ONLY — never hijack live TV unless explicit `PRESENT`, `Enter`, double-click, `Alt+1..9`, or `Auto-Live`.
7. **Authentic Scripture & Telugu Zero-Clip (`ADR-006`, `ADR-007`):** Only **పరిశుద్ధ గ్రంథము (BSI O.V.)** + **1769 KJV**. Book #22 is `Song of Songs.json` (Telugu) vs `Song of Solomon.json` (KJV). Never `str.split('')` on Telugu — use `split(/\s+/)` or `Intl.Segmenter('te', { granularity: 'grapheme' })`. Never `overflow: hidden` or permanent `will-change: transform` on Telugu text nodes; enforce `padding-block: 0.24em`, `line-height >= 1.40`, `letter-spacing: 0`.
8. **Separated Omniboxes:** `/` focuses Quick Reference (`#quickCommandInput`); `Ctrl+F` focuses Full-Bible Concordance (`#concordanceQueryInput`). Never merge them.
9. **OBS Scene & Light-Theme Safety:** Use `isLightThemeKey(theme)` (never `=== 'clean_light'`). Never use global `scrollIntoView()` in Studio/Dock lists (use container `scrollTop`). OBS WS close code `4009` must surface `Auth Required` immediately; OBS Tally defaults enabled-first.
10. **Strict Shell Rule on Windows:** Shell is Windows PowerShell 5.1 — use `;` + `$LASTEXITCODE`, never `&&` / `||`.

## 4. Load-On-Demand Architecture & Design Map
- **Owner's Non-Negotiable Mandates (MANDATORY):** `docs/USER_MANDATES.md` (M-01 Ref > Verse, M-02 OBS Refresh Guard, M-03..M-07)
- **Vision, Personas & Non-Goals:** `docs/blueprint/Overview.md`
- **Pinned Stack & Offline Constraints:** `docs/blueprint/Tech_stack.md`
- **State Models, 5 FSMs & Invariants:** `docs/blueprint/Data_models.md`
- **Operator Flows & 5 Screen States:** `docs/blueprint/User_flows.md`
- **Unified UI/UX Spec (Apple HIG + Material 3 + Broadcast + Telugu + UX Laws):** `docs/blueprint/DESIGN.md` (mirrored at root `DESIGN.md`)
- **Permanent Decisions:** `docs/adr/ADR-001.md` through `ADR-007.md`
- **Live Emergency Recovery:** `docs/runbooks/SUNDAY_RECOVERY_RUNBOOK.md`
- **Scoped Rules:** `.cursor/rules/01-broadcast-overlay.mdc` … `05-testing-and-qa.mdc`

## 5. Self-Auditing & Self-Improving Agent Workflow
1. **Plan & Disk Memory:** For any multi-step task, maintain gitignored `.agent-memory/task_plan.md`, `findings.md`, and `progress.md`. Re-read `task_plan.md` before major edits; log findings every 2 reads.
2. **Search Before Write:** Reuse `src/core/` and `src/v2/` helpers; never duplicate utilities or leave dead unwired facades.
3. **3-Strike Circuit Breaker:** Same bug fails twice → **STOP** patching symptoms, inspect live runtime DOM/console/state, diagnose root FSM violation in `findings.md`, then apply structural fix.
4. **Verification Before Completion:** Never claim done without running `node scripts/Run-SelfAudit.mjs` and inspecting rendered multi-tab evidence (`Studio` + `?mode=overlay` + `?mode=stage`) for UI/broadcast changes.
5. **Post-Incident Loop:** Every live bug adds: **(a)** 5-line note in `docs/incidents/`, **(b)** 1 permanent regression test in `tests/`, **(c)** 1 scoped rule line in `.cursor/rules/*.mdc` or `docs/adr/` if structural. Prune stale prose rules monthly once automated.
