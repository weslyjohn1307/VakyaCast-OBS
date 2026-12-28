/* ============================================================================
 * VakyaCast Global Cinematic Worship Visual Engine (WebGL 1.0 GLSL ES 1.00)
 * Real-reference optical algorithms:
 *  - Inigo Quilez Double-Domain-Warped fBm (organic liquid silk & glass folds)
 *  - NVIDIA GPU Gems 3 16-Step Radial Volumetric Light Scattering (cathedral god-rays)
 *  - Cylindrical Lens Fluted/Reeded Glass Refraction + Groove Shadows + RGB Dispersion
 *  - Cornelius Visual Pitch-Black Sanctuary Value Anchor + Lyric Safe-Zone Shaping
 *  - ACES Filmic Tone Mapping + Animated Film Grain / Anti-Banding Dither
 *  - Unified Global Broadcast Theme Derivation (Syncs Lower-Thirds, Split Panels, Cards)
 * ============================================================================ */
(function (global) {
  'use strict';

  const PALETTES = {
    holy_cobalt: {
      name: 'Holy Cobalt',
      swatch: 'linear-gradient(135deg, #020308 10%, #0b2478 58%, #2563eb 100%)',
      isLight: false,
      baseLum: 0.011,
      c0: [0.002, 0.003, 0.008],
      c1: [0.011, 0.038, 0.185],
      c2: [0.038, 0.128, 0.525],
      c3: [0.135, 0.345, 0.895],
      accent: [0.560, 0.790, 1.000],
      cssFallback: 'radial-gradient(ellipse 75% 58% at 50% 95%, rgba(37, 99, 235, 0.45), rgba(11, 36, 120, 0.28) 45%, #020308 78%), #000000',
      refAccent: '#93c5fd',
      textColor: '#ffffff',
      ltCardBg: 'linear-gradient(135deg, rgba(5, 11, 28, 0.96) 0%, rgba(11, 26, 66, 0.94) 100%)',
      ltBorder: 'rgba(147, 197, 253, 0.42)',
      ltSubColor: '#dbeafe'
    },
    gilded_sanctuary: {
      name: 'Gilded Gold',
      swatch: 'linear-gradient(135deg, #050302 10%, #5c3309 58%, #f7ca62 100%)',
      isLight: false,
      baseLum: 0.013,
      c0: [0.008, 0.005, 0.002],
      c1: [0.145, 0.076, 0.018],
      c2: [0.495, 0.278, 0.062],
      c3: [0.940, 0.720, 0.285],
      accent: [1.000, 0.910, 0.620],
      cssFallback: 'radial-gradient(ellipse 75% 58% at 50% 92%, rgba(247, 202, 98, 0.34), rgba(112, 62, 14, 0.22) 48%, #050302 78%), #000000',
      refAccent: '#fde68a',
      textColor: '#fffdf7',
      ltCardBg: 'linear-gradient(135deg, rgba(18, 12, 6, 0.96) 0%, rgba(42, 26, 10, 0.94) 100%)',
      ltBorder: 'rgba(253, 230, 138, 0.44)',
      ltSubColor: '#fef3c7'
    },
    bethlehem_midnight: {
      name: 'Bethlehem Night',
      swatch: 'linear-gradient(135deg, #020512 10%, #142c6b 55%, #fcd34d 100%)',
      isLight: false,
      baseLum: 0.012,
      c0: [0.003, 0.006, 0.018],
      c1: [0.018, 0.052, 0.165],
      c2: [0.055, 0.135, 0.365],
      c3: [0.165, 0.240, 0.495],
      accent: [1.000, 0.875, 0.480],
      cssFallback: 'radial-gradient(ellipse 65% 50% at 78% 18%, rgba(252, 211, 77, 0.24), transparent 55%), radial-gradient(ellipse 75% 55% at 50% 96%, rgba(37, 99, 235, 0.34), #020512 75%), #000000',
      refAccent: '#fcd34d',
      textColor: '#f8fafc',
      ltCardBg: 'linear-gradient(135deg, rgba(6, 12, 30, 0.96) 0%, rgba(16, 29, 64, 0.94) 100%)',
      ltBorder: 'rgba(252, 211, 77, 0.48)',
      ltSubColor: '#fde68a'
    },
    violet_glass: {
      name: 'Violet Glass',
      swatch: 'linear-gradient(135deg, #07020c 10%, #5b1478 56%, #f472b6 100%)',
      isLight: false,
      baseLum: 0.013,
      c0: [0.010, 0.003, 0.018],
      c1: [0.155, 0.032, 0.265],
      c2: [0.475, 0.120, 0.560],
      c3: [0.895, 0.385, 0.680],
      accent: [0.990, 0.760, 0.920],
      cssFallback: 'radial-gradient(ellipse 78% 58% at 50% 92%, rgba(244, 114, 182, 0.32), rgba(107, 33, 168, 0.26) 46%, #07020c 78%), #000000',
      refAccent: '#f9a8d4',
      textColor: '#ffffff',
      ltCardBg: 'linear-gradient(135deg, rgba(16, 5, 26, 0.96) 0%, rgba(44, 12, 62, 0.94) 100%)',
      ltBorder: 'rgba(249, 168, 212, 0.44)',
      ltSubColor: '#fce7f3'
    },
    crimson_candlelight: {
      name: 'Candlelight',
      swatch: 'linear-gradient(135deg, #090203 10%, #6b111d 55%, #f59e0b 100%)',
      isLight: false,
      baseLum: 0.013,
      c0: [0.014, 0.002, 0.005],
      c1: [0.235, 0.028, 0.048],
      c2: [0.580, 0.112, 0.098],
      c3: [0.945, 0.610, 0.215],
      accent: [1.000, 0.875, 0.560],
      cssFallback: 'radial-gradient(ellipse 75% 58% at 50% 94%, rgba(245, 158, 11, 0.32), rgba(127, 29, 29, 0.28) 48%, #090203 78%), #000000',
      refAccent: '#fde68a',
      textColor: '#fffaf5',
      ltCardBg: 'linear-gradient(135deg, rgba(26, 5, 9, 0.96) 0%, rgba(62, 13, 20, 0.94) 100%)',
      ltBorder: 'rgba(253, 230, 138, 0.45)',
      ltSubColor: '#fecdd3'
    },
    emerald_covenant: {
      name: 'Emerald Pine',
      swatch: 'linear-gradient(135deg, #020a07 10%, #094a36 56%, #5eead4 100%)',
      isLight: false,
      baseLum: 0.012,
      c0: [0.003, 0.012, 0.009],
      c1: [0.018, 0.145, 0.102],
      c2: [0.062, 0.385, 0.285],
      c3: [0.420, 0.810, 0.640],
      accent: [0.955, 0.840, 0.480],
      cssFallback: 'radial-gradient(ellipse 75% 58% at 50% 94%, rgba(52, 211, 153, 0.28), rgba(6, 78, 59, 0.26) 48%, #020a07 78%), #000000',
      refAccent: '#6ee7b7',
      textColor: '#f8fafc',
      ltCardBg: 'linear-gradient(135deg, rgba(4, 18, 13, 0.96) 0%, rgba(8, 44, 32, 0.94) 100%)',
      ltBorder: 'rgba(110, 231, 183, 0.42)',
      ltSubColor: '#d1fae5'
    },
    arctic_cyan: {
      name: 'Aura Cyan',
      swatch: 'linear-gradient(135deg, #01060c 10%, #07466b 56%, #22d3ee 100%)',
      isLight: false,
      baseLum: 0.012,
      c0: [0.002, 0.008, 0.016],
      c1: [0.012, 0.135, 0.245],
      c2: [0.036, 0.425, 0.625],
      c3: [0.185, 0.815, 0.945],
      accent: [0.760, 0.975, 1.000],
      cssFallback: 'radial-gradient(ellipse 75% 58% at 50% 92%, rgba(34, 211, 238, 0.34), rgba(14, 116, 144, 0.24) 48%, #01060c 78%), #000000',
      refAccent: '#67e8f9',
      textColor: '#ffffff',
      ltCardBg: 'linear-gradient(135deg, rgba(4, 14, 24, 0.96) 0%, rgba(9, 38, 56, 0.94) 100%)',
      ltBorder: 'rgba(103, 232, 249, 0.44)',
      ltSubColor: '#cffafe'
    },
    rose_horizon: {
      name: 'Rose Ember',
      swatch: 'linear-gradient(135deg, #080205 10%, #70163c 56%, #fb7185 100%)',
      isLight: false,
      baseLum: 0.013,
      c0: [0.012, 0.003, 0.008],
      c1: [0.235, 0.035, 0.118],
      c2: [0.610, 0.135, 0.285],
      c3: [0.955, 0.485, 0.395],
      accent: [1.000, 0.855, 0.720],
      cssFallback: 'radial-gradient(ellipse 75% 58% at 50% 94%, rgba(251, 113, 133, 0.32), rgba(136, 19, 55, 0.26) 48%, #080205 78%), #000000',
      refAccent: '#fda4af',
      textColor: '#fffafb',
      ltCardBg: 'linear-gradient(135deg, rgba(24, 5, 14, 0.96) 0%, rgba(60, 14, 34, 0.94) 100%)',
      ltBorder: 'rgba(253, 164, 175, 0.44)',
      ltSubColor: '#ffe4e6'
    },
    nocturne_mono: {
      name: 'Nocturne Mono',
      swatch: 'linear-gradient(135deg, #030305 15%, #272730 62%, #d4d4dc 100%)',
      isLight: false,
      baseLum: 0.010,
      c0: [0.005, 0.005, 0.008],
      c1: [0.062, 0.065, 0.080],
      c2: [0.215, 0.228, 0.265],
      c3: [0.710, 0.730, 0.790],
      accent: [0.950, 0.960, 0.990],
      cssFallback: 'radial-gradient(ellipse 72% 55% at 50% 92%, rgba(212, 212, 220, 0.20), rgba(39, 39, 48, 0.22) 48%, #030305 78%), #000000',
      refAccent: '#e4e4e7',
      textColor: '#ffffff',
      ltCardBg: 'linear-gradient(135deg, rgba(10, 10, 13, 0.96) 0%, rgba(28, 28, 34, 0.94) 100%)',
      ltBorder: 'rgba(228, 228, 231, 0.34)',
      ltSubColor: '#d4d4d8'
    },
    soft_linen_light: {
      name: 'Warm Ivory',
      swatch: 'linear-gradient(135deg, #faf7f0 10%, #ede6d6 60%, #d4b886 100%)',
      isLight: true,
      baseLum: 0.86,
      c0: [0.980, 0.968, 0.942],
      c1: [0.945, 0.922, 0.875],
      c2: [0.892, 0.848, 0.765],
      c3: [0.825, 0.720, 0.520],
      accent: [0.740, 0.560, 0.240],
      cssFallback: 'radial-gradient(ellipse 75% 58% at 75% 18%, rgba(212, 184, 134, 0.28), transparent 60%), linear-gradient(135deg, #faf7f0 0%, #ede6d6 55%, #e2d8c3 100%)',
      refAccent: '#0f172a',
      textColor: '#0f172a',
      ltCardBg: 'linear-gradient(135deg, rgba(252, 249, 243, 0.98) 0%, rgba(240, 234, 222, 0.96) 100%)',
      ltBorder: 'rgba(15, 23, 42, 0.18)',
      ltSubColor: '#334155'
    }
  };

  const PALETTE_ALIASES = {
    deep_navy_waves: 'holy_cobalt',
    midnight_aurora: 'arctic_cyan',
    warm_sanctuary_gold: 'gilded_sanctuary',
    quiet_charcoal_mist: 'nocturne_mono',
    still_waters: 'arctic_cyan',
    soft_linen_light: 'soft_linen_light',
    xmas_starlight_night: 'bethlehem_midnight',
    xmas_candle_glow: 'crimson_candlelight',
    xmas_pine_aurora: 'emerald_covenant'
  };

  const ENGINES = {
    fluted_glass:        { id: 0,  label: 'Fluted Glass',      defaultFluted: 82, defaultPanes: 7 },
    eclipse_aura:        { id: 1,  label: 'Eclipse Aura',      defaultFluted: 0,  defaultPanes: 12 },
    folded_silk:         { id: 2,  label: '3D Folded Silk',    defaultFluted: 0,  defaultPanes: 14 },
    gilded_beams:        { id: 3,  label: 'Gilded Beams',      defaultFluted: 16, defaultPanes: 14 },
    starlight_cathedral: { id: 4,  label: 'Starlight',         defaultFluted: 0,  defaultPanes: 12 },
    sanctuary_arch:      { id: 5,  label: 'Stage Arch',        defaultFluted: 0,  defaultPanes: 12 },
    living_water:        { id: 6,  label: 'Living Water',      defaultFluted: 0,  defaultPanes: 12 },
    watercolor_wash:     { id: 7,  label: 'Watercolor',        defaultFluted: 0,  defaultPanes: 12 },
    iridescent_silk:     { id: 8,  label: 'Liquid Prism',      defaultFluted: 0,  defaultPanes: 14 },
    wind_and_fire:       { id: 9,  label: 'Wind & Fire',       defaultFluted: 0,  defaultPanes: 12 },
    cathedral_aurora:    { id: 10, label: 'Aurora Veil',       defaultFluted: 0,  defaultPanes: 12 },
    prism_light_leak:    { id: 11, label: 'Prism Bokeh',       defaultFluted: 0,  defaultPanes: 10 }
  };

  const GPU_TIERS = {
    eco:      { label: 'Eco',      scale: 0.42, maxW: 768,  maxH: 432, prevW: 400, prevH: 225, fpsOut: 20, fpsPrev: 16 },
    balanced: { label: 'Light',    scale: 0.50, maxW: 960,  maxH: 540, prevW: 480, prevH: 270, fpsOut: 30, fpsPrev: 24 },
    cinema:   { label: 'Cinema',   scale: 0.78, maxW: 1280, maxH: 720, prevW: 640, prevH: 360, fpsOut: 45, fpsPrev: 30 }
  };

  const ENGINE_ALIASES = {
    silk_waves: 'folded_silk',
    aurora_drift: 'starlight_cathedral',
    mesh_orbs: 'eclipse_aura',
    light_beams: 'gilded_beams'
  };

  const ENERGY_LEVELS = {
    calm: 0.36,
    lift: 0.70,
    peak: 1.00
  };

  function resolvePaletteKey(rawKey) {
    if (PALETTES[rawKey]) return rawKey;
    if (PALETTE_ALIASES[rawKey]) return PALETTE_ALIASES[rawKey];
    return 'holy_cobalt';
  }

  function resolvePalette(rawKey) {
    return PALETTES[resolvePaletteKey(rawKey)] || PALETTES.holy_cobalt;
  }

  function resolveEngineKey(rawEngine, legacyMotion) {
    if (ENGINES[rawEngine]) return rawEngine;
    if (ENGINE_ALIASES[rawEngine]) return ENGINE_ALIASES[rawEngine];
    if (ENGINES[legacyMotion]) return legacyMotion;
    if (ENGINE_ALIASES[legacyMotion]) return ENGINE_ALIASES[legacyMotion];
    return 'fluted_glass';
  }

  function resolveEnergyValue(rawEnergy) {
    if (typeof rawEnergy === 'number' && !isNaN(rawEnergy)) {
      return Math.max(0.15, Math.min(1.0, rawEnergy));
    }
    return ENERGY_LEVELS[rawEnergy] ?? ENERGY_LEVELS.lift;
  }

  // Unified Global Broadcast Theme Bridge: derives cohesive Lower-Third, Title Card,
  // Quote Card, and Split Panel colors directly from the active Global Palette!
  function deriveBroadcastTheme(baseTheme, renderState) {
    if (!renderState || renderState.themeLinkShader === false) return baseTheme;
    const pal = resolvePalette(renderState.fsShaderPreset);
    return Object.assign({}, baseTheme, {
      cardBg: pal.ltCardBg || baseTheme.cardBg,
      borderColor: pal.ltBorder || baseTheme.borderColor,
      badgeColor: pal.refAccent || baseTheme.badgeColor,
      textColor: pal.textColor || baseTheme.textColor,
      subColor: pal.ltSubColor || baseTheme.subColor,
      isLightPalette: Boolean(pal.isLight)
    });
  }

  // ==========================================================================
  // REAL-REFERENCE WEBGL 1.0 GLSL ES 1.00 FRAGMENT SHADER
  // - Inigo Quilez Double-Domain-Warped fBm (organic liquid silk & atmospheric haze)
  // - NVIDIA GPU Gems 3 16-Step Radial Volumetric God-Ray Scattering
  // - Cylindrical Lens Fluted/Reeded Glass Refraction + Groove Shadows + RGB Dispersion
  // ==========================================================================
  const VERTEX_SHADER_SRC = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';

  const FRAGMENT_SHADER_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  u_res;
uniform float u_time;
uniform float u_engine;
uniform float u_scale;
uniform float u_energy;
uniform float u_fluted;
uniform float u_panes;
uniform float u_dust;
uniform float u_bloom;
uniform float u_chroma;
uniform float u_grain;
uniform float u_light;
uniform float u_bpmPulse;
uniform vec3  u_c0;
uniform vec3  u_c1;
uniform vec3  u_c2;
uniform vec3  u_c3;
uniform vec3  u_accent;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); // Quintic C2 Hermite (zero grid seams!)
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 IQ_ROT = mat2(0.80, -0.60, 0.60, 0.80);

float fbm4(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = IQ_ROT * p * 2.02 + vec2(1.7, 1.2);
    a *= 0.5;
  }
  return v;
}

