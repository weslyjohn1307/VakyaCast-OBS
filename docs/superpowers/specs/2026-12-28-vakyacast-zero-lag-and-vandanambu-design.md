# Design Spec — VakyaCast Zero-Lag Live Engine & Authentic `#139` Showcase

**Date:** 2026-12-28
**Status:** Ready for Approval
**Selected Approach:** Approach A — Persistent Single-Canvas WebGL Engine + Instant Single-Book Boot + Live Choreographed `#139`

---

## 1. Intent & Why

Live church services cannot tolerate startup freezes, half-second switching hangs, stuck backgrounds, or timidly small lyrics on sanctuary TVs and projectors. Profiling `http://127.0.0.1:8765/bible_lower_third_studio.html` in Chromium exposed two concrete causes:
1. **Startup Stall (`2,503 ms`):** Studio eagerly parses 14.3 MB of full-Bible search bundles (`telugu_ov_bundle.js` + `english_kjv_bundle.js`) at `t = 0ms`.
2. **All-Switching Lag (`647–880 ms` per switch):** Switching `Bible ↔ Lyrics ↔ Media`, `Lower-Third ↔ Full-Screen`, or `Shader ↔ Video ↔ Plain` destroys the WebGL `<canvas>` (`WEBGL_lose_context`) and synchronously recompiles the 650-line 12-engine GLSL fragment shader from scratch on Windows ANGLE D3D11.

At the same time, `#139 వందనంబొనర్తుమో ప్రభో ప్రభో` needs a special Cornelius-Visual-grade presentation using **100% verbatim hymn lyrics** (zero invented intro lines, zero altered words) while staying strictly isolated to `#139`, and every lyric slide across the app must maximize 16:9 TV/projector space for 80+ ft readability.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Instant Startup:** Studio interactive in `< 600 ms` (loads only active 35 KB Bible book + async songbook; defers 14.3 MB full-Bible search bundles to `requestIdleCallback` or on-demand `Ctrl+F`).
- **Zero-Lag Switching (All Kinds):** `Bible ↔ Lyrics ↔ Media`, `Lower-Third ↔ Full-Screen`, `Shader ↔ Video ↔ Plain`, and song/shader swaps complete in `< 80 ms` with **zero GLSL recompilation** after initial mount.
- **Zero Live Failures:** Switching backgrounds while ON AIR never stacks layers, never exhausts WebGL contexts, never desyncs Preview from `?mode=overlay`, and never drops OBS GPU priority.
- **Long-Distance TV & Projector Space Usage (`M-10`):** Lyrics fill `88–92%` width × `70–82%` height cleanly without crowding or timid caps, documented permanently in `docs/USER_MANDATES.md` and `docs/blueprint/DESIGN.md`.
- **Authentic `#139 వందనంబొనర్తుమో ప్రభో ప్రభో` Showcase (`M-11`):** 12 exact verbatim 2-line cues (`C1` A/B + `V1..V5` A/B), Cornelius-Visual Dual-Voice contrast (`Anek Telugu` Medium `0.64em` over `Suranna Bold` `1.0em`), `starlight_editorial` word-shimmer bloom, 4-Act Lighting Arc, and 100% zero-bleed isolation to `#139`.

### Non-Goals
- No cloud/internet dependencies (100% offline `file:///` + Port `8765` Bridge).
- No pre-rendered fixed-timing MP4 export for `#139` (live church worship requires operator pacing & free Pallavi repeats).
- No altering the original bundled `songs/songs_church_bundle.js` text.

### Anti-Goals (Failure Even If It Technically Works)
- Inventing or altering a single word of any hymn (`నూతన సంవత్సర...` intro text is strictly banned).
- Letting `#139`'s Dual-Voice / Glow / Dawn Gold effects bleed onto any other song or global default.
- Making Line 1 of Dual-Voice cues too thin/small to read from the back row of the sanctuary.
- Recompiling WebGL shaders during a live service switch.

---

## 3. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| :--- | :--- | :--- | :--- |
| **A: Persistent Zero-Lag Engine + Live Choreographed `#139`** | Pool 1 persistent WebGL canvas per stage host (compile once ever); single-book instant boot + idle full-Bible load; live 12-cue verbatim `#139` showcase with 4-Act Lighting Arc. | Full live control over choir repeats/pauses; zero video desync; fixes every switch across the entire app. | **Picked (User Approved)** |
| **B: Same Core Engine + Pre-Rendered 1080p60 MP4 for `#139`** | Same core fixes, but `#139` exported as a fixed `.mp4` played in OBS Media Source. | Zero live GPU load during `#139`, but breaks if worship leader repeats Pallavi or changes tempo. | Rejected |

---

## 4. Detailed Design

### 4.1 Persistent Single-Canvas WebGL Pool (All-Switching Fix)
- `vendor/vakyacast_shader_engine.js` exposes `acquirePersistentCanvas(hostId)` (`'preview'` | `'overlay'`) and `pauseCanvas(canvas)`.
- Each host compiles the GLSL shader **once per page lifetime**.
- When `08_ui_render.js` or `src/features/backdrop/controller.js` switches workspace, mode, or backdrop (`Shader -> Plain`, `Shader -> Video`, `Bible -> Lyrics`, `Full-Screen -> Lower-Third`):
  - Outgoing pooled canvas is **paused (`rAF` stopped, `0%` GPU) and detached** — NEVER destroyed with `WEBGL_lose_context()`.
  - Incoming `.fs-backdrop-layer` swaps its placeholder `<canvas class="fs-shader-canvas">` with the pooled canvas in `< 1 ms`.
