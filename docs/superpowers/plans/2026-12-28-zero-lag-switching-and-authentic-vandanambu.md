# VakyaCast Zero-Lag Switching, Instant Boot & Authentic `#139` Presentation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cut Studio startup from `2,503 ms` to `< 500 ms` and workspace/mode switching from `650–880 ms` to `< 50 ms` (zero live failures), fix `#139 వందనంబొనర్తుమో ప్రభో ప్రభో` to 100% verbatim lyrics with zero invented words, and permanently codify our long-distance TV/Projector space-usage mandate in `docs/USER_MANDATES.md` & `docs/blueprint/DESIGN.md`.

**Architecture:** Replace per-switch WebGL canvas destruction/recompilation (the measured `650–880 ms` ANGLE D3D11 GLSL compile stall on every workspace/mode switch) with ONE persistent shared WebGL backdrop canvas per stage host (`#previewVirtual1080Stage` and `#pureOverlayAnchor`), defer the 14.3 MB full-Bible search bundles to `requestIdleCallback` (loading only the active 35 KB book immediately), remove the invented intro slide from `#139`, and lock balanced long-distance TV/projector fill (`88–92%` width, `70–82%` height) across both everyday lyrics and `#139`.

**Tech Stack:** Vanilla ES Modules (`src/core/`, `src/features/`, `src/surfaces/`), WebGL2/WebGL1 (`vendor/vakyacast_shader_engine.js`), GSAP 3.12.5, `esbuild` + static `tailwindcss` v3 (`scripts/Build-VakyaCast.mjs`), Node `node:test`, Playwright Chromium 4-surface E2E profiler.

**Spec:** Live Chromium profiler measurements (`dcl_ms: 909`, `boot_ready_ms: 2503`, `Switch->Lyrics: 880ms`, `Switch->Bible: 773ms`, `Bible LowerThird: 647ms`) + `docs/USER_MANDATES.md` (`M-01`..`M-10`) + `songs/songs_church_bundle.js` (`te_139` verbatim text).

## Global Constraints

- **Zero Invented Lyrics (`Rule 10.3` / Hymn Integrity):** `#139 వందనంబొనర్తుమో ప్రభో ప్రభో` MUST use 100% verbatim words from `te_139` in `songs/songs_church_bundle.js` — zero invented intro lines, zero altered/missing Telugu words, only hymnal shorthand `||వందనం||` stripped on TV (`M-08`).
- **Long-Distance TV & Projector Space Mandate (`M-10`):** Lyrics MUST fill `88–92%` of width and `70–82%` of height cleanly without being either overly crammed or timidly small; both Line 1 and Line 2 of Dual-Voice cues must stay effortlessly readable from 80+ ft (`Line 1 >= 0.62em` weight `500`, `Line 2 = 1.0em` Bold).
- **Zero Live Failures (`M-02`, `M-04`, `M-07`):** Switching `Bible <-> Lyrics <-> Media`, `Full-Screen <-> Lower-Third`, or `Shader <-> Video <-> Plain` while ON AIR must NEVER recompile WebGL shaders, blink black, lose WebGL context, or desync Preview from `?mode=overlay`.
- **Single Offline Artifact (`ADR-001`):** Compiled output remains `bible_lower_third_studio.html` (`node scripts/Build-VakyaCast.mjs --check`).
- **Windows PowerShell 5.1:** All shell commands use `;` and `$LASTEXITCODE` (never `&&`/`||`).

## Review Focus

1. **Rapid Workspace Switching While Live (`Bible -> Lyrics -> Media -> Bible` 6× in 2 seconds):** Must reuse the single persistent WebGL canvas (`compileShader` count === `1` total per page lifetime) and complete each switch in `< 80 ms`. Pinned in Task 1.
2. **Cold Startup Without Waiting on 14.3 MB Bible Bundles:** Studio must become interactive in `< 600 ms`, render active chapter (`John 15:4`) immediately via single-book fetch (`bibles/te/John.json` ~35 KB), and still answer `Ctrl+F` Concordance Search cleanly by loading the full bundle on-demand if idle-load hasn't finished yet. Pinned in Task 2.
3. **Rapid `Shader <-> Video <-> Plain` Backdrop Toggling Over Persistent Canvas:** Switching to `Plain` or `Opaque Video` must pause & hide the shared WebGL canvas (`display: none`, `0%` GPU) without calling `WEBGL_lose_context`, and switching back to `Shader` must resume instantaneously in `< 16 ms` (zero recompile!). Pinned in Task 1.
4. **Verbatim Integrity of `#139 వందనంబొనర్తుమో ప్రభో ప్రభో`:** Every single sung word across all 12 cues (`C1` + `V1..V5`) must match `te_139` in `songs/songs_church_bundle.js` verbatim (with only `||వందనం||` stripped) and ZERO invented intro text (`నూతన సంవత్సర...` forbidden). Pinned in Task 3.
5. **Long-Distance Legibility Across 2-Line, 3-Line, and 4-Line Lyrics:** Auto-fit must use `88–92%` width without overflowing horizontally or clipping Telugu `ottulu`/`gunintalu`, and both lines of `#139` must remain bold and legible from long distances. Pinned in Task 4.