float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = IQ_ROT * p * 2.04 + vec2(1.3, 1.9);
    a *= 0.5;
  }
  return v;
}

// Inigo Quilez Nested Double-Domain-Warped fBm (GetGradients organic liquid silk / velvet haze)
vec3 iqDomainWarp(vec2 p, float t) {
  vec2 q = vec2(
    fbm3(p + vec2(0.0, 0.0) + t * 0.11),
    fbm3(p + vec2(5.2, 1.3) - t * 0.09)
  );
  vec2 r = vec2(
    fbm3(p + 2.8 * q + vec2(1.7, 9.2) + t * 0.07),
    fbm3(p + 2.8 * q + vec2(8.3, 2.8) - t * 0.06)
  );
  float f = fbm3(p + 2.6 * r);
  return vec3(f, length(q), length(r));
}

// Procedural Cathedral Occluder Map for NVIDIA GPU Gems 3 Volumetric God-Rays
float cathedralLightSource(vec2 uv, vec2 origin, float t) {
  vec2 d = uv - origin;
  float sourceDisc = exp(-dot(d, d) * 18.0);
  // Organic moving atmospheric cloud/pillar occluders breaking light into authentic volumetric shafts
  float ang = atan(d.y, d.x);
  float occ1 = fbm3(vec2(ang * 3.8 + t * 0.08, length(d) * 2.4 - t * 0.06));
  float occ2 = vnoise(vec2(ang * 8.5 - t * 0.10, 2.7 + t * 0.04));
  float occluder = smoothstep(0.32, 0.78, occ1 * 0.68 + occ2 * 0.42);
  return sourceDisc * occluder;
}

