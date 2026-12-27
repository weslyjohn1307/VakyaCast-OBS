/**
 * VakyaCast Core — Telugu Zero-Clip Typography & 2D Optical Auto-Fit (src/core/typography.js)
 * Enforces ADR-007 (Intl.Segmenter('te'), zero 1-word orphan tails, 2D nowrap + balanced wrap).
 */

const teSegmenter = (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function')
  ? new Intl.Segmenter('te', { granularity: 'grapheme' })
  : null;

export function graphemeLength(str) {
  const s = String(str || '');
  if (!s) return 0;
  if (teSegmenter) {
    let count = 0;
    for (const _ of teSegmenter.segment(s)) count++;
    return count;
  }
  return Array.from(s).length;
}

export const countAksharas = graphemeLength;

export function balancePhraseLine(line, isTelugu = false) {
  const trimmed = String(line || '').trim();
  if (!trimmed) return [trimmed];
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 4) return [trimmed];

  const maxNatural = isTelugu ? 32 : 44;
  if (graphemeLength(trimmed) <= maxNatural) return [trimmed];

  const totalLen = graphemeLength(trimmed);
  const idealMid = totalLen * 0.5;
  let bestIdx = -1;
  let bestScore = Infinity;

  let runningLen = 0;
  for (let i = 0; i < words.length - 1; i++) {
    runningLen += graphemeLength(words[i]) + (i > 0 ? 1 : 0);
    if (i === 0 || i === words.length - 2) continue;
    let score = Math.abs(runningLen - idealMid);
    const w = words[i];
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

function fitsWidth(el, availW) {
  if (el.scrollWidth > availW + 2) return false;
  const kids = el.querySelectorAll('.vc-lyric-line');
  for (const k of kids) {
    if (k.scrollWidth > availW + 2) return false;
  }
  return true;
}

export function fitLyricsTarget(targetEl, innerEl, availW, availH, opts = {}) {
  if (!targetEl || !innerEl || availW < 80 || availH < 48) return 0;

  const lineCount = Math.max(1, Number(opts.lineCount) || 2);
  const scaleRatio = Math.max(0.20, Number(opts.scaleRatio) || 1);
  const zoom = Math.max(0.5, Math.min(2.0, Number(opts.zoom) || 1));
  const isLowerThird = Boolean(opts.isLowerThird);
  const isSplit = Boolean(opts.isSplit);
  const isTelugu = Boolean(opts.isTelugu);

  const isEditorialDual = Boolean(opts.isEditorialDual);

  let baseCeil;
  if (isLowerThird) {
    baseCeil = lineCount <= 2 ? 68 : 52;
  } else if (isSplit) {
    baseCeil = lineCount <= 2 ? 96 : lineCount === 3 ? 80 : 64;
  } else if (isEditorialDual) {
    // Editorial Dual-Voice (Cornelius Visual): Hero Line 2 scales massively up to 176px while Line 1 stays 0.56x!
    baseCeil = 176;
  } else {
    // True Distance-First Church Projection Scale (fills ~90% width x ~75% height on 1920x1080)
    baseCeil = lineCount <= 1 ? 215 : lineCount === 2 ? 185 : lineCount === 3 ? 152 : lineCount === 4 ? 124 : 98;
  }

  const minFloor = (isLowerThird ? 20 : isSplit ? 24 : 34) * scaleRatio;
  const ceilPx = Math.max(minFloor + 4, baseCeil * scaleRatio * zoom);
  const lineDivs = Array.from(targetEl.querySelectorAll('.vc-lyric-line'));
  const allLines = lineDivs.length ? lineDivs : Array.from(targetEl.children);

  allLines.forEach((d) => { d.style.whiteSpace = 'nowrap'; });
  let lo = minFloor;
  let hi = ceilPx;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) * 0.5;
    targetEl.style.fontSize = `${mid.toFixed(1)}px`;
    if (fitsWidth(targetEl, availW) && innerEl.scrollHeight <= availH + 2) lo = mid;
    else hi = mid;
  }

  const comfortThreshold = (isLowerThird ? 32 : isSplit ? 38 : 54) * scaleRatio;
  if (lo < comfortThreshold) {
    allLines.forEach((d) => {
      d.style.whiteSpace = '';
      d.style.textWrap = 'balance';
    });
    let bLo = minFloor;
    let bHi = ceilPx;
    for (let i = 0; i < 10; i++) {
      const mid = (bLo + bHi) * 0.5;
      targetEl.style.fontSize = `${mid.toFixed(1)}px`;
      if (targetEl.scrollWidth <= availW + 4 && innerEl.scrollHeight <= availH + 2) bLo = mid;
      else bHi = mid;
    }
    if (bLo > lo * 1.05) lo = bLo;
    else allLines.forEach((d) => { d.style.whiteSpace = 'nowrap'; });
  }

  const finalPx = Math.max(isLowerThird ? 10 : 12, lo * (isTelugu ? 0.985 : 1.0));
  targetEl.style.fontSize = `${finalPx.toFixed(1)}px`;
  return finalPx;
}
