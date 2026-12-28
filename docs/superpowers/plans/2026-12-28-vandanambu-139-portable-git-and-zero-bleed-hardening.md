# Vandanambu #139 Portable Git Packaging & Zero-Bleed Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Package `#139 వందనంబొనర్తుమో ప్రభో ప్రభో`'s 8 seamless FilmCraft loops, foreground gold dust overlay, and `Mallanna`/`Ramabhadra` fonts cleanly into Git + `Setup-VakyaCast-OBS.bat` so any PC works immediately after `git pull`, while closing all 3 cross-song / Bible-workspace bleed bugs and decoder-leak edge cases before pushing.

**Architecture:** Compact the 9 `#139` loops into tracked `backgrounds/vandanambu/` (~35–45 MB total, `< 6 MB` per file) and tracked `fonts/` (`mallanna.ttf`, `Ramabhadra-Regular.ttf`), sync both folders in `Setup-VakyaCast-OBS.bat`, and enforce strict state-baseline restoration whenever leaving `#139` (to another song, to Bible/Media/Title workspaces, or on `Escape`/Off-Air) plus full-container `<video>` decoder disposal (`ADR-005`).

**Tech Stack:** Node.js (ESM + `node:test`), Vanilla JS (`src/core/`, `src/features/`, `src/modules/`), PowerShell 5.1 (`Bridge-Server.ps1`), Windows Batch (`Setup-VakyaCast-OBS.bat`), FilmCraft CLI (`filmcraft-cli.exe`), Playwright Python (live 3-tab E2E).

**Spec:** [docs/USER_MANDATES.md](../../USER_MANDATES.md) (`M-08`–`M-11`) + [docs/blueprint/DESIGN.md](../../blueprint/DESIGN.md) + [docs/adr/ADR-005.md](../../adr/ADR-005.md).

## Global Constraints

- Single compiled output: NEVER hand-edit `bible_lower_third_studio.html`; edit `src/` and run `node scripts/Build-VakyaCast.mjs`.
- Windows PowerShell 5.1 shell: use `;` + `$LASTEXITCODE`, NEVER `&&` or `||`.
- Zero bleed (`M-10`): `#139`'s `Mallanna`/`Ramabhadra` pairing, `vandanambu_kinetic`, `vc_139_*.mp4` backgrounds, and `vc_139_dust_overlay.mp4` MUST apply **strictly to `te_139` only** — NEVER to other songs, NEVER to Bible Lower-Third / Full-Screen / Scene Overlay, and NEVER persisted into global `vakyacast_prefs.json` keys.
- Video decoder hygiene (`ADR-005`): EVERY outgoing `<video>` (including `.vc-139-fg-dust`) MUST be disposed (`pause()`, `removeAttribute('src')`, `load()`) when leaving `#139` or going Off-Air.
- GitHub portability: every tracked `.mp4` MUST be `< 10 MB` (total `backgrounds/vandanambu/` `< 55 MB`), `filmcraft_projects/` raw downloads MUST be gitignored, and `Setup-VakyaCast-OBS.bat --no-pause` MUST copy both `fonts/` and `backgrounds/vandanambu/` to `C:\OBS-VakyaCast\`.
- Pre-push verification: full `node scripts/Run-SelfAudit.mjs` (including real 3-tab E2E) + live cross-workspace isolation test (`#139` -> `#1` -> Bible Full-Screen -> Studio Reload) MUST pass with `0` console/page/HTTP errors.

## Review Focus

1. **Lyrics `#139` -> Bible Full-Screen bleed:** Operator runs `#139` live (setting `fsBackdropSource: 'media'`, `fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_c1_candles.mp4'`), then clicks `Bible` workspace and presents a Full-Screen verse -> Bible MUST immediately restore the church's global Bible backdrop (shader/solid) with zero candle video or dust overlay bleed. *(Pinned in Task 1)*
2. **`#139` -> Another Song (`te_1`) bleed:** Operator runs `#139` live (`lyricsLayoutVariant: 'editorial_split'`, `lyricsFgOverlayUrl: '...dust...'`, `lyricsKineticStyle: 'vandanambu_kinetic'`), then selects `te_1` -> `lyricsLayoutVariant` MUST reset to `''`, `lyricsFgOverlayUrl` MUST reset to `''`, `lyricsFontFamily` MUST restore global baseline (`ramabhadra`), and zero `.vc-139-fg-dust` `<video>` may remain in DOM. *(Pinned in Task 1 & Task 2)*
3. **Reload / Startup Preference Pollution:** Operator runs `#139` live, triggers a pref save, then reloads Studio (`F5`) -> Studio MUST boot into the church's clean global defaults (NOT `#139`'s candles video, NOT `vandanambu_kinetic`), and `?mode=overlay` MUST cold-boot hidden (`M-02`). *(Pinned in Task 1 & Task 4)*
4. **Video Decoder Leak on Escape / Workspace Switch (`ADR-005`):** Leaving `#139` via `Escape`, Off-Air, or switching to `#1` / Bible MUST call `disposeAllVideosIn()` on `.vc-139-fg-dust` before DOM replacement so OBS CEF leaks `0` active decoders. *(Pinned in Task 2)*
5. **Fresh-Clone Portability on Another PC:** Running `Setup-VakyaCast-OBS.bat --no-pause` from a clean checkout MUST populate `C:\OBS-VakyaCast\fonts\mallanna.ttf`, `Ramabhadra-Regular.ttf`, and all 9 `C:\OBS-VakyaCast\backgrounds\vandanambu\vc_139_*.mp4` files with HTTP `200` on Bridge `8765` and zero missing-asset 404s. *(Pinned in Task 3 & Task 4)*

