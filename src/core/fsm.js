/**
 * VakyaCast Core — 5 Formal Broadcast Finite State Machines (src/core/fsm.js)
 * Pure, deterministic transitions locking ADR-002..ADR-005.
 * Zero imports from features/ or surfaces/.
 */

/**
 * FSM 1 — On-Air Plane & Mutual Exclusion Matrix
 * Full-screen planes are mutually exclusive; Bible LT + Media Split may coexist safely.
 */
export function computeOnAirTransition(currentState, target) {
  const s = currentState || {};
  const patch = {};
  const mediaIsSplit = s.mediaIsLive &&
    (s.mediaLayout === 'split_right_full' || s.mediaLayout === 'split_left_full') &&
    s.mediaType !== 'title';

  if (target === 'bible_lt') {
    patch.isLive = true;
    patch.lyricsIsLive = false;
    if (s.mediaIsLive && !mediaIsSplit) patch.mediaIsLive = false;
  } else if (target === 'bible_fs' || target === 'bible_overlay') {
    patch.isLive = true;
    patch.lyricsIsLive = false;
    patch.mediaIsLive = false;
  } else if (target === 'lyrics_lt') {
    patch.lyricsIsLive = true;
    patch.isLive = false;
    if (s.mediaIsLive && !mediaIsSplit) patch.mediaIsLive = false;
  } else if (target === 'lyrics_fs') {
    patch.lyricsIsLive = true;
    patch.isLive = false;
    patch.mediaIsLive = false;
  } else if (target === 'media_split') {
    patch.mediaIsLive = true;
    patch.lyricsIsLive = false;
    if (s.isLive && s.presentationMode !== 'lower_third') patch.isLive = false;
  } else if (target === 'media_fs' || target === 'media_full' || target === 'title') {
    patch.mediaIsLive = true;
    patch.isLive = false;
    patch.lyricsIsLive = false;
  } else if (target === 'clear_all') {
    patch.isLive = false;
    patch.lyricsIsLive = false;
    patch.mediaIsLive = false;
    patch.titlePhase = 'idle';
  }
  return patch;
}

/**
 * FSM 1B — Atomic Escape Panic Clear (ADR-004)
 * Clears all planes in 1 transition and guarantees at most 1 OBS return-to-camera switch.
 */
export function computeAtomicEscape(currentState, activeObsScene, cameraScene) {
  const s = currentState || {};
  const anyLive = Boolean(s.isLive || s.lyricsIsLive || s.mediaIsLive);
  const needsObsReturn = Boolean(cameraScene && activeObsScene && activeObsScene !== cameraScene && anyLive);
  return {
    patch: computeOnAirTransition(s, 'clear_all'),
    broadcastAtZeroMs: true,
    obsSwitchScene: needsObsReturn ? cameraScene : null
  };
}

/**
 * FSM 2 — Monotonic Cross-Surface Sync Guard (ADR-003)
 */
export function stampSyncPayload(payload, lastLocalMutationTs, now = Date.now()) {
  const nextTs = Math.max(Number(now) || Date.now(), (Number(lastLocalMutationTs) || 0) + 1);
  return { payload: { ...payload, timestamp: nextTs }, nextTs };
}

export function shouldAcceptSyncPacket(packet, lastAppliedSyncTs) {
  if (!packet || typeof packet !== 'object') return false;
  const ts = Number(packet.timestamp) || 0;
  return ts > (Number(lastAppliedSyncTs) || 0);
}

/**
 * FSM 3 — WebGL GPU Power Budget (ADR-005)
 * Pauses rAF immediately when hidden, off-air, or covered by opaque video.
 */
export function computeWebGlPowerState({ documentHidden, anyPlaneLive, hasOpaqueVideo, reducedMotion }) {
  if (documentHidden) return { run: false, reason: 'document_hidden' };
  if (!anyPlaneLive) return { run: false, reason: 'off_air_idle' };
  if (hasOpaqueVideo) return { run: false, reason: 'occluded_by_opaque_video' };
  if (reducedMotion) return { run: false, reason: 'prefers_reduced_motion' };
  return { run: true, reason: 'active_live' };
}

/**
 * FSM 4 — OBS WebSocket 5.x Tally Enabled-First Selector (ADR-004)
 */
export function selectObsTallySource(sceneItems, matchRe = /vakyacast|bible.*lower|lt.*overlay|lower.?third/i) {
  if (!Array.isArray(sceneItems)) return { visible: false, sourceName: '' };
  const matches = sceneItems.filter(
    (it) => matchRe.test(it.sourceName || '') || (it.inputKind === 'browser_source' && /bible|vakya/i.test(it.sourceName || ''))
  );
  const hit = matches.find((it) => Boolean(it.sceneItemEnabled)) || matches[0];
  if (!hit) return { visible: false, sourceName: '' };
  return { visible: Boolean(hit.sceneItemEnabled), sourceName: hit.sourceName || '' };
}

/**
 * FSM 5 — Playable Message Title Lifecycle
 */
export function computeTitlePhaseTransition(currentPhase, event) {
  const phase = currentPhase || 'idle';
  if (event === 'COLD_BOOT' || event === 'WORKSPACE_SWITCH' || event === 'ESCAPE') return 'idle';
  if (event === 'PLAY') return 'opening';
  if (event === 'OPEN_DONE' && phase === 'opening') return 'hold';
  if (event === 'CLOSE' && (phase === 'opening' || phase === 'hold')) return 'closing';
  if (event === 'CLOSE_DONE' && phase === 'closing') return 'idle';
  return phase;
}
