/* ============================================================================
 * VakyaCast v2 Unidirectional Store & Pub/Sub Bus
 * Bridges legacy mutable `state` cleanly with deterministic RulesEngine
 * transitions and subscriber notifications.
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};
  const subscribers = new Set();
  let lastTransition = null;

  function subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  }

  function emit(actionType, payload, targetState) {
    lastTransition = {
      type: actionType,
      payload,
      ts: Date.now(),
      activeSurfaces: V2.rules ? V2.rules.getActiveSurfaces(targetState) : []
    };
    subscribers.forEach((fn) => {
      try { fn(lastTransition, targetState); } catch (err) { console.warn('[VakyaCastV2.store]', err); }
    });
  }

  function dispatch(actionType, payload, targetState) {
    const s = targetState || (typeof V2.getState === 'function' ? V2.getState() : (typeof global.state === 'object' ? global.state : null));
    if (!s) return null;

    if (actionType === 'ON_AIR_TRANSITION' && V2.rules) {
      const patch = V2.rules.computeOnAirTransition(s, payload?.surface || '');
      Object.assign(s, patch);
      emit(actionType, { surface: payload?.surface, patch }, s);
      return patch;
    }

    if (actionType === 'SET_PATCH' && payload && typeof payload === 'object') {
      Object.assign(s, payload);
      emit(actionType, payload, s);
      return payload;
    }

    if (actionType === 'MEDIA_HEALTH') {
      s.mediaHealthStatus = payload?.status || 'ok';
      s.mediaHealthMessage = payload?.message || '';
      emit(actionType, payload, s);
      return payload;
    }

    emit(actionType, payload, s);
    return null;
  }

  function getLastTransition() {
    return lastTransition;
  }

  V2.store = {
    subscribe,
    dispatch,
    emit,
    getLastTransition
  };
})(typeof window !== 'undefined' ? window : globalThis);
