/* ============================================================================
 * VakyaCast v2 Core Schema & Defaults
 * Single authoritative source for v2 state fields, enums, and v1->v2 migrations.
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};

  const SCHEMA_VERSION = 2;
  const VIRTUAL_WIDTH = 1920;
  const VIRTUAL_HEIGHT = 1080;

  const V2_DEFAULTS = {
    schemaVersion: SCHEMA_VERSION,
    // Lyrics v2 presentation controls
    lyricsDensityMode: 'auto',         // 'auto' | '2l' | '4l'
    lyricsSectionBadgeMode: 'off',     // 'off' | 'pill' | 'editorial' (Audience TV stays clean; Rear Stage always shows section)
    lyricsShowRepeatBadges: true,      // Parse (2), (x3), ||phrase|| into crisp musical badges
    lyricsShowProgressStrip: false,    // Operator/Band arrangement strip lives strictly on ?mode=stage (NEVER audience TV!)
    lyricsShowBilingual: true,         // Render paired secondary/transliteration line if separated by " / " or " ||| " or "\t"
    lyricsStageShowChords: true,       // Show inline [G] [D/F#] chords on ?mode=stage rear monitor
    lyricsStageShowClock: true,        // Show live clock on ?mode=stage
    // Bible v2 auto-pagination controls
    bibleAutoPaginate: true,           // Automatically paginate long verse ranges (e.g. 15:1-12 -> 2-3 verses/page)
    biblePageIndex: 0,                 // 0-based active page inside multi-verse range
    bibleVersesPerPage: 2,             // Optical default for commanding 48-64vu Full-Screen readability
    // Operator Monitor v2 controls
    dualMonitorMode: false,            // Optional side-by-side Preview (Green) + Program (Red) strip
    // Background media health tracking (transient UI state — never blocks OBS)
    mediaHealthStatus: 'ok',           // 'ok' | 'loading' | 'fallback_shader'
    mediaHealthMessage: '',
    // OBS Tally real program visibility
    obsOverlaySceneVisible: null,      // true | false | null (unknown/disconnected)
    obsOverlaySourceName: ''
  };

  const VALID_ENUMS = {
    lyricsDensityMode: ['auto', '2l', '4l'],
    lyricsSectionBadgeMode: ['pill', 'editorial', 'off'],
    fsEnergy: ['calm', 'lift', 'peak'],
    fsBgBlend: ['normal', 'screen', 'soft-light', 'overlay'],
    fsBackdropSource: ['shader', 'solid', 'media'],
    presentationMode: ['lower_third', 'scene_overlay', 'full_screen'],
    lyricsMode: ['full_screen', 'lower_third', 'scene_overlay']
  };

  function clamp(num, min, max, fallback) {
    const n = Number(num);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function migrateState(target) {
    if (!target || typeof target !== 'object') return target;
    for (const [k, defVal] of Object.entries(V2_DEFAULTS)) {
      if (target[k] === undefined || target[k] === null) {
        target[k] = defVal;
      }
    }
    for (const [k, allowed] of Object.entries(VALID_ENUMS)) {
      if (target[k] !== undefined && !allowed.includes(target[k])) {
        target[k] = V2_DEFAULTS[k] !== undefined ? V2_DEFAULTS[k] : allowed[0];
      }
    }
    target.biblePageIndex = Math.max(0, Math.floor(clamp(target.biblePageIndex, 0, 200, 0)));
    target.bibleVersesPerPage = Math.floor(clamp(target.bibleVersesPerPage, 1, 6, 2));
    target.schemaVersion = SCHEMA_VERSION;
    return target;
  }

  V2.schema = {
    SCHEMA_VERSION,
    VIRTUAL_WIDTH,
    VIRTUAL_HEIGHT,
    V2_DEFAULTS,
    VALID_ENUMS,
    clamp,
    migrateState
  };
})(typeof window !== 'undefined' ? window : globalThis);
