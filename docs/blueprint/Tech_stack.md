# VakyaCast LT — Pinned Tech Stack & Runtime Constraints

## 1. Runtime & Deployment Model
- **Broadcast Artifact:** Single compiled HTML5 file `bible_lower_third_studio.html` loaded directly by:
  - OBS Studio Custom Browser Dock (`file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=dock`)
  - OBS Studio Transparent 1080p Browser Source (`file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=overlay`, `1920×1080`, `restart_when_active: false`, `shutdown: false`)
  - Rear Stage Confidence Monitor (`?mode=stage`)
  - External Chrome/Edge Control Deck (`http://127.0.0.1:8765/bible_lower_third_studio.html`)
- **Zero-Internet Vendor Bundles (`vendor/`):**
  - Tailwind CSS Play Runtime: `vendor/tailwind-3.4.17.js` (pinned `3.4.17`)
  - GSAP Motion Engine: `vendor/gsap-3.12.5.min.js` (pinned `3.12.5`, with CSS fallback if unavailable)
  - Sanctuary WebGL2 Shader Engine: `vendor/vakyacast_shader_engine.js`
- **Offline Data Corpora:**
  - `bibles/telugu_ov_bundle.js` + `bibles/telugu_ov/*.json` (BSI Telugu O.V., 66 books)
  - `bibles/english_kjv_bundle.js` + `bibles/english_kjv/*.json` (1769 KJV, 66 books)
  - `songs/songs_church_bundle.js` (1,001 church songs)
  - Local Browser `IndexedDB` (`VakyaCastBibleDB_v1`) for dynamic book caching & Sermon Media Deck persistence.

## 2. Local Sync Bridge (`scripts/Bridge-Server.ps1`)
- **Host:** Windows PowerShell 5.1+ invoking inline C# `.NET System.Net.HttpListener` (`http://127.0.0.1:8765/` and `http://localhost:8765/`).
- **Concurrency:** `ThreadPool.SetMinThreads(32, 32)` + `Task.Run` per request so HTTP `206 Partial Content` video streaming never blocks `/sync`, `/state`, `/prefs`, or `/health`.
- **Resilience:** Console QuickEdit disabled via `kernel32.dll`; Private Network Access (`Access-Control-Allow-Private-Network: true`); `Cache-Control: no-store`; atomic `vakyacast_prefs.json` write via `.tmp` + `File.Replace`.

## 3. Developer & Verification Toolchain (Dev PC Only)
- **Compiler:** Node.js `v24+` (`scripts/Build-VakyaCast.mjs`, LF-normalized; Milestone M2 upgrades to `esbuild` single-file IIFE bundling for true ES-Module vertical slices).
- **Unit & Contract Tests:** Node built-in `node:test` + `node:assert/strict` (zero extra test framework bloat).
- **Real Browser E2E & Visual QA:** Python `3.13+` with `playwright` (Chromium headless/headed 3-tab Studio ↔ Overlay ↔ Stage ↔ Dock verification).
- **OBS Automation:** OBS WebSocket `5.x` native browser `WebSocket` client (with SHA-256 challenge auth + immediate `4009` auth diagnostics).

## 4. Hardware & Performance Budget (Church PC Reality)
- Must run smoothly alongside OBS 1080p60 x264/NVENC encoding on **mid-range integrated Intel/AMD GPUs**.
- WebGL shaders run lightweight DPR/FPS budget and **must pause completely** when hidden, off-air, or covered by opaque video.
- Outgoing `<video>` elements must release hardware decoders immediately (`pause() + removeAttribute('src') + load()`).
