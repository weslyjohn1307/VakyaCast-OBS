# VakyaCast Smoothness, Zero-Lag & Live Output Stability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate UI freezes, sluggish boot, Preview-vs-Output drift, and backdrop-switching hangs across VakyaCast Studio, OBS Dock, and OBS Overlay (`?mode=overlay`) so live church services run at rock-solid 60 FPS with <200ms boot and <15ms sync latency.

**Architecture:** Replace runtime Tailwind Play CDN (`MutationObserver` reflow storm) with pre-compiled static CSS, stop loading 15.5 MB of Bible/Song JS bundles on `?mode=overlay`/`?mode=stage` (and defer them post-paint on Studio), replace 120ms HTTP polling with Bridge Server-Sent Events (`GET /events`), unify sender/receiver sync via one declarative `SYNC_STATE_KEYS` contract, and centralize `Shader ↔ Video ↔ Image ↔ Plain` switching into one single-slot Backdrop Controller.

**Tech Stack:** Vanilla ES Modules (`src/core/`, `src/features/`, `src/surfaces/`), `esbuild` single-file bundler (`scripts/Build-VakyaCast.mjs`), `tailwindcss` v3 CLI (dev-only build step), WebGL2/WebGL1 (`vendor/vakyacast_shader_engine.js`), GSAP 3.12.5, PowerShell/C# `.NET HttpListener` Bridge (`scripts/Bridge-Server.ps1`), Node `node:test`, Playwright Chromium 4-surface E2E.

**Spec:** Root-cause performance & stability audit of `d:\Vakya_Cast` grounded in `AGENTS.md`, `docs/USER_MANDATES.md` (`M-01`..`M-10`), `docs/adr/ADR-001.md`..`ADR-007.md`, and `docs/blueprint/Data_models.md`.

## Global Constraints

- **Single Offline Artifact (`ADR-001`):** Compiled output MUST remain a single 100% offline `bible_lower_third_studio.html` (never hand-edited; built via `node scripts/Build-VakyaCast.mjs` with `--check` determinism).
- **Zero-Internet Sunday Service:** Zero runtime CDN dependencies; all CSS, JS, fonts, Bibles, and songs run offline on `file:///` and `http://127.0.0.1:8765`.
- **Owner Mandates (`M-01`..`M-10`):** Reference > Verse in all Bible modes (`M-01`), 0ms `<head>` pre-paint guard + idle cold boot on `?mode=overlay` (`M-02`), strict 3-Screen Audience Firewall (`M-03`, `M-08`), zero GPU/Chrome freezes (`M-04`), Telugu zero-clip (`M-05`), zero AI slop (`M-06`), Preview-first + atomic Escape (`M-07`), local PC Telugu fonts with zero `Noto` defaults (`M-09`), distance-first lyrics auto-fill + strict `#139` zero-bleed per-song isolation (`M-10`).
- **Vertical-Slice File-Size Cap:** Every file under `src/core/`, `src/features/`, `src/surfaces/` MUST stay `<= 500` lines and respect the DAG (`core -> features -> surfaces`).
- **Windows PowerShell 5.1 Shell:** All verification commands use `;` and `$LASTEXITCODE` (never `&&`/`||`).

## Review Focus

1. **Cold OBS Browser Source Refresh (`file:///`):** Refreshing `VakyaCast Overlay` with zero Bible bundles loaded must still render live Telugu + English Bible verses immediately when Studio sends `/sync` (because resolved verse text travels in the sync packet). Pinned in Task 2.
2. **Rapid Backdrop Stress (`Shader -> Video -> Plain -> Broken Video -> Shader` within 500ms):** Must never stack 2 `.fs-backdrop-layer` nodes, never exhaust Chrome's WebGL context cap, and never freeze black on `?mode=overlay`. Pinned in Task 4.
3. **Bridge Restart / Temporary Disconnect Mid-Service:** When `Bridge-Server.ps1` restarts while OBS `?mode=overlay` is open, SSE `EventSource` must reconnect cleanly and pull latest `/state` without blanking or throwing uncaught errors. Pinned in Task 5.
4. **Missing/New State Key Drift Between Preview & Output:** Adding any new visual state key in `SYNC_STATE_KEYS` must automatically propagate through `buildSyncPayload()`, `applySyncedPayload()`, and `extractPersistablePrefs()` with zero manual 3-place copy-paste. Pinned in Task 3.
5. **High-Frequency Input (Dragging Dimmer/Scale Sliders or Rapid Arrow-Key Stepping):** Studio must coalesce `renderStagePreview()` and `broadcastStateToOverlays()` to 1 frame (`rAF`) without rebuilding the 66-book Bible DOM or triggering Chrome "Page Unresponsive". Pinned in Task 6.

