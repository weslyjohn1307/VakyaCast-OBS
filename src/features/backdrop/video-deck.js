/**
 * VakyaCast Feature Slice — Double-Buffered A/B Video Deck & Health Fallback (src/features/backdrop/video-deck.js)
 */
import { disposeVideoElement, disposeAllVideosIn, setVideoTimer } from '../../core/dom-guards.js';
import { markMediaBroken, clearMediaBroken } from '../../core/invariants.js';

export { disposeVideoElement, disposeAllVideosIn };

export function updateBackdropUniformsInPlace(bgLayer, opts) {
  if (!bgLayer || !opts) return;
  const mediaEl = bgLayer.querySelector('video.fs-bg-video, img.fs-bg-image, img');
  if (mediaEl) {
    const blurPx = Math.max(0, Math.min(24, Number(opts.blurPx) || 0));
    const blendMode = ['normal', 'screen', 'soft-light', 'overlay'].includes(opts.blendMode) ? opts.blendMode : 'normal';
    mediaEl.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : '';
    mediaEl.style.transform = blurPx > 0 ? 'scale(1.06)' : '';
    mediaEl.style.mixBlendMode = blendMode;
    mediaEl.style.opacity = blendMode === 'screen' ? '0.80' : blendMode !== 'normal' ? '0.88' : '1';
  }
  const scrim = bgLayer.querySelector('.fs-bg-scrim');
  if (scrim && opts.vignetteCss) scrim.style.cssText = opts.vignetteCss;
  const tex = bgLayer.querySelector('.fs-texture-overlay');
  if (tex && typeof opts.texOpacity === 'number') tex.style.opacity = opts.texOpacity.toFixed(3);
}

export function swapBackdropLayer(parentEl, oldLayer, newLayer, insertBeforeEl) {
  if (!parentEl || !newLayer) return;
  if (!oldLayer) {
    if (insertBeforeEl) parentEl.insertBefore(newLayer, insertBeforeEl);
    else parentEl.insertBefore(newLayer, parentEl.firstChild);
    return;
  }

  const oldHasVid = Boolean(oldLayer.querySelector('video.fs-bg-video'));
  const newHasVid = Boolean(newLayer.querySelector('video.fs-bg-video'));

  if (!oldHasVid && !newHasVid) {
    oldLayer.replaceWith(newLayer);
    return;
  }

  newLayer.style.opacity = '0';
  newLayer.style.transition = 'opacity 360ms cubic-bezier(0.22, 1, 0.36, 1)';
  parentEl.insertBefore(newLayer, oldLayer.nextSibling);

  const incomingVid = newLayer.querySelector('video.fs-bg-video');
  let settled = false;
  const finishSwap = () => {
    if (settled) return;
    settled = true;
    newLayer.style.opacity = '1';
    setTimeout(() => {
      disposeAllVideosIn(oldLayer);
      if (oldLayer.parentNode) oldLayer.remove();
      newLayer.style.transition = '';
    }, 390);
  };

  if (incomingVid) {
    incomingVid.addEventListener('loadeddata', finishSwap, { once: true });
    incomingVid.addEventListener('error', finishSwap, { once: true });
    setVideoTimer(incomingVid, setTimeout(finishSwap, 450));
  } else {
    requestAnimationFrame(finishSwap);
  }
}

export function createVideoDeckApi(getStore) {
  function bindVideoHealth(vid, rawUrl, onFallback) {
    if (!vid || vid.dataset.vcHealthBound === '1') return;
    vid.dataset.vcHealthBound = '1';

    const triggerFallback = (reason) => {
      vid.style.display = 'none';
      if (rawUrl) markMediaBroken(rawUrl);
      const store = typeof getStore === 'function' ? getStore() : null;
      if (store) {
        const shortName = String(rawUrl || 'media').split('/').pop().split('?')[0];
        store.dispatch('MEDIA_HEALTH', {
          status: 'fallback_shader',
          message: `Background "${decodeURIComponent(shortName)}" unavailable (${reason}) — Live Shader active`
        });
      }
      if (typeof onFallback === 'function') onFallback(reason);
    };

    const clearFallback = () => {
      vid.style.display = '';
      if (rawUrl) clearMediaBroken(rawUrl);
      const store = typeof getStore === 'function' ? getStore() : null;
      if (store) store.dispatch('MEDIA_HEALTH', { status: 'ok', message: '' });
    };

    vid.addEventListener('loadeddata', clearFallback);
    vid.addEventListener('playing', clearFallback);
    vid.addEventListener('error', () => triggerFallback('404 / decode error'));
  }

  async function uploadBackgroundFile(file) {
    if (!file) return { ok: false, error: 'No file selected' };
    const bridgeBase = (typeof globalThis.getBridgeBaseUrl === 'function')
      ? globalThis.getBridgeBaseUrl()
      : ((typeof window !== 'undefined' && window.location.port === '8765')
        ? window.location.origin
        : 'http://127.0.0.1:8765');
    const endpoint = `/upload-background?name=${encodeURIComponent(file.name)}`;
    try {
      if (typeof globalThis.fetchBridgeWithFallback === 'function') {
        const hit = await globalThis.fetchBridgeWithFallback(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file,
          timeoutMs: 60000
        });
        if (!hit || !hit.res) return { ok: false, error: 'Bridge unreachable (start Port 8765 Bridge to share uploads with OBS)' };
        return await hit.res.json();
      }
      const resp = await fetch(bridgeBase + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file
      });
      if (!resp.ok) return { ok: false, error: `HTTP ${resp.status}` };
      return await resp.json();
    } catch (_) {
      return { ok: false, error: 'Bridge unreachable (start Port 8765 Bridge to share uploads with OBS)' };
    }
  }

  return {
    disposeVideoElement,
    disposeAllVideosIn,
    updateBackdropUniformsInPlace,
    swapBackdropLayer,
    bindVideoHealth,
    uploadBackgroundFile
  };
}
