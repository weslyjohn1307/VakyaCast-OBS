/**
 * VakyaCast Core — Runtime & Broadcast Invariants (src/core/invariants.js)
 * Enforces light-theme safety, Plane 3 split-screen collision geometry,
 * WCAG readability guard, missing-media circuit breaker & Audience Firewall.
 */
import { computeOnAirTransition } from './fsm.js';

const brokenMediaUrls = new Set();

export function isLightThemeKey(themeKey) {
  return themeKey === 'clean_light' || themeKey === 'xmas_snow_ivory';
}

export function markMediaBroken(url) {
  if (url) brokenMediaUrls.add(String(url));
}

export function clearMediaBroken(url) {
  if (url) brokenMediaUrls.delete(String(url));
}

export function isMediaBroken(url) {
  return Boolean(url && brokenMediaUrls.has(String(url)));
}

export function computePlane3SafeRect(s) {
  const safe = { left: 72, right: 1848, width: 1776, bottom: 56, hasSplitCollision: false };
  if (!s || !s.mediaIsLive || s.mediaType === 'title') return safe;
  const splitPct = Math.max(25, Math.min(55, Number(s.mediaSplitWidth) || 38));
  const splitPx = Math.round(1920 * (splitPct / 100));
  if (s.mediaLayout === 'split_right_full') {
    safe.right = 1920 - splitPx - 36;
    safe.width = Math.max(640, safe.right - safe.left);
    safe.hasSplitCollision = true;
  } else if (s.mediaLayout === 'split_left_full') {
    safe.left = splitPx + 36;
    safe.width = Math.max(640, safe.right - safe.left);
    safe.hasSplitCollision = true;
  }
  return safe;
}

export function evaluateReadability(bgLum, isLightText = true, currentDimmer = 0) {
  const lum = typeof bgLum === 'number' && !Number.isNaN(bgLum) ? bgLum : 0.12;
  const dim = Math.max(0, Math.min(100, Number(currentDimmer) || 0));
  if (!isLightText) {
    const effLum = lum * (1 - (dim / 100) * 0.85);
    const ratio = (effLum + 0.05) / 0.055;
    if (ratio < 7.0) {
      return { safe: false, ratio, recommendedDimmer: Math.max(0, dim - 25), action: 'lift_light_scrim' };
    }
    return { safe: true, ratio, recommendedDimmer: dim, action: 'none' };
  }
  const effLum = lum * (1 - (dim / 100) * 0.85);
  const ratio = 1.05 / (effLum + 0.05);
  if (ratio < 7.0) {
    const needed = Math.min(82, Math.max(dim + 18, Math.round((1 - (0.1 / Math.max(lum, 0.12))) * 100)));
    return { safe: false, ratio, recommendedDimmer: needed, action: 'boost_dark_scrim' };
  }
  return { safe: true, ratio, recommendedDimmer: dim, action: 'none' };
}

export function resolveEffectiveBackdropSource(s) {
  if (!s) return { source: 'shader', degraded: false, reason: '' };
  if (s.fsBackdropSource === 'media') {
    const url = (s.fsCustomBgUrl || '').trim();
    if (!url || url.startsWith('blob:') || brokenMediaUrls.has(url)) {
      return {
        source: 'shader',
        degraded: true,
        reason: url ? 'Media unavailable — live shader fallback active' : 'No media selected — live shader active'
      };
    }
    return { source: 'media', degraded: false, reason: '' };
  }
  return { source: s.fsBackdropSource || 'shader', degraded: false, reason: '' };
}

export function resolveSeasonalPackPatch(packKey, currentState) {
  const s = currentState || {};
  const patch = {};
  if (packKey === 'xmas_manger' && (!s.fsCustomBgUrl || brokenMediaUrls.has(s.fsCustomBgUrl))) {
    patch.fsBackdropSource = 'shader';
    patch.fsTexture = 'xmas_manger_silhouette';
  }
  return patch;
}

export function validateAudienceFirewall(htmlOrText) {
  const str = String(htmlOrText || '');
  const violations = [];
  if (str.includes('vc-lyric-progress-strip')) violations.push('vc-lyric-progress-strip');
  if (str.includes('vc-broadcast-tag')) violations.push('vc-broadcast-tag');
  if (str.includes('vc-lyric-return-badge')) violations.push('vc-lyric-return-badge');
  if (str.includes('vc-lyric-repeat-badge')) violations.push('vc-lyric-repeat-badge');
  if (str.includes('↩ ') || str.includes('↻ ×')) violations.push('hymnal-cue-badge');
  if (/\[\s*(?:BRIDGE|CHORUS|PRE-?CHORUS|VERSE\s*\d*|INTRO|OUTRO|TAG)\s*\]/i.test(str)) violations.push('inline-section-tag');
  if (str.includes('▪ End')) violations.push('end-cue');
  if (/(^|\n|\s)Next:\s/.test(str)) violations.push('next-label');
  return { clean: violations.length === 0, violations };
}

export const rulesApi = {
  computeOnAirTransition,
  computePlane3SafeRect,
  evaluateReadability,
  resolveEffectiveBackdropSource,
  resolveSeasonalPackPatch,
  markMediaBroken,
  clearMediaBroken,
  isMediaBroken,
  isLightThemeKey,
  validateAudienceFirewall
};
