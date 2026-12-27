/* ============================================================================
 * VakyaCast v2 Resolution-Independent Vector Motif System
 * Replaces fixed-px SVG sizing with proportional em / virtual-unit (vu) sizing
 * so emblems scale 1:1 with typography at 720p, 1080p, 1440p, 4K & Preview.
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};

  // Optical bounding-box ratio so every motif matches perceived weight at 1em
  const MOTIF_OPTICAL_SCALE = {
    bethlehem_star: { w: '1.00em', h: '1.00em' },
    xmas_gold_star: { w: '1.06em', h: '1.06em' },
    xmas_candle:    { w: '1.05em', h: '1.05em' },
    xmas_gift:      { w: '0.96em', h: '0.96em' },
    xmas_tree:      { w: '0.78em', h: '1.08em' }
  };

  /**
   * Scales an existing SVG string cleanly to proportional em units
   * (or explicit virtual-stage px if caller passes `useVirtualPx: true`).
   */
  function normalizeMotifSvg(rawSvg, motifKey, opts = {}) {
    if (!rawSvg) return '';
    const opt = MOTIF_OPTICAL_SCALE[motifKey] || { w: '1em', h: '1em' };
    let wAttr = opt.w;
    let hAttr = opt.h;
    if (opts.virtualPx && Number(opts.virtualPx) > 0) {
      // Standalone emblem bay inside locked 1920x1080 virtual stage (preserves exact 46px corner / 24px bay mass!)
      const basePx = Number(opts.virtualPx);
      wAttr = Math.round(basePx * parseFloat(opt.w)) + 'px';
      hAttr = Math.round(basePx * parseFloat(opt.h)) + 'px';
    } else if (opts.sizeEm) {
      const m = Number(opts.sizeEm) || 1;
      const numW = parseFloat(opt.w) * m;
      const numH = parseFloat(opt.h) * m;
      wAttr = numW.toFixed(3) + 'em';
      hAttr = numH.toFixed(3) + 'em';
    }
    return rawSvg
      .replace(/\swidth="[^"]*"/, '')
      .replace(/\sheight="[^"]*"/, '')
      .replace('<svg ', `<svg width="${wAttr}" height="${hAttr}" `)
      .replace('style="display:inline-block;', `style="width:${wAttr}; height:${hAttr}; display:inline-block;`);
  }

  /**
   * Generates a responsive, crisp procedural Bethlehem starfield & manger silhouette SVG
   * scaled in viewBox="0 0 1920 1080" logical stage units so it frames typography
   * identically on every output resolution.
   */
  function getMangerParallaxOverlaySvg(accentHex = '#fde68a', opacity = 0.24) {
    const safeOp = Math.max(0.05, Math.min(0.85, Number(opacity) || 0.24)).toFixed(3);
    return `<svg class="vc-parallax-nativity" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:${safeOp};">
      <defs>
        <radialGradient id="vcStarHalo" cx="76%" cy="20%" r="28%">
          <stop offset="0%" stop-color="${accentHex}" stop-opacity="0.55"/>
          <stop offset="45%" stop-color="${accentHex}" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="${accentHex}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="vcHillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0a1224" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#03060e" stop-opacity="0.96"/>
        </linearGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#vcStarHalo)"/>
      <g fill="${accentHex}" transform="translate(1460 212)">
        <path d="M0 -84 L7 -14 L70 0 L7 14 L0 84 L-7 14 L-70 0 L-7 -14 Z" opacity="0.95"/>
        <path d="M0 -42 L3 -7 L36 0 L3 7 L0 42 L-3 7 L-36 0 L-3 -7 Z" transform="rotate(45)" opacity="0.55"/>
      </g>
      <path d="M0 915 C260 850 540 875 860 915 C1180 955 1510 830 1920 890 L1920 1080 L0 1080 Z" fill="url(#vcHillBack)"/>
      <path d="M0 970 C360 925 690 990 1080 950 C1420 915 1690 945 1920 925 L1920 1080 L0 1080 Z" fill="#02040a" fill-opacity="0.92"/>
      <g fill="#02040a" transform="translate(1320 818)">
        <polygon points="0,120 112,24 224,120 202,120 112,44 22,120"/>
        <rect x="28" y="88" width="12" height="72"/>
        <rect x="184" y="88" width="12" height="72"/>
        <rect x="28" y="148" width="168" height="14"/>
      </g>
    </svg>`;
  }

  V2.motifs = {
    MOTIF_OPTICAL_SCALE,
    normalizeMotifSvg,
    getMangerParallaxOverlaySvg
  };
})(typeof window !== 'undefined' ? window : globalThis);
