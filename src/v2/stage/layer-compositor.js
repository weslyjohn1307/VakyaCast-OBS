/* ============================================================================
 * VakyaCast v2 5-Plane Broadcast Layer Compositor Helpers
 * Manages safe-zone negotiation (Plane 2 Split <-> Plane 3 Lower-Third),
 * missing-media HUD banners (Plane 4 Studio Only), and smooth exit fades.
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};
  const exitTimers = new WeakMap();

  /**
   * Applies computed safeRect from RulesEngine onto Plane 3 Lower-Third wrappers
   * so Bible/Lyrics Lower-Thirds automatically yield to active split media panels.
   */
  function applyPlane3SafeRect(container, renderState) {
    if (!container || !V2.rules) return;
    const rect = V2.rules.computePlane3SafeRect(renderState);
    const lts = container.querySelectorAll('.lt-wrapper');
    lts.forEach((lt) => {
      if (rect.hasSplitCollision && !lt.querySelector('.fs-anchored-bar')) {
        lt.dataset.vcSafeRect = `${rect.left},${rect.right}`;
        lt.style.paddingRight = Math.max(48, 1920 - rect.right) + 'px';
        lt.style.paddingLeft = Math.max(48, rect.left) + 'px';
        const innerCard = lt.querySelector(':scope > div');
        if (innerCard) {
          innerCard.style.maxWidth = rect.width + 'px';
        }
      } else {
        delete lt.dataset.vcSafeRect;
      }
    });
  }

  /**
   * Graceful outgoing choreography helper for panic/takeover transitions.
   * Instant cut when `instant = true` (double-Esc panic).
   */
  function fadeOutAndClear(el, onDone, durationMs = 240, instant = false) {
    if (!el) { if (onDone) onDone(); return; }
    const prev = exitTimers.get(el);
    if (prev) clearTimeout(prev);

    if (instant) {
      el.style.transition = '';
      el.style.opacity = '';
      if (onDone) onDone();
      return;
    }

    el.style.transition = `opacity ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1), transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    const t = setTimeout(() => {
      exitTimers.delete(el);
      if (onDone) onDone();
    }, durationMs + 20);
    exitTimers.set(el, t);
  }

  /**
   * Renders Plane 4 Studio-only HUD warning chip when a background video fell back
   * to the live WebGL shader. NEVER emitted inside ?mode=overlay!
   */
  function updatePlane4Hud(container, isFullOverlay, renderState) {
    if (!container) return;
    const existing = container.querySelector(':scope > .vc-plane4-health-chip');
    if (isFullOverlay) {
      if (existing) existing.remove();
      return;
    }
    const status = renderState?.mediaHealthStatus || 'ok';
    const msg = renderState?.mediaHealthMessage || '';
    if (status === 'fallback_shader' && msg) {
      const chip = existing || document.createElement('div');
      chip.className = 'vc-plane4-health-chip';
      chip.textContent = msg;
      if (!existing) container.appendChild(chip);
    } else if (existing) {
      existing.remove();
    }
  }

  V2.compositor = {
    applyPlane3SafeRect,
    fadeOutAndClear,
    updatePlane4Hud
  };
})(typeof window !== 'undefined' ? window : globalThis);
