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
  lyricsLayoutVariant: '',
  lyricsFgOverlayUrl: '',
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

/**
 * Single Declarative Sync Contract (Sender <-> Receiver Parity).
 * Every visual, backdrop, Bible, Media, Title, and Lyrics field listed here
 * automatically flows from Studio Preview -> Bridge -> OBS Overlay (?mode=overlay).
 */
export const SYNC_STATE_KEYS = Object.freeze([
  'lang', 'showBilingual', 'theme', 'position', 'animStyle', 'fontFamily', 'fontWeight',
  'customFontFamilyName', 'scalePercent', 'showBibleIcon', 'ltDisplayMode', 'presentationMode',
  'fsLayout', 'fsBackdrop', 'fsBackdropSource', 'fsShaderPreset', 'fsShaderEngine', 'fsShaderMotion',
  'fsEnergy', 'fsFlutedGlass', 'fsFlutedPanes', 'fsDustAmount', 'fsBloomAmount', 'fsChromatic',
  'fsGrainAmount', 'fsShaderSpeed', 'fsShaderScale', 'fsGpuTier', 'fsMotionPaused', 'fsBpmSync',
  'fsBpm', 'fsTexture', 'seasonalMotif', 'seasonalCornerAccent', 'themeLinkShader', 'classicBackupPrefs',
  'fsTextureOpacity', 'fsDimmer', 'fsBgBlur', 'fsBgBlend', 'fsRefPosition', 'fsCustomBgUrl',
  'fsCustomBgKind', 'fsCustomBgLum', 'fsScalePercent', 'bibleOverlayLayout', 'bibleSplitWidth',
  'workbenchActionMode', 'highlightColor', 'appendClauseLetter',
  'mediaIsLive', 'mediaType', 'mediaTitle', 'mediaSubtitle', 'mediaQuoteText', 'mediaPointLabel',
  'mediaZoom', 'mediaImageSrc', 'mediaLayout', 'mediaFitMode', 'mediaFocalPos', 'mediaSplitWidth',
  'mediaShowCaption',
  'titleSeries', 'titleText', 'titleSubtitle', 'titleScripture', 'titleSpeaker', 'titleRole',
  'titleFormat', 'titleMotion', 'titleHoldMode', 'titleHoldSeconds', 'titlePosition',
  'titleScalePercent', 'titlePhase', 'titlePlayNonce', 'titleCloseAt',
  'lyricsIsLive', 'lyricsClearText', 'lyricsMode', 'lyricsSongId', 'lyricsSlideIdx',
  'lyricsTitle', 'lyricsSongNum', 'lyricsSection', 'lyricsText', 'lyricsNextLine', 'lyricsLang',
  'lyricsShowHeader', 'lyricsShowNextCue', 'lyricsStripChords', 'lyricsHideRepeatCues',
  'lyricsAlign', 'lyricsScalePercent', 'lyricsFontFamily', 'lyricsHeroFontFamily',
  'lyricsTextEffect', 'lyricsEditorialDual', 'lyricsKineticStyle', 'lyricsLayoutVariant', 'lyricsFgOverlayUrl', 'typoAutoFit', 'typoSafeMargin',
  'typoLineHeight', 'typoTracking', 'lyricsLtStyle', 'lyricsLtMaxLines', 'lyricsSubStepIdx',
  'lyricsDensityMode', 'lyricsSectionBadgeMode', 'lyricsShowRepeatBadges', 'lyricsShowProgressStrip',
  'lyricsShowBilingual', 'lyricsStageShowChords', 'bibleAutoPaginate', 'biblePageIndex',
  'bibleVersesPerPage', 'liveVerseTextKey', 'liveVerseTextTe', 'liveVerseTextEn'
]);

export function pickStateKeys(src, keys = SYNC_STATE_KEYS) {
  const out = {};
  if (!src || typeof src !== 'object') return out;
  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(src, k) && src[k] !== undefined) {
      out[k] = src[k];
    }
  }
  return out;
}

export function applyStateKeys(target, payload, keys = SYNC_STATE_KEYS) {
  if (!target || !payload || typeof target !== 'object' || typeof payload !== 'object') return;
  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(payload, k) && payload[k] !== undefined) {
      target[k] = payload[k];
    }
  }
}
