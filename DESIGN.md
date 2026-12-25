# VakyaCast LT — Design System & Broadcast Engineering Rules (`DESIGN.md`)

> **Authoritative Visual, Typography, Motion & UX Contract** for all human contributors and AI agents working on VakyaCast LT. Every future change MUST obey these rules without regression.

---

## 1. Global Telugu / Indic Zero-Clipping Discipline (Non-Negotiable)
Telugu glyphs feature tall ascending vowel signs (*dirgham*, *gudi*, *etvam*) and deep descending sub-base conjuncts (*ottulu* like `క్త`, `ష్ట`, `ధ్యా`, `ద్రాక్షావల్లిలో`) that protrude beyond standard Latin CSS line-boxes.
1. **NEVER put `overflow: hidden` directly around Telugu text lines** (including `.fs-mask`, `.truncate`, or tight line-masks).
2. **NEVER put permanent `will-change: transform, opacity` on Telugu text nodes** — Chromium promotes them to a GPU texture layer cropped to the element's border-box, slicing top diacritics flat.
3. **Mandatory vertical safe padding:** Animated Telugu display nodes (`.fs-stage-ref`, `.fs-stage-verse`) MUST carry `padding-top: 0.24em; padding-bottom: 0.24em;` directly on the node itself.
4. **Safe line-height & tracking:** Telugu display headings MUST use `line-height >= 1.40` and `letter-spacing: 0` (NEVER `leading-tight` / `1.25` or negative `tracking-tight` `-0.025em`). Telugu body copy uses `line-height: 1.48–1.60`.
5. **Safe `clip-path` wipes:** Any horizontal wipe on Telugu text MUST include `-0.35em` vertical bleed (`inset(-0.35em 100% -0.35em 0)` → `inset(-0.35em -0.1em -0.35em -0.1em)`) and `clearProps: 'clipPath'` on finish.
6. **Never split Telugu by code units (`str.split('')`):** Always split by whitespace words (`split(/\s+/)`) or `Intl.Segmenter('te', { granularity: 'grapheme' })`.

---

## 2. Church TV Readability-First Display Rules (1920×1080)
1. **Reference Bigger & First:** On Church TVs, the Scripture Reference is ALWAYS larger/commanding so the congregation identifies book/chapter/verse immediately before reading the verse.
2. **Full Title-Safe Canvas:** Use `4.5%` horizontal and `4%` vertical padding (not cramped narrow columns) + `autoFitFullScreenStage` (`92%` max height) so long ranges never clip off top/bottom.
3. **Optical Bilingual Pairing (Distinct Telugu vs English Ratios):**
   - **Telugu Sans (`Anek Telugu`, `Noto Sans Telugu`, `Ramabhadra`, etc.)** pairs with **`Anek Latin`** (same Ek Type superfamily).
   - **Telugu Serif (`Suranna`, `Noto Serif Telugu`, `Sree Krushnadevaraya`)** pairs with **`Source Serif 4`**.
   - NEVER hardcode `Inter` for English broadcast Scripture.
   - Telugu uses ~`1.17×–1.27×` larger nominal font-size than English so both scripts read optically balanced on TV.
4. **English-Only Header Rule:** In `ref_en` mode, display the English Reference (`John 15:4`) as the big primary header.
5. **No Cheap Decorative Slop:**
   - NO tiny centered floating yellow divider bar below the reference.
   - NO dated radial spotlight blobs (use deep matte sanctuary canvases + subtle `3%` fine SVG film grain to eliminate 8-bit HDMI/TV banding).
   - NO emojis (`📖`) on broadcast overlays — use crisp consistent inline SVG icons.
   - NO synthetic CSS shimmer sweeps on Lower-Thirds.
6. **3 Broadcast Full-Screen Layouts:**
   - `editorial` (**Sanctuary Editorial — Default**): Ref top-left, parallel right, single edge-to-edge `1px` architectural hairline, left-aligned Scripture.
   - `centered` (**Sanctuary Centered**): Pure typographic hierarchy (no floating line).
   - `tag_header` (**Architectural Ref Tag**): Precision `1px`-bordered broadcast tag framing the reference.

