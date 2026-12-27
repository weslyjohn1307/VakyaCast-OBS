# VakyaCast LT — Product Overview, Personas & Non-Goals

## 1. Mission
VakyaCast LT is a **zero-latency, 100%-offline live church broadcast studio** for **OBS Studio (CEF)** and **desktop browsers (Chrome/Edge)**. It delivers ProPresenter-grade **Scripture Lower-Thirds & Full-Screen**, **Worship Lyrics**, **Sermon Media / Missionary Slides**, **Playable Message Title Blocks**, and a dedicated **Rear Stage Confidence Monitor** — built natively for **Telugu (BSI O.V.) + English (1769 KJV)** congregations.

## 2. Primary Operator Personas
1. **Solo Volunteer Operator (Compact OBS Dock `<= 520px` or Laptop):** Needs to follow an unpredictable preacher in `< 3 seconds` using `/` reference lookup (`yoh 15:4-15`), `Ctrl+F` concordance, `Space` Present/Hide, and `Escape` Panic Clear without accidentally hijacking live TV.
2. **Dual-Monitor Broadcast Producer (`1920×1080` Studio + OBS Program):** Needs a 2-up **Program + Next** switcher, simultaneous **Bible Lower-Third + Split Media**, OBS WebSocket 5.x scene automation, live tally, and seasonal Christmas/Manger packs with 1-click Classic Sunday restore.
3. **Worship Leader / Singers (`?mode=stage` Rear Confidence TV):** Needs high-contrast current lines, deduplicated arrangement pills (`C1 V1 V2`), next stanza cue, and live clock — strictly isolated from what the congregation sees.
4. **Congregation Back Row (`?mode=overlay` 1920×1080 Church TV at 40+ ft):** Needs reverent, calm, `>= 10:1` contrast, zero-clip Telugu typography, and **zero** leaked operator codes (`C1/V1`, `[2/4]`, `"Next:"`).

## 3. Core Capabilities (Never Regress)
- **66-Book Offline Bilingual Bible:** Authentic **పరిశుద్ధ గ్రంథము (BSI O.V.)** + **1769 KJV** (`te`, `te_full`, `en`, `hi`, `ta`, `custom`), Whole Chapter Mode (`C`), Word Highlighting, Part-Verse Clause Slicing (`Alt+←/→`), Multi-Verse Pagination, and separated `/` Reference vs `Ctrl+F` Concordance search.
- **Worship Lyrics Engine:** Offline 1,001-song church bundle, `Auto / 2L / 4L` sub-stepping, repeat/refrain cues (`||...||`, `(2)`), ChordPro stage view, bilingual secondary lines, balanced Telugu phrase breaking.
- **Sermon Media & Playable Message Title:** `Ctrl+V` clipboard paste, local uploads, typo-tolerant multi-engine search, 4 media layouts (`Picture | Quote | Sermon Point | Map`) + 5th **Message Title Block** (`Opening -> Hold -> Closure`).
- **5-Plane Broadcast Stage:** Lightweight WebGL2 Sanctuary shaders, blended local `.mp4/.webm` video loops, zero-asset inline SVG motifs, global theme cohesion, and instant Port `8765` cross-browser sync.

## 4. Explicit Non-Goals (Scope Guardrails)
- **NO cloud backend, user accounts, or paid SaaS auth** — everything runs 100% locally on the church broadcast PC.
- **NO runtime internet dependency during Sunday service** — Bibles, songs, Tailwind, GSAP, shaders, and SVG motifs MUST work with Wi-Fi unplugged.
- **NO modern dynamic Bible paraphrases** substituting BSI O.V. or 1769 KJV.
- **NO multi-tenant database or external build server required on the church PC** — church deployment stays a single copied folder (`C:\OBS-VakyaCast\`).
- **NO distracting "AI slop" animations, gimmicky neon glows, or cartoons** on sacred church broadcasts.
