/* ============================================================================
 * VakyaCast v2 Two-Way OBS WebSocket 5.x True Program Tally
 * Verifies whether the VakyaCast Browser Source is actually ENABLED in the
 * current OBS Program Scene — preventing "Live on Dock, Invisible on Stream"!
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};
  const MATCH_RE = /vakyacast|bible.*lower|lt.*overlay|lower.?third/i;

  function checkProgramSceneTally(sceneName) {
    const sendFn = typeof V2.sendObsRequest === 'function' ? V2.sendObsRequest : global.sendObsWsRequest;
    if (!sceneName || typeof sendFn !== 'function') return;
    sendFn('GetSceneItemList', { sceneName });
  }

  function handleObsMessage(msg, targetState) {
    if (!msg || !targetState) return false;
    // op 7 response for GetSceneItemList
    if (msg.op === 7 && msg.d?.requestType === 'GetSceneItemList' && msg.d?.responseData?.sceneItems) {
      const items = msg.d.responseData.sceneItems;
      const matches = items.filter((it) => MATCH_RE.test(it.sourceName || '') || (it.inputKind === 'browser_source' && /bible|vakya/i.test(it.sourceName || '')));
      // Prefer an ENABLED match so a disabled duplicate source (e.g. 0x0 Lower Thirds) never triggers a false hidden warning
      const hit = matches.find((it) => Boolean(it.sceneItemEnabled)) || matches[0];
      if (hit) {
        targetState.obsOverlaySceneVisible = Boolean(hit.sceneItemEnabled);
        targetState.obsOverlaySourceName = hit.sourceName || '';
      } else {
        targetState.obsOverlaySceneVisible = false;
        targetState.obsOverlaySourceName = '';
      }
      renderTallyIndicator(targetState);
      return true;
    }
    // op 5 event: SceneItemEnableStateChanged
    if (msg.op === 5 && msg.d?.eventType === 'SceneItemEnableStateChanged' && msg.d?.eventData) {
      const curScene = typeof V2.getObsProgramScene === 'function' ? V2.getObsProgramScene() : global.obsCurrentProgramScene;
      if (typeof curScene === 'string' && curScene) {
        checkProgramSceneTally(curScene);
      }
      return true;
    }
    return false;
  }

  function renderTallyIndicator(s) {
    const pill = document.getElementById('obsWsStatusPill');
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

  V2.obsTally = {
    checkProgramSceneTally,
    handleObsMessage,
    renderTallyIndicator
  };
})(typeof window !== 'undefined' ? window : globalThis);