---

## 3. Broadcast Motion & Contrast Safety Rules
1. **Persistent DOM + Real GSAP Choreography:** Never wipe `innerHTML` on live verse swaps or fade-outs. Keep `.fs-wrapper` persistent so verse-to-verse steps NEVER blink the backdrop and OFF-AIR exits play a smooth `power3.in` fade (`260ms`).
2. **3 Purposeful Motion Presets:** `broadcast_mask` (Zero-Clip Rise, default), `sanctuary_dissolve` (Calm Fade), `editorial_wipe` (Bleed-Safe Clip Wipe). Zero cheap `filter: blur()` fog on static reveals.
3. **Light/Black Contrast Guard:** When `clean_light` is paired with `pure_black`, automatically invert text to high-contrast white + gold ink. On light canvases, activate `.fs-theme-light` dark-ink highlight pills and dark hairline dividers.
4. **Split-Screen Media Collision Guard:** Both Lower-Third and Full-Screen modes MUST pad/shift cleanly away from active `split_right_full` / `split_left_full` media panels.

---

## 4. Operator UI Architecture (OBS Dock & Browser Studio)
1. **Calm Monochrome Palette:** Neutral dark surfaces (`#09090b`, `#0f0f12`, `#111114`, `#18181b`), subtle `1px` hairlines (`rgba(255,255,255,0.08)`), zero nested card shadows, zero rainbow button soup.
   - **Red** = `ON AIR` only (never decorative).
   - **White (`bg-white text-zinc-950`)** = Active state / primary action.
2. **Proportional UI Typography:** Use **Anek Latin** + `font-variant-numeric: tabular-nums` for chapter/verse numbers — NEVER `JetBrains Mono` or `font-mono`.
3. **Progressive Disclosure:**
   - Tuck secondary setup/utility buttons into the top **`Tools ▾`** menu.
   - Keep Word Highlight & Clause Slicer collapsed into a 1-line bar (`H` to toggle).
   - In **OBS Dock Mode**, show one focused view at a time via **`Live | History | Queue | Media | Look`**.
4. **Preview-First Broadcast Safety (`staged` vs `live`):**
   - Passive clicks (History, Queue, Books/Chapters/Verses, Chapter Feed, Search) MUST load into **Preview (`staged`)** ONLY — never hijacking the live Church TV!
   - Updating **ON AIR (`live`)** happens ONLY via `Enter`, `PRESENT`, double-click / inline `▶` Play button, `Alt+1..9` Queue hotkeys, or explicit *Auto-Live*.
   - **History** is a first-class, dedicated panel (40 persistent items, Telugu snippet + timestamp, `Alt+Z` quick-back) strictly separated from **Queue (`Alt+1..9`)**.

---

## 5. Workspace Separation, Bible Scene Overlay & Contextual Settings
1. **Strict Bible ↔ Media Separation:** `Bible` and `Media` are separate top-level workspaces (`body[data-workspace="bible" | "media"]`) with strict On-Air mutual exclusion — going live with Bible automatically takes Media off air, and vice versa.
2. **3 Bible Output Modes:** `lower_third`, `scene_overlay` (OBS WebSocket 5.x auto-switch `Center Stage` ↔ `Bible Overlay` with `split_right`, `split_left`, or `transparent_full`), and `full_screen`.
3. **Contextual / Conditional Settings:** Automatically hide controls that do nothing in the active mode (Lower-Third vs Scene Overlay vs Full-Screen settings, Emblem Icon only in Lower-Third Ref-Only, Sub-label hidden when language is English, Word Workbench hidden in Ref-Only/Whole Chapter, Media Split Width hidden on floating layouts).
4. **Cross-Origin Preference Sync:** OBS Dock (`file://`) and Browser Bridge (`localhost:8765`) mirror settings through `/prefs` so defaults and edits never drift.

---

## 6. Core Frontend & UX Architecture Principles (For All Future Sessions & Agents)
Every fresh session or agent designing or modifying frontend/UX in VakyaCast LT MUST follow these 6 foundational engineering principles:

