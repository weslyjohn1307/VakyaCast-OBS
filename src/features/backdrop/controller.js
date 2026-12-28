/**
 * VakyaCast Feature Slice — Single-Slot Backdrop Controller (src/features/backdrop/controller.js)
 *
 * Guarantees at most 1 active `.fs-backdrop-layer` per stage host and deterministic
 * teardown of both WebGL contexts (WEBGL_lose_context) and <video> decoders on every swap.
 */
import { disposeAllVideosIn, swapBackdropLayer } from './video-deck.js';

function classifyBgKey(bgKey) {
  const k = String(bgKey || '');
  if (!k) return 'none';
  if (k.startsWith('shader|')) return 'shader';
  if (k.startsWith('media|')) return k.includes('|v|') ? 'video' : 'image';
  if (k.startsWith('solid|')) return 'solid';
  return 'other';
}

export function computeBackdropTransitionPlan(prevKey, nextKey) {
  const p = String(prevKey || '');
  const n = String(nextKey || '');
  if (p && p === n) {
    return { action: 'noop', disposeWebGl: false, disposeVideo: false };
  }
  const prevKind = classifyBgKey(p);
  const nextKind = classifyBgKey(n);
  const disposeWebGl = prevKind === 'shader' || (prevKind === 'video' && p.endsWith('|b'));
  const disposeVideo = prevKind === 'video';
  if (!n) {
    return { action: 'remove', disposeWebGl, disposeVideo };
  }
  if (prevKind === 'video' && nextKind === 'video') {
    return { action: 'crossfade', disposeWebGl, disposeVideo: true };
  }
  return { action: 'replace', disposeWebGl, disposeVideo };
}

function disposeLayerResources(layer) {
  if (!layer) return;
  disposeAllVideosIn(layer);
  if (typeof globalThis !== 'undefined' && globalThis.VakyaCastShaderEngine?.disposeAllIn) {
    globalThis.VakyaCastShaderEngine.disposeAllIn(layer);
  }
}

export function mountOrUpdateBackdrop(hostEl, nextBgEl) {
  if (!hostEl) return { activeKey: '', disposedCount: 0 };
  let disposedCount = 0;

  const existingLayers = Array.from(hostEl.querySelectorAll(':scope > .fs-backdrop-layer'));
  const activeLayer = existingLayers.find((el) => el.getAttribute('data-bg-dying') !== '1') || null;
  const prevKey = activeLayer ? (activeLayer.getAttribute('data-bg-key') || '') : '';
  const nextKey = nextBgEl ? (nextBgEl.getAttribute('data-bg-key') || '') : '';
  const plan = computeBackdropTransitionPlan(prevKey, nextKey);

  if (plan.action === 'noop') {
    return { activeKey: prevKey, disposedCount: 0 };
  }

  // Always purge any orphaned dying layers before starting a new transition
  for (const stale of existingLayers) {
    if (stale !== activeLayer) {
      disposeLayerResources(stale);
      if (stale.parentNode) stale.remove();
      disposedCount++;
    }
  }

  if (plan.action === 'remove') {
    if (activeLayer) {
      disposeLayerResources(activeLayer);
      if (activeLayer.parentNode) activeLayer.remove();
      disposedCount++;
    }
    return { activeKey: '', disposedCount };
  }

  if (plan.action === 'crossfade' && activeLayer && nextBgEl) {
    swapBackdropLayer(hostEl, activeLayer, nextBgEl, hostEl.firstChild);
    return { activeKey: nextKey, disposedCount };
  }

  // Atomic replace: dispose old WebGL/video immediately so zero stacked layers or context leaks occur
  if (activeLayer) {
    disposeLayerResources(activeLayer);
    activeLayer.replaceWith(nextBgEl);
    disposedCount++;
  } else if (nextBgEl) {
    hostEl.insertBefore(nextBgEl, hostEl.firstChild);
  }
  return { activeKey: nextKey, disposedCount };
}

export const backdropControllerApi = {
  computeBackdropTransitionPlan,
  mountOrUpdateBackdrop
};