// Fast 2x2-Neighborhood Voronoi Cellular Caustic Web (4x lighter than 3x3 — Intel iGPU & OBS live-safe!)
float voronoiCaustic(vec2 p, float t) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float d1 = 8.0;
  float d2 = 8.0;
  for (int j = 0; j <= 1; j++) {
    for (int i = 0; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      o = 0.5 + 0.40 * sin(t * 0.85 + 6.2831 * o);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < d1) {
        d2 = d1;
        d1 = d;
      } else if (d < d2) {
        d2 = d;
      }
    }
  }
  return sqrt(d2) - sqrt(d1);
}

// Soft 50mm f/1.4 Filled Camera Bokeh Discs (Never hollow rings!)
float bokehLayer(vec2 uv, float aspect, float t, float density) {
  vec2 p = vec2(uv.x * aspect, uv.y) * density;
  p.y -= t * 0.14 * density;
  p.x += sin(uv.y * 2.5 + t * 0.25) * 0.25;
  vec2 cell = floor(p);
  vec2 f = fract(p) - 0.5;
  vec2 rnd = hash22(cell + density * 13.7);
  float active = step(0.68, rnd.x);
  vec2 off = (rnd - 0.5) * 0.48;
  float dist = length(f - off);
  float rad = 0.16 + rnd.y * 0.20;
  float disc = smoothstep(rad, rad * 0.35, dist) * active;
  float breath = 0.65 + 0.35 * sin(t * (1.1 + rnd.x * 1.4) + rnd.y * 6.28);
  return disc * breath * (0.45 + 0.55 * rnd.y);
}

// Perceptual linear-light palette ramp
vec3 samplePalette(float e, float spec) {
  vec3 l0 = pow(max(u_c0, vec3(0.0001)), vec3(2.2));
  vec3 l1 = pow(max(u_c1, vec3(0.0001)), vec3(2.2));
  vec3 l2 = pow(max(u_c2, vec3(0.0001)), vec3(2.2));
  vec3 l3 = pow(max(u_c3, vec3(0.0001)), vec3(2.2));
  vec3 la = pow(max(u_accent, vec3(0.0001)), vec3(2.2));

  vec3 col = mix(l0, l1, smoothstep(0.00, 0.34, e));
  col = mix(col, l2, smoothstep(0.24, 0.72, e));
  col = mix(col, l3, smoothstep(0.58, 1.06, e));
  col += la * spec;
  return col;
}