1. **Fluid Container-Relative Typography (`cqi` / `clamp`) — Never Fixed Pixel Sizes on Variable Panels:**
   - Broadcast media overlays and split panels vary in width (34% Split, 50% Split, 100% Full-Screen, or 16:9 Studio preview).
   - Always declare `container-type: inline-size` on overlay panels and size captions/quotes fluidly with `clamp(..., Xcqi, ...)` + length scaling so text stays legible from 40+ feet on Church TVs at every panel width and matches pixel-for-pixel in the 16:9 preview.
2. **Contextual Viewer & Conditional Controls:**
   - Never display controls that have zero effect in the active mode or content type (e.g., hide Image Search/Crop in `Quote` mode; hide Split Width on floating/full-screen layouts; hide Lower-Third Position in Full-Screen mode).
3. **Operational Hierarchy (4-Tier Workspace Order):**
   - Structure every control workspace in strict live-operator priority:
     - **Level 1 (Top):** Immediate Live Action (`Show On Air` / `Hide`, Live Status, Deck `Prev / Next`).
     - **Level 2 (Center):** Primary Content inputs for the active mode (`Picture | Quote | Sermon Point | Map` or `Books | Chapters | Verses | Read`).
     - **Level 3 (Collapsible Drawer):** Secondary framing, zoom, or OBS scene-routing controls tucked behind a 1-click progressive disclosure bar (`Framing & OBS Scene ▸`, `Highlight & Slice ▸`).
     - **Level 4 (Bottom):** Saved Deck / History for fast recall.
4. **Progressive Disclosure:**
   - Tuck rare setup/utility actions into calm popovers (`Tools ▾`) or collapsible drawers so the live operator viewport stays calm and fits compact laptop heights (`1536×639`) and narrow OBS docks (`420px`) without clutter.
5. **Church-Native Domain Language:**
   - Never dump raw secular encyclopedic jargon (`clergyman`, `Anglican divine`, `vicar`, `curate`, `hymnographer`) onto a church screen. Always normalize into warm, congregation-understood language (`Missionary`, `Preacher`, `Evangelist`, `Bible Teacher`, `Hymn Writer`) or clean `Years Only (1703–1791)`.
6. **Preview-First Safety & Mutual Exclusion:**
   - Passive clicks stage into Preview only; Bible and Media are top-level separated workspaces with strict On-Air mutual exclusion.

---

## 7. Seasonal Broadcast Packs (Christmas & Manger Pack Contract)
1. **Reverent & Zero-Slop:** Seasonal themes (`xmas_bethlehem`, `xmas_evergreen`, `xmas_burgundy`, `xmas_snow_ivory`) MUST stay broadcast-grade — deep matte sanctuary canvases, antique/champagne gold accents, zero cartoons, zero flashing neon, zero emojis on air.
2. **Global Unified Scope:** Every seasonal theme is registered in `THEME_CONFIGS` and `getFullScreenBackdropStyle`, automatically syncing Bible Lower-Thirds, Bible Full-Screen, Bible Scene Overlay, Worship Lyrics, and Sermon Media cards.
3. **Zero-Asset Offline Motifs & Textures:** Seasonal textures (`xmas_starfield`, `xmas_snow_dust`, `xmas_manger_silhouette`) and the 6-icon **Christmas Emblem Picker** (`none`, `bethlehem_star`, `xmas_gold_star`, `xmas_candle`, `xmas_gift`, `xmas_tree`) MUST use pure inline SVG so OBS `file:///` works 100% offline with zero external assets.
   - **Class-Collision-Safe SVG Rule:** Inlined SVGs MUST use direct `fill="..."` attributes (NEVER `<style>.cls-1{...}</style>` blocks) so multiple emblems on the same page never bleed colors into each other.
   - **Cropped Tree `viewBox` Rule:** `xmas_tree` MUST keep `viewBox="0 0 278 512"` (its native `0 0 512 512` left artwork off-center on the left half).
   - **Telugu Zero-Overlap Placement:** Motifs render strictly inside flex sibling containers (header slot or optional right-side `seasonalCornerAccent` on Bible Lower-Third verse banner) and NEVER clip or overlap Telugu text.
