# VakyaCast LT — Data Models, Formal FSMs & Runtime Invariants

## 1. Core State Contracts

### 1.1 Broadcast Sync Payload (`STORAGE_KEY_STATE = 'vakyacast_lt_live_state_v1'`)
Broadcast across `BroadcastChannel('vakyacast_bible_lt_channel')`, `localStorage`, `postMessage`, and `POST http://127.0.0.1:8765/sync`:

```js
/**
 * @typedef {Object} BroadcastState
 * @property {number} schemaVersion        // Current: 2
 * @property {number} timestamp            // Strictly monotonic: Math.max(Date.now(), lastLocalMutationTs + 1)
 * @property {'bible'|'lyrics'|'media'} workspace
 *
 * // Bible Plane
 * @property {boolean} isLive
 * @property {'lower_third'|'scene_overlay'|'full_screen'} presentationMode
 * @property {'ref_only'|'ref_te'|'ref_en'|'ref_dual'} ltDisplayMode
 * @property {number} bookId               // 1..66 (Book 22: 'Song of Songs' TE vs 'Song of Solomon' EN)
 * @property {number} chapter
 * @property {number} verseStart
 * @property {number|null} verseEnd
 * @property {boolean} wholeChapter
 * @property {number} biblePageIndex
 * @property {number} bibleVersesPerPage   // Default 2
 * @property {'te'|'te_full'|'en'|'hi'|'ta'|'custom'} lang
 * @property {'highlight'|'part_only'} workbenchActionMode
 * @property {number[]} selectedTeWordIndices
 * @property {number[]} selectedEnWordIndices
 *
 * // Lyrics Plane
 * @property {boolean} lyricsIsLive
 * @property {'lower_third'|'full_screen'} lyricsDisplayMode
 * @property {'auto'|'2l'|'4l'} lyricsDensityMode
 * @property {string|null} lyricsSongId
 * @property {number} lyricsStanzaIndex
 * @property {number} lyricsSubStepIndex
 *
 * // Media & Message Title Plane
 * @property {boolean} mediaIsLive
 * @property {'picture'|'quote'|'point'|'map'|'title'} mediaType
 * @property {'slide_right'|'slide_left'|'news_ots'|'center_spotlight'|'split_right_full'|'split_left_full'|'full_screen'} mediaLayout
 * @property {'idle'|'opening'|'hold'|'closing'} titlePhase  // Runtime-only: ALWAYS boots 'idle'
 *
 * // Global Theme & Backdrop Plane
 * @property {string} theme                // Classic or Christmas pack key in THEME_CONFIGS
 * @property {boolean} themeLinkShader
 * @property {'shader'|'media'|'solid'} fsBackdropSource
 * @property {string} fsCustomBgUrl
 * @property {'normal'|'screen'|'soft-light'|'overlay'} fsBgBlend
 * @property {string} seasonalMotif        // 'none' | 'bethlehem_star' | 'xmas_gold_star' | 'xmas_candle' | 'xmas_gift' | 'xmas_tree'
 * @property {boolean} seasonalCornerAccent
 */
```

### 1.2 Offline Bible JSON Schemas
- **BSI Telugu O.V. (`aruljohn/Bible-telugu`):** `{ book: { english, telugu }, count, chapters: [{ chapter, verses: [{ verse, text }] }] }`
- **1769 English KJV (`aruljohn/Bible-kjv`):** `{ book, "chapter-count", chapters: [{ chapter, verses: [{ verse, text }] }] }`
- **Whole-Bible Import (`godlytalias`):** `{ Book: [{ Chapter: [{ Verse: [{ Verse }] }] }] }`
- **IndexedDB Store:** DB `VakyaCastBibleDB_v1`, store `'books'`, keys `'te_<bookId>'` & `'en_<bookId>'`.

---

## 2. The 5 Formal Finite State Machines (FSMs)

### FSM 1 — On-Air Plane & Mutual Exclusion
- **States:** `Idle` → `Staged` → `Live` → `Exiting` → `Idle`
- **Rules:**
  - Full-Screen planes are strictly mutually exclusive: `Bible FS` XOR `Lyrics FS` XOR `Media FS` XOR `Title Bumper`.
  - **Simultaneous Allowed Exception:** `Bible Lower-Third` + `Media Split` (`split_right_full` / `split_left_full`) may air simultaneously ONLY with `computePlane3SafeRect()` preserving `>= 24px` gap at active `effScale`.
  - `Escape` transitions ALL active planes to `Idle` atomically with `<= 1` OBS `Center Stage` switch.

### FSM 2 — Monotonic Cross-Surface Sync
- **Sender:** Stamps `timestamp = Math.max(Date.now(), lastLocalMutationTs + 1)`. Coalesces rapid in-flight `/sync` POSTs with short abort timeout (`<= 1200ms`). Emits at **`t = 0ms`** on Present, Hide, Step, and Escape.
- **Receiver (`?mode=overlay` / `?mode=stage`):** Strictly read-only. Ignores any payload where `payload.timestamp <= lastAppliedSyncTs`. Polls Bridge `/state` at `120ms` interval with backoff on offline.

### FSM 3 — Video Decoder & WebGL GPU Budget Lifecycle
- **States:** `Inactive` → `Loading` → `Active` → `FadingOut` → `Disposed`
- **Rules:**
  - Entering `Disposed` MUST run: `video.pause(); video.removeAttribute('src'); video.load();`.
  - WebGL2 `requestAnimationFrame` MUST pause immediately when: `document.hidden === true`, OR plane is `Idle`, OR an opaque `<video>` (`fsBgBlend === 'normal'`) is actively playing above the canvas.

### FSM 4 — OBS WebSocket 5.x & Tally
- **States:** `Disconnected` → `Connecting` → `AuthRequired(4009)` | `Connected`
- **Rules:**
  - Tally sync defaults **enabled-first**.
  - Duplicate scene switch requests when `currentProgramScene === targetScene` are no-ops.
  - Close code `4009` transitions directly to `AuthRequired` with visible operator guidance (no tight reconnect loop).

### FSM 5 — Playable Message Title Block
- **States:** `idle` (always on cold boot) → `opening` → `hold` (manual or auto-close timer) → `closing` → `idle`.
- Switching workspace away from `title` MUST immediately strip `.mt-overlay-wrapper[data-mt-root="1"]`.

---

## 3. The 7 Non-Negotiable Runtime Invariants
1. **I-1 Zero-Flash Overlay Cold Boot:** `?mode=overlay` and `?mode=stage` start `isLive=false`, `visibility: hidden`, and never broadcast back.
2. **I-2 0ms Broadcast & OBS Switch Order:** Sync emit + OBS switch occur at `t = 0ms` BEFORE visual exit animation.
3. **I-3 Monotonic Sync:** Stale HTTP poll payloads never overwrite newer local or remote transitions.
4. **I-4 Audience Screen Firewall:** `?mode=overlay` contains zero `C1/V1`, `[2/4]`, `"Next:"`, `"▪ End"`, or operator UI.
5. **I-5 Zero Decoder & GPU Leaks:** Zero active `<video>` decoders off-air; WebGL paused when hidden or occluded.
6. **I-6 Preview-First Safety:** Passive clicks stage Preview only — live TV never changes unintentionally.
7. **I-7 Telugu Zero-Clip:** Zero `overflow: hidden` / permanent `will-change` on Telugu text; `padding-block >= 0.24em`; `line-height >= 1.40`; `letter-spacing: 0`; `Intl.Segmenter('te')`.