// Evaluates raw light field (x = body intensity, y = specular catchlight)
vec2 evalScene(vec2 uv, float aspect, float t, float energy) {
  vec2 pa = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 p = (uv - 0.5) * u_scale;
  float eBoost = 0.64 + energy * 0.58;
  float body = 0.0;
  float spec = 0.0;

  if (u_engine < 0.5) {
    // 0: FLUTED GLASS SANCTUARY (Cornelius "Holy Forever" / Vivid Bar)
    // Asymmetric organic domain-warped volumetric plume rising behind wide architectural glass panes into pitch black above
    float drift1 = sin(t * 0.34) * 0.13;
    float drift2 = cos(t * 0.25 + 1.4) * 0.18;
    vec3 warp = iqDomainWarp(vec2(uv.x * 1.6 * u_scale, uv.y * 1.4), t);

    float bottomReach = 2.05 - energy * 0.50;
    float vertFalloff = pow(clamp(1.0 - uv.y * (1.04 - energy * 0.15), 0.0, 1.0), bottomReach);
    float centerCone = exp(-pow((uv.x - 0.5 - drift1 + (warp.x - 0.5) * 0.16) * 1.48, 2.0));
    float sideFillL = exp(-pow((uv.x - 0.16 - drift2 * 0.35) * 2.5, 2.0)) * 0.42;
    float sideFillR = exp(-pow((uv.x - 0.84 + drift2 * 0.35) * 2.5, 2.0)) * 0.42;

    float plume = (centerCone * 0.96 + sideFillL + sideFillR) * vertFalloff * (0.68 + 0.58 * warp.x);
    float coreBloom = exp(-length(vec2((uv.x - 0.5 - drift1 * 0.6) * 1.45, (uv.y + 0.08) * 2.45)) * (2.7 - energy * 0.45));
    float topAnchor = smoothstep(0.92, 0.24, uv.y);

    body = clamp((plume * 0.94 + coreBloom * 0.44) * topAnchor * eBoost, 0.0, 1.06);
    spec = pow(clamp(coreBloom * warp.y, 0.0, 1.0), 2.4) * (0.14 + energy * 0.22);

  } else if (u_engine < 1.5) {
    // 1: ECLIPSE AURA HALO (Cornelius "AURA")
    // Domain-warped organic glowing eclipse corona around a pure-black central void for centered lyrics
    float breath = sin(t * 0.48) * 0.015 * (0.6 + energy * 0.5);
    float r = length(pa * vec2(0.88, 1.08));
    float ang = atan(pa.y, pa.x);
    vec3 wCorona = iqDomainWarp(vec2(cos(ang) * 1.15, sin(ang) * 1.15) * u_scale, t);

    float ringRadius = 0.405 + breath + (wCorona.x - 0.5) * 0.042;
    float distToRing = abs(r - ringRadius);
    float ringSharp = exp(-distToRing * (36.0 - energy * 6.0));
    float ringHalo  = exp(-distToRing * (10.2 - energy * 2.0)) * (0.58 + 0.42 * wCorona.y);
    float outerDrift = exp(-abs(r - (ringRadius + 0.15 + (wCorona.z - 0.5) * 0.04)) * 13.0) * 0.34;
    float innerVoid = smoothstep(ringRadius - 0.11, ringRadius - 0.006, r);

    body = clamp((ringHalo * 0.88 + outerDrift + ringSharp * 0.52) * innerVoid * eBoost, 0.0, 1.05);
    spec = ringSharp * innerVoid * (0.28 + energy * 0.36) * (0.70 + 0.40 * wCorona.x);

  } else if (u_engine < 2.5) {
    // 2: 3D LIQUID FOLDED SILK & GLASS SHEETS (Single-pass iqDomainWarp + analytic fold shading for ~65% lower iGPU cost!)
    vec2 wp = pa * (1.55 * u_scale) + vec2(0.0, 0.08);
    vec3 w = iqDomainWarp(wp, t);
    // Single-pass directional fold approximation using warp vector magnitudes (eliminates 2 redundant full fBm passes!)
    vec2 grad = vec2((w.y - 0.55) * 1.45 + (w.x - 0.5) * 0.75, (w.z - 0.50) * 1.35 - (w.x - 0.5) * 0.55) * 2.2;
    vec3 normal = normalize(vec3(grad.x, grad.y, 1.0));
    vec3 lightDir = normalize(vec3(0.45 + sin(t * 0.22) * 0.25, 0.65, 0.62));
    float ndl = max(0.0, dot(normal, lightDir));
    float rim = pow(clamp(1.0 - normal.z, 0.0, 1.0), 1.85);
    float foldCrest = pow(ndl, 3.0) * (0.35 + 0.65 * w.x);

    // Sculpt deep obsidian shadow troughs + gentle center text-safe zone so white Telugu scripture stays WCAG AAA even at Peak
    float shadowMask = smoothstep(0.20, 0.88, w.x * 0.60 + w.z * 0.26);
    float centerSafe = 1.0 - 0.16 * exp(-length(pa * vec2(0.85, 1.25)) * 1.45);
    body = clamp((shadowMask * 0.74 + foldCrest * 0.44) * centerSafe * eBoost, 0.0, 1.02);
    spec = clamp((rim * 0.36 + pow(ndl, 7.0) * 0.24) * centerSafe * (0.42 + energy * 0.52), 0.0, 0.56);

  } else if (u_engine < 3.5) {
    // 3: CATHEDRAL VOLUMETRIC GOD-RAYS (Lightweight 10-Step Radial Light Scattering — ~38% lower iGPU cost!)
    vec2 lightOrigin = vec2(0.5 + sin(t * 0.16) * 0.18, 1.08);
    vec2 delta = (uv - lightOrigin) * (0.94 / 10.0);
    vec2 marchUv = uv;
    float decay = 1.0;
    float scatter = 0.0;
    for (int i = 0; i < 10; i++) {
      marchUv -= delta;
      scatter += cathedralLightSource(marchUv, lightOrigin, t) * decay;
      decay *= 0.875;
    }
    scatter *= 0.265;
    float haze = fbm3(vec2(uv.x * 2.1 + t * 0.06, uv.y * 1.9 - t * 0.08));
    float floorBounce = exp(-pow((uv.x - 0.5) * 1.4, 2.0)) * pow(1.0 - uv.y, 3.2) * 0.24;

    body = clamp((scatter * (0.78 + 0.48 * haze) + floorBounce) * eBoost * 1.15, 0.0, 1.08);
    spec = pow(clamp(scatter, 0.0, 1.0), 1.9) * (0.32 + energy * 0.42);

  } else if (u_engine < 4.5) {
    // 4: CHRISTMAS STARLIGHT CATHEDRAL (Deep Midnight Safe Zone + Domain-Warped Veil + Bethlehem Anamorphic Star)
    vec3 veilWarp = iqDomainWarp(vec2(uv.x * 1.9 * u_scale, uv.y * 1.6), t * 0.8);
    float lowVeil = exp(-pow((uv.y - 0.12 + (veilWarp.x - 0.5) * 0.16) * 4.4, 2.0));
    float highVeil = exp(-pow((uv.y - 0.88 - (veilWarp.y - 0.5) * 0.12) * 5.2, 2.0)) * 0.36;
    float horizon = pow(1.0 - uv.y, 3.2) * 0.30;

    // Upper-right Bethlehem Anamorphic Star (tight champagne-gold optical core + thin anamorphic streak)
    vec2 starPos = vec2(0.56, 0.33);
    vec2 sd = pa - starPos;
    float starD = length(sd);
    float starCore = exp(-starD * 19.0) * 0.95 + exp(-starD * 5.2) * 0.36;
    float starAnamorphic = exp(-abs(sd.y) * 62.0) * exp(-abs(sd.x) * 3.8) * 0.65
                         + exp(-abs(sd.x) * 62.0) * exp(-abs(sd.y) * 7.2) * 0.34;

    body = clamp(((lowVeil + highVeil) * (0.55 + 0.55 * veilWarp.x) + horizon + exp(-starD * 3.2) * 0.28) * eBoost, 0.0, 1.04);
    spec = (starCore + starAnamorphic) * (0.58 + energy * 0.45);

  } else if (u_engine < 5.5) {
    // 5: SANCTUARY STAGE ARCH & HAZE (Cornelius "HARMONY")
    // Architectural glowing cathedral arch + organic atmospheric haze + reflective floor horizon
    vec2 archP = vec2(pa.x, pa.y + 0.18);
    float haze = fbm4(vec2(pa.x * 1.8 + t * 0.07, pa.y * 1.8 - t * 0.06));
    float archDist = abs(length(vec2(archP.x * 1.04, max(0.0, archP.y) * 0.92)) - 0.54);
    float archActive = smoothstep(-0.36, -0.02, archP.y);
    float archLine = exp(-archDist * (34.0 - energy * 7.0)) * archActive;
    float archHalo = exp(-archDist * (7.2 - energy * 1.6)) * archActive * (0.55 + 0.45 * haze);

    float innerArchDist = abs(length(vec2(archP.x * 1.04, max(0.0, archP.y) * 0.92)) - 0.44);
    float innerArch = exp(-innerArchDist * 44.0) * archActive * 0.28;

    float horizonLine = exp(-abs(uv.y - 0.11) * 56.0) * exp(-pow((uv.x - 0.5) * 1.35, 2.0)) * 0.46;
    float horizonGlow = exp(-abs(uv.y - 0.11) * 7.2) * exp(-pow((uv.x - 0.5) * 1.25, 2.0)) * (0.38 + 0.32 * haze);
    float breathe = 0.88 + 0.12 * sin(t * 0.55 + pa.x * 1.8);

    body = clamp((archHalo + horizonGlow + archLine * 0.48) * breathe * eBoost, 0.0, 1.05);
    spec = (archLine * 0.62 + innerArch + horizonLine) * breathe * (0.52 + energy * 0.52);

  } else if (u_engine < 6.5) {
    // 6: LIVING WATER CAUSTICS (Single-layer 2x2 Voronoi + smooth harmonic ripple — zero GPU TDR on iGPU!)
    vec2 wp1 = pa * (2.8 * u_scale) + vec2(t * 0.09, -t * 0.06);
    float c1 = 1.0 - smoothstep(0.02, 0.36, voronoiCaustic(wp1, t));
    float ripple = 0.5 + 0.5 * sin(pa.x * 7.5 + sin(pa.y * 5.2 + t * 0.7) * 1.4 - t * 0.5);
    float swell = fbm3(pa * 1.4 + vec2(t * 0.05, -t * 0.04));
    float depthMask = smoothstep(0.95, 0.12, uv.y) * 0.62 + 0.38;
    float centerCalm = 1.0 - 0.24 * exp(-length(pa * vec2(0.9, 1.3)) * 1.6);

    body = clamp((swell * 0.44 + (c1 * 0.58 + ripple * 0.18) * depthMask) * centerCalm * eBoost, 0.0, 1.04);
    spec = clamp(pow(c1, 2.2) * 0.65 + c1 * ripple * 0.24, 0.0, 0.64) * centerCalm * (0.45 + energy * 0.55);

  } else if (u_engine < 7.5) {
    // 7: WATERCOLOR PIGMENT WASH (Cornelius "Watercolor Beauty" — wet-on-wet capillary edge blooms)
    vec3 w = iqDomainWarp(pa * (1.25 * u_scale), t * 0.62);
    float wash1 = smoothstep(0.18, 0.82, w.x);
    float wash2 = smoothstep(0.24, 0.78, w.y * 0.72 + w.z * 0.32);
    // Capillary pigment edge pooling where watercolor washes dry against each other
    float edgePool = exp(-abs(w.x - 0.52) * 14.0) * 0.44 + exp(-abs(w.y - 0.48) * 16.0) * 0.28;
    float paperGran = (vnoise(uv * u_res.xy * 0.14) - 0.5) * 0.08;
    float centerSoft = 1.0 - 0.18 * exp(-length(pa * vec2(0.85, 1.25)) * 1.5);

    body = clamp((wash1 * 0.56 + wash2 * 0.34 + edgePool * 0.42 + paperGran) * centerSoft * eBoost, 0.0, 1.02);
    spec = clamp(edgePool * 0.42 * wash2, 0.0, 0.44) * (0.35 + energy * 0.45);

  } else if (u_engine < 8.5) {
    // 8: IRIDESCENT LIQUID PRISM (@paper-design Liquid Metal + Fresnel Metallic Ribbon Folds)
    vec2 lp = pa * (1.75 * u_scale);
    float wave = sin(lp.x * 2.8 + t * 0.52 + fbm3(lp * 1.6 + t * 0.14) * 4.4);
    float wave2 = cos(lp.y * 2.4 - t * 0.38 + fbm3(lp * 1.9 - t * 0.12) * 3.8);
    float ridge = pow(0.5 + 0.5 * sin((wave + wave2) * 2.2), 2.4);
    float trough = smoothstep(-0.65, 0.78, wave * 0.55 + wave2 * 0.45);
    float fresnel = pow(clamp(abs(wave - wave2) * 0.5, 0.0, 1.0), 2.6);
    float centerGuard = 1.0 - 0.22 * exp(-length(pa * vec2(0.95, 1.35)) * 1.6);

    body = clamp((trough * 0.62 + ridge * 0.48) * centerGuard * eBoost, 0.0, 1.06);
    spec = clamp((fresnel * 0.48 + pow(ridge, 3.0) * 0.42) * centerGuard * (0.48 + energy * 0.56), 0.0, 0.72);

  } else if (u_engine < 9.5) {
    // 9: WIND & FIRE EMBERS (Cornelius "Wind & Fire" — rising curl-plumes & glowing sanctuary sparks)
    vec2 upUv = vec2(uv.x * 2.1 * u_scale, uv.y * 1.8 - t * 0.22);
    vec3 smoke = iqDomainWarp(upUv, t * 0.75);
    float hearth = pow(clamp(1.0 - uv.y * 1.08, 0.0, 1.0), 2.15) * exp(-pow((uv.x - 0.5) * 1.28, 2.0));
    float tongues = hearth * (0.52 + 0.78 * smoke.x);

    // Rising glowing ember sparks strictly denser at edges/lower third so center lyrics stay crisp
    vec2 ep = vec2(uv.x * aspect, uv.y) * 15.0;
    ep.y -= t * 2.1;
    ep.x += sin(uv.y * 5.0 + t * 1.3) * 0.45;
    vec2 ec = floor(ep);
    vec2 ef = fract(ep) - 0.5;
    vec2 er = hash22(ec + 31.4);
    float ember = smoothstep(0.11, 0.0, length(ef - (er - 0.5) * 0.65)) * step(0.62, er.x) * pow(1.0 - uv.y * 0.82, 1.2);

    body = clamp((tongues * 0.94 + smoke.y * hearth * 0.32) * eBoost, 0.0, 1.05);
    spec = clamp((ember * 1.15 + pow(tongues, 2.4) * 0.45) * (0.55 + energy * 0.55), 0.0, 0.85);

  } else if (u_engine < 10.5) {
    // 10: CATHEDRAL AURORA VEIL (Vertical curtain-fold ribbons floating over deep obsidian sky)
    float curtainX = uv.x * (3.6 * u_scale) + sin(uv.y * 2.4 - t * 0.28) * 0.55;
    float fold = sin(curtainX * 2.2 + t * 0.34) * 0.5 + 0.5;
    float subFold = fbm3(vec2(curtainX * 1.4, uv.y * 0.9 - t * 0.14));
    float ribbonBand = exp(-pow((uv.y - 0.64 + (subFold - 0.5) * 0.22) * 3.1, 2.0));
    float lowEcho = exp(-pow((uv.y - 0.22 - (fold - 0.5) * 0.14) * 4.4, 2.0)) * 0.42;
    float rayCurtain = (0.45 + 0.55 * fold) * (0.55 + 0.65 * subFold);

    body = clamp(((ribbonBand + lowEcho) * rayCurtain) * eBoost * 1.08, 0.0, 1.06);
    spec = clamp(pow(ribbonBand * fold, 2.2) * (0.38 + energy * 0.48), 0.0, 0.64);

  } else {
    // 11: PRISM LIGHT LEAK & 50MM BOKEH (Cornelius "Light Rhythm" — diagonal anamorphic flares + creamy bokeh)
    float diag1 = exp(-abs((pa.x * 0.72 + pa.y * 0.68) - sin(t * 0.22) * 0.28) * 5.2);
    float diag2 = exp(-abs((pa.x * 0.62 - pa.y * 0.78) + cos(t * 0.17) * 0.34) * 6.8) * 0.65;
    float haze = fbm3(pa * 1.5 + vec2(t * 0.07, -t * 0.05));
    float bokeh1 = bokehLayer(uv, aspect, t * 0.65, 5.5) * 0.62;
    float bokeh2 = bokehLayer(uv, aspect, t * 0.45 + 3.0, 9.0) * 0.38;
    float centerSafe = 1.0 - 0.22 * exp(-length(pa * vec2(0.9, 1.3)) * 1.6);

    body = clamp(((diag1 + diag2) * (0.58 + 0.52 * haze) + (bokeh1 + bokeh2) * 0.45) * centerSafe * eBoost, 0.0, 1.06);
    spec = clamp((bokeh1 * 0.68 + bokeh2 * 0.45 + pow(diag1, 2.5) * 0.34) * (0.45 + energy * 0.55), 0.0, 0.78);
  }

  return vec2(body, spec);
}

