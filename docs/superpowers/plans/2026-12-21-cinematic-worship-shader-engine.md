# VakyaCast Cinematic Worship Visual Engine (Cornelius Visual + GetGradients Grade) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade VakyaCast LT's offline WebGL backdrop engine into a cinema-grade worship visual & shader studio rivaling Cornelius Visual (*Holy Forever*, *AURA*, *HARMONY*, *Gilded Beams*) and GetGradients.com (*Fluted Glass*, *Glass Sheets*, *Soft Folds*, *Light Beam*, *Post-Process Optics*), seamlessly integrated across Full-Screen Bible, Worship Lyrics, Message Title Bumpers, OBS Overlay, and OBS Dock — plus 1-click 1080p PNG / 8s WebM loop export.

**Architecture:** Extract the WebGL rendering kernel into a standalone, zero-CORS offline module (`vendor/vakyacast_shader_engine.js`) consumed by `bible_lower_third_studio.html` (and copied cleanly into `C:\OBS-VakyaCast\vendor\`). The engine implements 6 physically inspired GLSL visual archetypes anchored in true pitch-black (`#000000`) lyric safe zones, a composable GPU optical post-processing stack (Fluted Glass refraction, Micro Stardust particles, Chromatic Dispersion, ACES Filmic tone mapping, Film Grain/Dither), smooth real-time Worship Energy interpolation (`Calm` / `Lift` / `Peak`), and an offscreen `1920×1080` PNG/WebM loop recorder.

**Tech Stack:** WebGL 1.0 GLSL ES 1.00 (100% OBS Studio CEF compatible), HTML5 Canvas `captureStream` + `MediaRecorder` (`video/webm`), Vanilla JS (zero build step, 100% offline), Antigravity Built-In Browser + Playwright visual verification.

**Spec / Design Baseline:** Research synthesis from live inspection of `getgradients.com`, `corneliusvisual.myr.id`, and `@CorneliusVisual` YouTube (`Holy Forever`, `AURA`, `HARMONY`), plus `DESIGN.md` (Section 11 Nuclear Quality Directive & Telugu Zero-Clip / WCAG AAA Contrast rules).

---

## Global Constraints

- **Zero-Internet Sunday Reliability:** Must run 100% offline inside OBS Studio (`file:///C:/OBS-VakyaCast/...`) and Chrome Bridge (`http://127.0.0.1:8765`) with zero CDN or video-pack dependencies.
- **WebGL 1.0 Strict Compatibility:** GLSL shaders MUST compile cleanly under strict WebGL 1.0 (`precision highp float` with fallback to `mediump`, constant-index loops only, no WebGL2-only built-ins) and fall back gracefully to CSS on `webglcontextlost` or software-only GPUs.
- **OBS Performance Budget:** Live preview & overlay stay locked at `<= 30fps` with adaptive backing resolution (`<= 960×540` live, `1920×1080` on demand for export) so OBS encoding drops `0` frames.
- **WCAG AAA Lyric & Scripture Safe Zone:** Every dark visual archetype MUST anchor `50–70%` of the text zone in deep shadow (`0–10%` luminance) with automatic safe-zone luminance shaping so white Telugu O.V. / KJV / Worship Lyrics maintain `>= 12:1` contrast even at `Peak` energy.
- **Zero-Blink Persistence & Sync:** Switching Energy (`Calm` → `Lift` → `Peak`) or tweaking optical sliders MUST update GPU uniforms smoothly via exponential lerp (`~0.8s`) WITHOUT rebuilding DOM nodes or resetting `u_time` across Studio Preview and `?mode=overlay`.
- **Single-File Mirror & Clean Install:** Mirror `bible_lower_third_studio.html` → `src/bible_lower_third_studio.html`, copy `vendor/vakyacast_shader_engine.js` via `Setup-VakyaCast-OBS.bat --no-pause`, and preserve all existing state keys, URLs, hotkeys, and element IDs.

## Review Focus (Uncovered Edge Cases Pinned to Tasks)

1. **WebGL 1.0 Shader Compilation Failure in OBS CEF / Angle D3D11:** Every GLSL engine MUST be tested for `gl.getShaderParameter(sh, gl.COMPILE_STATUS) === true` and `gl.getProgramParameter(prog, gl.LINK_STATUS) === true` (zero silent blank canvases like `getgradients.com` hit in headless GPU contexts!) — pinned in Task 1 & Task 6.
2. **Legacy Saved Preferences Hydration (`vakyacast_prefs.json`):** Existing users have old `fsShaderPreset` (`deep_navy_waves`, `xmas_starlight_night`) and `fsShaderMotion` (`silk_waves`, `aurora_drift`, `mesh_orbs`, `light_beams`) saved on disk; old keys MUST map cleanly onto the upgraded engine without errors or blank screens — pinned in Task 2.
3. **Energy Ramp Smoothness Across Bridge Sync (`http://127.0.0.1:8765` → `file:///` Overlay):** Changing Energy (`Calm` → `Peak`) or Optical Effects MUST NOT change `data-bg-key` (which would destroy & recreate the WebGL `<canvas>` and cause a black flash on air!) — pinned in Task 3.
4. **High-Energy Brightness Clobbering White Telugu Lyrics:** Even with `Energy = Peak` + `Bloom = 100%` + `Fluted Glass = 100%`, ACES Filmic tone mapping + central text-zone luminance clamp MUST keep white Telugu text razor-sharp and never wash out into clipping white — pinned in Task 1 & Task 6.
5. **WebM Loop Export Cleanup & GPU Memory:** Exporting an 8-second `1920×1080` WebM loop MUST use a dedicated temporary offscreen canvas, release the WebGL context (`WEBGL_lose_context`) immediately after download, and never freeze or stall the live on-air broadcast canvas — pinned in Task 5.

---

## File Structure & Responsibility Map

| File | Role |
|---|---|
| `vendor/vakyacast_shader_engine.js` *(Create)* | Self-contained, zero-CORS WebGL 1.0 Cinematic Worship Shader Engine (`window.VakyaCastShaderEngine`): 10 perceptual palettes, 6 GLSL optical archetypes, composable post-process uniforms (Fluted Glass, Micro Stardust, Chromatic Edge, Film Grain, Bloom, Energy), smooth uniform lerping, and offscreen 1080p PNG/WebM loop exporter. |
| `bible_lower_third_studio.html` *(Modify)* | Loads `<script src="vendor/vakyacast_shader_engine.js"></script>`, adds new persistable state keys (`fsShaderEngine`, `fsEnergy`, `fsFlutedGlass`, `fsFlutedPanes`, `fsDustAmount`, `fsBloomAmount`, `fsChromatic`, `fsGrainAmount`), upgrades Shader Lab UI controls in `Look & Motion` + Lyrics Look Drawer, wires live Energy hotkeys (`Shift+1/2/3`), keeps `data-bg-key` stable for zero-blink uniform updates, and adds `Export PNG` / `Export 8s WebM` actions. |
| `src/bible_lower_third_studio.html` *(Mirror)* | Byte-identical mirror of `bible_lower_third_studio.html`. |
| `scripts/Setup-VakyaCast-OBS.bat` *(Verify)* | Already copies `vendor\*` to `C:\OBS-VakyaCast\vendor\` — verify `vakyacast_shader_engine.js` is synced cleanly. |
| `scripts/Verify-VakyaCast-Shader-Lab.py` *(Create)* | Automated Playwright + WebGL compilation & visual screenshot test across all 6 visual archetypes × 3 energy levels + optical passes + Studio/Overlay sync + PNG export check. |

---

## Execution Plan (6 Bite-Sized Tasks)

### Task 1: Core WebGL 1.0 Cinematic Shader Engine (`vendor/vakyacast_shader_engine.js`)

**Files:**
- Create: `d:\Vakya_Cast\vendor\vakyacast_shader_engine.js`
- Test: `d:\Vakya_Cast\scripts\Verify-VakyaCast-Shader-Lab.py` (compile & render smoke check)

**Interfaces:**
- Produces `window.VakyaCastShaderEngine` with:
  - `PALETTES`: 10 deep perceptual palettes (`holy_cobalt`, `gilded_sanctuary`, `bethlehem_midnight`, `violet_glass`, `crimson_candlelight`, `emerald_covenant`, `arctic_cyan`, `rose_horizon`, `nocturne_mono`, `soft_linen_light`) + backwards-compatible alias mapping for all 9 legacy `SANCTUARY_SHADER_PRESETS` keys.
  - `ENGINES`: 6 optical archetypes (`fluted_glass`, `eclipse_aura`, `folded_silk`, `gilded_beams`, `starlight_cathedral`, `sanctuary_arch`) + legacy `SHADER_MOTION_MODES` aliases (`silk_waves` → `folded_silk`, `aurora_drift` → `starlight_cathedral`, `mesh_orbs` → `eclipse_aura`, `light_beams` → `gilded_beams`).
  - `syncCanvas(fsRoot, renderState)`: compiles/caches WebGL 1.0 program per canvas, smoothly lerps live uniforms (`u_energy`, `u_fluted`, `u_panes`, `u_dust`, `u_bloom`, `u_chroma`, `u_grain`, `u_c1/c2/c3/u_accent`), enforces 30fps live cap + `webglcontextlost` CSS fallback, and exposes `window.__vcLastShaderStatus` (`{ ok, error, engine, palette }`) for automated diagnostics.
  - `getCssFallback(paletteKey)`: pitch-black-anchored multi-stop CSS fallback if WebGL is unavailable.

- [ ] **Step 1:** Author `vendor/vakyacast_shader_engine.js` with strict WebGL 1.0 GLSL ES 1.00 fragment shader containing:
  - True `#000000` value-anchored perceptual color blending (`pow`-gamma-aware mix so midtones never go muddy).
  - Pre-pass UV Fluted Glass refraction (`u_fluted`, `u_panes` = 6..24 vertical architectural glass columns with curved lens distortion, dark mullion seams, Fresnel rim catchlight, and optional RGB chromatic channel split `u_chroma`).
  - All 6 optical archetypes (`u_engine` 0..5):
    - `0` **Fluted Sanctuary** (*Holy Forever*): intense bottom-center volumetric light plume rising behind fluted glass panes into pitch-black top void.
    - `1` **Eclipse Aura** (*Cornelius AURA*): concentric glowing halo ring encircling a pitch-black center lyric void + breathing radial corona.
    - `2` **3D Folded Silk & Glass Sheets** (*GetGradients Glass Sheets / Soft Folds*): 5 perspective-curved overlapping translucent light folds with crisp specular ridge sheen and shadow troughs.
    - `3` **Gilded Volumetric Beams** (*Cornelius Gilded Beams / GetGradients Light Beam*): angled cathedral fan rays with atmospheric scattering and warm horizon glow.
    - `4` **Christmas Starlight Cathedral** (*Cornelius Shimmer & Wonder*): midnight anchor + warm champagne-gold specular filaments + subtle upper-right Bethlehem anamorphic cross-flare.
    - `5` **Sanctuary Stage Arch** (*Cornelius HARMONY*): clean glowing geometric arch / horizon beam over pure black for Titles, Communion, and Prayer.
  - Crisp **Micro Stardust Particle Layer** (`u_dust`): 2-depth tiled hash grid of tiny slow-rising pinpoint specks illuminated proportionally to local scene brightness (so specks glow inside light shafts and vanish in dark zones).
  - **ACES Filmic Tone Mapping + Dynamic Lyric Safe-Zone Shaping + GPU Film Grain/Dither** (`u_grain`): zero 8-bit banding, zero text washout even at `Peak` energy.
- [ ] **Step 2:** Verify JS syntax with `node --check vendor/vakyacast_shader_engine.js`.
- [ ] **Step 3:** Verify live WebGL 1.0 compilation returns `COMPILE_STATUS === true` and `LINK_STATUS === true` with zero shader warnings in Chromium.

---

### Task 2: State Model, Persistence, Legacy Compatibility & Zero-Blink Bridge Sync

**Files:**
- Modify: `d:\Vakya_Cast\bible_lower_third_studio.html` (head `<script>`, `state`, `extractPersistablePrefs`, `applyPrefsObjectToState`, `broadcastStateToOverlays`, `applySyncedPayload`, `THEME_SHADER_PAIRINGS`, `buildSanctuaryBackdropLayerMarkup`, `syncSanctuaryShaderCanvas`)

**Interfaces:**
- Consumes: `window.VakyaCastShaderEngine` from Task 1.
- Produces: Persistable & cross-origin synced state fields:
  - `fsShaderEngine`: `'fluted_glass' | 'eclipse_aura' | 'folded_silk' | 'gilded_beams' | 'starlight_cathedral' | 'sanctuary_arch'`
  - `fsEnergy`: `'calm' | 'lift' | 'peak'` (maps smoothly to `0.35 / 0.68 / 1.00` in GPU)
  - `fsFlutedGlass`: `0..100` (default `65` for `fluted_glass`, `0` for others unless toggled)
  - `fsFlutedPanes`: `6..24` (default `12`)
  - `fsDustAmount`: `0..100` (default `45`)
  - `fsBloomAmount`: `0..100` (default `55`)
  - `fsChromatic`: `0..100` (default `18`)
  - `fsGrainAmount`: `0..100` (default `28`)

- [ ] **Step 1:** Load `<script src="vendor/vakyacast_shader_engine.js"></script>` right after GSAP in `<head>`.
- [ ] **Step 2:** Add new visual state defaults + include all 8 keys in `extractPersistablePrefs()`, `applyPrefsObjectToState()`, `broadcastStateToOverlays()`, and `applySyncedPayload()`.
- [ ] **Step 3:** Keep `data-bg-key` in `buildSanctuaryBackdropLayerMarkup()` invariant across shader palette/engine/energy/optical tweaks (`shader|live_engine|${texKey}|${texOp}`) so `updateStageContainer()` NEVER destroys/recreates the `<canvas>` on air — zero black blink during live worship transitions!
- [ ] **Step 4:** Map all 14 Broadcast Themes & 5 Seasonal Packs (`Xmas Eve`, `Xmas Morn`, `Candlelight`, `Snow Ivory`, `Classic`) to signature upgraded pairings (e.g., `xmas_eve` → `starlight_cathedral` + `bethlehem_midnight` + subtle fluted glass; `royal_gold` → `fluted_glass` + `holy_cobalt` or `gilded_sanctuary`).
- [ ] **Step 5:** Preserve backwards compatibility for any saved legacy `fsShaderPreset` / `fsShaderMotion` keys in `vakyacast_prefs.json`.

---

### Task 3: Studio Shader Lab UI, Live Worship Energy Bar & Lyrics Look Drawer Integration

**Files:**
- Modify: `d:\Vakya_Cast\bible_lower_third_studio.html` (`#fsBgPanelShader` in `Look & Motion`, Lyrics `#lyricsLookDrawer`, `syncUiControlsFromState`, `renderAll`, keyboard shortcut handler)

**Interfaces:**
- Consumes: Task 2 state fields and `window.VakyaCastShaderEngine`.
- Produces: Calm monochrome Zinc-950 studio controls (zero AI slop, zero panel clipping):
  - **6 Visual Engine Pills** (`Fluted Glass`, `Eclipse Aura`, `3D Folded Silk`, `Gilded Beams`, `Starlight`, `Stage Arch`)
  - **10 Deep Perceptual Palette Swatches** (compact 5×2 grid with true gradient dots)
  - **Live Worship Energy Segmented Control** (`Calm` / `Lift` / `Peak` — also mirrored in the Lyrics bar for 1-click Verse → Chorus build + hotkeys `Alt+Q` / `Alt+W` / `Alt+E` or dedicated quick pills without colliding with `Alt+1..9` Queue slots!)
  - **Collapsible Optical Optics Strip** (`Fluted Glass %` + `Panes`, `Stardust %`, `Bloom %`, `Grain %`, `Prism Edge %`, `Speed`, `Flow`) — progressive disclosure so operators aren't overwhelmed during a live sermon!

- [ ] **Step 1:** Upgrade `#fsBgPanelShader` inside `Look & Motion` with the 6 Visual Engines, 10 Deep Palettes, Live Energy selector (`Calm` / `Lift` / `Peak`), and collapsible `Optical Finish` drawer (`Fluted`, `Panes`, `Dust`, `Bloom`, `Prism`, `Grain`).
- [ ] **Step 2:** Mirror the 1-click **Energy (`Calm` / `Lift` / `Peak`)** and **Visual Engine** quick switcher inside the Lyrics Look Drawer (`#lyricsLookDrawer`) so worship lyric operators can build Chorus energy without leaving the Lyrics tab!
- [ ] **Step 3:** Wire all controls to update `state`, call `renderStagePreview()` + `broadcastStateToOverlays()` smoothly (zero DOM thrash), and reflect active state in `syncUiControlsFromState()`.

---

### Task 4: Typography Polish for Lyrics & Scripture Over Cinematic Backdrops

**Files:**
- Modify: `d:\Vakya_Cast\bible_lower_third_studio.html` (`buildFullScreenBibleMarkup`, `buildLyricsOverlayMarkup`, `buildSermonMediaOverlayMarkup` Full Bumper)

**Interfaces:**
- Consumes: `renderState.fsEnergy` & `isLightCanvas`.
- Produces: Crisp broadcast text halo matching Cornelius Visual's *Holy Forever* legibility over moving light seams — dual-layer subtle dark contrast grounding + soft radiant text bloom (`text-shadow: 0 2px 14px rgba(0,0,0,0.85), 0 0 28px rgba(255,255,255,0.16)`) on dark shaders while preserving strict Telugu Zero-Clip (`line-height >= 1.38`, `letter-spacing: 0`, `overflow: visible`).

- [ ] **Step 1:** Refine dark-canvas text shadow in Full-Screen Bible, Full-Screen Lyrics, and Message Title Bumper to pair crisp shadow separation with soft specular lift so white Telugu & English letters pop effortlessly over fluted glass light seams.
- [ ] **Step 2:** Ensure `computeEffectiveContrastRatio()` accurately computes contrast from the upgraded `PALETTES` so the WCAG AAA badge remains truthful.

---

### Task 5: 1-Click 1080p Still (`PNG`) & 8-Second Seamless Loop (`WebM`) Exporter

**Files:**
- Modify: `d:\Vakya_Cast\vendor\vakyacast_shader_engine.js` (add `exportStillPng(renderState)` and `exportSeamlessLoopWebm(renderState, durationSec, onProgress)`)
- Modify: `d:\Vakya_Cast\bible_lower_third_studio.html` (add `Save 1080p PNG` and `Export 8s WebM Loop` buttons inside Shader Lab)

**Interfaces:**
- Produces:
  - `VakyaCastShaderEngine.exportStillPng(renderState)` → renders a single `1920×1080` frame on an offscreen WebGL canvas, triggers instant `vakyacast_<engine>_<palette>.png` download, and frees GPU resources.
  - `VakyaCastShaderEngine.exportSeamlessLoopWebm(renderState, 8, onProgress)` → drives a deterministic looping `u_time` over 8 seconds at 30fps on an offscreen `1920×1080` canvas into `MediaRecorder` (`video/webm;codecs=vp9` with `vp8` fallback), shows live progress %, downloads `vakyacast_<engine>_<palette>_8s.webm`, and immediately releases the offscreen WebGL context.

- [ ] **Step 1:** Implement deterministic seamless phase wrapping (`sin(phase)` / `cos(phase)` harmonic period option for export mode) and offscreen `exportStillPng` + `exportSeamlessLoopWebm` in `vendor/vakyacast_shader_engine.js`.
- [ ] **Step 2:** Wire `Save PNG` and `Export 8s Loop` buttons with live progress feedback (`Exporting 42%...`) and safe disabled state while recording.

---

### Task 6: Clean Reinstall, Automated WebGL Verification & Live Built-In Browser Visual Critique

**Files:**
- Create: `d:\Vakya_Cast\scripts\Verify-VakyaCast-Shader-Lab.py`
- Mirror: `d:\Vakya_Cast\src\bible_lower_third_studio.html`
- Deploy: `C:\OBS-VakyaCast\` via `scripts\Setup-VakyaCast-OBS.bat --no-pause`

- [ ] **Step 1:** Run `node --check` on both `vendor/vakyacast_shader_engine.js` and inline JS of `bible_lower_third_studio.html`, mirror to `src/`, and cleanly reinstall to `C:\OBS-VakyaCast\`.
- [ ] **Step 2:** Run `scripts\Verify-VakyaCast-Shader-Lab.py` against `C:\OBS-VakyaCast\` verifying:
  - `window.__vcLastShaderStatus.ok === true` across all 6 visual engines (zero shader compile errors!).
  - Zero canvas destruction/blink across `Calm` → `Lift` → `Peak` energy transitions.
  - Studio Preview ↔ `?mode=overlay` live Bridge sync parity.
  - `exportStillPng()` produces a valid non-blank `1920×1080` PNG.
  - Legacy `vakyacast_prefs.json` keys load with zero errors.
- [ ] **Step 3:** Visually inspect EVERY SINGLE rendered visual archetype (`fluted_glass`, `eclipse_aura`, `folded_silk`, `gilded_beams`, `starlight_cathedral`, `sanctuary_arch`) LIVE inside **Antigravity's built-in browser** with real Telugu Lyrics (*TE #1*) and Telugu/English Scripture (*John 15:4*) overlaid on top — critique ruthlessly against Cornelius Visual's *Holy Forever* / *AURA* and GetGradients.com, and iterate any lighting, contrast, or refraction tuning until it genuinely matches or surpasses the references!
