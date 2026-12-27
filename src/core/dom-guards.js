/**
 * VakyaCast Core — Safe DOM, Video Decoder Disposal & Scroll Guards (src/core/dom-guards.js)
 * Zero imports from features/ or surfaces/.
 */
const videoTimers = new WeakMap();

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function setVideoTimer(vid, timerId) {
  if (vid) videoTimers.set(vid, timerId);
}

/**
 * Releases Chromium/OBS CEF hardware decoder & Range socket immediately (ADR-005).
 */
export function disposeVideoElement(vid) {
  if (!vid) return;
  const t = videoTimers.get(vid);
  if (t) {
    clearTimeout(t);
    videoTimers.delete(vid);
  }
  try {
    vid.pause();
    vid.removeAttribute('src');
    while (vid.firstChild) vid.removeChild(vid.firstChild);
    vid.load();
  } catch (_) {}
}

export function disposeAllVideosIn(node) {
  if (!node || typeof node.querySelectorAll !== 'function') return;
  node.querySelectorAll('video').forEach(disposeVideoElement);
}

/**
 * Container-local scroll helper (replaces forbidden global scrollIntoView()).
 */
export function scrollItemIntoContainer(container, item, padPx = 12) {
  if (!container || !item) return;
  const cRect = container.getBoundingClientRect();
  const iRect = item.getBoundingClientRect();
  if (iRect.top < cRect.top + padPx) {
    container.scrollTop -= (cRect.top + padPx - iRect.top);
  } else if (iRect.bottom > cRect.bottom - padPx) {
    container.scrollTop += (iRect.bottom - (cRect.bottom - padPx));
  }
}

/**
 * Modern Web Guidance: Feature-detect discrete display transitions (guards Firefox bug 1882408).
 */
let _supportsDisplayTransition;
export function canTransitionDisplay() {
  if (_supportsDisplayTransition !== undefined) return _supportsDisplayTransition;
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  _supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return _supportsDisplayTransition;
}

/**
 * Modern Web Guidance: Element-Scoped View Transition (Chrome/Edge 147+) with clean fallback.
 */
export function runScopedTransition(scopeEl, updateDOM) {
  if (typeof updateDOM !== 'function') return;
  if (!scopeEl || typeof Element === 'undefined' || !('startViewTransition' in Element.prototype)) {
    updateDOM();
    return;
  }
  try {
    const tr = scopeEl.startViewTransition(() => updateDOM());
    if (tr?.ready) tr.ready.catch(() => {});
  } catch (_) {
    updateDOM();
  }
}
