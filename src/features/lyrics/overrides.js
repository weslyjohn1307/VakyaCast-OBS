/**
 * VakyaCast Feature Slice — Per-Song & Per-Slide Persistent Overrides + Special Showcases
 * (src/features/lyrics/overrides.js)
 *
 * Implements the 3-tier non-destructive ProPresenter / EasyWorship / FreeShow cascade:
 *   Tier 1: Global Church Default (state / vakyacast_prefs.json)
 *   Tier 2: Per-Song Saved Profile (songOverrides[songId] -> localStorage + Bridge /song-overrides)
 *   Tier 3: Per-Slide Override (slide.override -> layout, lightingAct, kinetic, textEffect, scalePercent)
 */

export const SONG_OVERRIDE_KEYS = Object.freeze([
  'lyricsFontFamily', 'lyricsHeroFontFamily', 'lyricsTextEffect', 'lyricsEditorialDual',
  'lyricsKineticStyle', 'lyricsLayoutVariant', 'lyricsFgOverlayUrl', 'lyricsAlign', 'lyricsScalePercent', 'typoSafeMargin', 'typoLineHeight',
  'lyricsDensityMode', 'lyricsMode', 'theme',
  'fsBackdropSource', 'fsShaderEngine', 'fsShaderPreset', 'fsEnergy', 'fsDimmer',
  'fsCustomBgUrl', 'fsCustomBgKind', 'fsBgBlend', 'fsFlutedGlass', 'fsFlutedPanes', 'fsDustAmount', 'fsBloomAmount'
]);

export const LIGHTING_ACTS = Object.freeze({
  cobalt_calm: {
    fsBackdropSource: 'shader', fsShaderEngine: 'fluted_glass', fsShaderPreset: 'holy_cobalt',
    fsEnergy: 'calm', fsFlutedGlass: 86, fsFlutedPanes: 7, fsDustAmount: 24, fsBloomAmount: 78, fsDimmer: 8
  },
  cobalt_lift: {
    fsBackdropSource: 'shader', fsShaderEngine: 'fluted_glass', fsShaderPreset: 'holy_cobalt',
    fsEnergy: 'lift', fsFlutedGlass: 84, fsFlutedPanes: 7, fsDustAmount: 58, fsBloomAmount: 84, fsDimmer: 8
  },
  dawn_gold: {
    fsBackdropSource: 'shader', fsShaderEngine: 'fluted_glass', fsShaderPreset: 'gilded_sanctuary',
    fsEnergy: 'lift', fsFlutedGlass: 80, fsFlutedPanes: 7, fsDustAmount: 66, fsBloomAmount: 88, fsDimmer: 10
  },
  cathedral_peak: {
    fsBackdropSource: 'shader', fsShaderEngine: 'fluted_glass', fsShaderPreset: 'holy_cobalt',
    fsEnergy: 'peak', fsFlutedGlass: 82, fsFlutedPanes: 7, fsDustAmount: 84, fsBloomAmount: 94, fsDimmer: 6
  }
});

/**
 * Curated Special Presentation Presets (launchable in 1 click, saved as Per-Song Profiles).
 * #139 వందనంబొనర్తుమో ప్రభో ప్రభో — Cornelius Visual Editorial Anthem + 4-Act Lighting Arc.
 */
