/* ============================================================================
 * VakyaCast v2 2D Phrase-Balanced Optical Auto-Fit Engine
 * Works identically across Full-Screen TV, Split Scene Overlay & Lower-Thirds.
 * Enforces Telugu grapheme safety (never split('')), bans 1-word orphan runts,
 * reserves header/cue heights first, and applies noble optical ceilings.
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};
  const teSegmenter = (typeof Intl !== 'undefined' && Intl.Segmenter)
    ? new Intl.Segmenter('te', { granularity: 'grapheme' })
    : null;

  function graphemeLength(str) {
    const s = String(str || '');
    if (!s) return 0;
    if (teSegmenter) {
      let count = 0;
      for (const _ of teSegmenter.segment(s)) count++;
      return count;
    }
    return Array.from(s).length;
  }

  /**
   * Balances a single long lyric line into 2 aesthetically balanced halves,
   * preferring natural punctuation pauses and strictly forbidding 1-word tails.
   */
  function balancePhraseLine(line, isTelugu = false) {
    const trimmed = String(line || '').trim();
    if (!trimmed) return [trimmed];
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length < 4) return [trimmed]; // Short lines stay intact — zero lonely runts

    const maxNatural = isTelugu ? 32 : 44;
    if (graphemeLength(trimmed) <= maxNatural) return [trimmed];

    const totalLen = graphemeLength(trimmed);
    const idealMid = totalLen * 0.5;
    let bestIdx = -1;
    let bestScore = Infinity;

    let runningLen = 0;
    for (let i = 0; i < words.length - 1; i++) {
      runningLen += graphemeLength(words[i]) + (i > 0 ? 1 : 0);
      // Forbid 1-word orphan on either side!
      if (i === 0 || i === words.length - 2) continue;
      let score = Math.abs(runningLen - idealMid);
      const w = words[i];
      // Strong bonus for breaking after natural musical caesura
      if (/[,;:–—-]$/.test(w)) score -= 12;
      else if (!isTelugu && /^(and|but|for|that|with|when|who|to|in|of|the|my|thy|his)$/i.test(words[i + 1])) score -= 5;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = i + 1;
      }
    }

    if (bestIdx <= 0) return [trimmed];
    return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
  }

  /**
   * Checks whether every line fits inside availW when set to nowrap.
   */
  function fitsWidth(el, availW) {
    const prev = el.scrollWidth;
    if (prev > availW + 2) return false;
    const kids = el.querySelectorAll('.vc-lyric-line');
    for (const k of kids) {
      if (k.scrollWidth > availW + 2) return false;
    }
    return true;
  }

  /**
   * Performs 2D binary-search auto-fit against BOTH horizontal line width and
   * vertical inner stage height (header + progress strip + next cue included).
   */
  function fitLyricsTarget(targetEl, innerEl, availW, availH, opts = {}) {
    if (!targetEl || !innerEl || availW < 80 || availH < 48) return 0;

    const lineCount = Math.max(1, Number(opts.lineCount) || 2);
    const scaleRatio = Math.max(0.20, Number(opts.scaleRatio) || 1);
    const zoom = Math.max(0.5, Math.min(2.0, Number(opts.zoom) || 1));
    const isLowerThird = Boolean(opts.isLowerThird);
    const isSplit = Boolean(opts.isSplit);
    const isTelugu = Boolean(opts.isTelugu);

    // Optical ceilings at 1920x1080 virtual units (noble proportions, never cartoonish)
    let baseCeil;
    if (isLowerThird) {
      baseCeil = lineCount <= 2 ? 62 : 48;
    } else if (isSplit) {
      baseCeil = lineCount <= 2 ? 78 : lineCount === 3 ? 66 : 54;
    } else {
      baseCeil = lineCount <= 1 ? 112 : lineCount === 2 ? 98 : lineCount === 3 ? 84 : lineCount === 4 ? 72 : 60;
    }

    const minFloor = (isLowerThird ? 20 : isSplit ? 24 : 30) * scaleRatio;
    const ceilPx = Math.max(minFloor + 4, baseCeil * scaleRatio * zoom);
    const lineDivs = Array.from(targetEl.querySelectorAll('.vc-lyric-line'));
    const allLines = lineDivs.length ? lineDivs : Array.from(targetEl.children);

    // Pass 1: Keep every musical phrase cleanly on its own single line
    allLines.forEach((d) => { d.style.whiteSpace = 'nowrap'; });
    let lo = minFloor;
    let hi = ceilPx;
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) * 0.5;
      targetEl.style.fontSize = mid.toFixed(1) + 'px';
      const fitsW = fitsWidth(targetEl, availW);
      const fitsH = innerEl.scrollHeight <= availH + 2;
      if (fitsW && fitsH) lo = mid; else hi = mid;
    }

    const comfortThreshold = (isLowerThird ? 32 : isSplit ? 34 : 44) * scaleRatio;

    // Pass 2: If single-line nowrap forced text smaller than sanctuary comfort,
    // allow balanced wrapping and re-solve 2D height with text-wrap: balance
    if (lo < comfortThreshold) {
      allLines.forEach((d) => {
        d.style.whiteSpace = '';
        d.style.textWrap = 'balance';
      });
      let bLo = minFloor;
      let bHi = ceilPx;
      for (let i = 0; i < 9; i++) {
        const mid = (bLo + bHi) * 0.5;
        targetEl.style.fontSize = mid.toFixed(1) + 'px';
        const fitsW = targetEl.scrollWidth <= availW + 4;
        const fitsH = innerEl.scrollHeight <= availH + 2;
        if (fitsW && fitsH) bLo = mid; else bHi = mid;
      }
      if (bLo > lo * 1.05) {
        lo = bLo;
      } else {
        allLines.forEach((d) => { d.style.whiteSpace = 'nowrap'; });
      }
    }

    // Apply slightly tighter breathing floor for Telugu vertical diacritics
    const finalPx = Math.max(isLowerThird ? 10 : 12, lo * (isTelugu ? 0.96 : 1.0));
    targetEl.style.fontSize = finalPx.toFixed(1) + 'px';
    return finalPx;
  }

  V2.autofit2d = {
    graphemeLength,
    balancePhraseLine,
    fitLyricsTarget
  };
})(typeof window !== 'undefined' ? window : globalThis);
