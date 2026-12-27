    // ==================== PORTABLE SANCTUARY BACKDROP LAB (PROPRESENTER 5-PLANE WEBGL SHADERS + BOKEH + VOLUMETRIC RAYS) ====================
    const SANCTUARY_SHADER_PRESETS = {
      deep_navy_waves: {
        name: 'Deep Navy Waves',
        isLight: false,
        baseLum: 0.018,
        c1: [0.024, 0.055, 0.125],
        c2: [0.067, 0.145, 0.305],
        c3: [0.125, 0.255, 0.480],
        accent: [0.96, 0.78, 0.36],
        bokehAmt: 0.32,
        cssFallback: 'radial-gradient(ellipse 80% 60% at 75% 15%, rgba(245, 200, 95, 0.16), transparent 60%), linear-gradient(135deg, #060e20 0%, #11254e 52%, #1d3f7a 100%)',
        refAccent: '#fcd34d',
        textColor: '#f8fafc'
      },
      midnight_aurora: {
        name: 'Midnight Aurora',
        isLight: false,
        baseLum: 0.016,
        c1: [0.032, 0.043, 0.094],
        c2: [0.075, 0.175, 0.285],
        c3: [0.165, 0.125, 0.350],
        accent: [0.46, 0.80, 0.98],
        bokehAmt: 0.36,
        cssFallback: 'radial-gradient(ellipse 70% 55% at 25% 20%, rgba(118, 204, 250, 0.18), transparent 60%), linear-gradient(135deg, #080b18 0%, #132c49 50%, #2a2059 100%)',
        refAccent: '#93c5fd',
        textColor: '#f8fafc'
      },
      warm_sanctuary_gold: {
        name: 'Warm Sanctuary Gold',
        isLight: false,
        baseLum: 0.020,
        c1: [0.068, 0.045, 0.024],
        c2: [0.180, 0.118, 0.052],
        c3: [0.320, 0.210, 0.082],
        accent: [0.99, 0.84, 0.44],
        bokehAmt: 0.58,
        cssFallback: 'radial-gradient(ellipse 75% 60% at 70% 20%, rgba(252, 214, 112, 0.22), transparent 60%), linear-gradient(135deg, #110b06 0%, #2e1e0d 52%, #523615 100%)',
        refAccent: '#fde68a',
        textColor: '#faf7f0'
      },
      quiet_charcoal_mist: {
        name: 'Quiet Charcoal Mist',
        isLight: false,
        baseLum: 0.013,
        c1: [0.038, 0.042, 0.054],
        c2: [0.098, 0.106, 0.132],
        c3: [0.168, 0.180, 0.220],
        accent: [0.88, 0.89, 0.94],
        bokehAmt: 0.22,
        cssFallback: 'radial-gradient(ellipse 65% 50% at 50% 15%, rgba(226, 232, 240, 0.12), transparent 62%), linear-gradient(135deg, #0a0b0e 0%, #191b22 50%, #2b2e38 100%)',
        refAccent: '#e4e4e7',
        textColor: '#f8fafc'
      },
      still_waters: {
        name: 'Still Waters',
        isLight: false,
        baseLum: 0.018,
        c1: [0.024, 0.082, 0.108],
        c2: [0.064, 0.195, 0.245],
        c3: [0.110, 0.305, 0.365],
        accent: [0.48, 0.92, 0.96],
        bokehAmt: 0.38,
        cssFallback: 'radial-gradient(ellipse 75% 55% at 75% 18%, rgba(122, 235, 245, 0.18), transparent 60%), linear-gradient(135deg, #06151b 0%, #10323f 50%, #1c4e5d 100%)',
        refAccent: '#67e8f9',
        textColor: '#f8fafc'
      },
      soft_linen_light: {
        name: 'Soft Linen Light',
        isLight: true,
        baseLum: 0.86,
        c1: [0.976, 0.965, 0.937],
        c2: [0.933, 0.910, 0.858],
        c3: [0.895, 0.858, 0.775],
        accent: [0.86, 0.72, 0.44],
        bokehAmt: 0.26,
        cssFallback: 'radial-gradient(ellipse 70% 55% at 78% 18%, rgba(219, 184, 112, 0.22), transparent 60%), linear-gradient(135deg, #f9f6ef 0%, #eee8db 52%, #e4dac6 100%)',
        refAccent: '#0f172a',
        textColor: '#0f172a'
      },
      xmas_starlight_night: {
        name: 'Starlight Night',
        isLight: false,
        baseLum: 0.018,
        c1: [0.018, 0.036, 0.095],
        c2: [0.058, 0.125, 0.285],
        c3: [0.155, 0.215, 0.420],
        accent: [0.99, 0.83, 0.46],
        bokehAmt: 0.88,
        cssFallback: 'radial-gradient(ellipse 70% 55% at 78% 16%, rgba(252, 212, 118, 0.24), transparent 58%), radial-gradient(ellipse 55% 45% at 18% 82%, rgba(92, 146, 245, 0.22), transparent 60%), linear-gradient(135deg, #050918 0%, #0f2049 52%, #27376b 100%)',
        refAccent: '#fcd34d',
        textColor: '#f8fafc'
      },
      xmas_candle_glow: {
        name: 'Candlelight Hearth',
        isLight: false,
        baseLum: 0.020,
        c1: [0.095, 0.020, 0.034],
        c2: [0.245, 0.055, 0.082],
        c3: [0.395, 0.145, 0.095],
        accent: [1.00, 0.80, 0.40],
        bokehAmt: 0.85,
        cssFallback: 'radial-gradient(ellipse 72% 55% at 72% 20%, rgba(255, 204, 102, 0.24), transparent 58%), radial-gradient(ellipse 60% 50% at 20% 80%, rgba(168, 38, 52, 0.30), transparent 62%), linear-gradient(135deg, #180509 0%, #3f0e15 52%, #652518 100%)',
        refAccent: '#fde68a',
        textColor: '#fffaf5'
      },
      xmas_pine_aurora: {
        name: 'Winter Pine',
        isLight: false,
        baseLum: 0.018,
        c1: [0.014, 0.072, 0.055],
        c2: [0.042, 0.185, 0.135],
        c3: [0.098, 0.295, 0.215],
        accent: [0.96, 0.82, 0.46],
        bokehAmt: 0.82,
        cssFallback: 'radial-gradient(ellipse 72% 55% at 75% 18%, rgba(245, 209, 118, 0.22), transparent 58%), radial-gradient(ellipse 60% 45% at 22% 82%, rgba(46, 158, 115, 0.24), transparent 60%), linear-gradient(135deg, #04120e 0%, #0b2f22 52%, #194b37 100%)',
        refAccent: '#f3d98b',
        textColor: '#f4faf7'
      }
    };

    function getSanctuaryTextureCss(textureKey, isLightCanvas) {
      if (!textureKey || textureKey === 'none') return '';
      if (textureKey === 'fine_grain') {
        return `background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); background-size: 180px 180px;`;
      }
      if (textureKey === 'soft_linen') {
        const stroke = isLightCanvas ? '%230f172a' : '%23ffffff';
        return `background-image: url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 6h24M0 18h24M6 0v24M18 0v24' stroke='${stroke}' stroke-opacity='0.35' stroke-width='0.5' fill='none'/%3E%3C/svg%3E"); background-size: 24px 24px;`;
      }
      if (textureKey === 'world_map') {
        const fill = isLightCanvas ? '%230f172a' : '%23ffffff';
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 600'><g fill='${fill}' opacity='0.85'><path d='M130,150 Q190,115 265,135 L325,175 Q300,235 255,255 L215,245 Q170,210 130,150 Z'/><path d='M265,280 Q320,285 355,345 L330,455 Q290,485 275,440 L255,355 Z'/><path d='M485,120 Q560,105 635,125 L665,175 Q620,205 565,205 L505,180 Z'/><path d='M515,225 Q595,215 645,275 L625,405 Q580,455 545,410 L505,310 Z'/><path d='M655,120 Q810,95 965,145 L1005,225 Q935,285 835,275 L735,240 L665,185 Z'/><path d='M895,355 Q970,340 1025,385 L1010,450 Q945,465 895,425 Z'/><circle cx='770' cy='255' r='16'/></g><path d='M0,300 H1200 M600,0 V600' stroke='${fill}' stroke-opacity='0.18' stroke-width='1' stroke-dasharray='6 8'/></svg>`;
        return `background-image: url("data:image/svg+xml,${encodeURIComponent(svg)}"); background-size: 88% auto; background-position: center; background-repeat: no-repeat;`;
      }
      if (textureKey === 'xmas_starfield') {
        const starFill = isLightCanvas ? '#8a5a10' : '#fde68a';
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='320' height='240' viewBox='0 0 320 240'><g fill='${starFill}'><path d='M58 28l1.6 7.4L67 37l-7.4 1.6L58 46l-1.6-7.4L49 37l7.4-1.6z' opacity='0.75'/><path d='M242 52l1.2 5.8 5.8 1.2-5.8 1.2-1.2 5.8-1.2-5.8-5.8-1.2 5.8-1.2z' opacity='0.60'/><path d='M148 164l2 8 8 2-8 2-2 8-2-8-8-2 8-2z' opacity='0.50'/><path d='M276 186l1 4 4 1-4 1-1 4-1-4-4-1 4-1z' opacity='0.65'/><circle cx='22' cy='112' r='1.3' opacity='0.55'/><circle cx='116' cy='68' r='1.1' opacity='0.45'/><circle cx='192' cy='26' r='1.4' opacity='0.60'/><circle cx='298' cy='96' r='1.2' opacity='0.50'/><circle cx='78' cy='198' r='1.5' opacity='0.48'/><circle cx='210' cy='212' r='1.1' opacity='0.42'/><circle cx='164' cy='114' r='0.9' opacity='0.38'/></g></svg>`;
        return `background-image: url("data:image/svg+xml,${encodeURIComponent(svg)}"); background-size: 320px 240px; background-repeat: repeat;`;
      }
      if (textureKey === 'xmas_snow_dust') {
        const flakeFill = isLightCanvas ? '#143026' : '#f8fafc';
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'><g fill='${flakeFill}'><circle cx='28' cy='34' r='2.2' opacity='0.42'/><circle cx='114' cy='18' r='1.4' opacity='0.55'/><circle cx='198' cy='46' r='2.6' opacity='0.32'/><circle cx='242' cy='112' r='1.3' opacity='0.48'/><circle cx='66' cy='96' r='1.8' opacity='0.38'/><circle cx='158' cy='108' r='1.2' opacity='0.50'/><circle cx='22' cy='178' r='2.4' opacity='0.30'/><circle cx='98' cy='186' r='1.5' opacity='0.45'/><circle cx='182' cy='168' r='2.1' opacity='0.35'/><circle cx='228' cy='224' r='1.6' opacity='0.44'/><circle cx='52' cy='238' r='1.2' opacity='0.50'/><circle cx='138' cy='240' r='2.5' opacity='0.28'/></g></svg>`;
        return `background-image: url("data:image/svg+xml,${encodeURIComponent(svg)}"); background-size: 260px 260px; background-repeat: repeat;`;
      }
      if (textureKey === 'xmas_manger_silhouette') {
        // 100% offline zero-video blended Bethlehem Manger & North Star silhouette (right/bottom weighted, zero text interference)
        const silColor = isLightCanvas ? '#1e293b' : '#060a14';
        const hillColor = isLightCanvas ? '#334155' : '#0d1528';
        const starColor = isLightCanvas ? '#9a6700' : '#fcd34d';
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720' preserveAspectRatio='xMidYMax slice'><g><path d='M0 595 Q240 530 500 575 T1040 545 Q1180 530 1280 560 V720 H0 Z' fill='${hillColor}' opacity='0.52'/><path d='M0 645 Q360 585 690 630 T1280 600 V720 H0 Z' fill='${silColor}' opacity='0.78'/><g opacity='0.90' transform='translate(790, 340)'><path d='M25 220 L145 102 L290 198 L278 212 L145 126 L38 232 Z' fill='${silColor}'/><rect x='76' y='182' width='16' height='165' fill='${silColor}'/><rect x='228' y='170' width='16' height='185' fill='${silColor}'/><rect x='110' y='285' width='110' height='60' rx='6' fill='${silColor}' opacity='0.92'/><path d='M100 282 L165 316 L230 282 L222 270 L165 300 L108 270 Z' fill='${silColor}'/><path d='M124 274 Q165 248 206 274 Z' fill='${starColor}' opacity='0.48'/><circle cx='165' cy='264' r='11' fill='${starColor}' opacity='0.55'/></g><g transform='translate(935, 165)' fill='${starColor}'><path d='M0 -138 L6 -14 L118 0 L6 14 L0 128 L-6 14 L-118 0 L-6 -14 Z' opacity='0.68'/><path d='M-58 -58 L-4 -10 L58 -58 L10 0 L58 58 L0 10 L-58 58 L-10 0 Z' opacity='0.34'/><circle cx='0' cy='0' r='11' opacity='0.92'/><path d='M-12 0 L0 330 L12 0 Z' opacity='0.14'/></g><circle cx='210' cy='120' r='2.5' fill='${starColor}' opacity='0.55'/><circle cx='460' cy='86' r='1.8' fill='${starColor}' opacity='0.45'/><circle cx='680' cy='148' r='2.2' fill='${starColor}' opacity='0.50'/><circle cx='1135' cy='96' r='2' fill='${starColor}' opacity='0.48'/></g></svg>`;
        return `background-image: url("data:image/svg+xml,${encodeURIComponent(svg)}"); background-size: cover; background-position: center bottom; background-repeat: no-repeat;`;
      }
      return '';
    }

    function resolveShaderPresetObj(rawKey) {
      if (window.VakyaCastShaderEngine && typeof window.VakyaCastShaderEngine.resolvePalette === 'function') {
        return window.VakyaCastShaderEngine.resolvePalette(rawKey);
      }
      return SANCTUARY_SHADER_PRESETS[rawKey] || SANCTUARY_SHADER_PRESETS.deep_navy_waves;
    }

    function computeEffectiveContrastRatio(renderState) {
      const src = renderState.fsBackdropSource || 'shader';
      const preset = resolveShaderPresetObj(renderState.fsShaderPreset);
      const isLight = (src === 'shader' && preset.isLight) || (src === 'solid' && isLightThemeKey(renderState.theme) && renderState.fsBackdrop !== 'pure_black');
      const dimmer = Math.max(0, Math.min(85, parseInt(renderState.fsDimmer, 10) || 0)) / 100;
      let bgLum = isLight ? 0.88 : 0.014;
      if (src === 'shader') {
        bgLum = (preset.baseLum ?? 0.014) * (isLight ? (1 - dimmer * 0.25) : (1 - dimmer));
      } else if (src === 'media') {
        const rawLum = typeof renderState.fsCustomBgLum === 'number' ? renderState.fsCustomBgLum : 0.22;
        bgLum = rawLum * (1 - dimmer);
      } else if (renderState.fsBackdrop === 'pure_black') {
        bgLum = 0.0;
      }
      const textLum = isLight ? 0.012 : 0.96; // #0F172A vs #F8FAFC
      const lighter = Math.max(bgLum, textLum);
      const darker = Math.min(bgLum, textLum);
      return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(1));
    }

    // Lightweight Inline WebGL Fragment Shader Manager (Delegates to vendor/vakyacast_shader_engine.js with automatic fallback)
    const activeShaderControllers = new WeakMap();
    const SHADER_MOTION_MODES = { silk_waves: 0, aurora_drift: 1, mesh_orbs: 2, light_beams: 3 };

    function syncSanctuaryShaderCanvas(fsRoot, renderState) {
      if (!fsRoot) return;
      if (window.VakyaCastShaderEngine && typeof window.VakyaCastShaderEngine.syncCanvas === 'function') {
        window.VakyaCastShaderEngine.syncCanvas(fsRoot, renderState);
        return;
      }
      const canvas = fsRoot.querySelector('canvas.fs-shader-canvas');
      if (!canvas) return;
      const presetKey = renderState.fsShaderPreset || 'deep_navy_waves';
      const preset = SANCTUARY_SHADER_PRESETS[presetKey] || SANCTUARY_SHADER_PRESETS.deep_navy_waves;
      const motionKey = renderState.fsShaderMotion || 'silk_waves';
      const motionId = SHADER_MOTION_MODES[motionKey] ?? 0;
      const speedVal = Math.max(0, Math.min(100, parseInt(renderState.fsShaderSpeed, 10) ?? 32));
      const scaleVal = Math.max(60, Math.min(180, parseInt(renderState.fsShaderScale, 10) || 100)) / 100;
      const isActive = fsRoot.classList.contains('fs-visible') || Boolean(fsRoot.closest('#previewLowerThirdMount'));

      const activateCssFallback = () => {
        canvas.style.display = 'none';
        const fallbackEl = fsRoot.querySelector('.fs-shader-fallback');
        if (fallbackEl) {
          fallbackEl.style.background = preset.cssFallback;
          fallbackEl.classList.add('fs-css-fallback-drift');
        }
      };

      let ctrl = activeShaderControllers.get(canvas);
      if (!ctrl) {
        const glAttrs = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false };
        const gl = canvas.getContext('webgl2', glAttrs) || canvas.getContext('webgl', glAttrs) || canvas.getContext('experimental-webgl', glAttrs);
        if (!gl) {
          activateCssFallback();
          return;
        }
        try {
          gl.disable(gl.BLEND);
          gl.disable(gl.DEPTH_TEST);
          gl.disable(gl.CULL_FACE);
        } catch (_) {}
        // Crash-proof protection if Windows/OBS resets GPU context during a live service
        canvas.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
          if (ctrl) { ctrl.running = false; if (ctrl.rafId) cancelAnimationFrame(ctrl.rafId); }
          activateCssFallback();
        }, false);

        const vsSrc = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
        const fsSrc = `precision mediump float;
          uniform vec2 u_res;
          uniform float u_time;
          uniform float u_mode;
          uniform float u_scale;
          uniform vec3 u_c1;
          uniform vec3 u_c2;
          uniform vec3 u_c3;
          uniform vec3 u_accent;
          uniform float u_bokeh;
          uniform float u_light;

          // Procedural creamy 50mm f/1.4 Camera DoF bokeh disc (filled soft luminous core, zero hollow bubble ring)
          float bokehDisc(vec2 uv, vec2 center, float radius, float softness) {
            float d = length(uv - center);
            float core = pow(smoothstep(radius * 1.15, 0.0, d), 1.45);
            float disc = smoothstep(radius, radius - softness * 1.25, d);
            return core * 0.62 + disc * 0.38;
          }

          void main() {
            vec2 uv = gl_FragCoord.xy / u_res.xy;
            float aspect = u_res.x / max(1.0, u_res.y);
            vec2 p = (uv - 0.5) * u_scale;
            vec2 pa = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
            float t = u_time * 0.26;
            float m1 = 0.5;
            float m2 = 0.5;
            float accentGlow = 0.0;

            if (u_mode < 0.5) {
              // 0: Sanctuary Silk & Light — multi-octave liquid velvet drapery with specular ridges
              float w1 = sin(p.y * 3.1 - t * 0.65 + cos(p.x * 2.4 + t * 0.42)) * 0.36;
              float w2 = cos(p.x * 2.8 + t * 0.48 - sin(p.y * 3.6 - t * 0.35)) * 0.24;
              m1 = sin((p.x + w1) * 3.0 + t * 0.55) * 0.5 + 0.5;
              m2 = cos((p.y - w1 * 0.7 + w2) * 2.7 - t * 0.45 + p.x * 1.3) * 0.5 + 0.5;
              float ridge = pow(max(0.0, 1.0 - abs(sin((p.x + w1 * 1.1) * 3.4 - p.y * 1.8 + t * 0.4))), 5.0);
              accentGlow = ridge * 0.32 * smoothstep(0.1, 0.95, uv.y * 0.8 + uv.x * 0.4);
            } else if (u_mode < 1.5) {
              // 1: Bethlehem Aurora & Starlight — sweeping sky curtains + warm celestial horizon
              float cA = sin(p.x * 3.4 + t * 0.46 + sin(p.x * 1.6 - t * 0.32) * 1.5);
              float cB = cos(p.x * 2.2 - t * 0.38 + cos(p.x * 1.9 + t * 0.28) * 1.2);
              float band1 = exp(-pow((p.y - 0.12 + cA * 0.18) * 2.4, 2.0));
              float band2 = exp(-pow((p.y + 0.18 + cB * 0.15) * 2.8, 2.0));
              m1 = clamp(band1 * 0.90 + band2 * 0.45 + (uv.y) * 0.28, 0.0, 1.0);
              m2 = smoothstep(0.12, 0.96, band1 * (0.65 + 0.35 * cos(p.x * 2.6 - t * 0.55)) + band2 * 0.4);
              // Bethlehem corner celestial flare (upper right)
              float starDist = length(pa - vec2(0.56, 0.34));
              float starHalo = exp(-starDist * 3.4) * 0.52 + exp(-starDist * 14.0) * 0.45;
              float starCross = (exp(-abs(pa.y - 0.34) * 42.0) * exp(-abs(pa.x - 0.56) * 5.0) + exp(-abs(pa.x - 0.56) * 42.0) * exp(-abs(pa.y - 0.34) * 5.0)) * 0.35;
              accentGlow = (starHalo + starCross + band1 * 0.18);
            } else if (u_mode < 2.5) {
              // 2: Sanctuary Softbox Mesh Orbs — warm/cool stage atmosphere
              vec2 o1 = vec2(cos(t * 0.50) * 0.42, sin(t * 0.38) * 0.28);
              vec2 o2 = vec2(sin(t * 0.44 + 2.1) * 0.44, cos(t * 0.35 + 1.2) * 0.30);
              vec2 o3 = vec2(cos(t * 0.34 + 4.2) * 0.36, sin(t * 0.48 + 3.1) * 0.32);
              float d1 = exp(-dot(p - o1, p - o1) * 3.0);
              float d2 = exp(-dot(p - o2, p - o2) * 2.8);
              float d3 = exp(-dot(p - o3, p - o3) * 3.4);
              m1 = clamp(d1 + d2 * 0.72, 0.0, 1.0);
              m2 = clamp(d3 + d2 * 0.58, 0.0, 1.0);
              accentGlow = d3 * 0.32;
            } else {
              // 3: Cathedral Volumetric Light Shafts (130 deg key light + warm hearth glow)
              float diag = (p.x * 0.76 - p.y * 0.65) * 4.6;
              float r1 = pow(sin(diag - t * 0.48) * 0.5 + 0.5, 2.4);
              float r2 = pow(sin(diag * 0.64 + t * 0.34 + 1.4) * 0.5 + 0.5, 3.0);
              float r3 = pow(sin(diag * 1.28 - t * 0.25 + 2.6) * 0.5 + 0.5, 4.0);
              float topFade = smoothstep(-0.55, 0.65, p.y - p.x * 0.35);
              m1 = clamp((r1 * 0.62 + r2 * 0.48) * (0.45 + 0.55 * topFade), 0.0, 1.0);
              m2 = clamp((r2 * 0.75 + r3 * 0.45) * topFade, 0.0, 1.0);
              float hearth = exp(-length(pa - vec2(0.0, -0.58)) * 2.4) * 0.34;
              accentGlow = (r3 * topFade * 0.34 + r1 * topFade * 0.16 + hearth);
            }

            // Base 3-stop sanctuary blend
            vec3 col = mix(u_c1, u_c2, smoothstep(0.06, 0.92, m1));
            col = mix(col, u_c3, smoothstep(0.18, 0.94, m2) * 0.82);

            // Plane 2: Procedural Multi-Depth Camera DoF Bokeh Orbs (ProPresenter / CMG signature depth!)
            if (u_bokeh > 0.05) {
              float bSum = 0.0;
              // 8 drifting warm out-of-focus bokeh orbs framed gently around outer perimeter so center stays clean for text
              bSum += bokehDisc(pa, vec2(-0.68 + sin(t * 0.31) * 0.06, fract(0.15 + t * 0.035) * 1.15 - 0.55), 0.145, 0.075) * 0.42;
              bSum += bokehDisc(pa, vec2( 0.66 + cos(t * 0.27) * 0.06, fract(0.62 + t * 0.028) * 1.15 - 0.55), 0.170, 0.088) * 0.38;
              bSum += bokehDisc(pa, vec2(-0.46 + cos(t * 0.24) * 0.05, fract(0.78 + t * 0.042) * 1.15 - 0.55), 0.095, 0.048) * 0.46;
              bSum += bokehDisc(pa, vec2( 0.48 + sin(t * 0.29) * 0.05, fract(0.32 + t * 0.038) * 1.15 - 0.55), 0.105, 0.052) * 0.44;
              bSum += bokehDisc(pa, vec2(-0.78 + sin(t * 0.19) * 0.04, fract(0.45 + t * 0.022) * 1.15 - 0.55), 0.068, 0.030) * 0.52;
              bSum += bokehDisc(pa, vec2( 0.78 + cos(t * 0.22) * 0.04, fract(0.08 + t * 0.026) * 1.15 - 0.55), 0.074, 0.032) * 0.50;
              bSum += bokehDisc(pa, vec2(-0.18 + sin(t * 0.21) * 0.08, fract(0.88 + t * 0.031) * 1.15 - 0.55), 0.082, 0.045) * 0.28;
              bSum += bokehDisc(pa, vec2( 0.24 + cos(t * 0.25) * 0.08, fract(0.22 + t * 0.033) * 1.15 - 0.55), 0.090, 0.050) * 0.26;

              // Outer-weighted mask: stronger near frame edges, quieter directly behind central scripture lines
              float edgeBoost = mix(0.42, 1.0, smoothstep(0.18, 0.68, length(pa * vec2(0.85, 1.15))));
              float bEnergy = bSum * u_bokeh * edgeBoost;
              if (u_light > 0.5) {
                col = mix(col, u_accent, clamp(bEnergy * 0.22, 0.0, 0.25));
              } else {
                col += u_accent * bEnergy * 0.38;
              }
            }

            // Apply volumetric accent highlight (screen-like on dark, subtle champagne wash on light)
            if (u_light > 0.5) {
              col = mix(col, u_accent, clamp(accentGlow * 0.16, 0.0, 0.20));
            } else {
              col += u_accent * clamp(accentGlow, 0.0, 0.95) * 0.34;
            }

            // Soft studio optical vignette (grounds edges, protects WCAG AAA text contrast)
            float vig = 1.0 - smoothstep(0.42, 1.18, length((uv - 0.5) * vec2(1.08, 1.05)));
            if (u_light > 0.5) {
              col *= (0.94 + 0.06 * vig);
            } else {
              col *= (0.76 + 0.24 * vig);
            }
            gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
          }`;
        const compile = (type, src) => {
          const s = gl.createShader(type);
          gl.shaderSource(s, src);
          gl.compileShader(s);
          return s;
        };
        const prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
        gl.linkProgram(prog);
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        ctrl = {
          gl, prog,
          uRes: gl.getUniformLocation(prog, 'u_res'),
          uTime: gl.getUniformLocation(prog, 'u_time'),
          uMode: gl.getUniformLocation(prog, 'u_mode'),
          uScale: gl.getUniformLocation(prog, 'u_scale'),
          uC1: gl.getUniformLocation(prog, 'u_c1'),
          uC2: gl.getUniformLocation(prog, 'u_c2'),
          uC3: gl.getUniformLocation(prog, 'u_c3'),
          uAccent: gl.getUniformLocation(prog, 'u_accent'),
          uBokeh: gl.getUniformLocation(prog, 'u_bokeh'),
          uLight: gl.getUniformLocation(prog, 'u_light'),
          t: 2.1,
          lastTs: 0,
          lastRenderTs: 0,
          rafId: 0,
          running: false,
          preset,
          motionId,
          scaleVal,
          speed: speedVal / 36
        };
        activeShaderControllers.set(canvas, ctrl);
      }

      ctrl.preset = preset;
      ctrl.motionId = motionId;
      ctrl.scaleVal = scaleVal;
      ctrl.speed = speedVal / 36;

      // Strict single-rAF invariant (cancels any prior queued frame before rescheduling!)
      if (ctrl.rafId) {
        cancelAnimationFrame(ctrl.rafId);
        ctrl.rafId = 0;
      }
      ctrl.gen = (ctrl.gen || 0) + 1;
      const myGen = ctrl.gen;

      const renderOnce = (ts) => {
        if (!canvas.isConnected || ctrl.gen !== myGen) return;
        const inPreview = Boolean(canvas.closest('#previewLowerThirdMount'));
        const maxW = inPreview ? 384 : 960;
        const maxH = inPreview ? 216 : 540;
        const w = Math.max(200, Math.min(maxW, Math.round((canvas.clientWidth || maxW) * 0.50)));
        const h = Math.max(96, Math.min(maxH, Math.round((canvas.clientHeight || maxH) * 0.50)));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          ctrl.gl.viewport(0, 0, w, h);
        }
        if (ctrl.lastTs && ctrl.speed > 0) {
          ctrl.t += Math.min(0.1, (ts - ctrl.lastTs) / 1000) * ctrl.speed;
        }
        ctrl.lastTs = ts;
        ctrl.lastRenderTs = ts;
        ctrl.gl.uniform2f(ctrl.uRes, w, h);
        ctrl.gl.uniform1f(ctrl.uTime, ctrl.t);
        ctrl.gl.uniform1f(ctrl.uMode, ctrl.motionId);
        ctrl.gl.uniform1f(ctrl.uScale, ctrl.scaleVal);
        ctrl.gl.uniform3fv(ctrl.uC1, ctrl.preset.c1);
        ctrl.gl.uniform3fv(ctrl.uC2, ctrl.preset.c2);
        ctrl.gl.uniform3fv(ctrl.uC3, ctrl.preset.c3);
        ctrl.gl.uniform3fv(ctrl.uAccent, ctrl.preset.accent || [0.96, 0.80, 0.42]);
        ctrl.gl.uniform1f(ctrl.uBokeh, typeof ctrl.preset.bokehAmt === 'number' ? ctrl.preset.bokehAmt : 0.35);
        ctrl.gl.uniform1f(ctrl.uLight, ctrl.preset.isLight ? 1.0 : 0.0);
        ctrl.gl.drawArrays(ctrl.gl.TRIANGLES, 0, 6);
      };

      const rafLoop = (ts) => {
        ctrl.rafId = 0;
        if (!canvas.isConnected || ctrl.gen !== myGen || !ctrl.running) {
          ctrl.running = false;
          return;
        }
        const inPreview = Boolean(canvas.closest('#previewLowerThirdMount'));
        if (typeof document !== 'undefined' && document.hidden && inPreview) {
          ctrl.running = false;
          return;
        }
        if (!ctrl.lastRenderTs || (ts - ctrl.lastRenderTs) >= (inPreview ? 48 : 32)) {
          renderOnce(ts);
        }
        if (ctrl.running && ctrl.gen === myGen && ctrl.speed > 0) {
          ctrl.rafId = requestAnimationFrame(rafLoop);
        } else {
          ctrl.running = false;
        }
      };

      if (isActive && ctrl.speed > 0) {
        ctrl.running = true;
        renderOnce(performance.now());
        ctrl.rafId = requestAnimationFrame(rafLoop);
      } else {
        ctrl.running = false;
        renderOnce(performance.now());
      }
    }

    function resolveSanctuaryBgUrl(rawUrl) {
      const u = String(rawUrl || '').trim();
      if (!u) return '';
      if (/^(blob:|data:|https?:\/\/|file:\/\/)/i.test(u)) return u;
      if (u.startsWith('/backgrounds/')) {
        const base = typeof getBridgeBaseUrl === 'function'
          ? getBridgeBaseUrl()
          : (window.location.port === '8765' ? window.location.origin : 'http://127.0.0.1:8765');
        return base + u;
      }
      return u;
    }

    function isBackdropNodeActive(node) {
      if (!node) return false;
      return Boolean(
        node.classList.contains('fs-visible')
        || node.classList.contains('lt-visible')
        || node.classList.contains('mt-visible')
        || node.classList.contains('media-visible')
        || node.closest('.lt-visible, .fs-visible, .mt-visible, .media-visible, #previewLowerThirdMount')
      );
    }

    function syncSanctuaryVideoPlayback(fsRoot) {
      if (!fsRoot) return;
      const vids = fsRoot.querySelectorAll('video.fs-bg-video');
      if (!vids.length) return;
      vids.forEach((vid) => {
        const host = vid.closest('.fs-wrapper, .lt-wrapper, .mt-overlay-wrapper, .media-overlay-wrapper') || fsRoot;
        const isActive = isBackdropNodeActive(host);
        if (!vid.dataset.vcBound) {
          vid.dataset.vcBound = '1';
          vid.muted = true;
          vid.playsInline = true;
          vid.loop = true;
          vid.addEventListener('canplay', () => {
            if (isBackdropNodeActive(host) && vid.paused) vid.play().catch(() => {});
          });
          if (window.VakyaCastV2?.videoDeck) {
            window.VakyaCastV2.videoDeck.bindVideoHealth(vid, vid.getAttribute('src') || '', () => {
              // Reveal live WebGL canvas fallback underneath automatically
              const layer = vid.closest('.fs-backdrop-layer');
              const cv = layer?.querySelector('canvas.fs-shader-canvas');
              if (cv) cv.style.display = '';
              if (window.VakyaCastV2?.inspector && typeof state === 'object') {
                window.VakyaCastV2.inspector.updateGlobalInspectorStatus(state);
              }
            });
          } else {
            vid.addEventListener('error', () => { vid.style.display = 'none'; });
          }
        }
        if (isActive) {
          if (vid.paused) vid.play().catch(() => {});
        } else {
          if (!vid.paused) vid.pause();
        }
      });
    }

    function syncAllBackdropLayers(container, renderState) {
      if (!container) return;
      // Update Dimmer/Blur/Blend uniforms in-place WITHOUT tearing down active <video> or <canvas>!
      if (window.VakyaCastV2?.videoDeck && renderState) {
        const dimmer = Math.max(0, Math.min(85, parseInt(renderState.fsDimmer, 10) ?? 24)) / 100;
        const blurPx = Math.max(0, Math.min(24, parseInt(renderState.fsBgBlur, 10) || 0));
        const texOp = Math.max(0, Math.min(25, parseInt(renderState.fsTextureOpacity, 10) ?? 10)) / 100;
        const texKey = renderState.fsTexture || 'none';
        const effTexOp = texKey === 'xmas_manger_silhouette' ? Math.min(0.72, texOp * 2.5) : texOp;
        const preset = resolveShaderPresetObj(renderState.fsShaderPreset);
        const isLightCanvas = (renderState.fsBackdropSource === 'shader' && preset.isLight);
        // Dynamic WCAG AAA readability guard via RulesEngine (auto-lifts scrim if bright custom background hurts legibility)
        let effDimmerPct = Math.max(0, Math.min(85, parseInt(renderState.fsDimmer, 10) ?? 24));
        if (window.VakyaCastV2?.rules?.evaluateReadability && !isLightCanvas) {
          const baseLum = renderState.fsBackdropSource === 'media'
            ? (Number(renderState.fsCustomBgLum) || 0.25)
            : (Number(preset.baseLum) || 0.04);
          const readCheck = window.VakyaCastV2.rules.evaluateReadability(baseLum, true, effDimmerPct);
          if (!readCheck.safe && readCheck.recommendedDimmer > effDimmerPct) {
            effDimmerPct = readCheck.recommendedDimmer;
          }
        }
        const effDimmer = effDimmerPct / 100;
        const scrimRgba = isLightCanvas
          ? `rgba(248, 246, 240, ${(effDimmer * 0.55).toFixed(3)})`
          : `rgba(4, 6, 12, ${effDimmer.toFixed(3)})`;
        const vignetteCss = isLightCanvas
          ? `background: radial-gradient(ellipse at center, ${scrimRgba} 0%, rgba(235,230,220,${Math.min(0.45, effDimmer * 0.6).toFixed(3)}) 100%);`
          : `background: radial-gradient(ellipse at center, ${scrimRgba} 0%, rgba(2,4,10,${Math.min(0.92, effDimmer + 0.22).toFixed(3)}) 100%);`;
        container.querySelectorAll('.fs-backdrop-layer').forEach((layer) => {
          window.VakyaCastV2.videoDeck.updateBackdropUniformsInPlace(layer, {
            blurPx,
            blendMode: renderState.fsBgBlend || 'normal',
            vignetteCss,
            texOpacity: effTexOp
          });
        });
      }
      syncSanctuaryShaderCanvas(container, renderState);
      syncSanctuaryVideoPlayback(container);
      if (window.VakyaCastV2?.inspector && renderState) {
        window.VakyaCastV2.inspector.updateGlobalInspectorStatus(renderState);
      }
    }

    function buildCardBackdropLayerIfDynamic(renderState, isLightCanvas, extraClass = '') {
      const src = renderState.fsBackdropSource || 'shader';
      if (src === 'solid') return '';
      if (src === 'media' && !renderState.fsCustomBgUrl) return '';
      const raw = buildSanctuaryBackdropLayerMarkup(renderState, isLightCanvas);
      return extraClass ? raw.replace('class="fs-backdrop-layer"', `class="fs-backdrop-layer ${extraClass}"`) : raw;
    }

    function buildSanctuaryBackdropLayerMarkup(renderState, isLightCanvas) {
      const fallbackCheck = window.VakyaCastV2?.rules
        ? window.VakyaCastV2.rules.resolveEffectiveBackdropSource(renderState)
        : { source: renderState.fsBackdropSource || 'shader', degraded: false };
      const src = fallbackCheck.source;
      const preset = resolveShaderPresetObj(renderState.fsShaderPreset);
      const texKey = renderState.fsTexture || 'none';
      const texOp = Math.max(0, Math.min(25, parseInt(renderState.fsTextureOpacity, 10) ?? 10)) / 100;
      const dimmer = Math.max(0, Math.min(85, parseInt(renderState.fsDimmer, 10) ?? 24)) / 100;
      const blurPx = Math.max(0, Math.min(24, parseInt(renderState.fsBgBlur, 10) || 0));
      const texCss = getSanctuaryTextureCss(texKey, isLightCanvas);
      const effTexOp = texKey === 'xmas_manger_silhouette' ? Math.min(0.72, texOp * 2.5) : texOp;
      const parallaxSvg = (texKey === 'xmas_manger_silhouette' && window.VakyaCastV2?.motifs)
        ? window.VakyaCastV2.motifs.getMangerParallaxOverlaySvg(preset.refAccent || '#fde68a', Math.min(0.70, effTexOp))
        : '';
      const texMarkup = parallaxSvg || (texCss && effTexOp > 0
        ? `<div class="fs-texture-overlay" style="${texCss} opacity: ${effTexOp.toFixed(3)};"></div>`
        : '');

      if (src === 'solid') {
        const showGrain = renderState.fsBackdrop === 'theme_solid' && !isLightCanvas;
        const bgKey = `solid|${renderState.theme}|${renderState.fsBackdrop}|${texKey}`;
        return `<div class="fs-backdrop-layer" data-bg-key="${escapeHtml(bgKey)}">${showGrain ? '<div class="fs-grain-layer"></div>' : ''}${texMarkup}</div>`;
      }

      const scrimRgba = isLightCanvas
        ? `rgba(248, 246, 240, ${(dimmer * 0.55).toFixed(3)})`
        : `rgba(4, 6, 12, ${dimmer.toFixed(3)})`;
      const vignetteCss = isLightCanvas
        ? `background: radial-gradient(ellipse at center, ${scrimRgba} 0%, rgba(235,230,220,${Math.min(0.45, dimmer * 0.6).toFixed(3)}) 100%);`
        : `background: radial-gradient(ellipse at center, ${scrimRgba} 0%, rgba(2,4,10,${Math.min(0.92, dimmer + 0.22).toFixed(3)}) 100%);`;

      if (src === 'media' && renderState.fsCustomBgUrl) {
        const mediaUrl = resolveSanctuaryBgUrl(renderState.fsCustomBgUrl);
        const isVid = renderState.fsCustomBgKind === 'video' || /\.(mp4|webm)(\?|$)/i.test(mediaUrl);
        const blendMode = ['normal', 'screen', 'soft-light', 'overlay'].includes(renderState.fsBgBlend) ? renderState.fsBgBlend : 'normal';
        const mediaStyleParts = [];
        if (blurPx > 0) mediaStyleParts.push(`filter: blur(${blurPx}px); transform: scale(1.06);`);
        if (blendMode !== 'normal') {
          mediaStyleParts.push(`mix-blend-mode: ${blendMode}; opacity: ${blendMode === 'screen' ? '0.80' : '0.88'};`);
        }
        const isOpaqueNormal = blendMode === 'normal';
        const filterStyle = mediaStyleParts.join(' ');
        // Structural mount key ONLY — changing Dimmer, Blur, or Palette NEVER destroys/reloads <video>!
        // Include 'b' vs 'o' only so switching between opaque (0% shader GPU) and blended mounts/unmounts the shader cleanly.
        const bgKey = `media|${mediaUrl}|${isVid ? 'v' : 'i'}|${texKey}|${isOpaqueNormal ? 'o' : 'b'}`;
        const mediaEl = isVid
          ? `<video class="fs-bg-video absolute inset-0 w-full h-full object-cover" src="${escapeHtml(mediaUrl)}" autoplay loop muted playsinline preload="auto" style="${filterStyle}"></video>`
          : `<img class="fs-bg-image absolute inset-0 w-full h-full object-cover" src="${escapeHtml(mediaUrl)}" alt="" style="${filterStyle}" onerror="this.style.display='none'" />`;
        // Only run live WebGL shader underneath when video is BLENDED — when opaque ('normal'), skip hidden shader entirely (saves 100% GPU!)
        const underShaderHtml = isOpaqueNormal
          ? `<div class="fs-shader-fallback absolute inset-0" style="background: ${preset.cssFallback};"></div>`
          : `<canvas class="fs-shader-canvas" style="opacity:0.95;"></canvas>`;
        return `
          <div class="fs-backdrop-layer" data-bg-key="${escapeHtml(bgKey)}" style="background: ${preset.cssFallback};">
            ${underShaderHtml}
            ${mediaEl}
            ${texMarkup}
            <div class="fs-bg-scrim fs-dimmer-scrim" style="${vignetteCss}"></div>
          </div>
        `;
      }

      // Default: Live WebGL Cinematic Worship Engine (stable data-bg-key -> ZERO black blink when morphing palettes/energy!)
      const bgKey = `shader|live_webgl|${texKey}`;
      const blurStyle = blurPx > 0 ? `filter: blur(${blurPx}px); transform: scale(1.05);` : '';
      return `
        <div class="fs-backdrop-layer" data-bg-key="${escapeHtml(bgKey)}">
          <div class="fs-shader-fallback absolute inset-0" style="background: ${preset.cssFallback}; ${blurStyle}"></div>
          <canvas class="fs-shader-canvas" style="${blurStyle}"></canvas>
          ${texMarkup}
          <div class="fs-bg-scrim fs-dimmer-scrim" style="${vignetteCss}"></div>
        </div>
      `;
    }

    function buildFullScreenBibleMarkup(renderState, isFullOverlay, theme, fontStack, fontWeight, mainCitation, englishParallel, showSub, mediaMarkup) {
      const isBiblePreviewGhost = !isFullOverlay && !renderState.isLive && !renderState.mediaIsLive && !renderState.lyricsIsLive && document.body.dataset.workspace === 'bible';
      const visibilityClass = (renderState.isLive || isBiblePreviewGhost) ? 'fs-visible' : 'fs-hidden';
      const animClass = `fs-anim-${renderState.animStyle || 'ae_stagger'}`;
      const ltMode = renderState.ltDisplayMode || 'ref_te';
      const fsLayout = renderState.fsLayout || 'centered';
      const fsBackdrop = renderState.fsBackdrop || 'theme_solid';
      const fsScale = (renderState.fsScalePercent || 100) / 100;

      // True 1:1 1920x1080 virtual stage parity — Studio Preview scales the whole 1920x1080 container proportionally!
      const eff = fsScale;
      const fsBackdropSource = renderState.fsBackdropSource || 'shader';
      const shaderPreset = resolveShaderPresetObj(renderState.fsShaderPreset);
      const backdropStyle = fsBackdropSource === 'solid'
        ? getFullScreenBackdropStyle(renderState.theme, fsBackdrop, theme)
        : 'background: #070a12;';
      const isEditorial = fsLayout === 'editorial';
      const isGlassPill = fsLayout === 'glass_pill';
      const isFrostedCard = fsLayout === 'frosted_card';
      const isAnchoredBar = fsLayout === 'anchored_bar';
      const refPosition = (renderState.fsRefPosition === 'bottom' || isAnchoredBar) ? 'bottom' : 'top';
      const alignClasses = isEditorial ? 'items-start text-left' : 'items-center text-center';
      const enFontStack = resolveEnglishFontStack(renderState);

      // Contrast-Safe Effective Ink Palette (WCAG AAA ≥ 15:1 across Dark Shaders, Light Linen & Custom Media!)
      const isLightCanvas = (fsBackdropSource === 'shader' && shaderPreset.isLight)
        || (fsBackdropSource === 'solid' && isLightThemeKey(renderState.theme) && fsBackdrop !== 'pure_black');
      const lightClass = isLightCanvas ? 'fs-theme-light' : '';
      const effTheme = isLightCanvas
        ? {
            ...theme,
            textColor: '#0f172a',
            badgeColor: '#0f172a',
            subColor: '#334155',
            accentBar: 'linear-gradient(90deg, #0f172a 0%, #334155 100%)'
          }
        : (fsBackdropSource === 'shader'
            ? {
                ...theme,
                textColor: shaderPreset.textColor || '#f8fafc',
                badgeColor: shaderPreset.refAccent || theme.badgeColor,
                subColor: '#cbd5e1'
              }
            : (isLightThemeKey(renderState.theme) && (fsBackdrop === 'pure_black' || fsBackdropSource === 'media')
                ? {
                    ...theme,
                    textColor: '#ffffff',
                    badgeColor: '#fbbf24',
                    subColor: '#cbd5e1',
                    accentBar: 'linear-gradient(90deg, #fbbf24 0%, #d97706 100%)'
                  }
                : theme));

      const backdropLayerMarkup = buildSanctuaryBackdropLayerMarkup(renderState, isLightCanvas);

      // Dual-layer broadcast optical legibility (crisp dark grounding + soft radiant lift over fluted glass seams)
      const glassTextShadow = (fsBackdropSource !== 'solid' || fsBackdrop === 'frosted_glass')
        ? (isLightCanvas
            ? 'text-shadow: 0 1px 10px rgba(255, 255, 255, 0.55);'
            : 'text-shadow: 0 2px 16px rgba(0, 0, 0, 0.88), 0 0 26px rgba(255, 255, 255, 0.16);')
        : '';

      // Split-Screen Book / Picture Collision Guard + User Safe Margin Preset (3% Tight | 5% Balanced | 8% Wide)
      const safeMarginX = Math.max(2, Math.min(10, parseInt(renderState.typoSafeMargin, 10) || 5));
      const safeMarginY = Math.max(3, Math.round(safeMarginX * 0.85 * 10) / 10);
      const splitW = Math.max(26, Math.min(44, parseInt(renderState.mediaSplitWidth, 10) || 34));
      const rightSplitActive = Boolean(renderState.mediaIsLive) && renderState.mediaLayout === 'split_right_full';
      const leftSplitActive = Boolean(renderState.mediaIsLive) && renderState.mediaLayout === 'split_left_full';
      const padLeft = leftSplitActive ? `calc(${splitW}% + 3.5%)` : `${safeMarginX}%`;
      const padRight = rightSplitActive ? `calc(${splitW}% + 3.5%)` : `${safeMarginX}%`;
      const padStyle = `padding: ${safeMarginY}% ${padRight} ${safeMarginY}% ${padLeft};`;

      // Content key lets renderStagePreview update smoothly without flashing backdrop on verse step or palette change
      const contentKey = [
        renderState.bookId, renderState.chapter, renderState.verseStart, renderState.verseEnd,
        renderState.wholeChapter, renderState.customOverride, renderState.lang, ltMode,
        renderState.theme, renderState.themeLinkShader, renderState.fsShaderPreset, renderState.fsBackdropSource,
        renderState.seasonalMotif,
        renderState.bibleAutoPaginate !== false ? 'PG1' : 'PG0', renderState.biblePageIndex || 0, renderState.bibleVersesPerPage || 2,
        renderState.workbenchActionMode, renderState.highlightColor,
        (renderState.selectedTeWordIndices || []).join(','),
        (renderState.selectedEnWordIndices || []).join(','),
        renderState.activeClauseIndex, renderState.appendClauseLetter
      ].join('|');

      // REF-ONLY OR WHOLE CHAPTER IN FULL-SCREEN MODE (Large TV Sanctuary Reference Display)
      if (ltMode === 'ref_only' || renderState.wholeChapter) {
        const heroRefRem = (6.4 * eff).toFixed(3);
        const heroSubRem = (2.45 * eff).toFixed(3);
        const gapRem = (1.15 * eff).toFixed(3);

        return `
          ${mediaMarkup}
          <div class="fs-wrapper ${animClass} ${lightClass} ${visibilityClass} absolute inset-0 z-10 flex flex-col justify-center ${alignClasses} pointer-events-none" data-fs-root="1" style="${backdropStyle} ${padStyle} ${glassTextShadow} font-family: ${fontStack};">
            ${backdropLayerMarkup}
            <div class="fs-inner-stage relative z-10 w-full flex flex-col ${alignClasses}" data-fs-content-key="${escapeHtml(contentKey)}" style="gap: ${gapRem}rem; transform-origin: ${isEditorial ? 'left center' : 'center center'};">
              <div class="fs-mask w-full">
                <div class="fs-stage-ref" style="color: ${effTheme.textColor}; font-size: ${heroRefRem}rem; font-weight: ${fontWeight}; line-height: 1.42; letter-spacing: 0;">
                  ${escapeHtml(mainCitation)}
                </div>
              </div>
              ${(showSub || renderState.lang !== 'en') ? `
                <div class="fs-mask w-full">
                  <div class="fs-stage-verse font-bold tracking-[0.14em] opacity-90" style="color: ${effTheme.badgeColor}; font-size: ${heroSubRem}rem; font-family: ${enFontStack};">
                    ${formatParallelRefHtml(englishParallel)}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }

      // FULL-SCREEN: CHURCH TV READABILITY-FIRST ENGINE (3 BROADCAST LAYOUTS + MULTI-VERSE AUTO-PAGINATION)
      let effVerseStart = renderState.verseStart;
      let effVerseEnd = renderState.verseEnd;
      let pageBadgeHtml = '';
      if (!renderState.wholeChapter && renderState.verseStart && renderState.verseEnd && renderState.verseEnd > renderState.verseStart && renderState.bibleAutoPaginate !== false && window.VakyaCastV2?.biblePager) {
        const rangeObjs = [];
        for (let vn = renderState.verseStart; vn <= renderState.verseEnd; vn++) {
          const vt = (typeof getCombinedVerseText === 'function') ? getCombinedVerseText(renderState.bookId, renderState.chapter, vn, vn, false, 'te') : '';
          const ve = (typeof getCombinedVerseText === 'function') ? getCombinedVerseText(renderState.bookId, renderState.chapter, vn, vn, false, 'en') : '';
          rangeObjs.push({ num: vn, te: vt || '', en: ve || '' });
        }
        const paged = window.VakyaCastV2.biblePager.paginateVerseRange(rangeObjs, {
          enabled: true,
          versesPerPage: renderState.bibleVersesPerPage || 2,
          pageIndex: renderState.biblePageIndex || 0
        });
        if (paged.isPaginated && paged.activeVerses.length) {
          effVerseStart = paged.activeVerses[0].num;
          effVerseEnd = paged.activeVerses[paged.activeVerses.length - 1].num;
          // Audience screen shows the clean active Scripture range (e.g. యోహాను 15:3–4) without PowerPoint "2/4" slide counters!
          // Operator sees "Verses 1–6 — Page 2 of 4" in Studio and ?mode=stage.
          pageBadgeHtml = '';
          if (!renderState.customOverride) {
            mainCitation = getFormattedCitation(renderState.bookId, renderState.chapter, effVerseStart, effVerseEnd, renderState.lang, false);
            englishParallel = getEnglishParallelCitation(renderState.bookId, renderState.chapter, effVerseStart, effVerseEnd, false);
          }
          if (window.VakyaCastV2) window.VakyaCastV2._lastBiblePagination = { total: paged.totalPages, idx: paged.activePageIdx, range: `${renderState.verseStart}–${renderState.verseEnd}` };
        } else if (window.VakyaCastV2) {
          window.VakyaCastV2._lastBiblePagination = null;
        }
      } else if (window.VakyaCastV2) {
        window.VakyaCastV2._lastBiblePagination = null;
      }
      const teProcessed = buildProcessedVerseOverlayHtml(renderState.bookId, renderState.chapter, effVerseStart, effVerseEnd, renderState.wholeChapter, 'te', renderState);
      const enProcessed = buildProcessedVerseOverlayHtml(renderState.bookId, renderState.chapter, effVerseStart, effVerseEnd, renderState.wholeChapter, 'en', renderState);

      const isDual = ltMode === 'ref_dual';
      const isEnOnly = ltMode === 'ref_en';
      const isTagHeader = fsLayout === 'tag_header';
      const showGrain = fsBackdrop === 'theme_solid' && !isLightCanvas;
      const primaryLen = isEnOnly
        ? enProcessed.charLength
        : (isDual ? Math.max(teProcessed.charLength, enProcessed.charLength) : teProcessed.charLength);

      // Church TV Sanctuary Proportion Engine (1920x1080 base rem values — uses full TV canvas)
      let baseRefRem = 4.80;
      let baseSubRefRem = 2.00;
      let baseTeRem = 4.20;
      let baseEnRem = 3.60;

      if (isDual) {
        if (primaryLen <= 80) {
          baseRefRem = 4.50; baseSubRefRem = 1.90; baseTeRem = 3.90; baseEnRem = 3.10;
        } else if (primaryLen <= 200) {
          baseRefRem = 4.20; baseSubRefRem = 1.80; baseTeRem = 3.50; baseEnRem = 2.75;
        } else if (primaryLen <= 350) {
          baseRefRem = 3.70; baseSubRefRem = 1.62; baseTeRem = 2.90; baseEnRem = 2.30;
        } else if (primaryLen <= 560) {
          baseRefRem = 3.30; baseSubRefRem = 1.48; baseTeRem = 2.45; baseEnRem = 1.95;
        } else {
          baseRefRem = 3.00; baseSubRefRem = 1.35; baseTeRem = 2.05; baseEnRem = 1.68;
        }
      } else {
        if (primaryLen <= 75) {
          baseRefRem = 5.20; baseSubRefRem = 2.10; baseTeRem = 4.70; baseEnRem = 4.00;
        } else if (primaryLen <= 200) {
          baseRefRem = 4.80; baseSubRefRem = 2.00; baseTeRem = 4.20; baseEnRem = 3.60;
        } else if (primaryLen <= 350) {
          baseRefRem = 4.30; baseSubRefRem = 1.82; baseTeRem = 3.50; baseEnRem = 3.00;
        } else if (primaryLen <= 560) {
          baseRefRem = 3.80; baseSubRefRem = 1.62; baseTeRem = 2.90; baseEnRem = 2.50;
        } else {
          baseRefRem = 3.40; baseSubRefRem = 1.48; baseTeRem = 2.40; baseEnRem = 2.10;
        }
      }

      const numericWeight = parseInt(fontWeight, 10) || 700;
      const teBodyWeight = primaryLen > 360 ? Math.min(numericWeight, 600) : Math.min(numericWeight, 700);
      const enBodyWeight = 600;

      const dualEnColor = isLightCanvas ? '#1e293b' : '#f1f5f9';
      const hairlineColor = isLightCanvas ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)';
      const tagSurfaceBg = isLightCanvas ? 'rgba(15, 23, 42, 0.05)' : 'rgba(255, 255, 255, 0.05)';
      const tagBorderColor = isLightCanvas ? 'rgba(15, 23, 42, 0.16)' : effTheme.borderColor;

      // In English-Only mode (ref_en), make English Reference the big main header!
      const headerPrimaryText = isEnOnly ? englishParallel : mainCitation;
      const headerPrimaryFont = isEnOnly ? enFontStack : fontStack;
      const showParallelInHeader = isEnOnly
        ? (showSub && renderState.lang !== 'en')
        : ((showSub || isDual) && renderState.lang !== 'en');
      const headerSecondaryHtml = isEnOnly
        ? escapeHtml(mainCitation)
        : formatParallelRefHtml(englishParallel);
      const headerSecondaryFont = isEnOnly ? fontStack : enFontStack;

      const refSize = (baseRefRem * eff).toFixed(3);
      const subRefSize = (baseSubRefRem * eff).toFixed(3);
      const teSize = (baseTeRem * eff).toFixed(3);
      const enSize = (baseEnRem * eff).toFixed(3);
      const headerGapBottom = (isEditorial ? 1.15 * eff : 1.65 * eff).toFixed(3);
      const dividerMarginTop = (0.85 * eff).toFixed(3);
      const dividerMarginBottom = (1.35 * eff).toFixed(3);
      const dualGap = (1.15 * eff).toFixed(3);
      const dualPadTop = (1.00 * eff).toFixed(3);

      const teHtml = styleFullScreenVerseNumbers(teProcessed.html, effTheme.badgeColor);
      const enHtml = styleFullScreenVerseNumbers(enProcessed.html, effTheme.badgeColor);

      // Build Reference Header & Verse Body by Selected Separation Style (WCAG AAA, Zero Generic Bevels, Zero Telugu Clipping!)
      const pillBg = isLightCanvas ? 'rgba(15, 23, 42, 0.90)' : 'rgba(9, 13, 24, 0.58)';
      const pillTextColor = isLightCanvas ? '#fde68a' : effTheme.badgeColor;
      const pillSubColor = isLightCanvas ? 'rgba(248, 250, 252, 0.84)' : effTheme.subColor;
      const pillBorder = isLightCanvas ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.24)';
      const fsStarMotifInline = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none')
        ? getSeasonalMotifSvg(renderState.seasonalMotif, Math.round(22 * eff + 4), effTheme.badgeColor)
        : '';

      const userLh = Math.max(1.15, Math.min(1.80, parseFloat(renderState.typoLineHeight) || 1.44));
      const teLh = Math.max(1.38, userLh); // Telugu Zero-Clip Floor >= 1.38
      const enLh = Math.max(1.18, userLh - 0.08);
      const enTrack = Math.max(-0.03, Math.min(0.10, parseFloat(renderState.typoTracking) ?? -0.01));

      const verseBodyMarkup = `
        <div class="fs-mask w-full">
          <div class="fs-stage-verse w-full flex flex-col ${alignClasses}" data-autofit-target="bible" data-autofit-zoom="${(renderState.fsScalePercent || 100) / 100}" style="gap: ${dualGap}rem;">
            ${(ltMode === 'ref_te' || isDual) ? `
              <div data-autofit-node="1" style="color: ${effTheme.textColor}; font-size: ${teSize}rem; font-weight: ${teBodyWeight}; line-height: ${teLh.toFixed(2)}; letter-spacing: 0; text-wrap: pretty;">
                ${teHtml}
              </div>
            ` : ''}
            ${(isEnOnly || isDual) ? `
              <div
                data-autofit-node="1"
                class="${isDual ? 'w-full' : ''}"
                style="color: ${isDual ? dualEnColor : effTheme.textColor}; font-size: ${enSize}rem; font-weight: ${enBodyWeight}; line-height: ${enLh.toFixed(2)}; letter-spacing: ${enTrack.toFixed(3)}em; font-family: ${enFontStack}; text-wrap: pretty; ${isDual ? `padding-top: ${dualPadTop}rem; border-top: 1px solid ${hairlineColor};` : ''}"
              >
                ${enHtml}
              </div>
            ` : ''}
          </div>
        </div>
      `;

      let stageInnerMarkup = '';

      if (isFrostedCard) {
        // LAYOUT 2: TWO-ZONE FROSTED VERSE CARD (Zone 1: Reference Strip + 1px Hairline | Zone 2: Scripture Body)
        const cardBg = isLightCanvas ? 'rgba(255, 255, 255, 0.72)' : 'rgba(10, 14, 24, 0.56)';
        const cardHeaderBg = isLightCanvas ? 'rgba(15, 23, 42, 0.05)' : 'rgba(255, 255, 255, 0.045)';
        const cardBorder = isLightCanvas ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.18)';
        const cardRadius = '28px';
        const hdrPadY = (1.15 * eff).toFixed(3);
        const hdrPadX = (2.6 * eff).toFixed(3);
        const bodyPadY = (2.4 * eff).toFixed(3);
        const bodyPadX = (3.0 * eff).toFixed(3);
        stageInnerMarkup = `
          <div
            class="fs-frosted-card w-full max-w-[94%] flex flex-col overflow-visible"
            style="background: ${cardBg}; border: 1px solid ${cardBorder}; border-radius: ${cardRadius};"
          >
            <div
              class="fs-stage-ref w-full flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"
              style="padding: ${hdrPadY}rem ${hdrPadX}rem; background: ${cardHeaderBg}; border-bottom: 1px solid ${hairlineColor}; border-top-left-radius: ${cardRadius}; border-top-right-radius: ${cardRadius};"
            >
              <span style="color: ${effTheme.badgeColor}; font-size: ${(baseRefRem * 0.84 * eff).toFixed(3)}rem; font-weight: 800; line-height: 1.40; letter-spacing: 0; font-family: ${headerPrimaryFont}; display: inline-flex; align-items: center; gap: 0.35em;">
                ${fsStarMotifInline}${escapeHtml(headerPrimaryText)}
              </span>
              ${showParallelInHeader ? `
                <span class="font-semibold tracking-[0.10em] opacity-85" style="color: ${effTheme.subColor}; font-size: ${(baseSubRefRem * 0.90 * eff).toFixed(3)}rem; line-height: 1.38; font-family: ${headerSecondaryFont};">
                  ${headerSecondaryHtml}
                </span>
              ` : ''}
            </div>
            <div style="padding: ${bodyPadY}rem ${bodyPadX}rem;">
              ${verseBodyMarkup}
            </div>
          </div>
        `;
      } else if (isGlassPill) {
        // LAYOUT 1: LIQUID GLASS REFERENCE PILL (Frosted Capsule + Top Specular Sheen, Top or Bottom)
        const pillPadX = (2.2 * eff).toFixed(3);
        const pillPadY = (0.62 * eff).toFixed(3);
        const pillMargin = refPosition === 'bottom' ? `margin-top: ${headerGapBottom}rem;` : `margin-bottom: ${headerGapBottom}rem;`;
        const refPillMarkup = `
          <div class="fs-mask" style="${pillMargin}">
            <div
              class="fs-stage-ref fs-liquid-glass-pill inline-flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1"
              style="padding: ${pillPadY}rem ${pillPadX}rem; background: ${pillBg}; border: 1px solid ${pillBorder}; border-radius: 9999px;"
            >
              <span class="relative z-10" style="color: ${pillTextColor}; font-size: ${(baseRefRem * 0.86 * eff).toFixed(3)}rem; font-weight: 800; line-height: 1.40; letter-spacing: 0; font-family: ${headerPrimaryFont}; display: inline-flex; align-items: center; gap: 0.35em;">
                ${fsStarMotifInline}${escapeHtml(headerPrimaryText)}
              </span>
              ${showParallelInHeader ? `
                <span class="relative z-10 font-semibold tracking-[0.10em] opacity-90" style="color: ${pillSubColor}; font-size: ${(baseSubRefRem * 0.88 * eff).toFixed(3)}rem; line-height: 1.38; font-family: ${headerSecondaryFont};">
                  ${headerSecondaryHtml}
                </span>
              ` : ''}
            </div>
          </div>
        `;
        stageInnerMarkup = refPosition === 'bottom'
          ? `${verseBodyMarkup}${refPillMarkup}`
          : `${refPillMarkup}${verseBodyMarkup}`;
      } else if (isAnchoredBar) {
        // LAYOUT 3: BOTTOM-ANCHORED SANCTUARY BAR (Oversized Verse Centered + Quiet Grounded Ref Bar at Bottom)
        const barPadX = (2.8 * eff).toFixed(3);
        const barPadY = (0.72 * eff).toFixed(3);
        const barRadius = '16px';
        const refBarMarkup = `
          <div class="fs-mask" style="margin-top: ${(2.0 * eff).toFixed(3)}rem;">
            <div
              class="fs-stage-ref fs-anchored-bar inline-flex flex-wrap items-baseline justify-center gap-x-5 gap-y-1"
              style="padding: ${barPadY}rem ${barPadX}rem; background: ${pillBg}; border: 1px solid ${pillBorder}; border-radius: ${barRadius};"
            >
              <span style="color: ${pillTextColor}; font-size: ${(baseRefRem * 0.84 * eff).toFixed(3)}rem; font-weight: 800; line-height: 1.40; letter-spacing: 0; font-family: ${headerPrimaryFont}; display: inline-flex; align-items: center; gap: 0.35em;">
                ${fsStarMotifInline}${escapeHtml(headerPrimaryText)}
              </span>
              ${showParallelInHeader ? `
                <span class="font-semibold tracking-[0.10em] opacity-85" style="color: ${pillSubColor}; font-size: ${(baseSubRefRem * 0.86 * eff).toFixed(3)}rem; line-height: 1.38; font-family: ${headerSecondaryFont};">
                  ${headerSecondaryHtml}
                </span>
              ` : ''}
            </div>
          </div>
        `;
        stageInnerMarkup = `${verseBodyMarkup}${refBarMarkup}`;
      } else if (isEditorial) {
        // LAYOUT 4 (DEFAULT): SANCTUARY EDITORIAL — Commanding Ref Left, Quiet Title-Case Parallel Right, Tapered Metallic Accent Hairline
        const editorialRuleBg = isLightCanvas
          ? `linear-gradient(90deg, ${effTheme.badgeColor}88 0%, rgba(15,23,42,0.16) 36%, rgba(15,23,42,0.06) 100%)`
          : `linear-gradient(90deg, ${effTheme.badgeColor}cc 0%, rgba(255,255,255,0.20) 36%, rgba(255,255,255,0.05) 100%)`;
        const refHeaderMarkup = `
          <div class="fs-mask w-full">
            <div class="fs-stage-ref w-full flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <span style="color: ${effTheme.badgeColor}; font-size: ${refSize}rem; font-weight: 800; line-height: 1.40; letter-spacing: 0; font-family: ${headerPrimaryFont}; display: inline-flex; align-items: center; gap: 0.35em;">
                ${fsStarMotifInline}${escapeHtml(headerPrimaryText)}${pageBadgeHtml}
              </span>
              ${showParallelInHeader ? `
                <span class="font-semibold opacity-85" style="color: ${effTheme.subColor}; font-size: ${subRefSize}rem; line-height: 1.38; letter-spacing: 0.02em; font-family: ${headerSecondaryFont}; font-variant-numeric: tabular-nums;">
                  ${headerSecondaryHtml}
                </span>
              ` : ''}
            </div>
          </div>
          <div
            class="fs-stage-divider w-full"
            style="height: 1.5px; background: ${editorialRuleBg}; margin-top: ${dividerMarginTop}rem; margin-bottom: ${dividerMarginBottom}rem; transform-origin: left center;"
          ></div>
        `;
        stageInnerMarkup = refPosition === 'bottom'
          ? `${verseBodyMarkup}<div class="w-full" style="margin-top: ${dividerMarginBottom}rem;">${refHeaderMarkup}</div>`
          : `${refHeaderMarkup}${verseBodyMarkup}`;
      } else if (isTagHeader) {
        const tagPadX = (1.6 * eff).toFixed(3);
        const tagPadY = (0.55 * eff).toFixed(3);
        const tagMargin = refPosition === 'bottom' ? `margin-top: ${headerGapBottom}rem;` : `margin-bottom: ${headerGapBottom}rem;`;
        const refHeaderMarkup = `
          <div class="fs-mask" style="${tagMargin}">
            <div
              class="fs-stage-ref inline-flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1"
              style="padding: ${tagPadY}rem ${tagPadX}rem; background: ${tagSurfaceBg}; border: 1px solid ${tagBorderColor}; border-radius: 8px;"
            >
              <span style="color: ${effTheme.badgeColor}; font-size: ${(baseRefRem * 0.90 * eff).toFixed(3)}rem; font-weight: 800; line-height: 1.40; letter-spacing: 0; font-family: ${headerPrimaryFont}; display: inline-flex; align-items: center; gap: 0.35em;">
                ${fsStarMotifInline}${escapeHtml(headerPrimaryText)}
              </span>
              ${showParallelInHeader ? `
                <span class="font-semibold tracking-[0.10em] opacity-80" style="color: ${effTheme.subColor}; font-size: ${(baseSubRefRem * 0.92 * eff).toFixed(3)}rem; line-height: 1.38; font-family: ${headerSecondaryFont};">
                  ${headerSecondaryHtml}
                </span>
              ` : ''}
            </div>
          </div>
        `;
        stageInnerMarkup = refPosition === 'bottom' ? `${verseBodyMarkup}${refHeaderMarkup}` : `${refHeaderMarkup}${verseBodyMarkup}`;
      } else {
        const centeredMargin = refPosition === 'bottom' ? `margin-top: ${headerGapBottom}rem;` : `margin-bottom: ${headerGapBottom}rem;`;
        const refHeaderMarkup = `
          <div class="fs-mask w-full" style="${centeredMargin}">
            <div class="fs-stage-ref flex flex-wrap items-baseline justify-center gap-x-5 gap-y-1">
              <span style="color: ${effTheme.badgeColor}; font-size: ${refSize}rem; font-weight: 800; line-height: 1.40; letter-spacing: 0; font-family: ${headerPrimaryFont}; display: inline-flex; align-items: center; gap: 0.35em;">
                ${fsStarMotifInline}${escapeHtml(headerPrimaryText)}${pageBadgeHtml}
              </span>
              ${showParallelInHeader ? `
                <span class="font-semibold tracking-[0.10em] opacity-80" style="color: ${effTheme.subColor}; font-size: ${subRefSize}rem; line-height: 1.38; font-family: ${headerSecondaryFont};">
                  ${headerSecondaryHtml}
                </span>
              ` : ''}
            </div>
          </div>
        `;
        stageInnerMarkup = refPosition === 'bottom' ? `${verseBodyMarkup}${refHeaderMarkup}` : `${refHeaderMarkup}${verseBodyMarkup}`;
      }

      return `
        ${mediaMarkup}
        <div
          class="fs-wrapper ${animClass} ${lightClass} ${visibilityClass} absolute inset-0 z-10 flex flex-col justify-center ${alignClasses} pointer-events-none"
          data-fs-root="1"
          style="${backdropStyle} ${padStyle} ${glassTextShadow} font-family: ${fontStack};"
        >
          ${backdropLayerMarkup}
          <div class="fs-inner-stage relative z-10 w-full flex flex-col ${alignClasses}" data-fs-content-key="${escapeHtml(contentKey)}" style="transform-origin: ${isEditorial ? 'left center' : 'center center'};">
            ${stageInnerMarkup}
          </div>
        </div>
      `;
    }