---

### Task 1: Zero-Bleed State Baseline & Workspace Switch Restoration

**Files:**
- Modify: `src/modules/01_bible_data.js`
- Modify: `src/modules/12_lyrics_studio_ui.js`
- Modify: `src/modules/10_init_events.js`
- Test: `tests/unit/zero-bleed-isolation.test.mjs`

**Interfaces:**
- Consumes: `window.VakyaCastV2.lyricsOverrides.SONG_OVERRIDE_KEYS`, `resolveEffectiveLyricsState`
- Produces:
  - `state.lyricsLayoutVariant = ''` and `state.lyricsFgOverlayUrl = ''` initialized in `01_bible_data.js`
  - `restoreGlobalLyricsBaselineIfOverridden(): boolean` exported on window/closure in `12_lyrics_studio_ui.js` (restores all `SONG_OVERRIDE_KEYS` from `_globalLyricsBaseline` and explicitly clears `lyricsLayoutVariant = ''`, `lyricsFgOverlayUrl = ''`, returning `true` if a song override was active)
  - `switchWorkspace(nextWs)` in `10_init_events.js` and `presentLive()` (Bible) call `restoreGlobalLyricsBaselineIfOverridden()` whenever leaving `'lyrics'`

- [ ] **Step 1: Write the failing unit test `tests/unit/zero-bleed-isolation.test.mjs`**

Assert:
1. `01_bible_data.js` initializes both `lyricsLayoutVariant: ''` and `lyricsFgOverlayUrl: ''`.
2. `12_lyrics_studio_ui.js` defines `restoreGlobalLyricsBaselineIfOverridden()` and explicitly clears `lyricsLayoutVariant` and `lyricsFgOverlayUrl` when restoring non-overridden songs.
3. `10_init_events.js` calls `restoreGlobalLyricsBaselineIfOverridden()` inside workspace switching when `nextWs !== 'lyrics'`.
4. `resolveEffectiveLyricsState(globalBase, null, null)` after a `#139` override returns `lyricsFgOverlayUrl: ''`, `lyricsLayoutVariant: ''`, and original `fsBackdropSource: 'shader'`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/zero-bleed-isolation.test.mjs`
Expected: FAIL (missing defaults in `01_bible_data.js` and missing `restoreGlobalLyricsBaselineIfOverridden` hook).

- [ ] **Step 3: Implement strict zero-bleed baseline initialization & restoration**

- In `src/modules/01_bible_data.js`: add `lyricsLayoutVariant: ''` and `lyricsFgOverlayUrl: ''` to initial `state`.
- In `src/modules/12_lyrics_studio_ui.js`:
  - Add `restoreGlobalLyricsBaselineIfOverridden()` that restores every key in `SONG_OVERRIDE_KEYS` from `_globalLyricsBaseline` (defaulting `lyricsLayoutVariant = ''` and `lyricsFgOverlayUrl = ''`), only when an override was active.
  - Ensure `applyPerSongAndSlideOverrides(songId, slideOverride)` always clears `lyricsLayoutVariant = ''` and `lyricsFgOverlayUrl = ''` when `!songOv && !slideOverride`.
- In `src/modules/10_init_events.js`: call `if (nextWs !== 'lyrics' && typeof restoreGlobalLyricsBaselineIfOverridden === 'function') restoreGlobalLyricsBaselineIfOverridden();` inside workspace switch handler, and also guard Bible `presentLive()` so a stale `#139` video backdrop can never bleed onto Bible verses.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/unit/zero-bleed-isolation.test.mjs`
Expected: PASS (all 4 assertions green).

- [ ] **Step 5: Commit**

```powershell
git add tests/unit/zero-bleed-isolation.test.mjs src/modules/01_bible_data.js src/modules/12_lyrics_studio_ui.js src/modules/10_init_events.js
git commit -m "fix(isolation): restore global baseline on song and workspace switch to block #139 bleed"
```

---

### Task 2: Foreground Dust Video Decoder Disposal (`ADR-005`)