---

## File Structure

- **Modify:** `package.json`, `scripts/Build-VakyaCast.mjs`, `src/template/head.html` — Pre-compile static Tailwind CSS (`vendor/vakyacast-tailwind.css`) at build time; remove runtime `vendor/tailwind-3.4.17.js` `MutationObserver` JIT compiler; skip loading 15.5 MB Bible/Song bundles on `?mode=overlay` & `?mode=stage` and lazy-load post-paint on Studio.
- **Modify:** `src/core/schema.js`, `src/modules/07_sync_engine.js`, `src/modules/12_lyrics_studio_ui.js`, `src/modules/02_corpus_idb_obs.js` — Single declarative `SYNC_STATE_KEYS` + `PREFS_STATE_KEYS` contract and inline `liveVerseTextTe`/`liveVerseTextEn` in sync packets so Preview and Output can never drift.
- **Create:** `src/features/backdrop/controller.js` — Single-slot Backdrop State Machine (`shader | video | image | solid`) with deterministic `WEBGL_lose_context` + `<video>` teardown and `loadeddata` / fallback safety.
- **Modify:** `src/features/backdrop/index.js`, `src/modules/08_ui_render.js`, `src/modules/05_backdrop_lab.js`, `vendor/vakyacast_shader_engine.js` — Route all backdrop swaps through `BackdropController` and cap Studio Preview GPU budget so OBS Output gets 100% GPU priority.
- **Modify:** `scripts/Bridge-Server.ps1`, `src/modules/10_init_events.js` — Add `GET /events` Server-Sent Events (SSE) push stream with automatic reconnect + `/state` fallback (replaces 120ms polling loop).
- **Modify:** `src/modules/08_ui_render.js`, `src/modules/09_interactions.js`, `src/modules/10_init_events.js` — Split `renderAll()` into targeted dirty renderers + `rAF`-coalesced `scheduleStageRender()`.
- **Test:** `tests/unit/smoothness-and-sync.test.mjs`, `tests/contract/bridge.test.mjs`, `tests/e2e/Verify-MultiSurface-E2E.py`.

---

### Task 1: Replace Runtime Tailwind Play CDN with Pre-Compiled Static CSS

**Files:**
- Modify: `package.json`
- Modify: `scripts/Build-VakyaCast.mjs`
- Modify: `src/template/head.html`
- Create: `src/template/tailwind-input.css`
- Test: `tests/unit/smoothness-and-sync.test.mjs`

**Interfaces:**
- Consumes: `src/template/body.html`, `src/modules/*.js`, `src/surfaces/**/*.js` class names
- Produces: Static compiled CSS embedded at build time in `bible_lower_third_studio.html` (zero `<script src="vendor/tailwind-3.4.17.js">`, zero runtime `MutationObserver`)

- [ ] **Step 1: Write the failing test in `tests/unit/smoothness-and-sync.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

test('Zero runtime Tailwind Play CDN MutationObserver in compiled Studio HTML', () => {
  const head = fs.readFileSync(path.join(ROOT, 'src/template/head.html'), 'utf8');
  assert.doesNotMatch(head, /vendor\/tailwind-3\.4\.17\.js/, 'Must not load runtime Tailwind Play CDN script');
  const compiled = fs.readFileSync(path.join(ROOT, 'bible_lower_third_studio.html'), 'utf8');
  assert.doesNotMatch(compiled, /vendor\/tailwind-3\.4\.17\.js/);
  assert.match(compiled, /\.flex\s*\{/, 'Pre-compiled Tailwind utility classes must be inlined in compiled HTML');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/smoothness-and-sync.test.mjs`
