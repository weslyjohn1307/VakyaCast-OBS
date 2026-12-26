/* ============================================================================
 * VakyaCast v2 Declarative Rules, Conflict & Safe-Zone Engine
 * Single truth table governing:
 *  - On-air mutual exclusion vs. allowed simultaneous plane pairs
 *  - Plane 2 <-> Plane 3 safeRect collision geometry (1920x1080 virtual units)
 *  - Dynamic WCAG luminance / scrim readability invariants
 *  - Automatic live WebGL fallback when background videos are missing/broken
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};
  const VW = 1920;
  const VH = 1080;

  /**
   * Determines active surface key for a state snapshot.
   */
  function getActiveSurfaces(s) {
    const out = [];
    if (!s) return out;
    if (s.isLive) {
      const pm = s.presentationMode || 'lower_third';
      out.push(pm === 'lower_third' ? 'bible_lt' : 'bible_fs');
    }
    if (s.lyricsIsLive) {
      const lm = s.lyricsMode || 'full_screen';
      out.push(lm === 'lower_third' ? 'lyrics_lt' : 'lyrics_fs');
    }
    if (s.mediaIsLive) {
      const mt = s.mediaType || 'picture';
      const ml = s.mediaLayout || 'split_right_full';
      if (mt === 'title') {
        out.push('title');
      } else if (mt === 'map' || ml === 'center_spotlight' || ml === 'full_screen') {
        out.push('media_full');
      } else {
        out.push('media_split');
      }
    }
    return out;
  }

  /**
   * Mutual Exclusion Matrix:
   * Returns a normalized patch object to apply when `targetSurface` goes live.
   * Preserves ONLY explicitly allowed simultaneous pairs (Bible LT + Media Split, Lyrics LT + Media Split Picture).
   */
  function computeOnAirTransition(currentState, targetSurface) {
    const patch = {};
    const mType = currentState?.mediaType || 'picture';

    switch (targetSurface) {
      case 'bible_lt':
        patch.isLive = true;
        patch.lyricsIsLive = false;
        if (currentState?.mediaIsLive) {
          const ml = currentState.mediaLayout || '';
          const isSplit = mType !== 'title' && mType !== 'map' && ml !== 'center_spotlight';
          if (!isSplit) {
            patch.mediaIsLive = false;
            if (mType === 'title') patch.titlePhase = 'idle';
          }
        }
        break;

      case 'bible_fs':
        patch.isLive = true;
        patch.lyricsIsLive = false;
        patch.mediaIsLive = false;
        if (mType === 'title') patch.titlePhase = 'idle';
        break;

      case 'lyrics_lt':
        patch.lyricsIsLive = true;
        patch.isLive = false;
        if (currentState?.mediaIsLive) {
          const ml = currentState.mediaLayout || '';
          const isSplitPic = mType === 'picture' && ml !== 'center_spotlight';
          if (!isSplitPic) {
            patch.mediaIsLive = false;
            if (mType === 'title') patch.titlePhase = 'idle';
          }
        }
        break;

      case 'lyrics_fs':
        patch.lyricsIsLive = true;
        patch.isLive = false;
        patch.mediaIsLive = false;
        if (mType === 'title') patch.titlePhase = 'idle';
        break;

      case 'media_split':
        patch.mediaIsLive = true;
        if (currentState?.lyricsIsLive && (currentState.lyricsMode || 'full_screen') !== 'lower_third') {
          patch.lyricsIsLive = false;
        }
        if (currentState?.lyricsIsLive && mType !== 'picture') {
          patch.lyricsIsLive = false;
        }
        if (currentState?.isLive && (currentState.presentationMode || 'lower_third') !== 'lower_third') {
          patch.isLive = false;
        }
        break;

      case 'media_full':
      case 'title':
        patch.mediaIsLive = true;
        patch.isLive = false;
        patch.lyricsIsLive = false;
        break;

      case 'panic_hide':
        patch.isLive = false;
        patch.lyricsIsLive = false;
        patch.mediaIsLive = false;
        patch.titlePhase = 'idle';
        break;

      default:
        break;
    }

    return patch;
  }

  /**
   * Computes exact Plane 3 safeRect inside locked 1920x1080 virtual stage coordinates
   * so Lower-Thirds automatically yield when a Plane 2 split panel is on screen.
   */
  function computePlane3SafeRect(s) {
    let left = 64;
    let right = VW - 64;
    const top = 56;
    const bottom = VH - 48;

    const mediaShowing = Boolean(s?.mediaIsLive);
    if (mediaShowing && s.mediaType !== 'title' && s.mediaType !== 'map') {
      const ml = s.mediaLayout || 'split_right_full';
      if (ml === 'split_right_full' || ml === 'slide_right' || ml === 'news_ots') {
        const panelPct = ml === 'split_right_full' ? 0.36 : 0.33;
        right = Math.round(VW * (1 - panelPct)) - 32;
      } else if (ml === 'split_left_full' || ml === 'slide_left') {
        const panelPct = ml === 'split_left_full' ? 0.36 : 0.33;
        left = Math.round(VW * panelPct) + 32;
      }
    }

    return {
      left,
      top,
      right,
      bottom,
      width: Math.max(480, right - left),
      height: Math.max(180, bottom - top),
      hasSplitCollision: left > 64 || right < (VW - 64)
    };
  }

  /**
   * Computes relative contrast ratio (WCAG 2.1 formula) & recommends minimum scrim alpha.
   */
  function contrastRatio(lumA, lumB) {
    const hi = Math.max(lumA, lumB);
    const lo = Math.min(lumA, lumB);
    return (hi + 0.05) / (lo + 0.05);
  }

  function evaluateReadability(bgLum, textIsLight = true, currentDimmerPct = 24) {
    const rawBg = Math.max(0, Math.min(1, Number(bgLum) || 0.08));
    const dimmer = Math.max(0, Math.min(0.85, (Number(currentDimmerPct) || 0) / 100));
    // Dark scrim attenuates background luminance; light ink = ~0.95, dark ink = ~0.02
    const effBg = textIsLight ? rawBg * (1 - dimmer) : (rawBg * (1 - dimmer * 0.55) + dimmer * 0.55);
    const inkLum = textIsLight ? 0.94 : 0.02;
    const ratio = contrastRatio(effBg, inkLum);
    let recommendedDimmer = currentDimmerPct;
    if (ratio < 7.0 && textIsLight && rawBg > 0.09) {
      // Solve rawBg * (1 - d) <= (0.99 / 7.0) - 0.05 = 0.0914
      const targetBg = 0.088;
      recommendedDimmer = Math.min(85, Math.ceil((1 - targetBg / rawBg) * 100));
    }
    return {
      ratio: Math.round(ratio * 10) / 10,
      grade: ratio >= 10 ? 'TV' : ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'LOW',
      safe: ratio >= 7.0,
      recommendedDimmer
    };
  }

  /**
   * Self-healing backdrop guard:
   * If background source is 'media' and the requested URL failed or is empty,
   * deterministically falls back to the paired live WebGL optical shader.
   */
  const brokenMediaUrls = new Set();

  function markMediaBroken(url) {
    if (url) brokenMediaUrls.add(String(url).trim());
  }

  function clearMediaBroken(url) {
    if (url) brokenMediaUrls.delete(String(url).trim());
  }

  function isMediaBroken(url) {
    return Boolean(url && brokenMediaUrls.has(String(url).trim()));
  }

  function resolveEffectiveBackdropSource(s) {
    const requested = (s?.fsBackdropSource || 'shader');
    if (requested !== 'media') {
      return { source: requested, degraded: false, reason: '' };
    }
    const rawUrl = String(s?.fsCustomBgUrl || '').trim();
    if (!rawUrl) {
      return { source: 'shader', degraded: true, reason: 'no_url', url: '' };
    }
    if (isMediaBroken(rawUrl)) {
      return { source: 'shader', degraded: true, reason: 'missing_file', url: rawUrl };
    }
    return { source: 'media', degraded: false, reason: '', url: rawUrl };
  }

  V2.rules = {
    getActiveSurfaces,
    computeOnAirTransition,
    computePlane3SafeRect,
    contrastRatio,
    evaluateReadability,
    markMediaBroken,
    clearMediaBroken,
    isMediaBroken,
    resolveEffectiveBackdropSource
  };
})(typeof window !== 'undefined' ? window : globalThis);