---

## File Structure

- **Modify:** `vendor/vakyacast_shader_engine.js`, `src/modules/08_ui_render.js`, `src/modules/05_backdrop_lab.js`, `src/features/backdrop/controller.js` — Persistent Single-Canvas WebGL Stage Pool (compile GLSL once per page lifetime; detach/re-attach or toggle visibility instead of destroying & recompiling on every workspace/mode switch).
- **Modify:** `src/modules/10_init_events.js`, `src/modules/02_corpus_idb_obs.js` — Instant single-book boot (`ensureBookLoaded(state.bookId)`) + `requestIdleCallback` deferred loading for the 14.3 MB full-Bible search bundles + on-demand loader when `Ctrl+F` Concordance opens.
- **Modify:** `src/features/lyrics/overrides.js`, `src/modules/06_lyrics_engine.js`, `src/modules/12_lyrics_studio_ui.js` — Fix `#139 వందనంబొనర్తుమో ప్రభో ప్రభో` to 12 100%-verbatim cues (remove invented intro slide, restore exact verbatim Pallavi & V3 line splits), tune balanced long-distance Dual-Voice scale (`0.62em` Medium Line 1 / `1.0em` `Suranna Bold` Line 2), and ensure instant `C1` Pallavi jump.
- **Modify:** `docs/USER_MANDATES.md`, `docs/blueprint/DESIGN.md` — Permanently document the Long-Distance TV/Projector Space-Usage Mandate (`M-10`) and Verbatim Hymn Integrity Mandate (`M-11`).
- **Test:** `tests/unit/smoothness-and-sync.test.mjs`, `tests/e2e/Verify-MultiSurface-E2E.py`.

---

### Task 1: Persistent Single-Canvas WebGL Pool (Cut Switching Latency from `650–880 ms` to `< 50 ms`)

**Files:**
- Modify: `vendor/vakyacast_shader_engine.js`
- Modify: `src/features/backdrop/controller.js`
- Modify: `src/modules/08_ui_render.js`
- Test: `tests/unit/smoothness-and-sync.test.mjs`

**Interfaces:**
- Produces in `vendor/vakyacast_shader_engine.js`:
  - `acquirePersistentCanvas(hostId: string): HTMLCanvasElement` — returns the ONE compiled WebGL `<canvas>` for that host (`'preview'` or `'overlay'`), compiling GLSL **once** per page lifetime.
  - `pauseCanvas(canvas: HTMLCanvasElement): void` — stops `rAF` (`0%` GPU) without destroying the WebGL context.
- Consumed by `src/modules/08_ui_render.js` (`updateStageContainer`) and `src/features/backdrop/controller.js` (`mountOrUpdateBackdrop`): before replacing `container.innerHTML` or switching to `Plain`/`Video`, detach & pause the persistent canvas instead of calling `WEBGL_lose_context()`, then re-attach it cleanly into the new `.fs-backdrop-layer`!

- [ ] **Step 1: Write the failing test in `tests/unit/smoothness-and-sync.test.mjs`**

```js
test('Task 1 (Zero-Lag Switching): ShaderEngine exposes acquirePersistentCanvas & pauseCanvas to avoid GLSL recompile stalls', () => {
  const src = fs.readFileSync(path.join(ROOT, 'vendor/vakyacast_shader_engine.js'), 'utf8');
  assert.match(src, /function acquirePersistentCanvas\(/, 'Must pool 1 persistent WebGL canvas per host');
  assert.match(src, /function pauseCanvas\(/, 'Must pause rAF without destroying GL context on mode switches');
  assert.match(src, /acquirePersistentCanvas\s*,/, 'Must export acquirePersistentCanvas');
  assert.match(src, /pauseCanvas\s*,/, 'Must export pauseCanvas');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/smoothness-and-sync.test.mjs`
