/**
 * VakyaCast Feature Slice — OBS WebSocket 5.x True Program Tally (src/features/obs-sync/index.js)
 * Uses pure enabled-first selector from src/core/fsm.js (ADR-004).
 */
import { selectObsTallySource } from '../../core/fsm.js';

export function createObsTallyApi(getV2) {
  function checkProgramSceneTally(sceneName) {
    const V2 = typeof getV2 === 'function' ? getV2() : null;
    const sendFn = typeof V2?.sendObsRequest === 'function' ? V2.sendObsRequest : globalThis.sendObsWsRequest;
    if (!sceneName || typeof sendFn !== 'function') return;
    sendFn('GetSceneItemList', { sceneName });
  }

  function renderTallyIndicator(s) {
    const pill = typeof document !== 'undefined' ? document.getElementById('obsWsStatusPill') : null;
    if (!pill || !s) return;
    const anyOnAir = Boolean(s.isLive || s.lyricsIsLive || s.mediaIsLive);
    if (s.obsOverlaySceneVisible === false && anyOnAir) {
      pill.textContent = '⚠ OBS Scene Hidden';
      pill.className = 'vc-obs-tally-warn px-2 py-0.5 rounded-md text-[10px] font-semibold cursor-pointer';
      pill.title = 'VakyaCast is ON AIR in Studio, but the VakyaCast Browser Source is hidden or missing in the active OBS Program Scene!';
    } else if (s.obsOverlaySceneVisible === true && anyOnAir) {
      pill.textContent = `● OBS LIVE${s.obsOverlaySourceName ? ': ' + s.obsOverlaySourceName : ''}`;
      pill.className = 'px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 cursor-pointer';
      pill.title = 'Confirmed visible in active OBS Program Scene.';
    }
  }

  function handleObsMessage(msg, targetState) {
    if (!msg || !targetState) return false;
    if (msg.op === 7 && msg.d?.requestType === 'GetSceneItemList' && msg.d?.responseData?.sceneItems) {
      const sel = selectObsTallySource(msg.d.responseData.sceneItems);
      targetState.obsOverlaySceneVisible = sel.visible;
      targetState.obsOverlaySourceName = sel.sourceName;
      renderTallyIndicator(targetState);
      return true;
    }
    if (msg.op === 5 && msg.d?.eventType === 'SceneItemEnableStateChanged' && msg.d?.eventData) {
      const V2 = typeof getV2 === 'function' ? getV2() : null;
      const curScene = typeof V2?.getObsProgramScene === 'function' ? V2.getObsProgramScene() : globalThis.obsCurrentProgramScene;
      if (typeof curScene === 'string' && curScene) checkProgramSceneTally(curScene);
      return true;
    }
    return false;
  }

  return { checkProgramSceneTally, handleObsMessage, renderTallyIndicator };
}
