/**
 * VakyaCast LT — Single ES-Module Architecture Entrypoint (src/app.entry.js)
 * Bundled via esbuild into one 100%-offline IIFE inside bible_lower_third_studio.html.
 * Connects src/core/ + src/features/ + src/surfaces/ cleanly to window.VakyaCastV2.
 */
import {
  SCHEMA_VERSION,
  V2_STATE_DEFAULTS,
  migrateState,
  SYNC_STATE_KEYS,
  pickStateKeys,
  applyStateKeys,
  computeOnAirTransition,
  computeAtomicEscape,
  stampSyncPayload,
  shouldAcceptSyncPacket,
  computeWebGlPowerState,
  selectObsTallySource,
  computeTitlePhaseTransition,
  rulesApi,
  createStore,
  graphemeLength,
  countAksharas,
  balancePhraseLine,
  fitLyricsTarget,
  escapeHtml,
  disposeVideoElement,
  disposeAllVideosIn,
  scrollItemIntoContainer
} from './core/index.js';

import { biblePagerApi } from './features/bible/index.js';
import { lyricsCuesApi, lyricsKineticApi, lyricsOverridesApi } from './features/lyrics/index.js';
import {
  MOTIF_OPTICAL_SCALE,
  normalizeMotifSvg,
  getMangerParallaxOverlaySvg,
  createVideoDeckApi,
  backdropControllerApi
} from './features/backdrop/index.js';
import { createObsTallyApi } from './features/obs-sync/index.js';

import { virtualStageApi, compositorApi } from './surfaces/overlay/index.js';
import { createStageConfidenceApi } from './surfaces/stage/index.js';
import { createStudioSurfaceApi } from './surfaces/studio/index.js';
import { applyDockSurfaceAttributes } from './surfaces/dock/index.js';

const V2 = (globalThis.VakyaCastV2 = globalThis.VakyaCastV2 || {});
const getV2 = () => V2;

const store = createStore(() => (typeof V2.getState === 'function' ? V2.getState() : globalThis.state));
const videoDeck = createVideoDeckApi(() => store);
const obsTally = createObsTallyApi(getV2);
const stageConfidence = createStageConfidenceApi(getV2);
const studioSurface = createStudioSurfaceApi(getV2);

Object.assign(V2, {
  schema: { SCHEMA_VERSION, V2_STATE_DEFAULTS, migrateState, SYNC_STATE_KEYS, pickStateKeys, applyStateKeys },
  fsm: {
    computeOnAirTransition,
    computeAtomicEscape,
    stampSyncPayload,
    shouldAcceptSyncPacket,
    computeWebGlPowerState,
    selectObsTallySource,
    computeTitlePhaseTransition
  },
  rules: rulesApi,
  store,
  autofit2d: { graphemeLength, countAksharas, balancePhraseLine, fitLyricsTarget },
  domGuards: { escapeHtml, disposeVideoElement, disposeAllVideosIn, scrollItemIntoContainer },
  biblePager: biblePagerApi,
  lyricsCues: lyricsCuesApi,
  lyricsKinetic: lyricsKineticApi,
  lyricsOverrides: lyricsOverridesApi,
  motifs: { MOTIF_OPTICAL_SCALE, normalizeMotifSvg, getMangerParallaxOverlaySvg },
  videoDeck,
  backdropController: backdropControllerApi,
  obsTally,
  virtualStage: virtualStageApi,
  compositor: compositorApi,
  stageConfidence,
  dualMonitor: studioSurface.dualMonitor,
  inspector: studioSurface.inspector,
  dockSurface: { applyDockSurfaceAttributes }
});

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyDockSurfaceAttributes, { once: true });
  } else {
    applyDockSurfaceAttributes();
  }
}