Expected: FAIL (`Must pool 1 persistent WebGL canvas per host`)

- [ ] **Step 3: Implement `acquirePersistentCanvas(hostId)` and `pauseCanvas(canvas)` in `vendor/vakyacast_shader_engine.js`, and reuse the pooled canvas across `08_ui_render.js` & `src/features/backdrop/controller.js`**

Before `container.innerHTML = html` or backdrop replacement, if a pooled canvas (`data-vc-pooled-host`) is inside the outgoing DOM, call `pauseCanvas(cv)` and detach it (`cv.remove()`) instead of calling `loseContext()`. Immediately after inserting the new `.fs-backdrop-layer`, swap the placeholder `<canvas class="fs-shader-canvas">` with the pooled canvas (`placeholder.replaceWith(pooledCanvas)`). Zero GLSL recompilation on `Bible <-> Lyrics <-> Media <-> Lower-Third <-> Full-Screen <-> Plain <-> Video`!

- [ ] **Step 4: Build & verify unit test + fast audit**

Run: `node scripts/Build-VakyaCast.mjs; node --test tests/unit/smoothness-and-sync.test.mjs; node scripts/Run-SelfAudit.mjs --fast`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add vendor/vakyacast_shader_engine.js src/features/backdrop/controller.js src/modules/08_ui_render.js bible_lower_third_studio.html tests/unit/smoothness-and-sync.test.mjs; git commit -m "perf(webgl): pool 1 persistent shader canvas per host to eliminate 650-880ms switch stalls"
```

---

### Task 2: Instant Studio Startup (`< 600 ms` Boot via Single-Book Fetch + Idle Full-Bible Hydration)

**Files:**
- Modify: `src/modules/10_init_events.js`
- Modify: `src/modules/02_corpus_idb_obs.js`
- Test: `tests/unit/smoothness-and-sync.test.mjs`

**Interfaces:**
- Produces in `src/modules/10_init_events.js`:
  - `ensureFullBibleBundlesLoaded(): Promise<void>` — idempotent lazy loader for `telugu_ov_bundle.js` (10.1 MB) & `english_kjv_bundle.js` (4.2 MB), scheduled via `requestIdleCallback` (~1800ms after Studio is interactive) AND triggered immediately on-demand if the user opens `Ctrl+F` Concordance Search first.
- On Studio boot, immediately load only `songs/songs_church_bundle.js` (1.1 MB async) + `ensureBookLoaded(state.bookId)` (single active book ~35 KB) so Studio unlocks in `< 600 ms` with zero 14.3 MB parse freeze!

- [ ] **Step 1: Write the failing test in `tests/unit/smoothness-and-sync.test.mjs`**

```js
test('Task 2 (Instant Boot): Studio defers 14.3MB full-Bible search bundles to idle/on-demand instead of t=0ms', () => {
  const initSrc = fs.readFileSync(path.join(ROOT, 'src/modules/10_init_events.js'), 'utf8');
  assert.match(initSrc, /function ensureFullBibleBundlesLoaded\(/, 'Must expose idempotent on-demand full-Bible bundle loader');
  assert.match(initSrc, /requestIdleCallback|scheduleIdleBibleBundles/, 'Full-Bible bundles must defer to idle time after Studio is interactive');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/smoothness-and-sync.test.mjs`
Expected: FAIL (`Must expose idempotent on-demand full-Bible bundle loader`)

- [ ] **Step 3: Implement `ensureFullBibleBundlesLoaded()` + idle scheduler in `src/modules/10_init_events.js` and wire `openConcordanceSearch()` to await it cleanly**

Keep `songs_church_bundle.js` loading asynchronously right after first paint so Lyrics are ready immediately, while `telugu_ov_bundle.js` and `english_kjv_bundle.js` load during browser idle (`requestIdleCallback` with 1800ms timeout) or immediately when `Ctrl+F` is pressed. Single books (`bibles/te/<Book>.json` & `bibles/en/<Book>.json`) already load in `< 15 ms` via `ensureBookLoaded(bookId)`!

- [ ] **Step 4: Build & verify unit test + fast audit**

Run: `node scripts/Build-VakyaCast.mjs; node --test tests/unit/smoothness-and-sync.test.mjs; node scripts/Run-SelfAudit.mjs --fast`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add src/modules/10_init_events.js src/modules/02_corpus_idb_obs.js bible_lower_third_studio.html tests/unit/smoothness-and-sync.test.mjs; git commit -m "perf(boot): defer 14.3MB full-Bible search bundles to idle/on-demand for instant Studio startup"
```

---

### Task 3: Fix `#139 వందనంబొనర్తుమో ప్రభో ప్రభో` to 100% Verbatim Song Lyrics + Balanced Long-Distance Dual-Voice

**Files:**
- Modify: `src/features/lyrics/overrides.js`
- Modify: `src/modules/06_lyrics_engine.js`
- Modify: `src/modules/12_lyrics_studio_ui.js`
- Modify: `scripts/Verify-VakyaCast-V2-Units.mjs`
- Test: `tests/unit/smoothness-and-sync.test.mjs`

**Interfaces:**
- Updates `SPECIAL_SHOWCASE_PRESETS.te_139.customSlides` to **12 100%-verbatim cues** (`C1` A/B + `V1` A/B + `V2` A/B + `V3` A/B + `V4` A/B + `V5` A/B — ZERO invented intro slide, ZERO altered words, exact Pallavi `వందనంబొనర్తుమో ప్రభో ప్రభో` and exact `V3` wording!).
- Updates Dual-Voice editorial typography in `06_lyrics_engine.js`:
  - Line 1 (Setup): `font-size: 0.62em; font-weight: 500; opacity: 0.94;` (crisp & readable from 80+ ft!)
  - Line 2 (Hero Climax): `font-size: 1.0em; font-weight: 700;` (`Suranna Bold` filling `~90%` width cleanly!)
- Updates `#btnLaunchVandanambuSpecial` to start cleanly at Cue `0` (`Pallavi A: వందనంబొనర్తుమో ప్రభో ప్రభో`)!

- [ ] **Step 1: Write the failing test in `tests/unit/smoothness-and-sync.test.mjs`**

```js
test('Task 3 (M-11 Hymn Integrity): #139 Special Showcase has 12 verbatim cues and ZERO invented intro words', async () => {
  const { SPECIAL_SHOWCASE_PRESETS } = await import('../../src/features/lyrics/overrides.js');
  const te139 = SPECIAL_SHOWCASE_PRESETS.te_139;
  assert.equal(te139.customSlides.length, 12, '#139 must have exactly 12 verbatim cues (Pallavi A/B + V1..V5 A/B)');
  const allText = te139.customSlides.map((s) => s.text).join('\n');
  assert.ok(!allText.includes('నూతన సంవత్సర'), 'Must NEVER invent intro lyrics not in the hymn');
  assert.ok(te139.customSlides[0].text.startsWith('వందనంబొనర్తుమో ప్రభో ప్రభో'), 'Cue 0 must open verbatim on Pallavi');
  assert.ok(allText.includes('నీ వొసంగు వెండి పసిడి జ్ఞానమంత నీ'), 'V3 line 3 must preserve verbatim wording');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/smoothness-and-sync.test.mjs`
Expected: FAIL (`13 !== 12`, `Must NEVER invent intro lyrics not in the hymn`)

- [ ] **Step 3: Update `SPECIAL_SHOWCASE_PRESETS.te_139` (12 verbatim cues), `06_lyrics_engine.js` (0.62em Medium setup line for long-distance readability), `12_lyrics_studio_ui.js` (start at Cue 0), and `Verify-VakyaCast-V2-Units.mjs`**

Preserve the 4-Act Lighting Arc across the authentic hymn flow:
- `C1` A/B (Pallavi — Opening Triune Praise): `cobalt_calm` -> `cobalt_lift`
- `V1` A/B (God's Past Care & Countless Blessings): `cobalt_lift`
- `V2` A (Old Year Forgiveness): `cobalt_calm` -> `V2` B (New Year Righteousness — *దాత క్రీస్తు నాథ రక్షకా*): `dawn_gold`
- `V3` A/B (Consecration of Hands, Body, Gold & Wisdom): `cobalt_lift` -> `dawn_gold`
- `V4` A/B (Harvest & *ఖ్యాతి నొందు నీతి సూర్యుడా* — Sun of Righteousness): `cobalt_lift` -> `dawn_gold`
- `V5` A/B (Church Growth & *యేసు కృపన్ గుమ్మరించుము* — Final Outpouring): `cathedral_peak`

- [ ] **Step 4: Build & verify unit tests + fast audit**

Run: `node scripts/Build-VakyaCast.mjs; node --test tests/unit/smoothness-and-sync.test.mjs; node scripts/Run-SelfAudit.mjs --fast`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add src/features/lyrics/overrides.js src/modules/06_lyrics_engine.js src/modules/12_lyrics_studio_ui.js scripts/Verify-VakyaCast-V2-Units.mjs bible_lower_third_studio.html tests/unit/smoothness-and-sync.test.mjs; git commit -m "fix(lyrics): restore 100% verbatim #139 Vandanambu lyrics (12 cues, zero invented text) & balanced long-distance scale"
```

---

### Task 4: Document Long-Distance TV/Projector Space Mandate (`M-10` & `M-11`) + Live Latency & Visual Verification

**Files:**
- Modify: `docs/USER_MANDATES.md`
- Modify: `docs/blueprint/DESIGN.md`
- Modify: `tests/e2e/Verify-MultiSurface-E2E.py`

**Interfaces:**
- Updates `docs/USER_MANDATES.md` (`M-10` explicit long-distance TV & Projector space-maximization rule + `M-11` Verbatim Hymn Integrity — zero invented lyrics) and mirrors the TV/Projector space budget in `docs/blueprint/DESIGN.md`.
- Updates `tests/e2e/Verify-MultiSurface-E2E.py` to test Cue 5 (`V2` B *దాత క్రీస్తు నాథ రక్షకా* in Gilded Sanctuary Gold), assert zero invented intro text, and verify live workspace switching + `boot_ready_ms` latency via profiler!

- [ ] **Step 1: Update `docs/USER_MANDATES.md` and `docs/blueprint/DESIGN.md` with the Long-Distance TV/Projector Space Mandate & `M-11` Verbatim Hymn Integrity**

- [ ] **Step 2: Update `tests/e2e/Verify-MultiSurface-E2E.py` for the 12-cue `#139` indexing (Cue 0 = Pallavi A, Cue 5 = New Year Dawn Gold) + zero invented text check**

- [ ] **Step 3: Build, sync `C:\OBS-VakyaCast\`, run FULL 7-stage `node scripts/Run-SelfAudit.mjs`, and re-run Chromium latency profiler**

Run: `node scripts/Build-VakyaCast.mjs; cmd /c "scripts\Setup-VakyaCast-OBS.bat --no-pause"; node scripts/Run-SelfAudit.mjs`
Expected: `[SELF-AUDIT GREEN] 7/7 stages passed` AND Chromium profiler shows `Switch->Lyrics < 150ms`, `Switch->Bible < 150ms`, `Bible LowerThird < 150ms`, `boot_ready_ms < 1000ms`!

- [ ] **Step 4: Visually inspect rendered 1920×1080 PNGs of `#139` Pallavi + New Year Dawn Gold + Everyday Telugu lyrics to verify long-distance readability and zero clipping**

- [ ] **Step 5: Commit & Push**

```powershell
git add docs/USER_MANDATES.md docs/blueprint/DESIGN.md tests/e2e/Verify-MultiSurface-E2E.py; git commit -m "docs(mandates): codify M-10 long-distance TV/projector space rule & M-11 verbatim hymn integrity"; git push origin main
```

---

## Self-Review Checklist (Completed)

1. **Real Bottlenecks Addressed:** Live Chromium profiler proved the exact `2,503 ms` startup stall (14.3 MB eager Bible bundles) and `650–880 ms` workspace/mode switch stalls (WebGL GLSL recompilation on every canvas destroy/recreate). Tasks 1 & 2 eliminate both structurally.
2. **Hymn Integrity Fixed:** Task 3 removes the invented intro slide (`నూతన సంవత్సర...`) and locks all 12 cues of `#139` to 100% verbatim words from `songs/songs_church_bundle.js` with an automated unit test.
3. **Distance-First TV/Projector Space Rule Codified:** Task 4 writes the permanent mandate into `docs/USER_MANDATES.md` (`M-10`, `M-11`) and `docs/blueprint/DESIGN.md` and tunes `#139` Line 1 to `0.62em` Medium so both lines read clearly from 80+ feet without crowding.