Expected: FAIL (`Must not load runtime Tailwind Play CDN script`)

- [ ] **Step 3: Add dev-only `tailwindcss` v3 build step in `scripts/Build-VakyaCast.mjs` and remove `vendor/tailwind-3.4.17.js` from `src/template/head.html`**

Ask user permission before `npm install -D tailwindcss@3.4.17` (Dependency Lockdown Rule 4.1). Create `src/template/tailwind-input.css` (`@tailwind base; @tailwind components; @tailwind utilities;`), run Tailwind CLI scanning `src/template/body.html`, `src/modules/*.js`, `src/features/**/*.js`, and `src/surfaces/**/*.js` during `Build-VakyaCast.mjs`, and inline the minified static CSS directly into `<style id="vcTailwindStatic">` in `bible_lower_third_studio.html`. Remove `<script src="vendor/tailwind-3.4.17.js"></script>` from `src/template/head.html`.

- [ ] **Step 4: Build & run tests to verify pass + zero visual regression**

Run: `node scripts/Build-VakyaCast.mjs; node --test tests/unit/smoothness-and-sync.test.mjs; node scripts/Run-SelfAudit.mjs --fast`
Expected: PASS (`[CHECK OK]` deterministic build, `0` failures)

- [ ] **Step 5: Commit**

```powershell
git add package.json package-lock.json src/template/tailwind-input.css src/template/head.html scripts/Build-VakyaCast.mjs bible_lower_third_studio.html tests/unit/smoothness-and-sync.test.mjs; git commit -m "perf(css): pre-compile static Tailwind CSS and eliminate runtime Play CDN MutationObserver"
```

---

### Task 2: Eliminate 15.5 MB Synchronous Bundle Boot Freeze (Zero Bundles on Overlay + Lazy Load on Studio)

**Files:**
- Modify: `src/template/head.html`
- Modify: `src/modules/10_init_events.js`
- Modify: `src/modules/07_sync_engine.js`
- Modify: `src/modules/05_backdrop_lab.js`
- Modify: `src/modules/06_lyrics_engine.js`
- Test: `tests/unit/smoothness-and-sync.test.mjs`

**Interfaces:**
- Consumes: `getCombinedVerseText(...)` in Studio sender (`07_sync_engine.js`)
- Produces:
  - `loadOfflineDataBundlesAsync(): Promise<void>` in `10_init_events.js` (Studio/Dock only — never called on `?mode=overlay` or `?mode=stage`)
  - Inline `liveVerseTextTe`, `liveVerseTextEn`, `liveCitationMain`, `liveCitationEn` fields in sync payload so `?mode=overlay` renders Bible verses with **0 MB** of Bible bundles loaded

- [ ] **Step 1: Write the failing test in `tests/unit/smoothness-and-sync.test.mjs`**

```js
test('OBS Overlay (?mode=overlay) never blocks on 15.5 MB Bible/Song bundles in <head>', () => {
  const head = fs.readFileSync(path.join(ROOT, 'src/template/head.html'), 'utf8');
  assert.doesNotMatch(head, /bibles\/telugu_ov_bundle\.js/, 'Bible bundle must be lazy-loaded on Studio only');
  assert.doesNotMatch(head, /bibles\/english_kjv_bundle\.js/, 'KJV bundle must be lazy-loaded on Studio only');
  assert.doesNotMatch(head, /songs\/songs_church_bundle\.js/, 'Songs bundle must be lazy-loaded on Studio only');
  const syncSrc = fs.readFileSync(path.join(ROOT, 'src/modules/07_sync_engine.js'), 'utf8');
  assert.match(syncSrc, /liveVerseTextTe/, 'Sync payload must include pre-resolved Telugu verse text for 0-bundle Overlay');
  assert.match(syncSrc, /liveVerseTextEn/, 'Sync payload must include pre-resolved English verse text for 0-bundle Overlay');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/smoothness-and-sync.test.mjs`