**Files:**
- Modify: `src/modules/06_lyrics_engine.js`
- Modify: `src/modules/08_ui_render.js`
- Test: `tests/unit/zero-bleed-isolation.test.mjs`

**Interfaces:**
- Consumes: `window.VakyaCastV2.videoDeck.disposeAllVideosIn(containerEl)`
- Produces: Deterministic teardown of `.vc-139-fg-dust` `<video>` whenever `#139` exits, switches to a non-dust slide/song, or goes Off-Air (`Escape`).

- [ ] **Step 1: Add failing test to `tests/unit/zero-bleed-isolation.test.mjs`**

Assert that `src/modules/08_ui_render.js` calls `disposeAllVideosIn` before replacing stage HTML when `.vc-139-fg-dust` is present and outgoing (or when hiding/clearing the stage).

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/zero-bleed-isolation.test.mjs`
Expected: FAIL (missing `.vc-139-fg-dust` disposal check).

- [ ] **Step 3: Wire deterministic `.vc-139-fg-dust` disposal in `src/modules/08_ui_render.js`**

Before replacing `overlayHost.innerHTML` / `previewHost.innerHTML` (and in Off-Air / Escape clear path), if the container holds a `.vc-139-fg-dust` `<video>` and the incoming state does not use the same `lyricsFgOverlayUrl` (or is not live), invoke `window.VakyaCastV2?.videoDeck?.disposeAllVideosIn(dustParent)` on that dust element first.

- [ ] **Step 4: Run test & build check**

Run: `node --test tests/unit/zero-bleed-isolation.test.mjs; if ($LASTEXITCODE -eq 0) { node scripts/Build-VakyaCast.mjs }`
Expected: PASS + `[BUILD OK]`.

- [ ] **Step 5: Commit**

```powershell
git add tests/unit/zero-bleed-isolation.test.mjs src/modules/06_lyrics_engine.js src/modules/08_ui_render.js
git commit -m "fix(video): dispose foreground dust video decoder cleanly on #139 exit (ADR-005)"
```

---

### Task 3: Compact Git-Ready Video Loops, `.gitignore` & Installer Sync

**Files:**
- Create: `backgrounds/vandanambu/vc_139_*.mp4` (9 Git-sized loops, each `< 6 MB`, total `< 45 MB`)
- Modify: `.gitignore`
- Modify: `scripts/Setup-VakyaCast-OBS.bat`
- Test: `tests/unit/portable-assets.test.mjs`

**Interfaces:**
- Consumes: Existing high-bitrate loops in `C:\OBS-VakyaCast\backgrounds\vandanambu\` + `filmcraft-cli.exe`
- Produces:
  - 9 compact seamless `.mp4` files in `backgrounds/vandanambu/` (each `< 8 MB`, visually identical at f/2.0 blur)
  - `.gitignore` allowing `!backgrounds/vandanambu/*.mp4` while ignoring `filmcraft_projects/`
  - `scripts/Setup-VakyaCast-OBS.bat` syncing `backgrounds/vandanambu/` and `fonts/` to `C:\OBS-VakyaCast\`

- [ ] **Step 1: Write failing portability test `tests/unit/portable-assets.test.mjs`**

Assert:
1. All 9 files (`vc_139_c1_candles.mp4`, `vc_139_v1_bokeh.mp4`, `vc_139_v2_twilight.mp4`, `vc_139_v2_dawn.mp4`, `vc_139_v3_streams.mp4`, `vc_139_v4_wheat.mp4`, `vc_139_v4_sun.mp4`, `vc_139_v5_sunrise.mp4`, `vc_139_dust_overlay.mp4`) exist in `backgrounds/vandanambu/` and each is `> 100 KB` and `< 10 MB`.
2. Both `fonts/mallanna.ttf` and `fonts/Ramabhadra-Regular.ttf` exist in `fonts/`.
3. `scripts/Setup-VakyaCast-OBS.bat` copies both `fonts` and `backgrounds\vandanambu` to `%TARGET_DIR%`.
4. `.gitignore` ignores `filmcraft_projects/` and un-ignores `!backgrounds/vandanambu/*.mp4`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/portable-assets.test.mjs`
Expected: FAIL (`backgrounds/vandanambu/` missing in repo, `.gitignore` & installer not updated).

- [ ] **Step 3: Transcode/compact the 9 loops into `backgrounds/vandanambu/` and update `.gitignore` + `Setup-VakyaCast-OBS.bat`**

- Re-export each of the 9 `.mp4` clips via `filmcraft-cli.exe` at `--format h264 --quality 62 --no-audio` into `d:\Vakya_Cast\backgrounds\vandanambu\` (each ~3–5 MB, total ~35–42 MB; visually inspect 1 frame of `vc_139_c1_candles.mp4` and `vc_139_v4_sun.mp4` to verify zero banding/blockiness).
- Update `.gitignore`: add `filmcraft_projects/` and `!backgrounds/vandanambu/*.mp4`.
- Update `scripts/Setup-VakyaCast-OBS.bat`: add `xcopy /E /I /Y /Q "%SRC_DIR%\backgrounds\vandanambu" "%TARGET_DIR%\backgrounds\vandanambu" >nul`.
- Delete local `d:\Vakya_Cast\filmcraft_projects\` temp/raw folder ONLY if user approves, OR keep gitignored cleanly.

- [ ] **Step 4: Run portability test**

Run: `node --test tests/unit/portable-assets.test.mjs`
Expected: PASS (all 4 assertions green).

- [ ] **Step 5: Commit**

```powershell
git add .gitignore scripts/Setup-VakyaCast-OBS.bat fonts/ backgrounds/vandanambu/ tests/unit/portable-assets.test.mjs
git commit -m "chore(assets): bundle portable #139 loops and Mallanna/Ramabhadra fonts for git pull"
```

---

### Task 4: Full Build, Clean OBS Re-Install, Full Self-Audit & Live Cross-Mode E2E Verification

**Files:**
- Modify: `bible_lower_third_studio.html` (rebuilt via `node scripts/Build-VakyaCast.mjs`)
- Modify: `scripts/Bridge-Server.ps1` (already updated with `.ttf`/`.otf`/`.woff2` MIME)

**Interfaces:**
- Consumes: All changes from Tasks 1–3
- Produces: Cleanly installed `C:\OBS-VakyaCast\`, verified live Bridge `8765`, full `Run-SelfAudit.mjs` GREEN, and live cross-mode E2E proof (`#139` -> `#1` -> Bible Full-Screen -> Reload -> `0` bleed, `0` errors).

- [ ] **Step 1: Compile & run clean OBS install**

Run: `node scripts/Build-VakyaCast.mjs; if ($LASTEXITCODE -eq 0) { cmd /c "scripts\Setup-VakyaCast-OBS.bat --no-pause" }`
Expected: `[BUILD OK]` and `[SUCCESS] VakyaCast LT installed to C:\OBS-VakyaCast\ !`.

- [ ] **Step 2: Run full 7-stage `Run-SelfAudit.mjs` (Build + Arch + Units + Design + Bridge Contract + Real 3-Tab E2E)**

Run: `node scripts/Run-SelfAudit.mjs`
Expected: `[SELF-AUDIT GREEN]` with `0` failures.

- [ ] **Step 3: Run live real-user isolation & startup stress test on `http://127.0.0.1:8765`**

Verify in headless Chromium (`Studio` + `?mode=overlay`):
1. Cold startup of `?mode=overlay` -> `isLive === false`, `#appRoot` hidden (`M-02`).
2. Launch `#139` -> verify `Mallanna` & `Ramabhadra` loaded, `vc_139_c1_candles.mp4` + `vc_139_dust_overlay.mp4` playing (`readyState === 4`).
3. Switch to Song `#1` (`te_1`) -> verify `vc_139_c1_candles.mp4` gone, `.vc-139-fg-dust` count `=== 0`, `lyricsKineticStyle !== 'vandanambu_kinetic'`.
4. Switch to `Bible` workspace -> present Full-Screen Genesis 1:1 -> verify Bible backdrop is normal church shader/solid (`fsBackdropSource !== 'media'`), zero dust video, `refPx > versePx` (`M-01`).
5. Reload Studio (`F5`) -> verify clean startup with zero `#139` bleed and `0` console/page/404 errors.

- [ ] **Step 4: Commit compiled studio + push cleanly to `origin/main`**

```powershell
git add bible_lower_third_studio.html scripts/Bridge-Server.ps1 src/ tests/ scripts/Verify-VakyaCast-V2-Units.mjs
git status -s
git commit -m "feat(vandanambu-139): ship portable live cinema presentation with zero-bleed isolation"
git push origin main
```
Expected: Clean working tree (`git status -s` empty) and `origin/main` synced.

---

## Self-Review

- **Spec coverage:** Git portability (Task 3), zero bleed onto other songs & Bible verses (Task 1), video decoder hygiene (Task 2), startup/switching/overall usage E2E verification (Task 4). Zero gaps.
- **Step scan:** Every step specifies exact files, function names, assertions, and verification commands.
- **Type consistency:** `restoreGlobalLyricsBaselineIfOverridden`, `lyricsLayoutVariant`, `lyricsFgOverlayUrl`, and `backgrounds/vandanambu/vc_139_*.mp4` match identically across Tasks 1–4.
- **Review Focus:** All 5 high-risk failure modes (Bible bleed, Song bleed, Reload pollution, Decoder leak, Fresh-clone missing assets) are pinned to explicit tests in Tasks 1–4.
