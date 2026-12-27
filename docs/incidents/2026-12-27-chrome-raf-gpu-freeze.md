# Incident: 2026-12-27 — Chrome Window Freeze on Startup (`rAF` Loop Bomb + 3× `evalScene` Shader Load)

- **Symptom:** Opening VakyaCast Studio in Chrome froze the entire Chrome window (GPU process saturation / TDR).
- **Root Cause 1:** Calling `syncCanvas()` while `ctrl.running === true` invoked `drawFrame(now, true)` without canceling `ctrl.rafId`, spawning duplicate concurrent `requestAnimationFrame` loops on every UI click/hydration (same bug existed in `05_backdrop_lab.js`).
- **Root Cause 2:** Non-zero default `fsChromatic = 20%` called `evalScene()` **3× per pixel** (54 nested Voronoi iterations per pixel on `living_water`), tripling GPU load on integrated graphics.
- **Structural Fix:** Separated `renderOnce()` from `rafLoop()`, enforced `cancelAnimationFrame(ctrl.rafId)` + monotonic `ctrl.gen` generation guard in both shader engines, replaced 3× `evalScene()` chroma with single-pass analytic chroma (~3× GPU speedup across all 12 shaders), and lightened `living_water` to 2×2 single-pass Voronoi.
- **Permanent Guardrail:** Locked in `tests/unit/kinetic-and-shaders.test.mjs` (`evalCalls === 1`, `cancelAnimationFrame` + `ctrl.gen` invariant).