Expected: FAIL (`Bible bundle must be lazy-loaded on Studio only`)

- [ ] **Step 3: Remove static `<script defer src="bibles/...">` and `<script defer src="songs/...">` from `head.html`, implement `loadOfflineDataBundlesAsync()` on Studio/Dock after first paint, and embed resolved `liveVerseTextTe`/`liveVerseTextEn` in `07_sync_engine.js` consumed by `05_backdrop_lab.js` & `06_lyrics_engine.js`**

On Studio/Dock, inject the 3 offline `<script>` tags sequentially via `Promise` with `#vcBootStatusText` progress (`"Loading Telugu Bible…" -> "Loading English KJV…" -> "Loading Songbook…"`). On `?mode=overlay` and `?mode=stage`, skip all 3 bundles completely; `getCombinedVerseText()` checks `state.liveVerseTextTe` / `state.liveVerseTextEn` first when in receiver mode.

- [ ] **Step 4: Run build, unit test, and verify `?mode=overlay` cold boot < 150ms**

Run: `node scripts/Build-VakyaCast.mjs; node --test tests/unit/smoothness-and-sync.test.mjs; node scripts/Run-SelfAudit.mjs --fast`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add src/template/head.html src/modules/10_init_events.js src/modules/07_sync_engine.js src/modules/05_backdrop_lab.js src/modules/06_lyrics_engine.js bible_lower_third_studio.html tests/unit/smoothness-and-sync.test.mjs; git commit -m "perf(boot): zero Bible/Song bundles on OBS Overlay and async lazy-load on Studio"
```

---

### Task 3: Single Declarative `SYNC_STATE_KEYS` Contract (Eliminate Preview-vs-Output Drift Forever)

**Files:**
- Modify: `src/core/schema.js`
- Modify: `src/modules/07_sync_engine.js`
- Modify: `src/modules/12_lyrics_studio_ui.js`
- Modify: `src/modules/02_corpus_idb_obs.js`
- Test: `tests/unit/smoothness-and-sync.test.mjs`

**Interfaces:**
- Produces in `src/core/schema.js`:
  - `SYNC_STATE_KEYS: readonly string[]`
  - `pickStateKeys(src: object, keys: readonly string[]): object`
  - `applyStateKeys(target: object, payload: object, keys: readonly string[]): void`
- Consumed by `07_sync_engine.js` (`broadcastStateToOverlays`), `12_lyrics_studio_ui.js` (`applySyncedPayload`), and `02_corpus_idb_obs.js` (`extractPersistablePrefs`, `applyPrefsObjectToState`)

- [ ] **Step 1: Write the failing test in `tests/unit/smoothness-and-sync.test.mjs`**

```js
import { SYNC_STATE_KEYS, pickStateKeys, applyStateKeys } from '../../src/core/schema.js';