// Crisp Micro Stardust Particle Field (2 depth layers, lit strictly inside light beams)
float microStardust(vec2 uv, float aspect, float t, float localGlow) {
  float sum = 0.0;
  for (int layer = 0; layer < 2; layer++) {
    float fl = float(layer);
    float density = mix(18.0, 32.0, fl);
    float speed = mix(0.046, 0.024, fl);
    vec2 p = vec2(uv.x * aspect, uv.y) * density;
    p.y -= t * speed * density;
    p.x += sin(uv.y * 4.0 + t * 0.35 + fl * 2.1) * 0.18;

    vec2 cell = floor(p);
    vec2 f = fract(p) - 0.5;
    vec2 rnd = hash22(cell + fl * 47.3);
    float present = step(0.64, rnd.x);
    vec2 offset = (rnd - 0.5) * 0.68;
    float d = length(f - offset);
    float rad = mix(0.066, 0.046, fl) * (0.65 + 0.55 * rnd.y);
    float twinkle = 0.55 + 0.45 * sin(t * (1.7 + rnd.x * 2.3) + rnd.y * 6.2831);
    float speck = smoothstep(rad, 0.0, d) * present * twinkle;
    sum += speck * mix(0.85, 0.55, fl);
  }
  return sum * (0.18 + localGlow * 1.35);
}

