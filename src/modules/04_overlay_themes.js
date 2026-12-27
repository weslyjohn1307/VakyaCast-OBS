    // ============================================================================
    // 4. LOWER-THIRD OVERLAY HTML GENERATOR (SHARED BY PREVIEW & OBS OVERLAY)
    // ============================================================================
    const THEME_CONFIGS = {
      royal_gold: {
        cardBg: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.94) 100%)',
        borderColor: 'rgba(245, 158, 11, 0.45)',
        accentBar: 'linear-gradient(180deg, #fbbf24 0%, #d97706 100%)',
        badgeBg: 'rgba(245, 158, 11, 0.16)',
        badgeColor: '#fbbf24',
        textColor: '#ffffff',
        subColor: '#fde68a',
        shadow: '0 20px 40px -12px rgba(0, 0, 0, 0.75)'
      },
      sacred_crimson: {
        cardBg: 'linear-gradient(135deg, rgba(69, 10, 10, 0.96) 0%, rgba(127, 29, 29, 0.94) 100%)',
        borderColor: 'rgba(251, 191, 36, 0.45)',
        accentBar: 'linear-gradient(180deg, #fde047 0%, #f59e0b 100%)',
        badgeBg: 'rgba(254, 240, 138, 0.15)',
        badgeColor: '#fde047',
        textColor: '#fffbeb',
        subColor: '#fecdd3',
        shadow: '0 20px 40px -12px rgba(69, 10, 10, 0.8)'
      },
      minimal_glass: {
        cardBg: 'linear-gradient(135deg, rgba(9, 13, 22, 0.86) 0%, rgba(15, 23, 42, 0.82) 100%)',
        borderColor: 'rgba(56, 189, 248, 0.45)',
        accentBar: 'linear-gradient(180deg, #38bdf8 0%, #6366f1 100%)',
        badgeBg: 'rgba(56, 189, 248, 0.15)',
        badgeColor: '#38bdf8',
        textColor: '#f8fafc',
        subColor: '#bae6fd',
        shadow: '0 20px 40px -12px rgba(2, 6, 23, 0.7)'
      },
      clean_light: {
        cardBg: 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(241, 245, 249, 0.96) 100%)',
        borderColor: 'rgba(15, 23, 42, 0.15)',
        accentBar: 'linear-gradient(180deg, #0f172a 0%, #d97706 100%)',
        badgeBg: 'rgba(15, 23, 42, 0.08)',
        badgeColor: '#b45309',
        textColor: '#0f172a',
        subColor: '#475569',
        shadow: '0 20px 40px -12px rgba(15, 23, 42, 0.35)'
      },
      emerald_sanctuary: {
        cardBg: 'linear-gradient(135deg, rgba(6, 46, 34, 0.96) 0%, rgba(6, 78, 59, 0.94) 100%)',
        borderColor: 'rgba(52, 211, 153, 0.4)',
        accentBar: 'linear-gradient(180deg, #fbbf24 0%, #10b981 100%)',
        badgeBg: 'rgba(251, 191, 36, 0.16)',
        badgeColor: '#fcd34d',
        textColor: '#ecfdf5',
        subColor: '#a7f3d0',
        shadow: '0 20px 40px -12px rgba(2, 44, 34, 0.8)'
      },
      pure_minimal: {
        cardBg: 'rgba(15, 23, 42, 0.92)',
        borderColor: 'rgba(129, 140, 248, 0.5)',
        accentBar: 'linear-gradient(180deg, #818cf8 0%, #c084fc 100%)',
        badgeBg: 'rgba(129, 140, 248, 0.18)',
        badgeColor: '#c7d2fe',
        textColor: '#ffffff',
        subColor: '#c7d2fe',
        shadow: '0 20px 40px -12px rgba(0, 0, 0, 0.7)'
      }
    };

    function getAnchorPositionClasses(position) {
      switch (position) {
        case 'bottom-center':
          return 'bottom-[7%] left-1/2 -translate-x-1/2';
        case 'bottom-right':
          return 'bottom-[7%] right-[5%]';
        case 'top-left':
          return 'top-[7%] left-[5%]';
        case 'top-right':
          return 'top-[7%] right-[5%]';
        case 'bottom-left':
        default:
          return 'bottom-[7%] left-[5%]';
      }
    }

    // Expand THEME_CONFIGS with 21st Beam, AE Split Ribbon, Obsidian HUD, and Swiss Grid
    Object.assign(THEME_CONFIGS, {
      beam_21st: {
        cardBg: 'linear-gradient(135deg, rgba(9, 9, 11, 0.96) 0%, rgba(24, 24, 27, 0.94) 100%)',
        borderColor: 'rgba(251, 146, 60, 0.55)',
        accentBar: 'linear-gradient(180deg, #fbbf24 0%, #f97316 100%)',
        badgeBg: 'rgba(251, 146, 60, 0.16)',
        badgeColor: '#fb923c',
        textColor: '#fafafa',
        subColor: '#fed7aa',
        shadow: '0 24px 48px -12px rgba(0, 0, 0, 0.85)'
      },
      ae_ribbon: {
        cardBg: 'linear-gradient(135deg, rgba(15, 23, 42, 0.97) 0%, rgba(30, 27, 75, 0.95) 100%)',
        borderColor: 'rgba(250, 204, 21, 0.55)',
        accentBar: 'linear-gradient(180deg, #facc15 0%, #eab308 100%)',
        badgeBg: 'rgba(250, 204, 21, 0.18)',
        badgeColor: '#fde047',
        textColor: '#ffffff',
        subColor: '#fef08a',
        shadow: '0 24px 48px -12px rgba(0, 0, 0, 0.85)'
      },
      obsidian_hud: {
        cardBg: 'linear-gradient(135deg, rgba(9, 9, 11, 0.96) 0%, rgba(27, 18, 46, 0.94) 100%)',
        borderColor: 'rgba(168, 85, 247, 0.5)',
        accentBar: 'linear-gradient(180deg, #c084fc 0%, #6366f1 100%)',
        badgeBg: 'rgba(168, 85, 247, 0.16)',
        badgeColor: '#d8b4fe',
        textColor: '#faf5ff',
        subColor: '#e9d5ff',
        shadow: '0 24px 48px -12px rgba(0, 0, 0, 0.85)'
      },
      swiss_grid: {
        cardBg: 'rgba(9, 9, 11, 0.98)',
        borderColor: 'rgba(255, 255, 255, 0.25)',
        accentBar: '#ffffff',
        badgeBg: 'rgba(255, 255, 255, 0.12)',
        badgeColor: '#ffffff',
        textColor: '#ffffff',
        subColor: '#a1a1aa',
        shadow: '0 24px 48px -12px rgba(0, 0, 0, 0.9)'
      },
      // Christmas Broadcast Pack (Unified reverent church palettes — zero cartoon slop)
      xmas_bethlehem: {
        cardBg: 'linear-gradient(135deg, rgba(6, 11, 26, 0.96) 0%, rgba(15, 27, 56, 0.94) 100%)',
        borderColor: 'rgba(245, 208, 122, 0.50)',
        accentBar: 'linear-gradient(180deg, #f5d07a 0%, #c8962e 100%)',
        badgeBg: 'rgba(245, 208, 122, 0.16)',
        badgeColor: '#fcd34d',
        textColor: '#f8fafc',
        subColor: '#fde68a',
        shadow: '0 22px 46px -12px rgba(2, 6, 20, 0.85)'
      },
      xmas_evergreen: {
        cardBg: 'linear-gradient(135deg, rgba(4, 26, 19, 0.96) 0%, rgba(11, 45, 34, 0.94) 100%)',
        borderColor: 'rgba(233, 196, 106, 0.46)',
        accentBar: 'linear-gradient(180deg, #e9c46a 0%, #b08930 100%)',
        badgeBg: 'rgba(233, 196, 106, 0.16)',
        badgeColor: '#f3d98b',
        textColor: '#f4faf7',
        subColor: '#c6e5d9',
        shadow: '0 22px 46px -12px rgba(2, 16, 11, 0.85)'
      },
      xmas_burgundy: {
        cardBg: 'linear-gradient(135deg, rgba(35, 7, 11, 0.96) 0%, rgba(66, 14, 22, 0.94) 100%)',
        borderColor: 'rgba(244, 201, 107, 0.48)',
        accentBar: 'linear-gradient(180deg, #f4c96b 0%, #b88428 100%)',
        badgeBg: 'rgba(244, 201, 107, 0.15)',
        badgeColor: '#fde08d',
        textColor: '#fffaf5',
        subColor: '#f5c6cb',
        shadow: '0 22px 46px -12px rgba(24, 4, 7, 0.85)'
      },
      xmas_snow_ivory: {
        cardBg: 'linear-gradient(135deg, rgba(250, 247, 242, 0.98) 0%, rgba(238, 232, 220, 0.96) 100%)',
        borderColor: 'rgba(20, 48, 38, 0.18)',
        accentBar: 'linear-gradient(180deg, #143026 0%, #b08930 100%)',
        badgeBg: 'rgba(176, 137, 48, 0.12)',
        badgeColor: '#8a5a10',
        textColor: '#12211b',
        subColor: '#475550',
        shadow: '0 20px 40px -12px rgba(18, 33, 27, 0.30)'
      }
    });

    function isLightThemeKey(themeKey) {
      return themeKey === 'clean_light' || themeKey === 'xmas_snow_ivory';
    }

    function resolveEffectiveBroadcastTheme(renderState) {
      const baseTheme = THEME_CONFIGS[(renderState && renderState.theme) || 'royal_gold'] || THEME_CONFIGS.royal_gold;
      if (window.VakyaCastShaderEngine && typeof window.VakyaCastShaderEngine.deriveBroadcastTheme === 'function') {
        return window.VakyaCastShaderEngine.deriveBroadcastTheme(baseTheme, renderState);
      }
      return baseTheme;
    }

    function isEffectiveLightTheme(renderState) {
      if (!renderState) return false;
      if (renderState.themeLinkShader !== false && (renderState.fsBackdropSource || 'shader') !== 'solid' && window.VakyaCastShaderEngine) {
        const palKey = window.VakyaCastShaderEngine.resolvePaletteKey(renderState.fsShaderPreset);
        const pal = window.VakyaCastShaderEngine.PALETTES && window.VakyaCastShaderEngine.PALETTES[palKey];
        if (pal) return Boolean(pal.isLight);
      }
      return isLightThemeKey(renderState.theme);
    }

    const SEASONAL_MOTIF_LIST = [
      { key: 'none', label: 'Off' },
      { key: 'bethlehem_star', label: 'Star' },
      { key: 'xmas_gold_star', label: 'Gold' },
      { key: 'xmas_candle', label: 'Candle' },
      { key: 'xmas_gift', label: 'Gift' },
      { key: 'xmas_tree', label: 'Tree' }
    ];

    function getSeasonalMotifSvg(motifKey, sizePx = 18, color = 'currentColor', useVirtualPx = false) {
      if (!motifKey || motifKey === 'none') return '';
      const baseStyle = 'display:inline-block; vertical-align:middle; flex-shrink:0;';
      let raw = '';
      if (motifKey === 'bethlehem_star') {
        // Crisp 8-point Star of Bethlehem inline SVG (1px architectural broadcast motif — zero emoji)
        raw = `<svg width="${sizePx}" height="${sizePx}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="${baseStyle} color:${color};"><path d="M12 1.5L13.35 9.15L19.5 4.5L14.85 10.65L22.5 12L14.85 13.35L19.5 19.5L13.35 14.85L12 22.5L10.65 14.85L4.5 19.5L9.15 13.35L1.5 12L9.15 10.65L4.5 4.5L10.65 9.15L12 1.5Z" fill="currentColor" fill-opacity="0.92"/></svg>`;
      } else if (motifKey === 'xmas_candle') {
        // Direct fill attributes (zero <style> .cls-* collisions across multiple SVGs on one page)
        raw = `<svg width="${sizePx}" height="${sizePx}" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="${baseStyle}"><rect fill="#f1edd8" height="55.57" width="30.74" x="50.46" y="43.31"/><path fill="#f1e175" d="M47.56,43.34l0,22a2.73,2.73,0,0,0,2.74,2.75h.41a2.74,2.74,0,0,0,2.74-2.74V51.46a2.21,2.21,0,0,1,2.2-2.2h0a2.2,2.2,0,0,1,2.19,2.2v6.59A2.93,2.93,0,0,0,60.73,61h0a2.93,2.93,0,0,0,2.93-2.92V52.19a2.93,2.93,0,0,1,2.93-2.93h0a2.93,2.93,0,0,1,2.92,2.93V65.36a2.93,2.93,0,0,0,2.93,2.93h0a2.93,2.93,0,0,0,2.93-2.93V50.7a1.46,1.46,0,0,1,1.46-1.46h0a1.47,1.47,0,0,1,1.47,1.45l.06,6a2.71,2.71,0,0,0,2.71,2.67h.38a2.7,2.7,0,0,0,2.7-2.7V43.22a5.76,5.76,0,0,0-5.76-5.76H53.45A5.89,5.89,0,0,0,47.56,43.34Z"/><rect fill="#553f07" height="5.85" width="44.39" x="43.5" y="98.94"/><polygon fill="#8b7847" points="81.09 116.5 50.82 116.5 46.2 104.79 85.52 104.79 81.09 116.5"/><rect fill="#553f07" height="5.19" width="1.46" x="64.88" y="34.56"/><path fill="#ea563a" d="M65.83,11.5c0,3.14,7.25,8,7.25,15.34s-7.25,7.39-7.25,7.39-7.24-.09-7.24-7.39S65.83,14.64,65.83,11.5Z"/><path fill="#f1e175" d="M65.62,20.78c0,1.52,3.51,3.89,3.51,7.44a3.52,3.52,0,1,1-7,0C62.1,24.67,65.62,22.3,65.62,20.78Z"/><path fill="#616834" d="M83.37,109.8s1.85-8.52.06-12c0,0,5.48-1.36,5.95-6.08,0,0,6.85.09,10.07-3.51,0,0-3.28,4.89-1.06,12.82,0,0-6.91,2-5.82,6.42A14.85,14.85,0,0,0,83.37,109.8Z"/><rect fill="#909650" height="1.46" transform="translate(-42.63 113.05) rotate(-53.26)" width="26.89" x="77.97" y="98.3"/><path fill="#616834" d="M84.1,108.65S92.2,105.4,94,102c0,0,4.2,3.78,8.37,1.53,0,0,3.76,5.72,8.55,6.37,0,0-5.89,0-11.21,6.31,0,0-5.5-4.64-8.58-1.23A14.87,14.87,0,0,0,84.1,108.65Z"/><rect fill="#909650" height="26.89" transform="translate(-16.17 201.6) rotate(-87.32)" width="1.46" x="96.8" y="95.83"/><circle fill="#ea563a" cx="85.56" cy="106.25" r="4.39"/><circle fill="#ea563a" cx="81.17" cy="112.11" r="4.39"/></svg>`;
      } else if (motifKey === 'xmas_gold_star') {
        raw = `<svg width="${sizePx}" height="${sizePx}" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="${baseStyle}"><polygon fill="#f7edac" points="63.07 10.69 72.91 38.36 99.43 25.75 86.82 52.28 114.49 62.12 86.82 71.96 99.43 98.48 72.91 85.87 63.07 113.54 53.23 85.87 26.71 98.48 39.31 71.96 11.64 62.12 39.31 52.28 26.71 25.75 53.23 38.36 63.07 10.69"/><path fill="#f1e175" d="M99.43,99.23A.74.74,0,0,1,98.9,99L35.1,35.22a.76.76,0,0,1,1.07-1.07L100,98A.74.74,0,0,1,100,99,.73.73,0,0,1,99.43,99.23Z"/><path fill="#f1e175" d="M32.75,32.55a.75.75,0,0,1-.53-.22l-6-6a.76.76,0,1,1,1.07-1.07l6,6a.77.77,0,0,1,0,1.07A.79.79,0,0,1,32.75,32.55Z"/><path fill="#f1e175" d="M114.49,62.87H11.64a.75.75,0,1,1,0-1.5H114.49a.75.75,0,0,1,0,1.5Z"/><path fill="#f1e175" d="M94.15,31.79a.76.76,0,0,1-.53-1.29l5.28-5.28A.75.75,0,1,1,100,26.29l-5.28,5.27A.74.74,0,0,1,94.15,31.79Z"/><path fill="#f1e175" d="M38.92,87a.79.79,0,0,1-.53-.22.77.77,0,0,1,0-1.07L90,34.15A.75.75,0,0,1,91,35.22L39.45,86.8A.77.77,0,0,1,38.92,87Z"/><path fill="#f1e175" d="M26.71,99.23A.75.75,0,0,1,26.17,98L35.1,89a.75.75,0,1,1,1.07,1.06L27.24,99A.74.74,0,0,1,26.71,99.23Z"/><rect fill="#f1e175" height="102.85" width="1.5" x="62.32" y="10.69"/><path fill="#f1e175" d="M63.07,114.29a.74.74,0,0,1-.75-.75V10.69a.75.75,0,0,1,1.5,0V113.54A.75.75,0,0,1,63.07,114.29Z"/><rect fill="#dbc64d" height="6.76" transform="translate(-25.45 62.79) rotate(-45)" width="6.76" x="59.69" y="58.74"/><polygon fill="#f1e175" points="12.69 106.92 14.66 110.52 18.26 112.49 14.66 114.46 12.69 118.06 10.73 114.46 7.13 112.49 10.73 110.52 12.69 106.92"/><polygon fill="#f1e175" points="26.71 70.98 28.67 74.58 32.27 76.55 28.67 78.51 26.71 82.11 24.74 78.51 21.14 76.55 24.74 74.58 26.71 70.98"/><polygon fill="#f1e175" points="78.08 21.83 80.05 25.43 83.65 27.4 80.05 29.36 78.08 32.97 76.11 29.36 72.51 27.4 76.11 25.43 78.08 21.83"/><polygon fill="#f1e175" points="115.31 71.91 117.27 75.51 120.87 77.48 117.27 79.44 115.31 83.04 113.34 79.44 109.74 77.48 113.34 75.51 115.31 71.91"/></svg>`;
      } else if (motifKey === 'xmas_gift') {
        raw = `<svg width="${sizePx}" height="${sizePx}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="${baseStyle}"><g><rect height="34" fill="#7ea82d" width="52" x="6" y="27"/><rect height="4" fill="#729c22" width="52" x="6" y="27"/><rect height="12" fill="#7ea82d" width="58" x="3" y="15"/><rect height="46" fill="#dd4a43" width="12" x="26" y="15"/><path d="M27.658,6.317A6,6,0,0,0,22.292,3H14a6,6,0,0,0,0,12H32Z" fill="#dd4a43"/><path d="M32,15H22a6,6,0,0,1-6-6h0a6,6,0,0,1,6-6h.292a6,6,0,0,1,5.366,3.317Z" fill="#b0342e"/><path d="M36.342,6.317A6,6,0,0,1,41.708,3H50a6,6,0,0,1,0,12H32Z" fill="#dd4a43"/><path d="M32,15H42a6,6,0,0,0,6-6h0a6,6,0,0,0-6-6h-.292a6,6,0,0,0-5.366,3.317Z" fill="#b0342e"/><polygon points="38 36 38 15 26 15 26 37 32 22 38 36" fill="#d13e37"/><polygon points="21 42 17 37 10 39 20 15 32 15 21 42" fill="#dd4a43"/><polygon points="43 42 47 37 54 39 44 15 32 15 43 42" fill="#dd4a43"/><rect height="2" fill="#e66b65" transform="translate(-14.645 35.51) rotate(-68.547)" width="9.642" x="13.91" y="27.5"/><rect height="2" fill="#e66b65" transform="translate(-5.742 33.641) rotate(-68.973)" width="2.143" x="20.544" y="20"/><rect height="9" fill="#95c43b" width="2" x="9" y="49"/><rect height="2" fill="#95c43b" width="2" x="9" y="45"/></g></svg>`;
      } else if (motifKey === 'xmas_tree') {
        // Cropped viewBox="0 0 278 512" (native 0 0 512 512 placed tree only on left half x:0..278)
        raw = `<svg width="${Math.round(sizePx * 0.85)}" height="${sizePx}" viewBox="0 0 278 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="${baseStyle}"><g><path fill="#F3D042" d="M135.539,2.417c1.425-3.223,3.742-3.223,5.161,0l5.48,12.434c1.425,3.223,5.444,5.541,8.939,5.155l13.514-1.473c3.483-0.375,4.653,1.635,2.577,4.472l-8.027,10.967c-2.082,2.837-2.082,7.485,0,10.321l8.027,10.968c2.076,2.836,0.906,4.846-2.577,4.46l-13.514-1.46c-3.495-0.38-7.515,1.944-8.939,5.161l-5.48,12.428c-1.418,3.223-3.736,3.223-5.161,0l-5.486-12.428c-1.419-3.217-5.439-5.541-8.933-5.161l-13.508,1.46c-3.495,0.386-4.666-1.624-2.583-4.46l8.028-10.968c2.077-2.836,2.077-7.484,0-10.321l-8.028-10.967c-2.082-2.837-0.912-4.847,2.583-4.472l13.508,1.473c3.495,0.386,7.515-1.931,8.933-5.155L135.539,2.417z"/><path fill="#9D897E" d="M175.744,497.611c0,7.949-6.434,14.389-14.389,14.389h-46.488c-7.944,0-14.378-6.44-14.378-14.389v-91.298c0-7.949,6.434-14.383,14.378-14.383h46.488c7.955,0,14.389,6.434,14.389,14.383V497.611z"/><path fill="#917D73" d="M175.744,497.611v-91.298l-47.116-14.383h-14.619l-12.687,46.506L141.062,512h20.293C169.31,512,175.744,505.56,175.744,497.611z"/><path fill="#E99114" d="M241.631,325.752c-3.995-5.746-3.277-13.514,1.69-18.427l11.474-11.347c5.137-5.095,5.698-13.201,1.304-18.959l-42.233-55.325c-4.6-6.024-3.73-14.589,1.985-19.574l4.563-3.959c5.861-5.113,6.61-13.949,1.678-19.967l-72.853-88.926c-2.722-3.331-6.809-5.263-11.124-5.263c-4.304,0-8.39,1.932-11.124,5.263l-72.847,88.926c-4.931,6.018-4.189,14.854,1.677,19.967l4.569,3.959c5.716,4.985,6.579,13.551,1.98,19.574l-42.239,55.325c-4.388,5.758-3.826,13.864,1.316,18.959l11.468,11.347c4.961,4.913,5.679,12.681,1.69,18.427L2.575,371.878c-2.668,3.827-3.302,8.71-1.72,13.104c1.593,4.376,5.209,7.72,9.699,8.958l123.741,34.145c2.505,0.682,5.143,0.682,7.654,0l123.729-34.145c4.496-1.237,8.112-4.582,9.699-8.958c1.582-4.394,0.948-9.277-1.708-13.104L241.631,325.752z"/><path fill="#FFFFFF" d="M256.099,277.018l-3.241-4.244L1.628,373.441c-1.841,3.549-2.149,7.726-0.773,11.54c0.525,1.431,1.268,2.753,2.185,3.93l255.993-102.579C259.16,283.078,258.212,279.783,256.099,277.018z"/><path fill="#D8281C" d="M213.867,221.694c-4.6-6.024-3.73-14.589,1.985-19.574l4.563-3.959c5.861-5.113,6.61-13.949,1.678-19.967l-2.613-3.187L44.489,245.119l-24.355,31.9c-4.388,5.758-3.826,13.864,1.316,18.959l11.468,11.347c4.961,4.913,5.679,12.681,1.69,18.427L2.575,371.878c-0.35,0.501-0.67,1.026-0.948,1.564l251.231-100.667L213.867,221.694z"/><path fill="#69AF32" d="M10.555,393.939l123.741,34.145c2.505,0.682,5.143,0.682,7.654,0l123.729-34.145c4.496-1.237,8.112-4.582,9.699-8.958c1.582-4.394,0.948-9.277-1.708-13.104l-32.038-46.126c-3.995-5.746-3.277-13.514,1.69-18.427l11.474-11.347c2.668-2.65,4.092-6.121,4.238-9.646L3.04,388.911C4.917,391.319,7.537,393.106,10.555,393.939z"/><polygon fill="#FFFFFF" points="209.78,163.164 61.781,222.473 44.489,245.119 219.48,175.007"/></g></svg>`;
      }
      if (!raw) return '';
      // Standalone emblem bays (useVirtualPx = true, e.g. 46px LT corner / 24px Title bay) preserve exact logical
      // 1920x1080 virtual-stage pixel mass; inline heading emblems ALWAYS scale proportionally at 1.0em!
      if (window.VakyaCastV2?.motifs?.normalizeMotifSvg) {
        return useVirtualPx
          ? window.VakyaCastV2.motifs.normalizeMotifSvg(raw, motifKey, { virtualPx: sizePx })
          : window.VakyaCastV2.motifs.normalizeMotifSvg(raw, motifKey, { sizeEm: 1.0 });
      }
      return raw;
    }

    const THEME_SHADER_PAIRINGS = {
      royal_gold: { fsShaderPreset: 'holy_cobalt', fsShaderEngine: 'fluted_glass', fsFlutedGlass: 82, fsFlutedPanes: 7, fsTexture: 'none', fsTextureOpacity: 8, fsDimmer: 12 },
      sacred_crimson: { fsShaderPreset: 'crimson_candlelight', fsShaderEngine: 'fluted_glass', fsFlutedGlass: 68, fsFlutedPanes: 12, fsTexture: 'none', fsTextureOpacity: 8, fsDimmer: 12 },
      minimal_glass: { fsShaderPreset: 'arctic_cyan', fsShaderEngine: 'eclipse_aura', fsFlutedGlass: 0, fsFlutedPanes: 12, fsTexture: 'none', fsTextureOpacity: 8, fsDimmer: 10 },
      clean_light: { fsShaderPreset: 'soft_linen_light', fsShaderEngine: 'folded_silk', fsFlutedGlass: 0, fsFlutedPanes: 12, fsTexture: 'soft_linen', fsTextureOpacity: 10, fsDimmer: 6 },
      emerald_sanctuary: { fsShaderPreset: 'emerald_covenant', fsShaderEngine: 'folded_silk', fsFlutedGlass: 24, fsFlutedPanes: 12, fsTexture: 'none', fsTextureOpacity: 8, fsDimmer: 12 },
      pure_minimal: { fsShaderPreset: 'nocturne_mono', fsShaderEngine: 'sanctuary_arch', fsFlutedGlass: 0, fsFlutedPanes: 12, fsTexture: 'none', fsTextureOpacity: 6, fsDimmer: 10 },
      beam_21st: { fsShaderPreset: 'gilded_sanctuary', fsShaderEngine: 'gilded_beams', fsFlutedGlass: 18, fsFlutedPanes: 14, fsTexture: 'none', fsTextureOpacity: 8, fsDimmer: 12 },
      ae_ribbon: { fsShaderPreset: 'violet_glass', fsShaderEngine: 'folded_silk', fsFlutedGlass: 38, fsFlutedPanes: 12, fsTexture: 'none', fsTextureOpacity: 8, fsDimmer: 12 },
      obsidian_hud: { fsShaderPreset: 'violet_glass', fsShaderEngine: 'eclipse_aura', fsFlutedGlass: 0, fsFlutedPanes: 12, fsTexture: 'none', fsTextureOpacity: 8, fsDimmer: 10 },
      swiss_grid: { fsShaderPreset: 'nocturne_mono', fsShaderEngine: 'fluted_glass', fsFlutedGlass: 82, fsFlutedPanes: 16, fsTexture: 'none', fsTextureOpacity: 6, fsDimmer: 12 },
      xmas_bethlehem: { fsShaderPreset: 'bethlehem_midnight', fsShaderEngine: 'starlight_cathedral', fsFlutedGlass: 0, fsFlutedPanes: 12, fsTexture: 'xmas_starfield', fsTextureOpacity: 14, fsDimmer: 10, seasonalMotif: 'bethlehem_star' },
      xmas_evergreen: { fsShaderPreset: 'emerald_covenant', fsShaderEngine: 'gilded_beams', fsFlutedGlass: 28, fsFlutedPanes: 12, fsTexture: 'none', fsTextureOpacity: 8, fsDimmer: 12, seasonalMotif: 'bethlehem_star' },
      xmas_burgundy: { fsShaderPreset: 'crimson_candlelight', fsShaderEngine: 'gilded_beams', fsFlutedGlass: 24, fsFlutedPanes: 12, fsTexture: 'xmas_snow_dust', fsTextureOpacity: 14, fsDimmer: 12, seasonalMotif: 'bethlehem_star' },
      xmas_snow_ivory: { fsShaderPreset: 'soft_linen_light', fsShaderEngine: 'folded_silk', fsFlutedGlass: 0, fsFlutedPanes: 12, fsTexture: 'soft_linen', fsTextureOpacity: 12, fsDimmer: 6, seasonalMotif: 'bethlehem_star' }
    };

    const SEASONAL_PACK_PRESETS = {
      xmas_eve: {
        label: 'Christmas Eve',
        theme: 'xmas_bethlehem',
        fsBackdropSource: 'shader',
        fsShaderPreset: 'bethlehem_midnight',
        fsShaderEngine: 'starlight_cathedral',
        fsFlutedGlass: 0,
        fsTexture: 'xmas_starfield',
        fsTextureOpacity: 14,
        fsDimmer: 10,
        seasonalMotif: 'bethlehem_star'
      },
      xmas_morning: {
        label: 'Christmas Morning',
        theme: 'xmas_evergreen',
        fsBackdropSource: 'shader',
        fsShaderPreset: 'emerald_covenant',
        fsShaderEngine: 'gilded_beams',
        fsFlutedGlass: 28,
        fsTexture: 'none',
        fsTextureOpacity: 8,
        fsDimmer: 12,
        seasonalMotif: 'bethlehem_star'
      },
      xmas_candle: {
        label: 'Candlelight Crimson',
        theme: 'xmas_burgundy',
        fsBackdropSource: 'shader',
        fsShaderPreset: 'crimson_candlelight',
        fsShaderEngine: 'fluted_glass',
        fsFlutedGlass: 70,
        fsTexture: 'xmas_snow_dust',
        fsTextureOpacity: 14,
        fsDimmer: 12,
        seasonalMotif: 'bethlehem_star'
      },
      xmas_ivory: {
        label: 'Silent Night Ivory',
        theme: 'xmas_snow_ivory',
        fsBackdropSource: 'shader',
        fsShaderPreset: 'soft_linen_light',
        fsShaderEngine: 'folded_silk',
        fsFlutedGlass: 0,
        fsTexture: 'soft_linen',
        fsTextureOpacity: 12,
        fsDimmer: 6,
        fsBgBlend: 'normal',
        seasonalMotif: 'bethlehem_star'
      },
      xmas_manger: {
        label: 'Manger Night',
        theme: 'xmas_bethlehem',
        fsBackdropSource: 'media',
        fsCustomBgUrl: '/backgrounds/xmas_empty_manger_sky.mp4',
        fsCustomBgKind: 'video',
        fsBgBlend: 'screen',
        fsShaderPreset: 'bethlehem_midnight',
        fsShaderEngine: 'starlight_cathedral',
        fsFlutedGlass: 0,
        fsTexture: 'xmas_manger_silhouette',
        fsTextureOpacity: 18,
        fsDimmer: 24,
        seasonalMotif: 'xmas_gold_star'
      },
      xmas_nativity: {
        label: 'Nativity Scene',
        theme: 'xmas_burgundy',
        fsBackdropSource: 'media',
        fsCustomBgUrl: '/backgrounds/xmas_manger_loop.webm',
        fsCustomBgKind: 'video',
        fsBgBlend: 'soft-light',
        fsShaderPreset: 'crimson_candlelight',
        fsShaderEngine: 'gilded_beams',
        fsFlutedGlass: 24,
        fsTexture: 'xmas_snow_dust',
        fsTextureOpacity: 10,
        fsDimmer: 26,
        seasonalMotif: 'xmas_candle'
      },
      xmas_wisemen: {
        label: 'Wise Men',
        theme: 'xmas_evergreen',
        fsBackdropSource: 'media',
        fsCustomBgUrl: '/backgrounds/xmas_magi_camels.mp4',
        fsCustomBgKind: 'video',
        fsBgBlend: 'screen',
        fsShaderPreset: 'emerald_covenant',
        fsShaderEngine: 'folded_silk',
        fsFlutedGlass: 24,
        fsTexture: 'fine_grain',
        fsTextureOpacity: 8,
        fsDimmer: 30,
        seasonalMotif: 'xmas_tree'
      }
    };

    // M-09: Authentic Local PC Telugu Unicode Font Catalog (Zero Noto Sans / Noto Serif defaults!)
    const LOCAL_TELUGU_FONT_MAP = {
      ramabhadra: `'Ramabhadra', 'Anek Telugu', sans-serif`,
      kohinoor:   `'Kohinoor Telugu', 'Anek Telugu', sans-serif`,
      anek:       `'Anek Telugu', 'Inter', sans-serif`,
      suranna:    `'Suranna', 'Sree Krushnadevaraya', serif`,
      sree:       `'Sree Krushnadevaraya', 'Suranna', serif`,
      ramaraja:   `'Ramaraja', 'Suranna', serif`,
      mallanna:   `'Mallanna', 'Anek Telugu', sans-serif`,
      mandali:    `'Mandali', 'Anek Telugu', sans-serif`,
      baloo:      `'Baloo Tammudu 2', 'Anek Telugu', sans-serif`,
      hind:       `'Hind Guntur', 'Anek Telugu', sans-serif`,
      ntr:        `'NTR', 'Anek Telugu', sans-serif`,
      ponnala:    `'Ponnala', 'Suranna', serif`,
      gidugu:     `'Gidugu', 'Anek Telugu', sans-serif`,
      tenali:     `'Tenali Ramakrishna', 'Anek Telugu', sans-serif`,
      timmana:    `'Timmana', 'Anek Telugu', sans-serif`,
      dhurjati:   `'Dhurjati', 'Anek Telugu', sans-serif`,
      peddana:    `'Peddana', 'Suranna', serif`,
      // Legacy aliases mapped away from Noto onto authentic Telugu fonts
      sans:       `'Anek Telugu', 'Ramabhadra', sans-serif`,
      serif:      `'Suranna', 'Sree Krushnadevaraya', serif`
    };

    function resolveFontStackByKey(fontKey, fallbackKey = 'ramabhadra') {
      const k = String(fontKey || '').trim().toLowerCase();
      if (LOCAL_TELUGU_FONT_MAP[k]) return LOCAL_TELUGU_FONT_MAP[k];
      if (fontKey && fontKey.length > 1 && !/^(sans|serif)$/i.test(fontKey)) {
        return `'${fontKey}', 'Ramabhadra', 'Anek Telugu', sans-serif`;
      }
      return LOCAL_TELUGU_FONT_MAP[fallbackKey] || LOCAL_TELUGU_FONT_MAP.ramabhadra;
    }

    function resolveBroadcastFontStack(renderState) {
      if (renderState.customFontFamilyName) {
        return `'${renderState.customFontFamilyName}', 'Ramabhadra', 'Anek Telugu', sans-serif`;
      }
      return resolveFontStackByKey(renderState.fontFamily || 'anek', 'anek');
    }

    function resolveEnglishFontStack(renderState) {
      const serifChoices = new Set(['suranna', 'serif', 'sree', 'ramaraja', 'ponnala', 'peddana']);
      if (serifChoices.has(renderState.fontFamily)) {
        return `'Source Serif 4', Georgia, serif`;
      }
      return `'Anek Latin', 'Inter', sans-serif`;
    }

    function styleFullScreenVerseNumbers(html, accentColor) {
      return String(html || '').replace(/\((\d+)\)\s*/g, `<sup class="fs-verse-num" style="color: ${accentColor};">$1</sup>`);
    }

    function getFullScreenBackdropStyle(themeKey, backdropMode, theme) {
      if (backdropMode === 'pure_black') {
        return 'background: #000000;';
      }
      if (backdropMode === 'frosted_glass') {
        if (isLightThemeKey(themeKey)) {
          return 'background: linear-gradient(180deg, rgba(247, 246, 242, 0.90) 0%, rgba(238, 236, 230, 0.94) 100%); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);';
        }
        return 'background: linear-gradient(180deg, rgba(8, 9, 12, 0.82) 0%, rgba(5, 6, 9, 0.90) 100%); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);';
      }
      // Cinema-Grade Deep Matte Sanctuary Surfaces (Zero dated radial spotlight blobs)
      const solidMap = {
        royal_gold: 'background: linear-gradient(180deg, #0d121d 0%, #070a12 100%);',
        sacred_crimson: 'background: linear-gradient(180deg, #24080a 0%, #130405 100%);',
        minimal_glass: 'background: linear-gradient(180deg, #0b1220 0%, #05080f 100%);',
        clean_light: 'background: linear-gradient(180deg, #f8f7f3 0%, #efede7 100%);',
        emerald_sanctuary: 'background: linear-gradient(180deg, #05211a 0%, #02120e 100%);',
        pure_minimal: 'background: linear-gradient(180deg, #10121e 0%, #080910 100%);',
        beam_21st: 'background: linear-gradient(180deg, #14110f 0%, #090807 100%);',
        ae_ribbon: 'background: linear-gradient(180deg, #111026 0%, #080814 100%);',
        obsidian_hud: 'background: linear-gradient(180deg, #130e1c 0%, #09070e 100%);',
        swiss_grid: 'background: linear-gradient(180deg, #0d0d10 0%, #070709 100%);',
        xmas_bethlehem: 'background: linear-gradient(180deg, #0b1530 0%, #050914 100%);',
        xmas_evergreen: 'background: linear-gradient(180deg, #08241b 0%, #03110c 100%);',
        xmas_burgundy: 'background: linear-gradient(180deg, #2b090e 0%, #140406 100%);',
        xmas_snow_ivory: 'background: linear-gradient(180deg, #faf7f2 0%, #ebe4d6 100%);'
      };
      return solidMap[themeKey] || solidMap.royal_gold;
    }

    // Smart Aspect-Ratio Cache for Split-Panel Media Framing (Prevents landscape graphics/maps from ever getting horizontally cropped!)
    const mediaImageAspectCache = new Map();
    function isLandscapeMediaSource(src) {
      const s = String(src || '');
      if (!s) return false;
      if (mediaImageAspectCache.has(s)) {
        return mediaImageAspectCache.get(s) > 1.12;
      }
      if (s.startsWith('data:image/svg+xml')) {
        const decoded = s.includes('%3C') ? decodeURIComponent(s) : s;
        const vb = decoded.match(/viewBox=["']\s*[\d.\-]+\s+[\d.\-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
        if (vb) {
          const ratio = parseFloat(vb[1]) / Math.max(1, parseFloat(vb[2]));
          mediaImageAspectCache.set(s, ratio);
          return ratio > 1.12;
        }
      }
      // Probe raster image asynchronously once and refresh stage if landscape
      try {
        const probe = new Image();
        probe.onload = () => {
          const ratio = (probe.naturalWidth || 1) / Math.max(1, probe.naturalHeight || 1);
          const prev = mediaImageAspectCache.get(s);
          mediaImageAspectCache.set(s, ratio);
          if (prev === undefined && ratio > 1.12 && state.mediaImageSrc === s) {
            renderStagePreview();
          }
        };
        probe.src = s;
      } catch (e) {}
      return false;
    }

    function buildSermonMediaOverlayMarkup(renderState, isFullOverlay = false) {
      const theme = resolveEffectiveBroadcastTheme(renderState);
      const fontStack = resolveBroadcastFontStack(renderState);
      const isStagedGhost = !isFullOverlay && !renderState.mediaIsLive && Boolean(renderState.mediaStagedPreview) && document.body.dataset.workspace === 'media';
      const visClass = (renderState.mediaIsLive || isStagedGhost) ? 'media-visible' : 'media-hidden';
      const layout = renderState.mediaLayout || 'split_right_full';
      const fitMode = renderState.mediaFitMode || 'smart';
      const focalPos = renderState.mediaFocalPos || 'top';
      const splitW = Math.max(26, Math.min(44, parseInt(renderState.mediaSplitWidth, 10) || 34));
      const showCaption = renderState.mediaShowCaption !== undefined ? Boolean(renderState.mediaShowCaption) : true;
      const titleText = (renderState.mediaTitle || '').trim();
      const subtitleText = (renderState.mediaSubtitle || '').trim();
      const hasCaption = showCaption && (titleText || subtitleText);

      const objPosStyle = focalPos === 'top' ? 'center top' : focalPos === 'bottom' ? 'center bottom' : 'center center';
      const stagedBadgeMarkup = isStagedGhost ? `
        <div class="vc-media-staged-badge absolute top-6 left-6 z-30 px-5 py-2 rounded-xl bg-black/85 text-zinc-200 text-[24px] font-semibold uppercase tracking-wider border border-white/15">
          STAGED PREVIEW • OFF AIR
        </div>
      ` : '';

      const mediaType = renderState.mediaType || 'picture';
      const zoomPct = Math.max(100, Math.min(160, parseInt(renderState.mediaZoom, 10) || 100));
      const zoomTransform = zoomPct > 100 ? `transform: scale(${(zoomPct / 100).toFixed(2)}); transform-origin: ${objPosStyle};` : '';
      const isLightTheme = isEffectiveLightTheme(renderState);
      const matteBg = getFullScreenBackdropStyle(renderState.theme, 'theme_solid', theme);
      const hairlineColor = isLightTheme ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.16)';
      const enFontStack = resolveEnglishFontStack(renderState);

      // =========================================================================
      // MODE 0: PLAYABLE MESSAGE TITLE BLOCK (Opening → Hold → Closure)
      // Reuses THEME_CONFIGS (Classic + Christmas Pack), Shaders, Textures & Star Motif
      // =========================================================================
      if (mediaType === 'title') {
        const fmt = renderState.titleFormat || 'lt_cinematic';
        const isBumper = fmt === 'full_bumper';
        const isCard = fmt === 'center_card';
        const isRibbon = fmt === 'lt_split_ribbon';
        const seriesTxt = (renderState.titleSeries || '').trim();
        const mainTitleTxt = (renderState.titleText || '').trim() || 'Sunday Message Title';
        const subTitleTxt = (renderState.titleSubtitle || '').trim();
        const scripTxt = (renderState.titleScripture || '').trim();
        const speakerTxt = (renderState.titleSpeaker || '').trim();
        const roleTxt = (renderState.titleRole || '').trim();
        const hasSpeaker = Boolean(speakerTxt || roleTxt);
        const titleScale = Math.max(0.80, Math.min(1.25, (parseInt(renderState.titleScalePercent, 10) || 100) / 100));
        const posKey = renderState.titlePosition || 'bottom-left';
        const anchorCls = posKey === 'bottom-center'
          ? 'bottom-[7%] left-1/2 -translate-x-1/2 items-center text-center'
          : (posKey === 'top-left' ? 'top-[7%] left-[5%] items-start text-left' : 'bottom-[7%] left-[5%] items-start text-left');
        const isCenterAlign = isBumper || isCard || posKey === 'bottom-center';
        const activeStar = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none')
          ? getSeasonalMotifSvg(renderState.seasonalMotif, isBumper ? 28 : 18, theme.badgeColor)
          : '';
        const titlePhase = renderState.titlePhase || 'idle';
        const isTitlePreview = Boolean(renderState._mtPreviewActive);
        const mtVisible = renderState.mediaIsLive || isTitlePreview || isStagedGhost;
        const mtVisCls = mtVisible ? 'mt-visible' : 'mt-hidden';

        // Content/appearance signature so persistent DOM updates cleanly without shader blink
        const mtKey = [
          fmt, seriesTxt, mainTitleTxt, subTitleTxt, scripTxt, speakerTxt, roleTxt,
          renderState.theme, renderState.themeLinkShader, renderState.seasonalMotif, posKey, renderState.titleScalePercent,
          renderState.fsBackdropSource, renderState.fsShaderPreset, renderState.fsTexture, renderState.fsBgBlend, renderState.fsCustomBgUrl
        ].join('|');

        // Adaptive typography honoring Telugu zero-clip (>= 1.40 line-height, 0.24em pad)
        const tLen = mainTitleTxt.length;
        const bumperTitleCqi = tLen > 54 ? '3.4cqi' : (tLen > 30 ? '4.3cqi' : '5.2cqi');
        const ltTitleCqi = tLen > 54 ? '2.2cqi' : (tLen > 30 ? '2.7cqi' : '3.2cqi');
        const cardTitleCqi = tLen > 54 ? '2.7cqi' : (tLen > 30 ? '3.4cqi' : '4.0cqi');
        const effTitleColor = theme.textColor;
        const effSubColor = isLightTheme ? '#334155' : 'rgba(241, 245, 249, 0.88)';
        const effMutedColor = isLightTheme ? '#475569' : 'rgba(226, 232, 240, 0.72)';
        const effHeaderBg = isLightTheme ? 'rgba(15, 23, 42, 0.05)' : 'rgba(0, 0, 0, 0.34)';
        const effBorder = isLightTheme ? 'rgba(15, 23, 42, 0.16)' : theme.borderColor;
        const effHairline = isLightTheme ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.16)';

        const titleBadgeGhost = (!isFullOverlay && !renderState.mediaIsLive && !isTitlePreview && isStagedGhost) ? `
          <div class="absolute ${isBumper || isCard ? 'top-6 left-6' : '-top-14 left-0'} z-30 px-5 py-2 rounded-xl bg-black/85 text-zinc-200 text-[24px] font-semibold uppercase tracking-wider border border-white/15 whitespace-nowrap">
            TITLE STAGED • OFF AIR
          </div>
        ` : '';
        const mtOriginV = posKey.includes('top') ? 'top' : 'bottom';
        const mtOriginH = posKey.includes('right') ? 'right' : (posKey.includes('center') ? 'center' : 'left');
        const mtTransformOrigin = `${mtOriginV} ${mtOriginH}`;

        const isXmasTheme = /^xmas_/.test(renderState.theme || '');
        const topFilletGrad = `linear-gradient(90deg, ${theme.badgeColor} 0%, ${theme.badgeColor}99 42%, transparent 100%)`;
        const centerFilletGrad = `linear-gradient(90deg, transparent 0%, ${theme.badgeColor}cc 50%, transparent 100%)`;

        if (isBumper) {
          // Format 4: FULL-SCREEN TITLE BUMPER (ProPresenter 5-Plane WebGL Shader + Architectural Corner Frame)
          const fsSrc = renderState.fsBackdropSource || 'shader';
          const shPreset = resolveShaderPresetObj(renderState.fsShaderPreset);
          const isBumperLight = (fsSrc === 'shader' && shPreset.isLight) || (fsSrc === 'solid' && isLightTheme && renderState.fsBackdrop !== 'pure_black');
          const bgStyle = fsSrc === 'solid'
            ? getFullScreenBackdropStyle(renderState.theme, renderState.fsBackdrop || 'theme_solid', theme)
            : `background: ${shPreset.cssFallback};`;
          const bText = isBumperLight ? '#0f172a' : (shPreset.textColor || '#f8fafc');
          const bAccent = isBumperLight ? '#8a5a10' : (shPreset.refAccent || theme.badgeColor);
          const bSub = isBumperLight ? '#334155' : 'rgba(241, 245, 249, 0.90)';
          const bHair = isBumperLight ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255, 255, 255, 0.20)';
          const bumperBackdropHtml = buildSanctuaryBackdropLayerMarkup(renderState, isBumperLight);
          const bumperStar = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none')
            ? getSeasonalMotifSvg(renderState.seasonalMotif, 28, bAccent)
            : '';

          return `
            <div
              class="mt-overlay-wrapper fs-wrapper ${mtVisCls} mt-align-center absolute inset-0 z-30 flex flex-col items-center justify-center text-center"
              data-mt-root="1"
              data-mt-format="full_bumper"
              data-mt-key="${escapeHtml(mtKey)}"
              data-mt-phase="${escapeHtml(titlePhase)}"
              style="${bgStyle} container-type: inline-size; padding: 5.5% 7%; font-family: ${fontStack};"
            >
              ${bumperBackdropHtml}
              <!-- Precision Architectural Outer Sanctuary Frame (Subtle 1px Broadcast Framing) -->
              <div class="pointer-events-none absolute inset-[3.4%] z-10" style="border: 1px solid ${isBumperLight ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.09)'};">
                <div style="position:absolute; top:-1px; left:-1px; width:2.4cqi; height:2.4cqi; border-top: 2px solid ${bAccent}; border-left: 2px solid ${bAccent}; opacity: 0.78;"></div>
                <div style="position:absolute; top:-1px; right:-1px; width:2.4cqi; height:2.4cqi; border-top: 2px solid ${bAccent}; border-right: 2px solid ${bAccent}; opacity: 0.78;"></div>
                <div style="position:absolute; bottom:-1px; left:-1px; width:2.4cqi; height:2.4cqi; border-bottom: 2px solid ${bAccent}; border-left: 2px solid ${bAccent}; opacity: 0.78;"></div>
                <div style="position:absolute; bottom:-1px; right:-1px; width:2.4cqi; height:2.4cqi; border-bottom: 2px solid ${bAccent}; border-right: 2px solid ${bAccent}; opacity: 0.78;"></div>
              </div>
              ${titleBadgeGhost}
              <div class="relative z-10 w-full max-w-[84%] flex flex-col items-center text-center" style="transform: scale(${titleScale}); gap: 1.5cqi;">
                ${bumperStar ? `<div class="mt-eyebrow" style="opacity: 0.92; margin-bottom: -0.2cqi;">${bumperStar}</div>` : ''}
                <div class="mt-title mt-node-text" style="color: ${bText}; font-size: ${bumperTitleCqi}; font-weight: 800; line-height: 1.42; letter-spacing: 0; max-width: 92%; text-wrap: balance; text-shadow: ${isBumperLight ? 'none' : '0 2px 16px rgba(0,0,0,0.88), 0 0 28px rgba(255,255,255,0.16)'};">
                  ${escapeHtml(mainTitleTxt)}
                </div>
                <div class="mt-divider w-full max-w-[34cqi]" style="height: 1px; background: linear-gradient(90deg, transparent 0%, ${bAccent} 50%, transparent 100%);"></div>
                ${subTitleTxt ? `
                  <div class="mt-subtitle mt-node-text" style="color: ${bSub}; font-size: 2.05cqi; font-weight: 500; line-height: 1.38; font-family: ${enFontStack};">
                    ${escapeHtml(subTitleTxt)}
                  </div>
                ` : ''}
                ${(seriesTxt || scripTxt || hasSpeaker) ? `
                  <div class="mt-speaker mt-node-text flex flex-wrap items-center justify-center gap-x-4 gap-y-1" style="margin-top: 0.8cqi; font-family: ${enFontStack};">
                    ${seriesTxt ? `<span style="color: ${bAccent}; font-size: 1.35cqi; font-weight: 600; line-height: 1.38;">${escapeHtml(seriesTxt)}</span>` : ''}
                    ${(seriesTxt && (scripTxt || hasSpeaker)) ? `<span style="color: ${bSub}; opacity: 0.4;">·</span>` : ''}
                    ${scripTxt ? `<span class="mt-scripture" style="color: ${bAccent}; font-size: 1.45cqi; font-weight: 700; line-height: 1.40; font-family: ${fontStack};">${escapeHtml(scripTxt)}</span>` : ''}
                    ${(scripTxt && hasSpeaker) ? `<span style="color: ${bSub}; opacity: 0.4;">·</span>` : ''}
                    ${speakerTxt ? `<span style="color: ${bText}; font-size: 1.45cqi; font-weight: 700; line-height: 1.36;">${escapeHtml(speakerTxt)}${roleTxt ? `, <span style="font-weight: 500; opacity: 0.80;">${escapeHtml(roleTxt)}</span>` : ''}</span>` : ''}
                  </div>
                ` : ''}
              </div>
            </div>
          `;
        }

        if (isCard) {
          // Format 3: ARCHITECTURAL SANCTUARY TITLE PLAQUE (Zero Floating Yellow Dash — Framed Glass Elevation + Live Backdrop)
          const cardStar = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none')
            ? getSeasonalMotifSvg(renderState.seasonalMotif, 24, theme.badgeColor)
            : '';
          const mtCardDynBg = buildCardBackdropLayerIfDynamic(renderState, isLightTheme);
          return `
            <div
              class="mt-overlay-wrapper ${mtVisCls} mt-align-center absolute inset-0 z-30 flex items-center justify-center"
              data-mt-root="1"
              data-mt-format="center_card"
              data-mt-key="${escapeHtml(mtKey)}"
              data-mt-phase="${escapeHtml(titlePhase)}"
              style="background: radial-gradient(ellipse at center, rgba(4,6,12,0.52) 0%, rgba(2,4,10,0.72) 100%); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); container-type: inline-size; padding: 5%; font-family: ${fontStack};"
            >
              ${titleBadgeGhost}
              <div
                class="mt-card lt-broadcast-plate ${isLightTheme ? 'fs-theme-light' : ''} relative flex flex-col items-center text-center"
                style="width: fit-content; min-width: 52%; max-width: 78%; background: ${theme.cardBg}; border: 1px solid ${effBorder}; border-radius: 10px; padding: 3.4cqi 4.8cqi; gap: 1.1cqi; transform: scale(${titleScale}); overflow: visible;"
              >
                ${mtCardDynBg}
                <div class="lt-top-fillet relative z-10" style="background: ${centerFilletGrad}; border-top-left-radius: 10px; border-top-right-radius: 10px;"></div>
                <div class="mt-inner-frame" style="border: 1px solid ${isLightTheme ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)'}; border-radius: 5px;"></div>
                ${cardStar ? `<div class="mt-eyebrow relative z-10" style="opacity: 0.92;">${cardStar}</div>` : ''}
                <div class="mt-title mt-node-text relative z-10" style="color: ${effTitleColor}; font-size: ${cardTitleCqi}; font-weight: 800; line-height: 1.42; letter-spacing: 0; text-wrap: balance;">
                  ${escapeHtml(mainTitleTxt)}
                </div>
                ${subTitleTxt ? `
                  <div class="mt-subtitle mt-node-text relative z-10" style="color: ${effSubColor}; font-size: 1.65cqi; font-weight: 500; line-height: 1.38; font-family: ${enFontStack};">
                    ${escapeHtml(subTitleTxt)}
                  </div>
                ` : ''}
                ${(seriesTxt || scripTxt || hasSpeaker) ? `
                  <div class="mt-divider relative z-10 w-full max-w-[68%]" style="height: 1px; background: ${effHairline}; margin-top: 0.3cqi;"></div>
                  <div class="relative z-10 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1">
                    ${seriesTxt ? `<span style="color: ${theme.badgeColor}; font-size: 1.22cqi; font-weight: 600; font-family: ${enFontStack};">${escapeHtml(seriesTxt)}</span>` : ''}
                    ${(seriesTxt && (scripTxt || hasSpeaker)) ? `<span style="color: ${effMutedColor}; opacity: 0.45;">·</span>` : ''}
                    ${scripTxt ? `<span class="mt-scripture mt-node-text" style="color: ${theme.badgeColor}; font-size: 1.30cqi; font-weight: 700; line-height: 1.40;">${escapeHtml(scripTxt)}</span>` : ''}
                    ${(scripTxt && hasSpeaker) ? `<span style="color: ${effMutedColor}; opacity: 0.45;">·</span>` : ''}
                    ${hasSpeaker ? `
                      <span class="mt-speaker mt-node-text inline-flex items-baseline gap-1.5" style="font-family: ${enFontStack}; line-height: 1.36;">
                        ${speakerTxt ? `<span style="color: ${effTitleColor}; font-size: 1.32cqi; font-weight: 700;">${escapeHtml(speakerTxt)}</span>` : ''}
                        ${roleTxt ? `<span style="color: ${effMutedColor}; font-size: 1.08cqi; font-weight: 500;">${escapeHtml(roleTxt)}</span>` : ''}
                      </span>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            </div>
          `;
        }

        if (isRibbon) {
          // Format 2: EDITORIAL SPLIT RIBBON (Genuinely Distinct Dual-Plate Horizontal Broadcast Band — True 1080p Parity + Live Backdrop)
          const ribbonRightPrimary = scripTxt || speakerTxt || subTitleTxt || seriesTxt;
          const ribbonRightSecondary = scripTxt ? (speakerTxt || subTitleTxt) : (speakerTxt ? roleTxt : seriesTxt);
          const ribbonStar = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none')
            ? getSeasonalMotifSvg(renderState.seasonalMotif, 24, theme.badgeColor)
            : '';
          const mtRibbonDynBg = buildCardBackdropLayerIfDynamic(renderState, isLightTheme);
          const rTitlePx = tLen > 42 ? '32px' : '38px';
          const rSubPx = '20px';
          const rSecPx = '16px';
          const rPadY = '18px';
          const rPadX = '30px';
          return `
            <div
              class="mt-overlay-wrapper ${mtVisCls} ${isCenterAlign ? 'mt-align-center' : ''} absolute ${anchorCls} z-30"
              data-mt-root="1"
              data-mt-format="lt_split_ribbon"
              data-mt-key="${escapeHtml(mtKey)}"
              data-mt-phase="${escapeHtml(titlePhase)}"
              style="width: fit-content; max-width: 86%; font-family: ${fontStack};"
            >
              ${titleBadgeGhost}
              <div
                class="mt-card lt-broadcast-plate ${isLightTheme ? 'fs-theme-light' : ''} relative inline-flex flex-row items-stretch"
                style="background: ${theme.cardBg}; border: 1px solid ${effBorder}; border-radius: 6px; transform: scale(${titleScale}); transform-origin: ${mtTransformOrigin}; overflow: visible;"
              >
                ${mtRibbonDynBg}
                <div class="lt-top-fillet relative z-10" style="background: ${topFilletGrad}; border-top-left-radius: 6px; border-top-right-radius: 6px;"></div>
                ${ribbonStar ? `
                  <div class="relative z-10 flex items-center justify-center shrink-0" style="padding: 0 22px; background: ${effHeaderBg}; border-right: 1px solid ${effHairline}; border-top-left-radius: 6px; border-bottom-left-radius: 6px;">
                    ${ribbonStar}
                  </div>
                ` : ''}
                <div class="relative z-10 flex flex-col justify-center shrink-0" style="padding: ${rPadY} ${rPadX}; gap: 2px;">
                  <div class="mt-title mt-node-text whitespace-nowrap" style="color: ${effTitleColor}; font-size: ${rTitlePx}; font-weight: 800; line-height: 1.40; letter-spacing: 0;">
                    ${escapeHtml(mainTitleTxt)}
                  </div>
                  ${(seriesTxt && ribbonRightPrimary !== seriesTxt) ? `
                    <div class="mt-eyebrow" style="color: ${theme.badgeColor}; font-size: ${rSecPx}; font-weight: 600; font-family: ${enFontStack}; opacity: 0.92;">
                      ${escapeHtml(seriesTxt)}
                    </div>
                  ` : ''}
                </div>
                ${ribbonRightPrimary ? `
                  <div class="relative z-10 flex flex-col justify-center shrink-0" style="background: ${effHeaderBg}; border-left: 1px solid ${effHairline}; padding: ${rPadY} ${rPadX}; gap: 3px; border-top-right-radius: 6px; border-bottom-right-radius: 6px;">
                    <div class="mt-subtitle mt-node-text whitespace-nowrap" style="color: ${theme.badgeColor}; font-size: ${rSubPx}; font-weight: 700; line-height: 1.38; font-family: ${enFontStack};">
                      ${escapeHtml(ribbonRightPrimary)}
                    </div>
                    ${ribbonRightSecondary ? `
                      <div class="mt-speaker mt-node-text whitespace-nowrap" style="color: ${effSubColor}; font-size: ${rSecPx}; font-weight: 500; line-height: 1.35; font-family: ${enFontStack}; opacity: 0.85;">
                        ${escapeHtml(ribbonRightSecondary)}
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            </div>
          `;
        }

        // Format 1 (Default): ARCHITECTURAL BROADCAST LOWER-THIRD (`lt_cinematic`) — True 1080p Parity + Live Backdrop
        const ltTitleStar = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none')
          ? getSeasonalMotifSvg(renderState.seasonalMotif, 28, theme.badgeColor, true)
          : '';
        const mtLtDynBg = buildCardBackdropLayerIfDynamic(renderState, isLightTheme);
        return `
          <div
            class="mt-overlay-wrapper ${mtVisCls} ${isCenterAlign ? 'mt-align-center' : ''} absolute ${anchorCls} z-30"
            data-mt-root="1"
            data-mt-format="lt_cinematic"
            data-mt-key="${escapeHtml(mtKey)}"
            data-mt-phase="${escapeHtml(titlePhase)}"
            style="width: fit-content; max-width: 76%; font-family: ${fontStack};"
          >
            ${titleBadgeGhost}
            <div
              class="mt-card lt-broadcast-plate ${isLightTheme ? 'fs-theme-light' : ''} relative inline-flex items-stretch"
              style="background: ${theme.cardBg}; border: 1px solid ${effBorder}; border-radius: 6px; transform: scale(${titleScale}); transform-origin: ${mtTransformOrigin}; overflow: visible;"
            >
              ${mtLtDynBg}
              <div class="lt-top-fillet relative z-10" style="background: ${topFilletGrad}; border-top-left-radius: 6px; border-top-right-radius: 6px;"></div>
              ${ltTitleStar ? `
                <div class="relative z-10 flex items-center justify-center shrink-0" style="padding: 0 24px; background: ${effHeaderBg}; border-right: 1px solid ${effHairline}; border-top-left-radius: 6px; border-bottom-left-radius: 6px;">
                  ${ltTitleStar}
                </div>
              ` : ''}
              <div class="relative z-10 flex flex-col ${isCenterAlign ? 'items-center text-center' : 'items-start text-left'}" style="padding: 20px 36px 20px 30px; gap: 5px;">
                <div class="mt-title mt-node-text" style="color: ${effTitleColor}; font-size: ${tLen > 42 ? '34px' : '44px'}; font-weight: 800; line-height: 1.40; letter-spacing: 0;">
                  ${escapeHtml(mainTitleTxt)}
                </div>
                ${subTitleTxt ? `
                  <div class="mt-subtitle mt-node-text" style="color: ${effSubColor}; font-size: 22px; font-weight: 500; line-height: 1.38; font-family: ${enFontStack};">
                    ${escapeHtml(subTitleTxt)}
                  </div>
                ` : ''}
                ${(seriesTxt || scripTxt || hasSpeaker) ? `
                  <div class="mt-divider w-full" style="height: 1px; background: ${effHairline}; margin: 6px 0 4px 0;"></div>
                  <div class="w-full flex flex-wrap items-baseline ${isCenterAlign ? 'justify-center' : 'justify-between'} gap-x-6 gap-y-1">
                    <span class="mt-scripture mt-node-text inline-flex flex-wrap items-baseline gap-x-2.5" style="color: ${theme.badgeColor}; font-size: 18px; font-weight: 700; line-height: 1.40;">
                      ${seriesTxt ? `<span style="font-family: ${enFontStack}; font-weight: 600; opacity: 0.92;">${escapeHtml(seriesTxt)}</span>` : ''}
                      ${(seriesTxt && scripTxt) ? `<span style="color: ${effMutedColor}; opacity: 0.45;">—</span>` : ''}
                      ${scripTxt ? `<span>${escapeHtml(scripTxt)}</span>` : ''}
                    </span>
                    ${hasSpeaker ? `
                      <span class="mt-speaker mt-node-text inline-flex items-baseline gap-2" style="font-family: ${enFontStack}; line-height: 1.35;">
                        ${speakerTxt ? `<span style="color: ${effTitleColor}; font-size: 18px; font-weight: 700;">${escapeHtml(speakerTxt)}</span>` : ''}
                        ${roleTxt ? `<span style="color: ${effMutedColor}; font-size: 15px; font-weight: 500;">${escapeHtml(roleTxt)}</span>` : ''}
                      </span>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        `;
      }

      // =========================================================================
      // MODE A: SERMON QUOTE & SERMON POINT BROADCAST CARDS (Live Global WebGL Canvas)
      // =========================================================================
      if (mediaType === 'quote' || mediaType === 'point') {
        const isFullCard = layout === 'full_screen_media' || layout === 'center_spotlight';
        const isLeft = layout === 'split_left_full' || layout === 'slide_left';
        const animCls = isFullCard ? 'media-anim-center' : (isLeft ? 'media-anim-split-left' : 'media-anim-split-right');
        const useLiveCardShader = (renderState.fsBackdropSource || 'shader') !== 'solid';
        const cardShaderPreset = resolveShaderPresetObj(renderState.fsShaderPreset);
        const isCardLight = useLiveCardShader ? Boolean(cardShaderPreset.isLight) : isLightTheme;
        const seamGlow = isCardLight ? 'rgba(15, 23, 42, 0.14)' : `${theme.badgeColor}55`;
        const boxPosStyle = isFullCard
          ? 'inset: 0; width: 100%;'
          : (isLeft
              ? `top: 0; bottom: 0; left: 0; width: ${Math.max(splitW, 40)}%; border-right: 1px solid ${seamGlow}; box-shadow: 4px 0 16px rgba(0,0,0,0.55), 24px 0 64px rgba(0,0,0,0.80);`
              : `top: 0; bottom: 0; right: 0; width: ${Math.max(splitW, 40)}%; border-left: 1px solid ${seamGlow}; box-shadow: -4px 0 16px rgba(0,0,0,0.55), -24px 0 64px rgba(0,0,0,0.80);`);

        const quoteText = (renderState.mediaQuoteText || '').trim() || 'Expect great things from God; attempt great things for God.';
        const pointBadge = (renderState.mediaPointLabel || 'Point 1').trim();
        const qLen = quoteText.length;
        const quoteCqi = isFullCard
          ? (qLen > 140 ? '3.1cqi' : qLen > 80 ? '3.9cqi' : '4.8cqi')
          : (qLen > 140 ? '4.8cqi' : qLen > 80 ? '5.8cqi' : '6.8cqi');
        const authorCqi = isFullCard ? '2.5cqi' : '4.6cqi';
        const subCqi = isFullCard ? '1.8cqi' : '3.4cqi';
        const cardBackdropHtml = useLiveCardShader
          ? buildSanctuaryBackdropLayerMarkup(renderState, isCardLight)
          : `<div class="fs-backdrop-layer" data-bg-key="solid|${escapeHtml(renderState.theme)}"><div class="pointer-events-none absolute inset-0" style="background: ${isCardLight ? `radial-gradient(ellipse 80% 60% at ${isLeft ? '18%' : '82%'} 14%, rgba(176,137,48,0.12), transparent 65%)` : `radial-gradient(ellipse 85% 58% at ${isLeft ? '20%' : '80%'} 12%, ${theme.badgeColor}22, transparent 62%)`};"></div>${!isCardLight ? '<div class="fs-grain-layer"></div>' : ''}</div>`;
        const cardHairline = isCardLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.18)';
        const cardTextCol = isCardLight ? '#0f172a' : (useLiveCardShader ? (cardShaderPreset.textColor || '#f8fafc') : theme.textColor);
        const cardAccentCol = isCardLight ? '#854d0e' : (useLiveCardShader ? (cardShaderPreset.refAccent || theme.badgeColor) : theme.badgeColor);
        const cardSubCol = isCardLight ? '#334155' : 'rgba(241,245,249,0.90)';
        const cardTextShadow = isCardLight ? '' : 'text-shadow: 0 2px 16px rgba(0, 0, 0, 0.88), 0 0 24px rgba(255, 255, 255, 0.14);';
        const cardStar = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none')
          ? getSeasonalMotifSvg(renderState.seasonalMotif, isFullCard ? 26 : 22, cardAccentCol)
          : '';
        const mediaContentKey = [
          mediaType, layout, splitW, isStagedGhost ? '1' : '0', quoteText, pointBadge, titleText, subtitleText,
          renderState.theme, renderState.themeLinkShader, renderState.fsShaderPreset, renderState.fsBackdropSource,
          renderState.seasonalMotif, renderState.fontFamily, renderState.fontWeight
        ].join('|');

        return `
          <div
            class="media-overlay-wrapper ${visClass} ${animCls} ${isCardLight ? 'fs-theme-light' : ''} absolute z-20 overflow-hidden pointer-events-none flex flex-col justify-center ${isFullCard ? 'items-center text-center' : 'items-start text-left'} ${isStagedGhost ? 'opacity-95' : ''}"
            data-media-root="1"
            style="${boxPosStyle} ${useLiveCardShader ? `background: ${cardShaderPreset.cssFallback};` : matteBg} container-type: inline-size; padding: ${isFullCard ? '6% 7%' : '6% 7.5%'}; font-family: ${fontStack}; ${cardTextShadow}"
          >
            ${cardBackdropHtml}
            ${stagedBadgeMarkup}
            <div class="media-card-inner relative z-10 w-full flex flex-col ${isFullCard ? 'items-center text-center max-w-[1460px]' : 'items-start text-left'}" data-media-content-key="${escapeHtml(mediaContentKey)}" style="gap: ${isFullCard ? '2.2cqi' : '3.6cqi'};">
              ${mediaType === 'point' ? `
                <div class="inline-flex items-center gap-2.5" style="color: ${cardAccentCol}; font-size: ${isFullCard ? '2.2cqi' : '4.1cqi'}; font-weight: 800; font-family: ${enFontStack}; font-variant-numeric: tabular-nums;">
                  ${cardStar}<span>${escapeHtml(pointBadge)}</span>
                </div>
                <div style="width: 100%; height: 1px; background: linear-gradient(90deg, ${cardAccentCol}99 0%, ${cardHairline} 45%, transparent 100%);"></div>
                <div style="color: ${cardTextCol}; font-size: ${isFullCard ? '4.6cqi' : '7.2cqi'}; font-weight: 800; line-height: 1.42; letter-spacing: 0; padding: 0.2em 0; text-wrap: balance;">
                  ${escapeHtml(titleText || 'Main Sermon Point')}
                </div>
                ${subtitleText ? `
                  <div style="color: ${cardSubCol}; font-size: ${isFullCard ? '2.3cqi' : '4.2cqi'}; font-weight: 500; line-height: 1.50; letter-spacing: 0; padding: 0.15em 0; text-wrap: pretty;">
                    ${escapeHtml(subtitleText)}
                  </div>
                ` : ''}
              ` : `
                <div class="inline-flex items-center gap-3">
                  <div style="color: ${cardAccentCol}; font-size: ${isFullCard ? '5.2cqi' : '8.5cqi'}; line-height: 0.7; font-family: Georgia, serif; opacity: 0.88;">“</div>
                  ${cardStar}
                </div>
                <div class="vc-hung-quote" style="color: ${cardTextCol}; font-size: ${quoteCqi}; font-weight: 700; line-height: 1.48; letter-spacing: 0; padding: 0.18em 0; text-wrap: pretty;">
                  ${escapeHtml(quoteText)}
                </div>
                <div style="width: ${isFullCard ? '16cqi' : '32cqi'}; height: 1px; background: linear-gradient(90deg, ${cardAccentCol}99 0%, ${cardHairline} 100%);"></div>
                ${titleText ? `
                  <div style="color: ${cardAccentCol}; font-size: ${authorCqi}; font-weight: 800; line-height: 1.38; padding: 0.1em 0;">
                    ${escapeHtml(titleText)}
                  </div>
                ` : ''}
                ${subtitleText ? `
                  <div style="color: ${cardSubCol}; font-size: ${subCqi}; font-weight: 600; font-family: ${enFontStack}; font-variant-numeric: tabular-nums;">
                    ${escapeHtml(subtitleText)}
                  </div>
                ` : ''}
              `}
            </div>
          </div>
        `;
      }

      // =========================================================================
      // MODE B: FULL-SCREEN 100% TV PICTURE / BIBLE MAP (Fluid cqi Captions + Zoom)
      // =========================================================================
      if (layout === 'full_screen_media' || mediaType === 'map') {
        const useUncropped = mediaType === 'map' || fitMode === 'contain_blur';
        const fullImgMarkup = useUncropped ? `
          <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="" class="media-contain-blur-bg" />
          <div class="relative z-10 w-full h-full flex items-center justify-center ${hasCaption ? 'pb-[9%]' : ''} p-[3%] overflow-hidden">
            <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="${escapeHtml(titleText)}" class="max-w-full max-h-full object-contain rounded-lg shadow-[0_24px_60px_rgba(0,0,0,0.85)]" style="${zoomTransform}" />
          </div>
        ` : `
          <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="${escapeHtml(titleText)}" class="w-full h-full object-cover" style="object-position: ${objPosStyle}; ${zoomTransform}" />
        `;

        return `
          <div
            class="media-overlay-wrapper ${visClass} media-anim-center absolute inset-0 w-full h-full z-20 pointer-events-none overflow-hidden bg-[#07090e] ${isStagedGhost ? 'opacity-95' : ''}"
            style="container-type: inline-size; font-family: ${fontStack};"
          >
            ${stagedBadgeMarkup}
            <div class="relative w-full h-full overflow-hidden">
              ${fullImgMarkup}
              ${hasCaption ? `
                <div class="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center text-center" style="background: linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.62) 55%, transparent 100%); padding: 4.5cqi 4cqi 2.6cqi 4cqi;">
                  ${titleText ? `
                    <div style="color: #ffffff; font-size: clamp(12px, 3.3cqi, 64px); font-weight: 800; line-height: 1.32; padding: 0.12em 0; text-shadow: 0 3px 16px rgba(0,0,0,0.92);">
                      ${escapeHtml(titleText)}
                    </div>
                  ` : ''}
                  ${subtitleText ? `
                    <div style="color: ${theme.badgeColor}; font-size: clamp(9px, 1.75cqi, 32px); font-weight: 600; line-height: 1.35; margin-top: 0.25cqi; font-family: ${enFontStack}; font-variant-numeric: tabular-nums; text-shadow: 0 2px 10px rgba(0,0,0,0.92);">
                      ${escapeHtml(subtitleText)}
                    </div>
                  ` : ''}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }

      // =========================================================================
      // MODE C: FULL-HEIGHT VERTICAL SPLIT PANELS (Fluid cqi Typography — Big & Crisp on TV!)
      // =========================================================================
      if (layout === 'split_right_full' || layout === 'split_left_full') {
        const isRight = layout === 'split_right_full';
        const animCls = isRight ? 'media-anim-split-right' : 'media-anim-split-left';
        const edgeSideStyle = isRight
          ? `right: 0; border-left: 1px solid ${hairlineColor}; box-shadow: -24px 0 56px rgba(0,0,0,0.82);`
          : `left: 0; border-right: 1px solid ${hairlineColor}; box-shadow: 24px 0 56px rgba(0,0,0,0.82);`;

        // Fluid container-relative sizing: scales cleanly with panel width & name length!
        const nameLen = titleText.length;
        const titleCqi = nameLen > 24 ? '6.4cqi' : nameLen > 16 ? '7.5cqi' : '8.6cqi';
        const subCqi = subtitleText.length > 30 ? '3.8cqi' : '4.6cqi';

        const cameraGuideMarkup = isStagedGhost ? `
          <div class="absolute top-0 bottom-0 ${isRight ? 'left-0' : 'right-0'} pointer-events-none flex items-center justify-center z-10" style="width: ${100 - splitW}%;">
            <div class="px-6 py-3 rounded-xl bg-black/65 border border-dashed border-white/20 text-[26px] text-zinc-300 font-medium">
              Camera Zone (${100 - splitW}%)
            </div>
          </div>
        ` : '';

        const isBuiltInWideSvg = String(renderState.mediaImageSrc || '').startsWith('data:image/svg+xml') && isLandscapeMediaSource(renderState.mediaImageSrc);
        const useUncroppedSplit = fitMode === 'contain_blur' || isBuiltInWideSvg || (fitMode === 'smart' && isLandscapeMediaSource(renderState.mediaImageSrc));
        const imgMarkup = useUncroppedSplit ? `
          <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="" class="media-contain-blur-bg" />
          <div class="relative z-10 w-full h-full flex items-center justify-center ${hasCaption ? 'pb-[22%]' : ''} p-[6%] overflow-hidden">
            <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="${escapeHtml(titleText)}" class="max-w-full max-h-full object-contain rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.75)] border border-white/10" style="${zoomTransform}" />
          </div>
        ` : `
          <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="${escapeHtml(titleText)}" class="w-full h-full object-cover" style="object-position: ${objPosStyle}; ${zoomTransform}" />
        `;

        return `
          ${cameraGuideMarkup}
          <div
            class="media-overlay-wrapper ${visClass} ${animCls} absolute top-0 bottom-0 h-full z-20 pointer-events-none overflow-hidden bg-[#09090b] ${isStagedGhost ? 'opacity-95' : ''}"
            style="width: ${splitW}%; ${edgeSideStyle} container-type: inline-size; font-family: ${fontStack};"
          >
            ${stagedBadgeMarkup}
            <div class="relative w-full h-full overflow-hidden bg-[#09090b]">
              ${imgMarkup}
              ${hasCaption ? `
                <div class="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center text-center" style="background: linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.72) 52%, transparent 100%); padding: 14cqi 6cqi 7cqi 6cqi;">
                  ${titleText ? `
                    <div style="color: #ffffff; font-size: ${titleCqi}; font-weight: 800; line-height: 1.32; padding: 0.14em 0; text-shadow: 0 3px 16px rgba(0,0,0,0.95);">
                      ${escapeHtml(titleText)}
                    </div>
                  ` : ''}
                  ${subtitleText ? `
                    <div style="color: ${theme.badgeColor}; font-size: ${subCqi}; font-weight: 600; line-height: 1.35; margin-top: 0.8cqi; font-family: ${enFontStack}; font-variant-numeric: tabular-nums; text-shadow: 0 2px 10px rgba(0,0,0,0.95);">
                      ${escapeHtml(subtitleText)}
                    </div>
                  ` : ''}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }

      // =========================================================================
      // MODE D: FLOATING CARD LAYOUTS (Fluid cqi Typography)
      // =========================================================================
      let posClasses = 'top-[8%] right-[4%] w-[36%] max-w-[620px] media-anim-right';
      if (layout === 'slide_left') {
        posClasses = 'top-[8%] left-[4%] w-[36%] max-w-[620px] media-anim-left';
      } else if (layout === 'news_ots') {
        posClasses = 'top-[10%] right-[5%] w-[32%] max-w-[540px] media-anim-right';
      } else if (layout === 'center_spotlight') {
        posClasses = 'top-[10%] left-1/2 -translate-x-1/2 w-[56%] max-w-[960px] media-anim-center';
      }

      const cardImgMarkup = fitMode === 'contain_blur' ? `
        <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="" class="media-contain-blur-bg" />
        <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="${escapeHtml(titleText)}" class="relative z-10 w-full h-full object-contain p-2" style="${zoomTransform}" />
      ` : `
        <img src="${escapeHtml(renderState.mediaImageSrc || '')}" alt="${escapeHtml(titleText)}" class="w-full h-full object-cover" style="object-position: ${objPosStyle}; ${zoomTransform}" />
      `;

      return `
        <div class="media-overlay-wrapper ${visClass} absolute ${posClasses} z-20 pointer-events-none" style="container-type: inline-size; font-family: ${fontStack};">
          <div class="relative rounded-xl overflow-hidden bg-[#0b0b0e]/95 shadow-2xl backdrop-blur-md" style="border: 1px solid ${hairlineColor};">
            ${stagedBadgeMarkup}
            <div class="relative aspect-video w-full bg-[#111114] overflow-hidden">
              ${cardImgMarkup}
              <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none z-10"></div>
            </div>
            ${hasCaption ? `
              <div style="padding: 3.5cqi 4.5cqi; border-top: 1px solid ${hairlineColor};">
                ${titleText ? `<div style="color: #ffffff; font-size: 5.8cqi; font-weight: 800; line-height: 1.32; padding: 0.1em 0;">${escapeHtml(titleText)}</div>` : ''}
                ${subtitleText ? `<div style="color: ${theme.badgeColor}; font-size: 3.4cqi; font-weight: 600; margin-top: 0.4cqi; font-family: ${enFontStack}; font-variant-numeric: tabular-nums;">${escapeHtml(subtitleText)}</div>` : ''}
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    function formatParallelRefHtml(englishParallel) {
      const m = String(englishParallel || '').match(/^(.*?)([a-z])$/);
      if (m) {
        return `<span>${escapeHtml(m[1])}</span><span>${escapeHtml(m[2])}</span>`;
      }
      return `<span>${escapeHtml(englishParallel)}</span>`;
    }
