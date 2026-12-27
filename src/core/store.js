/**
 * VakyaCast Core — Reactive Store & Action Dispatcher (src/core/store.js)
 */
import { computeOnAirTransition } from './fsm.js';

export function createStore(getStateFn) {
  const listeners = new Set();
  let lastTransition = null;

  function subscribe(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function emit(actionType, payload, targetState) {
    lastTransition = { type: actionType, payload, ts: Date.now() };
    for (const fn of listeners) {
      try { fn(lastTransition, targetState); } catch (_) {}
    }
  }

  function dispatch(actionType, payload, targetState) {
    const s = targetState || (typeof getStateFn === 'function' ? getStateFn() : null);
    if (!s) return null;

    if (actionType === 'ON_AIR_TRANSITION') {
      const target = payload?.surface || payload?.target || 'clear_all';
      const patch = computeOnAirTransition(s, target);
      Object.assign(s, patch);
      emit(actionType, { surface: target, target, patch }, s);
      return patch;
    }

    if (actionType === 'SET_PATCH' && payload && typeof payload === 'object') {
      Object.assign(s, payload);
      emit(actionType, payload, s);
      return payload;
    }

    if (actionType === 'SET_LYRICS_DENSITY') {
      const mode = ['auto', '2l', '4l'].includes(payload?.mode) ? payload.mode : 'auto';
      s.lyricsDensityMode = mode;
      s.lyricsSubStepIdx = 0;
      emit(actionType, { mode }, s);
      return { lyricsDensityMode: mode, lyricsSubStepIdx: 0 };
    }

    if (actionType === 'SET_BIBLE_PAGE') {
      const next = Math.max(0, parseInt(payload?.pageIndex, 10) || 0);
      s.biblePageIndex = next;
      emit(actionType, { pageIndex: next }, s);
      return { biblePageIndex: next };
    }

    if (actionType === 'MEDIA_HEALTH') {
      s.mediaHealthStatus = payload?.status || 'ok';
      s.mediaHealthMessage = payload?.message || '';
      emit(actionType, payload, s);
      return payload;
    }

    if (actionType === 'TOGGLE_DUAL_MONITOR') {
      s.dualMonitorMode = typeof payload?.enabled === 'boolean' ? payload.enabled : !s.dualMonitorMode;
      emit(actionType, { enabled: s.dualMonitorMode }, s);
      return { dualMonitorMode: s.dualMonitorMode };
    }

    emit(actionType, payload, s);
    return payload;
  }

  function getLastTransition() {
    return lastTransition;
  }

  return { subscribe, dispatch, emit, getLastTransition };
}
