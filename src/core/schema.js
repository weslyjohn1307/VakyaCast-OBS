/**
 * VakyaCast Core Schema & Safe State Migration (src/core/schema.js)
 * Zero imports from features/ or surfaces/.
 */
export const SCHEMA_VERSION = 2;

export const V2_STATE_DEFAULTS = Object.freeze({
  schemaVersion: SCHEMA_VERSION,
  lyricsSubStepIdx: 0,
  lyricsDensityMode: 'auto',
  lyricsSectionBadgeMode: 'hidden',
  lyricsShowRepeatBadges: false,
  lyricsShowProgressStrip: true,
  lyricsShowBilingual: true,
  lyricsStageShowChords: true,
  bibleAutoPaginate: true,
  biblePageIndex: 0,
  bibleVersesPerPage: 2,
  dualMonitorMode: false,
  obsOverlaySceneVisible: null,
  obsOverlaySourceName: '',
  mediaHealthStatus: 'ok',
  mediaHealthMessage: '',
  lyricsAgenda: []
});

export function migrateState(raw) {
  const s = (raw && typeof raw === 'object') ? { ...raw } : {};
  for (const [k, defVal] of Object.entries(V2_STATE_DEFAULTS)) {
    if (typeof s[k] === 'undefined' || s[k] === null) {
      s[k] = Array.isArray(defVal) ? defVal.slice() : defVal;
    }
  }
  if (!['auto', '2l', '4l'].includes(s.lyricsDensityMode)) s.lyricsDensityMode = 'auto';
  if (!['pill', 'inline', 'hidden'].includes(s.lyricsSectionBadgeMode)) s.lyricsSectionBadgeMode = 'hidden';
  s.bibleVersesPerPage = Math.max(1, Math.min(4, parseInt(s.bibleVersesPerPage, 10) || 2));
  s.biblePageIndex = Math.max(0, parseInt(s.biblePageIndex, 10) || 0);
  s.lyricsSubStepIdx = Math.max(0, parseInt(s.lyricsSubStepIdx, 10) || 0);
  s.schemaVersion = SCHEMA_VERSION;
  return s;
}
