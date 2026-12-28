# VakyaCast LT — Unified UI/UX, Broadcast & Telugu Design Specification (`DESIGN.md`)

> **Authoritative Single Source of Truth** synthesizing **Apple Human Interface Guidelines (HIG)**, **Google Material Design 3 (M3)**, **ProPresenter 7 / Linear Broadcast Craft**, **Telugu OpenType Zero-Clip Standards**, **`vibe-sdlc-kit` Anti-Slop Rules**, and **UX Psychology Laws (`ux-laws-full.md`)**.
> Every token and rule below is **measurable and enforceable** by `scripts/Audit-Design.mjs` and `tests/e2e/Verify-MultiSurface-E2E.py`.

---

## 1. Apple Human Interface Guidelines (HIG) — Geometry, Calmness & Forgiveness

1. **Concentric Corner Radius Math:** Always calculate nested radii as **`innerRadius = outerRadius - padding`** so corners never pinch visually:
   - Panel Shell `12px` + `4px` inner pad → `8px` inner card/button.
   - Control Group `10px` + `4px` inner pad → `6px` inner segmented pill.
   - Broadcast architectural tags use crisp `4px` radius — NEVER arbitrary `999px` SaaS pill soup on broadcast headers.
2. **Gestalt Proximity Spacing (`4px` Base Grid):**
   - Strictly enforce **`outerGroupGap >= 2 × innerItemGap`** (`6–8px` inside a related control group, `16–20px` between unrelated groups).