4. **Blended Manger Video Loops (`fsBgBlend`):** Local `.mp4`/`.webm` video loops in `C:\OBS-VakyaCast\backgrounds\` (e.g., `xmas_empty_manger_sky.mp4`, `xmas_manger_loop.webm`, `xmas_magi_camels.mp4`, `xmas_nativity_family.webm`, `xmas_wise_men_star.webm`) support CSS `mix-blend-mode` (`normal` | `screen` | `soft-light` | `overlay`) over the active theme/shader fallback across all modes. Large video loops stay `.gitignore`d locally and out of Git.
5. **Light Canvas Safety:** Use `isLightThemeKey(themeKey)` (`clean_light` | `xmas_snow_ivory`) everywhere rather than hardcoding `=== 'clean_light'` so light contrast guards and `.fs-theme-light` inversions stay consistent.
6. **1-Click Classic Sunday Restore:** Switching into any Christmas or Manger pack (`xmas_eve`, `xmas_morning`, `xmas_candle`, `xmas_ivory`, `xmas_manger`, `xmas_nativity`, `xmas_wisemen`) snapshots non-seasonal preferences into `classicBackupPrefs` so operators can restore their regular Sunday setup in one click (resetting `fsBgBlend`, `seasonalMotif`, and `seasonalCornerAccent`).

---

## 8. Playable Message Title Block (`Media → Message Title`)
1. **Native Unified Architecture:** Lives as the 5th Media type (`data-media-type="title"`), reusing `THEME_CONFIGS` (all classic + Christmas Pack themes), `isLightThemeKey()`, `SANCTUARY_SHADER_PRESETS`, `getSanctuaryTextureCss()`, `getSeasonalMotifSvg()`, IndexedDB Sermon Deck, and strict 3-way mutual exclusion (`Bible` ↔ `Media/Title` ↔ `Lyrics`).
2. **4 Playable Formats (`cqi` fluid typography):** `lt_cinematic` (Broadcast Lower-Third), `lt_split_ribbon` (Editorial Split Ribbon), `center_card` (Floating Glass Title Card), and `full_bumper` (Full-Screen Title Bumper over Sanctuary Shaders).
3. **Full Lifecycle Choreography (Opening → Hold → Closure):** Driven by GSAP with persistent DOM (zero flicker across phase changes) and **100% offline CSS fallback** if GSAP is unavailable. Supports `Auto-Close` (`5s–20s` with countdown bar), `Manual Hold`, **`Preview` off-air rehearsal**, **`↻ Replay`**, and graceful **`Closure`** exit (`Esc` / `Close`).
4. **Zero-Flash Cold Boot:** `titlePhase` is runtime-only and always initializes to `'idle'` on startup.
5. **Telugu Zero-Clip Discipline:** Every animated title text node carries `.mt-node-text` (`padding-top/bottom: 0.24em`, `letter-spacing: 0`, `line-height >= 1.40`) and horizontal wipes use bleed-safe `inset(-0.35em ...)`.

---

## 9. Global Theme-Shader Cohesion & Typo-Tolerant Media Search
1. **Single Global Theme Engine (`applyGlobalTheme` / `applySeasonalPack`):** Every theme click across the **Style Tab** and **Header `Theme` Popover** updates Bible Lower-Third, Full-Screen Bible, Bible Scene Overlay, Worship Lyrics, Media, and Message Title Block together, calling `syncUiControlsFromState()`, `syncLyricsUiPills()`, `renderAll()`, and `scheduleSavePreferences()`.
2. **Mixed-Usage Flexibility (`themeLinkShader`):** Default ON auto-pairs matching WebGL shader + SVG texture; toggling **Link Shader / Link BG** OFF allows mixing any Lower-Third theme independently with any Full-Screen shader.
3. **Cache-Key Discipline:** `data-bg-key` and `data-fs-content-key` MUST always include `renderState.theme` and `renderState.seasonalMotif` so persistent DOM guards repaint immediately on theme switches.
4. **Smart Typo-Tolerant Multi-Engine Image Search:** Combines Wikipedia fuzzy search (`srinfo=suggestion`), OpenSearch type-ahead, Wikimedia Commons, and Openverse in parallel with order-independent Levenshtein church/Bible typo rescue, orientation/source badges, 12-result grid + Load More, and preview-first selection (never silently clobbers active slide title).

---

## 10. Offline-First Vendor Bundles, Unified Bridge & Workspace-Scoped Hotkeys
1. **Zero-Internet Core UI (`vendor/`):** Tailwind CSS (`3.4.17`) and GSAP (`3.12.5`) are bundled locally under `vendor/` and mirrored to `C:\OBS-VakyaCast\vendor\` by `Setup-VakyaCast-OBS.bat`.
2. **Unified Bridge Resolver (`getBridgeBaseUrl` / `fetchBridgeWithFallback`):** All HTTP calls prefer same-origin `:8765` → `http://127.0.0.1:8765` → `http://localhost:8765` with exponential backoff (`250ms → 1500ms → 4000ms`). Never hardcode `http://localhost:8765`.
3. **Workspace-Scoped Hotkeys:** `Space`, `Enter`, `Arrows`, `C`, `H`, `G`, `Alt+F`, and `Alt+Z` strictly obey `document.body.dataset.workspace`; `Escape` executes at most one OBS `Center Stage` return switch.
4. **OBS WebSocket 5.x Diagnostics:** Close code `4009` surfaces `OBS WS: Auth Required` immediately instead of silently looping.