- Studio Preview stays capped at `12 FPS @ 320×180` so OBS `?mode=overlay` keeps full GPU priority.

### 4.2 Instant Studio Startup
- `src/modules/10_init_events.js` loads only `songs/songs_church_bundle.js` (1.1 MB async) + active book via `ensureBookLoaded(state.bookId)` (~35 KB) on boot.
- `ensureFullBibleBundlesLoaded()` loads `telugu_ov_bundle.js` (10.1 MB) and `english_kjv_bundle.js` (4.2 MB) silently via `requestIdleCallback` (~1.8s after Studio unlocks), or immediately on-demand if `Ctrl+F` Concordance Search is opened first.

### 4.3 Long-Distance TV & Projector Space Mandate (`M-10`)
- Permanently codified in `docs/USER_MANDATES.md` and `docs/blueprint/DESIGN.md`:
  - Everyday Telugu lyrics (`Ramabhadra` default) expand cleanly to `88–92%` width × `70–82%` height with `4%` safe margins and zero Telugu `ottulu`/`gunintalu` clipping (`padding-block >= 0.24em`, `letter-spacing: 0`).
  - Dual-Voice Editorial cues (`#139`) use **`0.64em` Medium (`500`, `opacity: 0.94`)** for Line 1 setup and **`1.0em` `Suranna Bold` (`700`)** for Line 2 Hero so BOTH lines remain bold and effortlessly legible from 80+ ft.

### 4.4 `#139 వందనంబొనర్తుమో ప్రభో ప్రభో` — 12 Verbatim Cues & 4-Act Lighting Arc (`M-11`)
Exact verbatim text from `te_139` (zero invented words, only `||వందనం||` stripped on TV):

| Cue | Label | Line 1 (`Anek Telugu` Medium `0.64em`) | Line 2 Hero (`Suranna Bold` `1.0em`) | Lighting Act |
| :--- | :--- | :--- | :--- | :--- |
| 0 | `C1` | వందనంబొనర్తుమో ప్రభో ప్రభో | **వందనంబొనర్తుమో ప్రభో ప్రభో** | `cobalt_calm` |
| 1 | `C1` | వందనంబు తండ్రి తనయ శుద్ధాత్ముడా | **వందనంబు లందుకో ప్రభో** | `cobalt_lift` |
| 2 | `V1` | ఇన్ని నాళ్ళు ధరను మమ్ము బ్రోచియు | **గన్న తండ్రి మించి ఎపుడు గాచియు** | `cobalt_lift` |
| 3 | `V1` | ఎన్నలేని దీవెన లిడు నన్న యేసువా | **యన్ని రెట్లు స్తోత్రములివిగో** | `cobalt_lift` |
| 4 | `V2` | ప్రాత వత్సరంపు బాప మంతయు | **బ్రీతిని మన్నించి మమ్ము గావుము** | `cobalt_calm` |
| 5 | `V2` | నూత నాబ్దమునను నీదు నీతి నొసగుమా | **దాత క్రీస్తు నాథ రక్షకా** | `dawn_gold` (`gilded_sanctuary`) |
| 6 | `V3` | దేవ మాదు కాలుసేతు లెల్లను | **సేవకాలి తనువు దినములన్నియు** | `cobalt_lift` |
| 7 | `V3` | నీ వొసంగు వెండి పసిడి జ్ఞానమంత నీ | **సేవకై యంగీకరించుమా** | `dawn_gold` (`gilded_sanctuary`) |
| 8 | `V4` | కోతకొరకు దాసజనము నంపుము | **ఈ తరి మా లోటుపాట్లు దీర్చుము** | `cobalt_lift` |
| 9 | `V4` | పాతకంబు లెల్ల మాపి భీతి బాపుము | **ఖ్యాతి నొందు నీతి సూర్యుడా** | `dawn_gold` (`gilded_sanctuary`) |
| 10 | `V5` | మా సభలను పెద్దజేసి పెంచుము | **నీ సువార్త జెప్ప శక్తి నీయుము** | `cathedral_peak` |
| 11 | `V5` | మోసపుచ్చు నందకార మంత ద్రోయుము | **యేసు కృపన్ గుమ్మరించుము** | `cathedral_peak` |

- Launches directly at **Cue 0 (`C1` Pallavi)** with 1-click `C1` jump after any Charanam.
- Strictly isolated to `te_139` (`extractPersistablePrefs()` never writes `#139` overrides into global defaults).

---

## 5. Verification Bar (What Proves Done)
1. **Live Chromium Profiler:** `boot_ready_ms < 1000 ms`, `Switch->Lyrics < 150 ms`, `Switch->Bible < 150 ms`, `Bible LowerThird < 150 ms` (down from `2503 ms` / `647–880 ms`).
2. **Full 7-Stage Self-Audit (`node scripts/Run-SelfAudit.mjs`):** `7/7` GREEN, `0` console/page/404 errors, `0` bundle requests on `?mode=overlay`.
3. **1:1 Visual Pixel Inspection:** Inspect rendered 1920×1080 PNGs of `#139` Cue 0 (Cobalt Pallavi), Cue 5 (Gilded Dawn Gold New Year), and everyday Telugu lyrics to confirm bold long-distance legibility, verbatim words, and zero Telugu clipping.
