/**
 * VakyaCast Surface — Compact OBS Custom Browser Dock (<= 520px) (src/surfaces/dock/index.js)
 * Enforces M3 Compact Window Class & Apple HIG ergonomics without leaking into Overlay.
 */

export function applyDockSurfaceAttributes() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const isDock = (params.get('mode') || '').toLowerCase() === 'dock' || window.innerWidth <= 520;
  document.body.dataset.vcSurface = isDock ? 'dock' : (params.get('mode') || 'studio').toLowerCase();
  return isDock;
}