---

## 11. NUCLEAR QUALITY DIRECTIVE — ProPresenter Broadcast Craft & Anti-AI-Slop Firewall (Permanent)

Every future feature, template, shader, or fix MUST pass the **Nuclear Quality Directive** and the `impeccable` craft floor before completion:

1. **Banned AI-Slop Patterns (Zero Tolerance):**
   - **NO eyebrows / kickers above headings** (no `SERIES / KICKER`, no microscopic tracked uppercase corner labels, no lonely floating `*` above empty lines).
   - **NO left-side toothpick accent bars (`w-1` / `w-1.5`) on rounded boxes** — use full architectural hairlines, tapered top metallic fillets (`.lt-top-fillet`), or hairline-divided emblem bays.
   - **NO floating yellow horizontal dashes (`w-16 h-1 rounded-full`)** or generic `rounded-full` SaaS pill badges as default broadcast headers (default Full-Screen layout is ALWAYS `editorial`).
   - **NO flat single-plane boxes or solid paint-bucket split panels** — all broadcast plates use `.lt-broadcast-plate` dual-shadow physics (tight contact shadow + wide ambient shadow + top specular highlight), and split panels use `.fs-split-panel-lit` with atmospheric luminance wash and metallic seam rim.
   - **NO `container-type: inline-size` on `width: fit-content` lower-third plates** (causes CSS inline-size containment collapse).
   - **NO global `scrollIntoView()` inside Studio/Dock lists** — always scroll container-locally (`container.scrollTop`) so `window.scrollY` stays `0` and never clips controls under the sticky header.
   - **NO zombie overlay DOM nodes across workspace/media transitions** — `updateStageContainer` MUST strip `.mt-overlay-wrapper[data-mt-root="1"]` whenever entering a non-title Full-Screen/Scene-Overlay state.
2. **ProPresenter 5-Plane WebGL Shader Standard:**
   - All Sanctuary shaders carry a warm `u_accent` highlight uniform, creamy filled 50mm f/1.4 Camera DoF bokeh (`bokehDisc` — never hollow rings), volumetric shafts/aurora depth, and an optical vignette protecting ≥ 10:1 WCAG AAA text readability.
3. **Mandatory Automated E2E + Visual Verification Gate:**
   - Before declaring any UI/broadcast task complete, run `node --check` on the extracted `<script>` AND run `python scripts/Verify-VakyaCast-E2E.py` and visually inspect rendered 1920×1080 & Studio screenshots.
   - **Never trust intentions or code diffs alone — verify actual rendered pixels, detect conflicts across every mode combination, fix every discovered flaw, and codify permanent safeguards.**
