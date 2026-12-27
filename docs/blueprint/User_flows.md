# VakyaCast LT — Core Operator Flows & 5-State Screen Contracts

## 1. Critical Sunday Broadcast Journeys

### Flow A — Sunday Startup (< 30 Seconds)
1. Launch `VakyaCast Bridge` desktop shortcut (`http://127.0.0.1:8765`, Console QuickEdit disabled).
2. Open OBS Studio (`Bible` Custom Dock loads `?mode=dock`; 1080p Browser Source loads `?mode=overlay` in zero-flash `Idle` state).
3. Verify green `Bridge Connected` dot and `OBS Tally` badge in header; optionally click `Christmas Pack` or stay on `Classic Sunday`.

### Flow B — Rapid Preacher Scripture Lookup (< 3 Seconds)
1. Press `/` → type `yoh 15:4-15` (or `yoh 12` for Whole Chapter, or `Ctrl+F` → `preminchenu` for concordance).
2. Result stages into **Preview** (live TV untouched!).
3. Press `Enter` → `0ms` sync broadcast + OBS overlay reveals with GSAP zero-clip choreography.
4. Step verses (`←`/`→`), expand range (`Shift+→`), or step clause fragments (`Alt+→`). Press `Space` to Hide or `Escape` for atomic Panic Clear.

### Flow C — Worship Lyrics & Rear Stage Coordination
1. Switch workspace to `Lyrics`, search offline 1,001-song bundle, select song → stages Stanza 1.
2. Pick density (`Auto | 2L | 4L`) and present (`Enter`).
3. **Congregation TV (`?mode=overlay`)** displays clean, centered Telugu/English lyrics with balanced phrase breaks and zero internal labels.
4. **Rear Stage (`?mode=stage`)** simultaneously displays deduplicated arrangement strip (`C1 V1 V2`), current lines, next stanza cue, and live clock.

### Flow D — Mid-Sermon Missionary Picture / Playable Title
1. Switch to `Media` (or press `Ctrl+V` anywhere with an image in clipboard).
2. Pick layout (`Slide Right`, `Split Right Full`, `Full Screen`, or `Message Title`).
3. If pairing **Bible Lower-Third + Split Picture**, `applyPlane3SafeRect()` automatically clears `>= 24px` gap.
4. Press `Escape` once → clears all active planes cleanly and returns OBS to `Center Stage` in one atomic switch.

---

## 2. Mandatory 5-State Screen Contract (`vibe-sdlc-kit` 03b)

Every interactive feature panel MUST cleanly render all 5 states:

| Feature / Surface | 1. Loading (`>400ms`) | 2. Empty | 3. Error (Cause + Fix) | 4. Success | 5. Offline / Disconnected |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bible Corpus & Search** | Inline progress bar during 66-book sync (`Syncing 18/66…`) | `"No verses match '<query>'. Try English KJV, Telugu script, or Tanglish (e.g., preminchenu)."` | Plain-language missing book hint + `"Use Bundled Offline Corpus"` fallback | Instant preview + highlighted match count | 100% functional via `bibles/*_bundle.js` + IndexedDB |
| **Worship Lyrics** | Spinner only if importing custom songbook `>400ms` | `"No songs matched. Clear filter or click '+ New Song'."` | Inline validation on malformed stanza syntax | Clean stanza deck + instant 2L/4L sub-stepping | 100% functional via `songs/songs_church_bundle.js` |
| **Media & Image Search** | Skeleton grid cards + cancelable fetch indicator | `"Paste an image (Ctrl+V), upload locally, or search a missionary/place."` | Clear error (`"Search unreachable — paste with Ctrl+V or upload local file"`) | 12-result grid with orientation badges + preview-first select | Local upload, `Ctrl+V` paste, Quote/Point/Title 100% offline; web search badge notes `"Requires Internet"` |
| **Bridge & Sync (`:8765`)** | `"Connecting to Bridge…"` subtle dot | N/A | `"Bridge unreachable on :8765 — start VakyaCast Bridge or click Retry."` | Green dot + `<120ms` live sync across OBS & browsers | Falls back gracefully to same-browser `BroadcastChannel` + `localStorage` |
| **OBS WebSocket 5.x** | `"Connecting OBS WS…"` | `"OBS WebSocket disabled — enable in Tools ▾ if you want auto scene switching."` | Close `4009` → `"OBS WS: Auth Required — update password in Tools ▾ → OBS Settings."` | Live Program Scene pill + Tally sync | Manual OBS scene switching continues unaffected |
| **Service Queue & History** | Instant (localStorage) | Queue: `"Press Shift+Enter to pin active verse (Alt+1..9)."` / History: `"Presented items appear here (Alt+Z quick back)."` | Corrupt storage auto-recovers cleanly to empty array | Numbered pinned slots + 40-item timestamped recall | 100% offline persistent |