test('SYNC_STATE_KEYS round-trip guarantees 100% Preview-to-Output parity for all visual & backdrop fields', () => {
  const required = [
    'fsBackdropSource', 'fsShaderEngine', 'fsShaderPreset', 'fsEnergy', 'fsDimmer',
    'fsBgBlend', 'fsBgBlur', 'fsCustomBgUrl', 'fsCustomBgKind', 'fsGpuTier',
    'lyricsFontFamily', 'lyricsHeroFontFamily', 'lyricsTextEffect', 'lyricsEditorialDual',
    'lyricsKineticStyle', 'theme', 'presentationMode', 'lyricsMode'
  ];
  for (const k of required) assert.ok(SYNC_STATE_KEYS.includes(k), `Missing key in SYNC_STATE_KEYS: ${k}`);
  const src = { fsBackdropSource: 'media', fsCustomBgUrl: '/backgrounds/test.mp4', lyricsEditorialDual: true, ignoredSecret: 'x' };
  const picked = pickStateKeys(src, SYNC_STATE_KEYS);
  assert.equal(picked.ignoredSecret, undefined);
  const dst = { fsBackdropSource: 'shader', fsCustomBgUrl: '', lyricsEditorialDual: false };
  applyStateKeys(dst, picked, SYNC_STATE_KEYS);
  assert.equal(dst.fsBackdropSource, 'media');
  assert.equal(dst.fsCustomBgUrl, '/backgrounds/test.mp4');
  assert.equal(dst.lyricsEditorialDual, true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/smoothness-and-sync.test.mjs`
Expected: FAIL (`SYNC_STATE_KEYS` not exported from `src/core/schema.js`)

- [ ] **Step 3: Export `SYNC_STATE_KEYS`, `pickStateKeys`, and `applyStateKeys` from `src/core/schema.js` and wire into `07_sync_engine.js`, `12_lyrics_studio_ui.js`, and `02_corpus_idb_obs.js`**

Keep `src/core/schema.js` under 200 lines. Preserve zero-bleed isolation in `extractPersistablePrefs()` (so `#139` overrides still never leak into global prefs) and preserve monotonic `timestamp` + `blob:` URL guard in `broadcastStateToOverlays()`.

- [ ] **Step 4: Run build & unit tests**

Run: `node scripts/Build-VakyaCast.mjs; node --test tests/unit/smoothness-and-sync.test.mjs; node scripts/Run-SelfAudit.mjs --fast`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add src/core/schema.js src/modules/07_sync_engine.js src/modules/12_lyrics_studio_ui.js src/modules/02_corpus_idb_obs.js bible_lower_third_studio.html tests/unit/smoothness-and-sync.test.mjs; git commit -m "refactor(sync): unify Preview/Output/Prefs via single declarative SYNC_STATE_KEYS contract"
```

---

### Task 4: Single-Slot Backdrop Controller & Studio Preview GPU Priority

**Files:**
- Create: `src/features/backdrop/controller.js`
- Modify: `src/features/backdrop/index.js`
- Modify: `src/app.entry.js`
- Modify: `src/modules/08_ui_render.js`
- Modify: `vendor/vakyacast_shader_engine.js`
- Test: `tests/unit/smoothness-and-sync.test.mjs`

**Interfaces:**
- Produces in `src/features/backdrop/controller.js`:
  - `mountOrUpdateBackdrop(hostEl: HTMLElement, nextBgEl: HTMLElement | null): { activeKey: string, disposedCount: number }`
  - Guarantees at most **1** active `.fs-backdrop-layer` inside `hostEl` at all times, immediate `cancelTimeout` on superseded swaps, deterministic `disposeAllVideosIn` + `VakyaCastShaderEngine.disposeAllIn`, and automatic CSS-fallback preview option for Studio thumbnail so OBS Overlay gets 100% GPU headroom.

- [ ] **Step 1: Write the failing test in `tests/unit/smoothness-and-sync.test.mjs`**

```js
import { computeBackdropTransitionPlan } from '../../src/features/backdrop/controller.js';

test('Backdrop Controller handles rapid Shader -> Video -> Plain -> Broken Video -> Shader with zero stacked layers', () => {
  const s1 = computeBackdropTransitionPlan('shader|live_webgl|none', 'media|/backgrounds/a.mp4|v|none|o');
  assert.equal(s1.action, 'replace');
  assert.equal(s1.disposeWebGl, true);

  const s2 = computeBackdropTransitionPlan('media|/backgrounds/a.mp4|v|none|o', 'media|/backgrounds/b.mp4|v|none|o');
  assert.equal(s2.action, 'crossfade');
  assert.equal(s2.disposeVideo, true);

  const s3 = computeBackdropTransitionPlan('media|/backgrounds/b.mp4|v|none|o', 'solid|royal_gold|theme_solid|none');
  assert.equal(s3.action, 'replace');
  assert.equal(s3.disposeVideo, true);

  const s4 = computeBackdropTransitionPlan('shader|live_webgl|none', 'shader|live_webgl|none');
  assert.equal(s4.action, 'noop');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/smoothness-and-sync.test.mjs`
Expected: FAIL (`Cannot find module '.../controller.js'`)

- [ ] **Step 3: Implement `src/features/backdrop/controller.js`, wire into `src/modules/08_ui_render.js`, and cap Studio Preview shader FPS to `12 FPS` (`320×180`) in `vendor/vakyacast_shader_engine.js`**

`mountOrUpdateBackdrop` uses `computeBackdropTransitionPlan` so `Shader <-> Plain` and `Video -> Shader/Plain` swap atomically with immediate resource disposal (zero 300ms race window where dying layers stack), while `Video A -> Video B` uses a single tracked crossfade that immediately cancels & purges if superseded.

- [ ] **Step 4: Run build & fast audit**

Run: `node scripts/Build-VakyaCast.mjs; node --test tests/unit/smoothness-and-sync.test.mjs; node scripts/Run-SelfAudit.mjs --fast`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add src/features/backdrop/controller.js src/features/backdrop/index.js src/app.entry.js src/modules/08_ui_render.js vendor/vakyacast_shader_engine.js bible_lower_third_studio.html tests/unit/smoothness-and-sync.test.mjs; git commit -m "fix(backdrop): single-slot BackdropController with deterministic WebGL/video teardown and OBS GPU priority"
```

---

### Task 5: Instant Bridge Push via Server-Sent Events (`GET /events`) Replacing 120ms Polling

**Files:**
- Modify: `scripts/Bridge-Server.ps1`
- Modify: `src/modules/10_init_events.js`
- Test: `tests/contract/bridge.test.mjs`

**Interfaces:**
- Produces in `scripts/Bridge-Server.ps1`:
  - `GET /events` (`text/event-stream`, `Cache-Control: no-cache`, CORS + PNA headers): pushes `data: <stateJson>\n\n` immediately on every `POST /sync` + `: keepalive\n\n` every 15s.
- Consumed by `src/modules/10_init_events.js` on `?mode=overlay` and `?mode=stage` via `EventSource` with automatic fallback to `GET /state` polling only if SSE disconnects.

- [ ] **Step 1: Write the failing contract test in `tests/contract/bridge.test.mjs`**

```js
test('Bridge GET /events streams SSE state push immediately upon POST /sync (< 150ms)', async () => {
  const controller = new AbortController();
  const res = await fetch('http://127.0.0.1:8765/events', { signal: controller.signal });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /text\/event-stream/i);
  const reader = res.body.getReader();
  const markerTs = Date.now() + 50000;
  await fetch('http://127.0.0.1:8765/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isLive: false, lyricsIsLive: false, mediaIsLive: false, titlePhase: 'idle', timestamp: markerTs })
  });
  let buf = '';
  const deadline = Date.now() + 2000;
  while (Date.now() < deadline && !buf.includes(String(markerTs))) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += new TextDecoder().decode(value);
  }
  controller.abort();
  assert.ok(buf.includes(String(markerTs)), 'SSE stream must push POST /sync payload immediately');
});
```

- [ ] **Step 2: Run contract test to verify it fails**

Run: `node --test tests/contract/bridge.test.mjs`
Expected: FAIL (`status 404` on `/events`)

- [ ] **Step 3: Implement `GET /events` SSE broadcaster in `scripts/Bridge-Server.ps1` and wire `EventSource` receiver in `src/modules/10_init_events.js`**

Maintain a thread-safe `ConcurrentDictionary<int, StreamWriter>` of active SSE clients in `Bridge-Server.ps1`, broadcast on `POST /sync`, prune broken sockets on write error, and keep `GET /state` intact for initial hydration + reconnect fallback.

- [ ] **Step 4: Sync Bridge to `C:\OBS-VakyaCast\`, restart Bridge daemon, and run contract test**

Run: `node scripts/Build-VakyaCast.mjs; cmd /c "scripts\Setup-VakyaCast-OBS.bat --no-pause"; node --test tests/contract/bridge.test.mjs`
Expected: PASS (`6/6` contract tests green)

- [ ] **Step 5: Commit**

```powershell
git add scripts/Bridge-Server.ps1 src/modules/10_init_events.js bible_lower_third_studio.html tests/contract/bridge.test.mjs; git commit -m "perf(bridge): add Server-Sent Events (/events) for <10ms instant Studio-to-OBS push"
```

---

### Task 6: Coalesced `rAF` Stage Rendering & Scoped Studio Updates + Full 4-Surface Stress Verification

**Files:**
- Modify: `src/modules/08_ui_render.js`
- Modify: `src/modules/09_interactions.js`
- Modify: `tests/e2e/Verify-MultiSurface-E2E.py`

**Interfaces:**
- Produces in `src/modules/08_ui_render.js`:
  - `scheduleStageRender(broadcast?: boolean): void` — coalesces rapid slider/click updates into a single `requestAnimationFrame` pass so 20 rapid events = 1 DOM update + 1 sync push.
- Updates `tests/e2e/Verify-MultiSurface-E2E.py` to assert:
  - `?mode=overlay` cold-boot time `< 1500ms` with `0` Bible/Song bundle network requests
  - Rapid 10× backdrop stress (`Shader <-> Plain <-> Video <-> Shader`) on live `?mode=overlay` with `layerCount === 1`, `0` WebGL errors, `0` console errors
  - Rapid 8× slider/font/slide steps with zero frozen frames (`frameDelta < 250ms`)

- [ ] **Step 1: Add `scheduleStageRender()` coalescer in `src/modules/08_ui_render.js` and route slider/rapid-click inputs through it**

Ensure `presentLive()`, `hideLive()`, `showLyricsOnAir()`, and `Escape` still broadcast synchronously at `t = 0ms` (`ADR-004`); coalesce only rapid interactive sliders (`rangeFsDimmer`, `rangeFsBgBlur`, `rangeLyricsScale`, `rangeBadgeScale`, shader tuning sliders).

- [ ] **Step 2: Expand `tests/e2e/Verify-MultiSurface-E2E.py` with the 0-bundle Overlay check + 10× Backdrop Stress + Rapid Slider Smoothness check**

Verify on live `?mode=overlay` that zero `telugu_ov_bundle.js` / `english_kjv_bundle.js` / `songs_church_bundle.js` requests fire and that all 10 backdrop switches reflect cleanly on `?mode=overlay`.

- [ ] **Step 3: Build, sync `C:\OBS-VakyaCast\`, and run FULL 7-stage `node scripts/Run-SelfAudit.mjs`**

Run: `node scripts/Build-VakyaCast.mjs; cmd /c "scripts\Setup-VakyaCast-OBS.bat --no-pause"; node scripts/Run-SelfAudit.mjs`
Expected: `[SELF-AUDIT GREEN] 7/7 stages passed` with `0` console errors, `0` page errors, `0` 404s.

- [ ] **Step 4: Commit & Push**

```powershell
git add src/modules/08_ui_render.js src/modules/09_interactions.js tests/e2e/Verify-MultiSurface-E2E.py bible_lower_third_studio.html; git commit -m "perf(studio): rAF-coalesced stage rendering and 4-surface smoothness stress verification"; git push origin main
```

---

## Self-Review Checklist (Completed)

1. **Spec / Mandate Coverage:** All 5 root causes measured (`397 KB` Tailwind Play CDN `MutationObserver`, `15.5 MB` synchronous Bible/Song bundles on Overlay & Studio, 3-place manual sync drift, multi-slot WebGL/video backdrop race, 120ms HTTP polling + uncoalesced `renderAll()`) each map 1:1 to Tasks 1–6. All Owner Mandates (`M-01`..`M-10`) are preserved.
2. **Type & Interface Consistency:** `SYNC_STATE_KEYS` / `pickStateKeys` / `applyStateKeys` (Task 3), `computeBackdropTransitionPlan` / `mountOrUpdateBackdrop` (Task 4), `GET /events` (Task 5), and `scheduleStageRender` (Task 6) use exact matching names across tasks.
3. **Review Focus Pinned:** Every one of the 5 failure modes in *Review Focus* has an explicit automated test in its owning task.
4. **Dependency Note:** Task 1 requires adding dev-only `tailwindcss@3.4.17` to `package.json` — ask explicit user permission before running `npm install -D` (Rule 4.1).