3. **Motor Target Minimums (Fitts's Law + WCAG 2.2):**
   - Primary live actions (`PRESENT`, `HIDE`, `Prev/Next`, Workspace switcher): **`>= 44×44px`** (or `>= 40px` height full-width action buttons).
   - Dense OBS Dock (`<= 520px`) secondary controls: **`>= 28×28px`**, strictly never `< 24×24px`.
4. **Forgiving & Reversible Operations (Deference + Safety):**
   - **Preview-First Staging:** Passive clicks NEVER alter live Church TV.
   - **Undo & Restore:** 40-item History (`Alt+Z` instant back) + 1-Click **Classic Sunday Restore** when leaving Christmas/Manger packs.
5. **Reduced Motion Respect:**
   - `@media (prefers-reduced-motion: reduce)` replaces GSAP slides/wipes with calm `120ms` opacity dissolves and pauses ambient shader motion.

---

## 2. Google Material Design 3 (M3) — OKLCH Tonal Elevation, Semantic Roles & Adaptive Layouts

### 2.1 Five-Step Neutral Dark Surface Elevation Ladder
On dark studio interfaces, **tonal lightness elevation replaces muddy nested drop shadows**:

| Token | Value | M3 Role | Usage in VakyaCast |
| :--- | :--- | :--- | :--- |
| `--vc-surface-0` | `#09090b` | Surface / Canvas | App root background |
| `--vc-surface-1` | `#0f0f12` | Surface Container Low | Primary workspace columns, Dock rail |
| `--vc-surface-2` | `#141418` | Surface Container | Active composer panels, monitor frame |
| `--vc-surface-3` | `#1c1c22` | Surface Container High | Interactive cards, search results, inputs |
| `--vc-surface-4` | `#26262f` | Surface Container Highest | Popovers (`Tools ▾`, `Theme`), hover states |
| `--vc-border-subtle` | `rgba(255,255,255,0.075)` | Outline Variant | Crisp `1px` architectural hairlines |
| `--vc-border-strong` | `rgba(255,255,255,0.16)` | Outline | Focused inputs, active card rims |

### 2.2 Strict Semantic Color Roles (One Accent Discipline)
| Token | Value | Contrast | Strict Semantic Meaning |
| :--- | :--- | :---: | :--- |
| `--vc-ink-primary` | `#fafafa` | `>= 17:1` | Primary labels, headings, active scripture preview |
| `--vc-ink-secondary` | `#a1a1aa` | `>= 7.2:1` | Secondary metadata, timestamps, inactive tabs |
| `--vc-ink-muted` | `#71717a` | — | Hairline icons & disabled hints ONLY (never critical copy!) |
| `--vc-role-primary-bg` / `fg` | `#fafafa` / `#09090b` | `>= 17:1` | Single high-emphasis active tab or primary CTA (Von Restorff rule) |
| `--vc-role-onair` | `#dc2626` | `>= 5.2:1` | **`ON AIR` Tally ONLY** — strictly forbidden for decorative buttons |
| `--vc-role-staged` | `#f59e0b` | `>= 8.5:1` | Staged preview cue / warning alert |
| `--vc-role-ok` | `#10b981` | `>= 7.4:1` | Bridge / OBS Connected status dot |

### 2.3 M3 Interaction State Layers
- **Hover:** `+8%` white overlay (`rgba(255,255,255,0.08)`).
- **Focus Visible:** `2px solid #fafafa` with `2px` outline offset (keyboard-navigable everywhere).
- **Pressed / Active:** `+12%` white overlay (`rgba(255,255,255,0.12)`).
- **Disabled:** `opacity: 0.38; pointer-events: none;`.

### 2.4 M3 Adaptive Window Size Classes
- **Compact (`<= 520px` — OBS Vertical Dock):** Single-column focused mode (`Live | History | Queue | Media | Look`); 3-column Book/Ch/Verse stays usable via `.adaptive-num-grid`; `>= 28px` hit targets.
- **Medium (`521px–1023px` — Half-Screen Laptop):** `#stagePreviewCard` pinned at top (`order: 1 !important`) so operator never scrolls blindly.
- **Expanded (`>= 1024px` — Full Studio):** 12-column split (Left 7 cols Composer/Picker, Right 5 cols 2-Up **Program + Next** virtual `1920×1080` switcher).

---

## 3. Broadcast, ProPresenter 7 & 3-Screen Information Firewall

### 3.1 The 3-Screen Information Firewall (`ADR-002`)
1. **Congregation TV (`?mode=overlay`):** Clean, reverent, `>= 10:1` WCAG AAA contrast, SMPTE Title-Safe (`4.5%` H / `4%` V), **ZERO** internal metadata (`C1`/`V1`, `[2/4]`, `"Next:"`, `"▪ End"`, clock, tooltips).
2. **Rear Stage Confidence Monitor (`?mode=stage`):** High-contrast current slide + deduplicated top arrangement strip (`C1 V1 V2`) + bottom `35%` Next Cue band + top-right live clock.
3. **Operator Studio / Dock (`?mode=studio`, `?mode=dock`):** Calm monochrome 4-tier operational hierarchy:
   - **Tier 1 (Top):** Immediate Live Action (`PRESENT / HIDE`, Tally, `Prev / Next`).
   - **Tier 2 (Center):** Primary content workspace (`Books/Ch/Verse` or `Song Stanzas` or `Picture/Quote/Point/Map/Title`).
   - **Tier 3 (Collapsible Drawer):** Secondary framing, highlight/slice (`H`), OBS routing tucked behind progressive disclosure.
   - **Tier 4 (Bottom):** Service Queue (`Alt+1..9`) & History (`Alt+Z`).

### 3.2 Virtual Stage Parity & Plate Physics
- Studio previews render true `1920×1080` virtual DOM scaled via CSS transform for 1:1 pixel parity with OBS Overlay.
- Broadcast plates use `.lt-broadcast-plate` dual-shadow depth (tight contact shadow + wide ambient shadow + `1px` top specular rim), never flat paint-bucket boxes.
- Variable-width split panels use `container-type: inline-size` + fluid `clamp(..., Xcqi, ...)` typography — **NEVER** put `container-type: inline-size` on `width: fit-content` lower-third plates (collapses width!).
- **Light Theme Safety:** Always branch via `isLightThemeKey(theme)` (`clean_light` | `xmas_snow_ivory`), never hardcode `=== 'clean_light'`.
- **Simultaneous Collision Guard:** Bible Lower-Third + Media Split MUST run `applyPlane3SafeRect()` accounting for `effScale` (`>= 24px` gap).
- **Seasonal Packs:** Pure inline SVG motifs with direct `fill="..."` (never `<style>.cls-1{}</style>`); `xmas_tree` keeps `viewBox="0 0 278 512"`; 1-click Classic Sunday Restore snapshots/restores prefs cleanly.

---

## 4. Telugu & Indic OpenType Zero-Clip Standard (`ADR-007`)

1. **NEVER** wrap Telugu text lines in `overflow: hidden` (`.fs-mask`, `.truncate`) or permanent `will-change: transform, opacity`.
2. Every animated Telugu display/verse/lyric/title node MUST include **`padding-top: 0.24em; padding-bottom: 0.24em;`**.
3. **Safe Metrics:** Display Telugu `line-height >= 1.40`, Body Telugu `line-height: 1.48–1.60`, **`letter-spacing: 0`** strictly (NEVER negative tracking).
4. **Bleed-Safe Wipes:** Horizontal clip wipes MUST use `inset(-0.35em 100% -0.35em 0)` → `inset(-0.35em -0.1em -0.35em -0.1em)` + `clearProps: 'clipPath'`.
5. **Grapheme Integrity:** NEVER `str.split('')` — ALWAYS `split(/\s+/)` or `Intl.Segmenter('te', { granularity: 'grapheme' })`.
6. **Optical Bilingual Pairing:**
   - Telugu Sans (`Anek Telugu`, `Noto Sans Telugu`, `Ramabhadra`) ↔ **`Anek Latin`** (nominal Telugu scale `1.17×–1.27×` English).
   - Telugu Serif (`Suranna`, `Noto Serif Telugu`, `Sree Krushnadevaraya`) ↔ **`Source Serif 4`**.
   - **Proportional Operator UI:** `Anek Latin` + `font-variant-numeric: tabular-nums` ONLY — **ZERO `font-mono` / monospace** in UI.

---

## 5. UX Psychology Laws & The 10 Anti-Slop Red Lines

### Measurable UX Law Gates (`ux-laws-full.md`)
- **Hick's Law:** Max `5–7` visible top-level controls per toolbar row; tuck rare setup actions into `Tools ▾`.
- **Von Restorff Effect:** Strictly **ONE** high-emphasis white primary CTA per active view.
- **Doherty Threshold:** Live Present/Hide `< 100ms` (0ms broadcast); any async operation `> 400ms` MUST display a spinner/progress bar.
- **Postel's Law:** `/` and `Ctrl+F` accept forgiving Tanglish/English/Telugu typos and output strict canonical BSI O.V. / 1769 KJV.
- **Nielsen #2 (Church-Native Language):** Strip secular encyclopedic labels (`clergyman`, `Anglican divine`, `vicar`, `curate`) and present warm church terms (`Missionary`, `Preacher`, `Evangelist`, `Hymn Writer`).
- **Scroll Discipline:** Never call global `scrollIntoView()` in Studio/Dock lists — always adjust local `container.scrollTop` so `window.scrollY === 0`.

### 10 Banned AI-Slop Patterns (Zero Tolerance — Automated Fail)
1. **NO eyebrows / kickers** above headings (`SERIES / KICKER`, microscopic tracked uppercase corner tags).
2. **NO left-side toothpick bars (`w-1` / `w-1.5`)** glued to rounded boxes.
3. **NO floating yellow horizontal dashes (`w-16 h-1 rounded-full`)** below scripture references.
4. **NO generic `rounded-full` SaaS pill badges** as default broadcast headers (default FS layout is `editorial`).
5. **NO emojis (`📖`, `🎵`)** on live broadcast overlays — crisp inline SVGs only.
6. **NO synthetic CSS shimmer sweeps** on lower-thirds.
7. **NO rainbow button soup** or decorative red buttons (Red = `ON AIR` only).
8. **NO nested dark-mode drop shadows** inside flat panels (use M3 tonal elevation + `1px` hairlines).
9. **NO hollow-ring bokeh or harsh radial spotlight blobs** in WebGL shaders (use creamy filled 50mm f/1.4 bokeh + 3% SVG film grain + optical vignette).
10. **NO zombie DOM nodes** across workspace switches (`.mt-overlay-wrapper` stripped when leaving Title).

---

## 9. Long-Distance TV & Projector Space Mandate (`M-10` & `M-11`)

Congregation lyrics are projected onto sanctuary TVs and large projectors viewed from **60–100+ feet away**:
- **Maximize Screen Space Without Crowding:** Full-screen lyrics MUST fill **`88–92%` of horizontal width** and **`70–82%` of vertical height** (`4%` safe margin) — never timidly small in the center, never cramped against edges or clipping Telugu `gunintalu`/`ottulu`.
- **Balanced Dual-Voice Scale:** On editorial 2-line cues (e.g., `#139`), Line 1 stays bold and distance-readable (`>= 0.64em` Medium, `opacity >= 0.94`) paired with Line 2 Hero (`1.0em` Bold Display Serif) so both lines read effortlessly from the back row.
- **Authentic Local PC Telugu Fonts (`M-09`):** Default everyday Telugu lyrics to `Ramabhadra` and editorial display to `Suranna` / `Sree Krushnadevaraya` / `Anek Telugu` / `Mallanna` (never `Noto Sans Telugu` or `Noto Serif Telugu`).
- **Verbatim Hymn Integrity (`M-11`):** Never invent intro lines or alter/drop sung words in any hymn presentation; strip only printed hymnal shorthand (`||...||`, `(2)`, `[BRIDGE]`) on Congregation TV (`M-08`).
