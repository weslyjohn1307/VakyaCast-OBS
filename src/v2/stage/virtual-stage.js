/* ============================================================================
 * VakyaCast v2 Unified 1920x1080 Virtual Stage Coordinate System
 * Guarantees identical proportions, SVG scaling, typography wrapping & safe
 * margins across 720p, 1080p, 1440p, 4K projectors, Preview & Dual Monitor.
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};
  const VW = 1920;
  const VH = 1080;

  const observedHosts = new Map();
  let sharedResizeObs = null;

  function applyScale(hostEl, stageEl, mode = 'contain') {
    if (!hostEl || !stageEl) return 0;
    const hw = hostEl.clientWidth || hostEl.getBoundingClientRect().width;
    const hh = hostEl.clientHeight || hostEl.getBoundingClientRect().height;
    if (hw < 40 || hh < 30) return 0;

    // Cover or contain inside 1920x1080 logical coordinate space (never distort scaleX != scaleY!)
    const sx = hw / VW;
    const sy = hh / VH;
    const s = mode === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy);

    const drawW = VW * s;
    const drawH = VH * s;
    const offX = (hw - drawW) * 0.5;
    const offY = (hh - drawH) * 0.5;

    stageEl.style.position = 'absolute';
    stageEl.style.width = VW + 'px';
    stageEl.style.height = VH + 'px';
    stageEl.style.left = Math.round(offX * 100) / 100 + 'px';
    stageEl.style.top = Math.round(offY * 100) / 100 + 'px';
    stageEl.style.transformOrigin = 'top left';
    stageEl.style.transform = `scale(${s.toFixed(6)})`;
    stageEl.dataset.vcScale = s.toFixed(5);
    return s;
  }

  function registerVirtualStage(hostEl, stageEl, mode = 'contain') {
    if (!hostEl || !stageEl) return () => {};
    observedHosts.set(hostEl, { stageEl, mode });
    applyScale(hostEl, stageEl, mode);

    if (typeof ResizeObserver !== 'undefined') {
      if (!sharedResizeObs) {
        sharedResizeObs = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const meta = observedHosts.get(entry.target);
            if (meta) applyScale(entry.target, meta.stageEl, meta.mode);
          }
        });
      }
      sharedResizeObs.observe(hostEl);
    }
    return () => {
      observedHosts.delete(hostEl);
      if (sharedResizeObs) sharedResizeObs.unobserve(hostEl);
    };
  }

  function syncAll() {
    observedHosts.forEach((meta, hostEl) => {
      if (hostEl.isConnected && meta.stageEl.isConnected) {
        applyScale(hostEl, meta.stageEl, meta.mode);
      }
    });
  }

  function isOverlayMountVisible(el) {
    if (!el) return false;
    const pureRoot = document.getElementById('pureOverlayRoot');
    if (pureRoot && pureRoot.contains(el)) {
      return !pureRoot.classList.contains('hidden');
    }
    return true;
  }

  V2.virtualStage = {
    VW,
    VH,
    applyScale,
    registerVirtualStage,
    syncAll,
    isOverlayMountVisible
  };
})(typeof window !== 'undefined' ? window : globalThis);