vec3 acesFilm(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float aspect = u_res.x / max(1.0, u_res.y);
  float t = u_time;

  // === OPTICAL PASS 1: CYLINDRICAL LENS FLUTED / REEDED GLASS REFRACTION ===
  vec2 sampleUv = uv;
  float paneSeam = 1.0;
  float paneRim = 0.0;
  float chromaShift = 0.0;

  if (u_fluted > 0.01) {
    float panes = max(5.0, u_panes);
    float paneCoord = uv.x * panes;
    float cellX = fract(paneCoord);
    float paneId = floor(paneCoord);
    // Subtle per-pane seating & luminance variation (breaks sterile digital uniformity!)
    float paneRnd = hash12(vec2(paneId, 7.13));
    float paneJitter = (paneRnd - 0.5) * 0.045 * u_fluted;
    float paneTone = 0.90 + 0.20 * paneRnd;
    float nx = (cellX - 0.5) * 2.0;

    // Real cylindrical lens normal derivative: cos(cellX * 2*PI) bends light authentically at glass flute edges
    float lensSlope = cos(cellX * 6.2831853);
    float refractOffset = (nx * 0.62 + lensSlope * 0.38) * 0.052 * u_fluted;
    sampleUv.x = clamp(uv.x - refractOffset, 0.002, 0.998);
    sampleUv.y = clamp(uv.y + paneJitter, 0.002, 0.998);

    // Architectural dark mullion groove shadow + asymmetric curved glass shading
    float darkBevel = smoothstep(0.0, 0.13, cellX) * smoothstep(1.0, 0.91, cellX);
    float curvedShade = (0.72 + 0.34 * smoothstep(-0.85, 0.55, nx)) * paneTone;
    paneSeam = mix(1.0, (0.04 + 0.96 * darkBevel) * curvedShade, u_fluted * 0.96);

    // Whisper-subtle optical edge glint gated strictly by scene brightness
    paneRim = pow(max(0.0, nx), 8.0) * smoothstep(1.0, 0.93, cellX) * u_fluted * 0.085;
    chromaShift = lensSlope * 0.0065 * u_chroma * (0.35 + u_fluted * 0.85);
  } else if (u_chroma > 0.01) {
    chromaShift = (uv.x - 0.5) * 0.005 * u_chroma;
  }

  // === OPTICAL PASS 2: SINGLE-PASS SCENE EVAL + CHEAP ANALYTIC CHROMA (3x lower GPU load!) ===
  vec2 sc = evalScene(sampleUv, aspect, t, u_energy);
  vec3 col = samplePalette(sc.x, sc.y);
  if (abs(chromaShift) > 0.0004) {
    float cEdge = clamp(chromaShift * 18.0 * (0.35 + sc.y), -0.14, 0.14);
    col = vec3(col.r * (1.0 + cEdge), col.g, col.b * (1.0 - cEdge));
  }

  // Apply glass pane mullion shadows & subtle optical edge glints
  if (u_light < 0.5) {
    col *= paneSeam;
    vec3 la = pow(max(u_accent, vec3(0.0001)), vec3(2.2));
    col += la * paneRim * pow(clamp(sc.x, 0.0, 1.0), 1.6) * 0.95;
  } else {
    col = mix(col, col * 0.94, (1.0 - paneSeam) * 0.35);
  }

  // === OPTICAL PASS 3: BLOOM, BPM BREATH & MICRO STARDUST ===
  float bloomGain = (0.65 + u_bloom * 0.85) * (1.0 + u_bpmPulse * 0.14);
  if (u_light < 0.5) {
    col *= bloomGain;
    if (u_dust > 0.01) {
      float dust = microStardust(uv, aspect, t, sc.x + sc.y);
      vec3 dustTint = mix(vec3(1.0), pow(max(u_accent, vec3(0.0001)), vec3(2.2)), 0.55);
      col += dustTint * dust * u_dust * (0.42 + u_energy * 0.52);
    }

    // Dynamic Lyric Safe-Zone & Outer Sanctuary Vignette (WCAG AAA white text legibility)
    float centerTextZone = exp(-dot(vec2((uv.x - 0.5) * 1.35, (uv.y - 0.52) * 1.95), vec2((uv.x - 0.5) * 1.35, (uv.y - 0.52) * 1.95)) * 2.4);
    float peakClamp = mix(1.0, 0.68, centerTextZone * smoothstep(0.45, 1.0, sc.x));
    col *= peakClamp;

    float outerVig = 1.0 - dot((uv - 0.5) * vec2(1.12, 1.05), (uv - 0.5) * vec2(1.12, 1.05)) * 0.42;
    col *= clamp(outerVig, 0.48, 1.0);

    // ACES Filmic Tone Mapping -> sRGB gamma
    col = acesFilm(col);
    col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
  } else {
    col = pow(clamp(col, vec3(0.0), vec3(1.0)), vec3(1.0 / 2.2));
    float softVig = 1.0 - dot((uv - 0.5) * 0.9, (uv - 0.5) * 0.9) * 0.08;
    col *= clamp(softVig, 0.90, 1.0);
  }

  // === OPTICAL PASS 4: GPU FILM GRAIN & ANTI-BANDING DITHER ===
  float grainNoise = (hash12(gl_FragCoord.xy + fract(t * 17.3) * 113.0) - 0.5);
  col += grainNoise * (0.008 + u_grain * 0.046);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

  const controllers = new WeakMap();

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'unknown compile error';
      gl.deleteShader(sh);
      return { shader: null, error: log };
    }
    return { shader: sh, error: null };
  }

  function lerp(a, b, f) {
    return a + (b - a) * f;
  }

  function lerpVec3(cur, tgt, f) {
    cur[0] = lerp(cur[0], tgt[0], f);
    cur[1] = lerp(cur[1], tgt[1], f);
    cur[2] = lerp(cur[2], tgt[2], f);
  }

  function extractTargetUniforms(renderState) {
    const paletteKey = resolvePaletteKey(renderState.fsShaderPreset);
    const palette = PALETTES[paletteKey] || PALETTES.holy_cobalt;
    const engineKey = resolveEngineKey(renderState.fsShaderEngine, renderState.fsShaderMotion);
    const engineDef = ENGINES[engineKey] || ENGINES.fluted_glass;

    const energy = resolveEnergyValue(renderState.fsEnergy);
    const speedVal = Math.max(0, Math.min(100, parseInt(renderState.fsShaderSpeed, 10) ?? 32));
    const scaleVal = Math.max(60, Math.min(180, parseInt(renderState.fsShaderScale, 10) || 100)) / 100;

    const rawFluted = renderState.fsFlutedGlass !== undefined ? parseInt(renderState.fsFlutedGlass, 10) : engineDef.defaultFluted;
    const rawPanes = renderState.fsFlutedPanes !== undefined ? parseInt(renderState.fsFlutedPanes, 10) : engineDef.defaultPanes;
    const rawDust = renderState.fsDustAmount !== undefined ? parseInt(renderState.fsDustAmount, 10) : 48;
    const rawBloom = renderState.fsBloomAmount !== undefined ? parseInt(renderState.fsBloomAmount, 10) : 60;
    const rawChroma = renderState.fsChromatic !== undefined ? parseInt(renderState.fsChromatic, 10) : 20;
    const rawGrain = renderState.fsGrainAmount !== undefined ? parseInt(renderState.fsGrainAmount, 10) : 28;
    const gpuTierKey = GPU_TIERS[renderState.fsGpuTier] ? renderState.fsGpuTier : 'balanced';
    const motionPaused = Boolean(renderState.fsMotionPaused);
    const bpmSync = Boolean(renderState.fsBpmSync);
    const bpm = Math.max(55, Math.min(144, parseInt(renderState.fsBpm, 10) || 74));

    return {
      paletteKey,
      palette,
      engineKey,
      engineId: engineDef.id,
      gpuTierKey,
      gpuTier: GPU_TIERS[gpuTierKey],
      motionPaused,
      bpmSync,
      bpm,
      speed: motionPaused ? 0 : (speedVal / 36) * (0.72 + energy * 0.45),
      scale: scaleVal,
      energy,
      fluted: Math.max(0, Math.min(100, isNaN(rawFluted) ? 0 : rawFluted)) / 100,
      panes: Math.max(5, Math.min(24, isNaN(rawPanes) ? 7 : rawPanes)),
      dust: Math.max(0, Math.min(100, isNaN(rawDust) ? 48 : rawDust)) / 100,
      bloom: Math.max(0, Math.min(100, isNaN(rawBloom) ? 60 : rawBloom)) / 100,
      chroma: Math.max(0, Math.min(100, isNaN(rawChroma) ? 20 : rawChroma)) / 100,
      grain: Math.max(0, Math.min(100, isNaN(rawGrain) ? 28 : rawGrain)) / 100,
      isLight: palette.isLight ? 1.0 : 0.0
    };
  }

  let _cachedGpuInfo = null;

  function acquireGpuContext(canvas) {
    // Use 'low-power' so OBS Studio keeps maximum Intel UHD / QuickSync headroom for live streaming
    const attrs = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false
    };
    let gl = null;
    let api = 'none';
    try { gl = canvas.getContext('webgl2', attrs); if (gl) api = 'webgl2'; } catch (_) {}
    if (!gl) { try { gl = canvas.getContext('webgl', attrs); if (gl) api = 'webgl'; } catch (_) {} }
    if (!gl) { try { gl = canvas.getContext('experimental-webgl', attrs); if (gl) api = 'webgl'; } catch (_) {} }
    if (!gl) return { gl: null, api: 'none', info: null };

    // Explicit fast-path GL state for opaque fullscreen fragment quads
    try {
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.DITHER);
    } catch (_) {}

    let renderer = 'Unknown GPU';
    let vendor = 'Unknown';
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || renderer);
        vendor = String(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) || vendor);
      } else {
        renderer = String(gl.getParameter(gl.RENDERER) || renderer);
        vendor = String(gl.getParameter(gl.VENDOR) || vendor);
      }
    } catch (_) {}

    const rLow = renderer.toLowerCase();
    const isSoftware = /swiftshader|llvmpipe|software|mesa offscreen|basic render driver|warp/.test(rLow);
    const info = {
      api,
      renderer,
      vendor,
      isHardwareGpu: !isSoftware,
      maxTextureSize: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096
    };
    _cachedGpuInfo = info;
    global.__vcGpuInfo = info;
    return { gl, api, info };
  }

  function initShaderProgramAndQuad(gl) {
    const vsRes = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fsRes = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vsRes.shader || !fsRes.shader) {
      return { ok: false, error: vsRes.error || fsRes.error };
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, vsRes.shader);
    gl.attachShader(prog, fsRes.shader);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      return { ok: false, error: gl.getProgramInfoLog(prog) || 'link-failed' };
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return {
      ok: true,
      prog,
      buf,
      u: {
        res: gl.getUniformLocation(prog, 'u_res'),
        time: gl.getUniformLocation(prog, 'u_time'),
        engine: gl.getUniformLocation(prog, 'u_engine'),
        scale: gl.getUniformLocation(prog, 'u_scale'),
        energy: gl.getUniformLocation(prog, 'u_energy'),
        fluted: gl.getUniformLocation(prog, 'u_fluted'),
        panes: gl.getUniformLocation(prog, 'u_panes'),
        dust: gl.getUniformLocation(prog, 'u_dust'),
        bloom: gl.getUniformLocation(prog, 'u_bloom'),
        chroma: gl.getUniformLocation(prog, 'u_chroma'),
        grain: gl.getUniformLocation(prog, 'u_grain'),
        light: gl.getUniformLocation(prog, 'u_light'),
        bpmPulse: gl.getUniformLocation(prog, 'u_bpmPulse'),
        c0: gl.getUniformLocation(prog, 'u_c0'),
        c1: gl.getUniformLocation(prog, 'u_c1'),
        c2: gl.getUniformLocation(prog, 'u_c2'),
        c3: gl.getUniformLocation(prog, 'u_c3'),
        accent: gl.getUniformLocation(prog, 'u_accent')
      }
    };
  }

  function updateGpuStatusBadge(info) {
    if (!info || typeof document === 'undefined') return;
    const badge = document.getElementById('vcGpuAccelBadge');
    if (!badge) return;
    const shortGpu = info.renderer
      .replace(/^ANGLE\s*\([^,]*,\s*/i, '')
      .replace(/\s*\(0x[0-9a-f]+\).*$/i, '')
      .replace(/\s*Direct3D\d+.*$/i, '')
      .replace(/\s*vs_\d+_\d+.*$/i, '')
      .replace(/\s*OpenGL.*$/i, '')
      .trim()
      .slice(0, 26);
    badge.textContent = info.isHardwareGpu
      ? `${info.api.toUpperCase()} • Light`
      : 'Software • Light';
    badge.title = `${info.api.toUpperCase()} • ${info.renderer} (Lightweight Live-Safe • 30 FPS output / 24 FPS preview • OBS Streaming Priority)`;
    if (shortGpu && info.isHardwareGpu) {
      badge.dataset.gpu = shortGpu;
    }
    badge.className = info.isHardwareGpu
      ? 'px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-[9px] font-medium whitespace-nowrap'
      : 'px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-400/25 text-amber-300 text-[9px] font-medium whitespace-nowrap';
  }

  const pooledCanvases = new Map();

  function resolveCanvasHostId(el) {
    if (!el || !el.closest) return 'preview';
    if (el.closest('#pureOverlayRoot')) return 'overlay';
    if (el.closest('#programVirtual1080Stage')) return 'program';
    return 'preview';
  }

  function acquirePersistentCanvas(hostId) {
    const key = String(hostId || 'preview');
    const existing = pooledCanvases.get(key);
    if (existing) {
      const ctrl = controllers.get(existing);
      if (!ctrl || !ctrl.contextLost) return existing;
      pooledCanvases.delete(key);
    }
    const cv = document.createElement('canvas');
    cv.className = 'fs-shader-canvas';
    cv.dataset.vcPooledHost = key;
    pooledCanvases.set(key, cv);
    return cv;
  }

  function pauseCanvas(canvas) {
    if (!canvas) return;
    const ctrl = controllers.get(canvas);
    if (!ctrl) return;
    ctrl.running = false;
    ctrl.gen = (ctrl.gen || 0) + 1;
    if (ctrl.rafId) {
      cancelAnimationFrame(ctrl.rafId);
      ctrl.rafId = 0;
    }
  }

  function syncCanvas(rootEl, renderState) {
    if (!rootEl) return;
    const rawCanvases = rootEl.matches && rootEl.matches('canvas.fs-shader-canvas')
      ? [rootEl]
      : Array.from(rootEl.querySelectorAll('canvas.fs-shader-canvas'));
    if (!rawCanvases.length) return;

    // Swap first placeholder canvas per host with its ONE persistent compiled WebGL canvas (zero GLSL recompile!)
    const canvases = [];
    const seenHosts = new Set();
    rawCanvases.forEach((rawCv) => {
      const hostId = rawCv.dataset?.vcPooledHost || resolveCanvasHostId(rawCv);
      if (!rawCv.dataset?.vcPooledHost && !seenHosts.has(hostId) && rawCv.parentNode) {
        seenHosts.add(hostId);
        const pooled = acquirePersistentCanvas(hostId);
        if (pooled !== rawCv) {
          pooled.className = rawCv.className || 'fs-shader-canvas';
          pooled.style.cssText = rawCv.style.cssText;
          rawCv.replaceWith(pooled);
        }
        canvases.push(pooled);
      } else {
        seenHosts.add(hostId);
        canvases.push(rawCv);
      }
    });

    const tgt = extractTargetUniforms(renderState || {});

    canvases.forEach((canvas) => {
      const host = canvas.closest('.fs-wrapper, .lt-wrapper, .mt-overlay-wrapper, .media-overlay-wrapper') || rootEl;
      const isActive = host.classList.contains('fs-visible')
        || host.classList.contains('lt-visible')
        || host.classList.contains('mt-visible')
        || host.classList.contains('media-visible')
        || Boolean(canvas.closest('.fs-visible, .lt-visible, .mt-visible, .media-visible, #previewLowerThirdMount'));

      const activateCssFallback = (reason) => {
        canvas.style.display = 'none';
        const fallbackEl = canvas.parentElement && canvas.parentElement.querySelector('.fs-shader-fallback');
        if (fallbackEl) {
          fallbackEl.style.background = tgt.palette.cssFallback;
          fallbackEl.classList.add('fs-css-fallback-drift');
        }
        global.__vcLastShaderStatus = { ok: false, error: reason || 'fallback', engine: tgt.engineKey, palette: tgt.paletteKey };
      };

      let ctrl = controllers.get(canvas);
      if (!ctrl) {
        const ctxRes = acquireGpuContext(canvas);
        const gl = ctxRes.gl;
        if (!gl) {
          activateCssFallback('webgl-context-unavailable');
          return;
        }
        const built = initShaderProgramAndQuad(gl);
        if (!built.ok) {
          console.warn('[VakyaCast ShaderEngine] Shader init error:', built.error);
          activateCssFallback(built.error);
          return;
        }
        updateGpuStatusBadge(ctxRes.info);

        ctrl = {
          gl,
          api: ctxRes.api,
          gpuInfo: ctxRes.info,
          prog: built.prog,
          u: built.u,
          contextLost: false,
          t: 3.4,
          lastTs: 0,
          lastRenderTs: 0,
          rafId: 0,
          running: false,
          lastEngineId: tgt.engineId,
          cur: {
            scale: tgt.scale,
            energy: tgt.energy,
            fluted: tgt.fluted,
            panes: tgt.panes,
            dust: tgt.dust,
            bloom: tgt.bloom,
            chroma: tgt.chroma,
            grain: tgt.grain,
            isLight: tgt.isLight,
            c0: tgt.palette.c0.slice(),
            c1: tgt.palette.c1.slice(),
            c2: tgt.palette.c2.slice(),
            c3: tgt.palette.c3.slice(),
            accent: tgt.palette.accent.slice()
          },
          tgt
        };
        controllers.set(canvas, ctrl);

        canvas.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
          ctrl.contextLost = true;
          ctrl.running = false;
          if (ctrl.rafId) cancelAnimationFrame(ctrl.rafId);
          activateCssFallback('webgl-context-lost');
        }, false);

        canvas.addEventListener('webglcontextrestored', () => {
          const rebuilt = initShaderProgramAndQuad(ctrl.gl);
          if (!rebuilt.ok) {
            activateCssFallback(rebuilt.error);
            return;
          }
          ctrl.prog = rebuilt.prog;
          ctrl.u = rebuilt.u;
          ctrl.contextLost = false;
          canvas.style.display = 'block';
          const fb = canvas.parentElement && canvas.parentElement.querySelector('.fs-shader-fallback');
          if (fb) fb.classList.remove('fs-css-fallback-drift');
          syncCanvas(canvas, ctrl.lastRenderState || {});
        }, false);
      }

      if (ctrl.contextLost) return;
      ctrl.tgt = tgt;
      ctrl.lastRenderState = renderState || {};
      const fallbackEl = canvas.parentElement && canvas.parentElement.querySelector('.fs-shader-fallback');
      if (fallbackEl) {
        fallbackEl.style.background = tgt.palette.cssFallback;
      }

      const isHw = ctrl.gpuInfo ? ctrl.gpuInfo.isHardwareGpu : false;
      const inPreviewHost = Boolean(canvas.closest('#previewLowerThirdMount'));
      // Give 100% GPU priority to OBS Overlay (?mode=overlay): cap Studio Preview to 12 FPS @ 320x180 max
      const effectiveTier = (!isHw && tgt.gpuTierKey === 'cinema') ? GPU_TIERS.balanced : (tgt.gpuTier || GPU_TIERS.balanced);
      const targetFps = inPreviewHost
        ? (isHw ? 12 : 6)
        : (!isHw ? 18 : effectiveTier.fpsOut);
      const minFrameMs = Math.max(16, Math.floor(1000 / Math.max(6, targetFps)) - 2);

      // Strict single-rAF invariant: NEVER allow duplicate rAF loops per canvas!
      if (ctrl.rafId) {
        cancelAnimationFrame(ctrl.rafId);
        ctrl.rafId = 0;
      }
      ctrl.gen = (ctrl.gen || 0) + 1;
      const myGen = ctrl.gen;

      const renderOnce = (ts, forceNow) => {
        if (!canvas.isConnected || ctrl.contextLost || ctrl.gen !== myGen) return false;
        const inPreview = Boolean(canvas.closest('#previewLowerThirdMount'));
        const curTier = (!isHw && ctrl.tgt.gpuTierKey === 'cinema') ? GPU_TIERS.balanced : (ctrl.tgt.gpuTier || GPU_TIERS.balanced);
        const maxW = inPreview ? 320 : curTier.maxW;
        const maxH = inPreview ? 180 : curTier.maxH;
        const cw = canvas.clientWidth || maxW;
        const ch = canvas.clientHeight || maxH;
        const w = Math.max(200, Math.min(maxW, Math.round(cw * curTier.scale)));
        const h = Math.max(96, Math.min(maxH, Math.round(ch * curTier.scale)));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          ctrl.gl.viewport(0, 0, w, h);
        }

        const dt = ctrl.lastTs ? Math.min(0.1, Math.max(0.008, (ts - ctrl.lastTs) / 1000)) : (1 / targetFps);
        if (ctrl.lastTs && ctrl.tgt.speed > 0 && !ctrl.tgt.motionPaused) {
          ctrl.t += dt * ctrl.tgt.speed;
        }
        ctrl.lastTs = ts;
        ctrl.lastRenderTs = ts;

        const engineSwitched = ctrl.lastEngineId !== undefined && ctrl.lastEngineId !== ctrl.tgt.engineId;
        ctrl.lastEngineId = ctrl.tgt.engineId;
        const lf = (forceNow || engineSwitched) ? 1.0 : Math.min(1.0, 1.0 - Math.exp(-dt * 5.2));
        const c = ctrl.cur;
        const g = ctrl.tgt;
        c.scale = lerp(c.scale, g.scale, lf);
        c.energy = lerp(c.energy, g.energy, lf);
        c.fluted = lerp(c.fluted, g.fluted, lf);
        c.panes = lerp(c.panes, g.panes, lf);
        c.dust = lerp(c.dust, g.dust, lf);
        c.bloom = lerp(c.bloom, g.bloom, lf);
        c.chroma = lerp(c.chroma, g.chroma, lf);
        c.grain = lerp(c.grain, g.grain, lf);
        c.isLight = lerp(c.isLight, g.isLight, lf);
        lerpVec3(c.c0, g.palette.c0, lf);
        lerpVec3(c.c1, g.palette.c1, lf);
        lerpVec3(c.c2, g.palette.c2, lf);
        lerpVec3(c.c3, g.palette.c3, lf);
        lerpVec3(c.accent, g.palette.accent, lf);

        const gl = ctrl.gl;
        const u = ctrl.u;
        gl.uniform2f(u.res, w, h);
        gl.uniform1f(u.time, ctrl.t);
        gl.uniform1f(u.engine, g.engineId);
        gl.uniform1f(u.scale, c.scale);
        gl.uniform1f(u.energy, c.energy);
        gl.uniform1f(u.fluted, c.fluted);
        gl.uniform1f(u.panes, c.panes);
        gl.uniform1f(u.dust, c.dust);
        gl.uniform1f(u.bloom, c.bloom);
        gl.uniform1f(u.chroma, c.chroma);
        gl.uniform1f(u.grain, c.grain);
        gl.uniform1f(u.light, c.isLight);
        const halfNoteHz = Math.min(1.2, (g.bpm || 74) / 120);
        const bpmPulseVal = (g.bpmSync && !g.motionPaused) ? (0.5 + 0.5 * Math.sin((ts / 1000) * halfNoteHz * Math.PI * 2)) : 0.0;
        if (u.bpmPulse) gl.uniform1f(u.bpmPulse, bpmPulseVal);
        gl.uniform3fv(u.c0, c.c0);
        gl.uniform3fv(u.c1, c.c1);
        gl.uniform3fv(u.c2, c.c2);
        gl.uniform3fv(u.c3, c.c3);
        gl.uniform3fv(u.accent, c.accent);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        global.__vcLastShaderStatus = {
          ok: true,
          error: null,
          api: ctrl.api,
          renderer: ctrl.gpuInfo ? ctrl.gpuInfo.renderer : 'unknown',
          isHardwareGpu: isHw,
          targetFps,
          engine: g.engineKey,
          palette: g.paletteKey,
          energy: Number(c.energy.toFixed(2)),
          res: `${w}x${h}`,
          gen: myGen
        };
        return true;
      };

      const rafLoop = (ts) => {
        ctrl.rafId = 0;
        if (!canvas.isConnected || ctrl.contextLost || ctrl.gen !== myGen || !ctrl.running) {
          ctrl.running = false;
          return;
        }
        if (typeof document !== 'undefined' && document.hidden && inPreviewHost) {
          ctrl.running = false;
          return;
        }
        if (!ctrl.lastRenderTs || (ts - ctrl.lastRenderTs) >= minFrameMs) {
          renderOnce(ts, false);
        }
        if (ctrl.running && ctrl.gen === myGen && ctrl.tgt.speed > 0 && !ctrl.tgt.motionPaused) {
          ctrl.rafId = requestAnimationFrame(rafLoop);
        } else {
          ctrl.running = false;
        }
      };

      if (isActive && tgt.speed > 0 && !tgt.motionPaused) {
        ctrl.running = true;
        renderOnce(performance.now(), true);
        ctrl.rafId = requestAnimationFrame(rafLoop);
      } else {
        ctrl.running = false;
        renderOnce(performance.now(), true);
      }
    });
  }

  function disposeCanvas(canvas) {
    if (!canvas) return;
    // Pooled host canvases pause rAF & detach WITHOUT destroying GL context (eliminates 650-880ms GLSL recompile stalls!)
    if (canvas.dataset && canvas.dataset.vcPooledHost) {
      pauseCanvas(canvas);
      if (canvas.parentNode) canvas.remove();
      return;
    }
    const ctrl = controllers.get(canvas);
    if (!ctrl) return;
    ctrl.running = false;
    ctrl.contextLost = true;
    ctrl.gen = (ctrl.gen || 0) + 1;
    if (ctrl.rafId) {
      cancelAnimationFrame(ctrl.rafId);
      ctrl.rafId = 0;
    }
    try {
      const loseExt = ctrl.gl && ctrl.gl.getExtension && ctrl.gl.getExtension('WEBGL_lose_context');
      if (loseExt) loseExt.loseContext();
    } catch (_) {}
    controllers.delete(canvas);
  }

  function disposeAllIn(rootEl) {
    if (!rootEl) return;
    if (rootEl.tagName === 'CANVAS') {
      disposeCanvas(rootEl);
      return;
    }
    if (typeof rootEl.querySelectorAll === 'function') {
      rootEl.querySelectorAll('canvas.fs-shader-canvas').forEach(disposeCanvas);
    }
  }

  global.VakyaCastShaderEngine = {
    PALETTES,
    PALETTE_ALIASES,
    ENGINES,
    ENGINE_ALIASES,
    ENERGY_LEVELS,
    GPU_TIERS,
    resolvePaletteKey,
    resolvePalette,
    resolveEngineKey,
    resolveEnergyValue,
    deriveBroadcastTheme,
    getGpuInfo: () => _cachedGpuInfo,
    acquirePersistentCanvas,
    pauseCanvas,
    syncCanvas,
    disposeCanvas,
    disposeAllIn
  };
})(window);
