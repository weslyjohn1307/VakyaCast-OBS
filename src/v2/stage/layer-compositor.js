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
    // Target outer positioned Lower-Third shell and account for its CSS transform: scale(...) so it NEVER overlaps Split Media!
    const shells = container.querySelectorAll('[data-lt-shell="1"]');
    shells.forEach((shell) => {
      if (rect.hasSplitCollision) {
        const m = String(shell.style.transform || '').match(/scale\(([\d.]+)\)/);
        const effScale = m ? Math.max(0.5, parseFloat(m[1]) || 1) : 1;
        const safeCssWidth = Math.floor((rect.width - 28) / effScale);
        shell.dataset.vcSafeRect = `${rect.left},${rect.right}`;
        shell.style.maxWidth = Math.min(1080, Math.max(420, safeCssWidth)) + 'px';
        if (rect.left > 64) {
          shell.style.left = rect.left + 'px';
          shell.style.right = '';
        } else if (rect.right < 1856) {
          shell.style.right = '';
        }
      } else {
        delete shell.dataset.vcSafeRect;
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
    // Health status already renders cleanly in Studio's #vcMediaHealthBanner below the 16:9 viewport;
    // keep the 16:9 broadcast canvas uncluttered (zero duplicate floating chip inside preview or overlay).
    const existing = container.querySelector(':scope > .vc-plane4-health-chip');
    if (existing) existing.remove();
  }

  V2.compositor = {
    applyPlane3SafeRect,
    fadeOutAndClear,
    updatePlane4Hud
  };
})(typeof window !== 'undefined' ? window : globalThis);