export const SPECIAL_SHOWCASE_PRESETS = Object.freeze({
  te_139: Object.freeze({
    songId: 'te_139',
    name: 'వందనంబొనర్తుమో ప్రభో ప్రభో (3D WebGL Cinema)',
    lyricsFontFamily: 'ramabhadra',
    lyricsHeroFontFamily: 'mallanna',
    lyricsTextEffect: 'warm_gold_glow',
    lyricsEditorialDual: true,
    lyricsKineticStyle: 'vandanambu_kinetic',
    lyricsLayoutVariant: 'cathedral',
    lyricsFgOverlayUrl: '',
    lyricsAlign: 'center',
    lyricsScalePercent: 106,
    typoSafeMargin: 4,
    typoLineHeight: 1.44,
    lyricsDensityMode: 'auto',
    lyricsMode: 'full_screen',
    fsBackdropSource: 'media',
    fsCustomBgKind: 'video',
    fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_c1_candles.mp4',
    fsBgBlend: 'normal',
    fsDimmer: 0,
    customSlides: [
      { label: 'C1', text: 'వందనంబొనర్తుమో\nప్రభో ప్రభో', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_c1_candles.mp4', layoutVariant: 'cathedral', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'C1', text: 'వందనంబు\nతండ్రి... తనయ..\nశుద్ధాత్ముడా...', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_c1_candles.mp4', layoutVariant: 'radiant_hold', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'C1', text: 'వందనంబు\nలందుకో ప్రభో', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_c1_candles.mp4', layoutVariant: 'cathedral', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V1', text: 'ఇన్ని నాళ్ళు ధరను\nమమ్ము బ్రోచియు\nగన్న తండ్రి మించి ఎపుడు గాచియు', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v1_bokeh.mp4', layoutVariant: 'editorial_split', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V1', text: 'ఎన్నలేని దీవెన లిడు\nనన్న యేసువా\nయన్ని రెట్లు స్తోత్రములివిగో', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v1_bokeh.mp4', layoutVariant: 'cathedral', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V2', text: 'ప్రాత వత్సరంపు\nబాప మంతయు\nబ్రీతిని మన్నించి మమ్ము గావుము', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v2_twilight.mp4', layoutVariant: 'editorial_split', textEffect: 'cathedral_bloom', editorialDual: true } },
      { label: 'V2', text: 'నూత నాబ్దమునను\nనీదు నీతి నొసగుమా\nదాత క్రీస్తు నాథ రక్షకా', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v2_dawn.mp4', layoutVariant: 'editorial_split', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V3', text: 'దేవ మాదు కాలుసేతు లెల్లను\nసేవకాలి తనువు\nదినములన్నియు', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v3_streams.mp4', layoutVariant: 'editorial_split', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V3', text: 'నీ వొసంగు వెండి పసిడి\nజ్ఞానమంత నీ\nసేవకై యంగీకరించుమా', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v3_streams.mp4', layoutVariant: 'cathedral', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V4', text: 'కోతకొరకు దాసజనము నంపుము\nఈ తరి మా లోటుపాట్లు\nదీర్చుము', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v4_wheat.mp4', layoutVariant: 'cathedral', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V4', text: 'పాతకంబు లెల్ల మాపి\nభీతి బాపుము\nఖ్యాతి నొందు నీతి సూర్యుడా', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v4_sun.mp4', layoutVariant: 'radiant_hold', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V5', text: 'మా సభలను పెద్దజేసి పెంచుము\nనీ సువార్త జెప్ప\nశక్తి నీయుము', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v5_sunrise.mp4', layoutVariant: 'editorial_split', textEffect: 'warm_gold_glow', editorialDual: true } },
      { label: 'V5', text: 'మోసపుచ్చు నందకార మంత\nద్రోయుము\nయేసు కృపన్ గుమ్మరించుము', override: { fsBackdropSource: 'media', fsCustomBgKind: 'video', fsCustomBgUrl: '/backgrounds/vandanambu/vc_139_v5_sunrise.mp4', layoutVariant: 'radiant_hold', textEffect: 'warm_gold_glow', editorialDual: true } }
    ]
  })
});

export function extractSongOverrideSnapshot(srcState, customSlides = null) {
  const s = srcState || {};
  const out = { savedAt: Date.now() };
  for (const k of SONG_OVERRIDE_KEYS) {
    if (typeof s[k] !== 'undefined') out[k] = s[k];
  }
  if (Array.isArray(customSlides) && customSlides.length) {
    out.customSlides = customSlides.map((sl) => ({
      label: sl.label || 'V1',
      text: String(sl.text || ''),
      ...(sl.override ? { override: { ...sl.override } } : {})
    }));
  }
  return out;
}

/**
 * Pure 3-tier cascade resolver: Global Default -> Per-Song Override -> Per-Slide Override.
 * Never mutates inputs.
 */
export function resolveEffectiveLyricsState(globalState, songOverride = null, slideOverride = null) {
  const base = { ...(globalState || {}) };
  if (songOverride && typeof songOverride === 'object') {
    for (const k of SONG_OVERRIDE_KEYS) {
      if (typeof songOverride[k] !== 'undefined' && songOverride[k] !== null) {
        base[k] = songOverride[k];
      }
    }
  }
  if (slideOverride && typeof slideOverride === 'object') {
    if (slideOverride.lightingAct && LIGHTING_ACTS[slideOverride.lightingAct]) {
      Object.assign(base, LIGHTING_ACTS[slideOverride.lightingAct]);
    }
    if (slideOverride.fsBackdropSource) base.fsBackdropSource = slideOverride.fsBackdropSource;
    if (slideOverride.fsCustomBgKind) base.fsCustomBgKind = slideOverride.fsCustomBgKind;
    if (slideOverride.fsCustomBgUrl) base.fsCustomBgUrl = slideOverride.fsCustomBgUrl;
    if (slideOverride.layoutVariant) base.lyricsLayoutVariant = slideOverride.layoutVariant;
    if (slideOverride.fgOverlayUrl !== undefined) base.lyricsFgOverlayUrl = slideOverride.fgOverlayUrl;
    if (slideOverride.textEffect) base.lyricsTextEffect = slideOverride.textEffect;
    if (typeof slideOverride.editorialDual === 'boolean') base.lyricsEditorialDual = slideOverride.editorialDual;
    if (slideOverride.kinetic) base.lyricsKineticStyle = slideOverride.kinetic;
    if (typeof slideOverride.scalePercent === 'number') base.lyricsScalePercent = slideOverride.scalePercent;
    if (slideOverride.fontFamily) base.lyricsFontFamily = slideOverride.fontFamily;
    if (slideOverride.heroFontFamily) base.lyricsHeroFontFamily = slideOverride.heroFontFamily;
  }
  return base;
}

export const lyricsOverridesApi = {
  SONG_OVERRIDE_KEYS,
  LIGHTING_ACTS,
  SPECIAL_SHOWCASE_PRESETS,
  extractSongOverrideSnapshot,
  resolveEffectiveLyricsState
};
