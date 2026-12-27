/**
 * VakyaCast Surface — Congregation Broadcast Overlay (src/surfaces/overlay/index.js)
 * STRICT AUDIENCE SCREEN FIREWALL (ADR-002):
 *  - ZERO imports from src/surfaces/stage/ or src/surfaces/studio/
 *  - Owns 1920x1080 Virtual Stage scaling & 5-Plane Layer Compositor ONLY
 */
import { computePlane3SafeRect } from '../../core/invariants.js';

export const VW = 1920;
export const VH = 1080;

const observedHosts = new Map();
let sharedResizeObs = null;
const exitTimers = new WeakMap();

export function applyScale(hostEl, stageEl, mode = 'contain') {
  if (!hostEl || !stageEl) return 0;
  const hw = hostEl.clientWidth || hostEl.getBoundingClientRect().width;
  const hh = hostEl.clientHeight || hostEl.getBoundingClientRect().height;
  if (hw < 40 || hh < 30) return 0;

  const sx = hw / VW;
  const sy = hh / VH;
  const s = mode === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy);

  const offX = (hw - VW * s) * 0.5;
  const offY = (hh - VH * s) * 0.5;

  stageEl.style.position = 'absolute';
  stageEl.style.width = `${VW}px`;
  stageEl.style.height = `${VH}px`;
  stageEl.style.left = `${Math.round(offX * 100) / 100}px`;
  stageEl.style.top = `${Math.round(offY * 100) / 100}px`;
  stageEl.style.transformOrigin = 'top left';
  stageEl.style.transform = `scale(${s.toFixed(6)})`;
  stageEl.dataset.vcScale = s.toFixed(5);
  return s;
}

export function registerVirtualStage(hostEl, stageEl, mode = 'contain') {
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

export function syncAll() {
  observedHosts.forEach((meta, hostEl) => {
    if (hostEl.isConnected && meta.stageEl.isConnected) {
      applyScale(hostEl, meta.stageEl, meta.mode);
    }
  });
}

export function isOverlayMountVisible(el) {
  if (!el) return false;
  const pureRoot = document.getElementById('pureOverlayRoot');
  if (pureRoot && pureRoot.contains(el)) {
    return !pureRoot.classList.contains('hidden');
  }
  return true;
}

export function applyPlane3SafeRect(container, renderState) {
  if (!container) return;
  const rect = computePlane3SafeRect(renderState);
  const shells = container.querySelectorAll('[data-lt-shell="1"]');
  shells.forEach((shell) => {
    if (rect.hasSplitCollision) {
      const m = String(shell.style.transform || '').match(/scale\(([\d.]+)\)/);
      const effScale = m ? Math.max(0.5, parseFloat(m[1]) || 1) : 1;
      const safeCssWidth = Math.floor((rect.width - 28) / effScale);
      shell.dataset.vcSafeRect = `${rect.left},${rect.right}`;
      shell.style.maxWidth = `${Math.min(1080, Math.max(420, safeCssWidth))}px`;
      if (rect.left > 64) {
        shell.style.left = `${rect.left}px`;
        shell.style.right = '';
      } else if (rect.right < 1856) {
        shell.style.right = '';
      }
    } else {
      delete shell.dataset.vcSafeRect;
    }
  });
}

export function fadeOutAndClear(el, onDone, durationMs = 240, instant = false) {
  if (!el) {
    if (onDone) onDone();
    return;
  }
  const prev = exitTimers.get(el);
  if (prev) clearTimeout(prev);

  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (instant || reduced) {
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

export function updatePlane4Hud(container) {
  if (!container) return;
  const existing = container.querySelector(':scope > .vc-plane4-health-chip');
  if (existing) existing.remove();
}

export const virtualStageApi = { VW, VH, applyScale, registerVirtualStage, syncAll, isOverlayMountVisible };
export const compositorApi = { applyPlane3SafeRect, fadeOutAndClear, updatePlane4Hud };
