/**
 * VakyaCast Feature Slice — Telugu Zero-Clip Kinetic Lyrics Engine (src/features/lyrics/kinetic.js)
 *
 * Implements 8 ProPresenter / Cornelius Visual / Elevation Worship kinetic presets:
 *  1. sanctuary_breath  — Grow-and-fade optical settle (scale 1.035 -> 1.0)
 *  2. word_cadence      — Word-by-word musical stagger (split(/\s+/) ONLY — NEVER split(''))
 *  3. cornelius_slit    — Bleed-safe horizontal track-matte slit opening (-0.35em vertical armor)
 *  4. focus_rack        — Cinema rack focus (subtle blur -> razor sharp, cleared on finish)
 *  5. perspective_lift  — 3D cathedral stage tilt rise (perspective + rotateX + spring settle)
 *  6. anthem_highlight  — Staged luminance ignite (48% -> 100% blazing emphasis wave)
 *  7. chorus_bloom      — Section-aware elevation (calm verse vs golden chorus/bridge bloom)
 *  8. off               — Instant crisp cut (zero motion)
 *
 * Hard Red Lines (ADR-007 & WCAG):
 *  - ZERO str.split('') on Telugu strings (word tokens only -> conjuncts/ottulu intact)
 *  - ZERO overflow: hidden or permanent will-change on Telugu nodes
 *  - Honors prefers-reduced-motion: reduce (swaps spatial kinetic for calm 140ms opacity fade)
 *  - Tap-Tempo BPM breathing capped strictly <= 1.2Hz (WCAG 2.3.1 safe)
 */
import { escapeHtml } from '../../core/dom-guards.js';

export const KINETIC_PRESETS = Object.freeze({
  sanctuary_breath:    { key: 'sanctuary_breath',    label: 'Sanctuary Breath',    needsWords: false },
  vandanambu_kinetic:  { key: 'vandanambu_kinetic',  label: 'Vandanambu Cinema',   needsWords: true  },
  starlight_editorial: { key: 'starlight_editorial', label: 'Starlight Editorial', needsWords: true  },
  word_cadence:        { key: 'word_cadence',        label: 'Word Cadence',        needsWords: true  },
  cornelius_slit:      { key: 'cornelius_slit',      label: 'Cornelius Slit',      needsWords: false },
  focus_rack:          { key: 'focus_rack',          label: 'Cinema Focus',        needsWords: false },
  perspective_lift:    { key: 'perspective_lift',    label: '3D Stage Lift',       needsWords: false },
  anthem_highlight:    { key: 'anthem_highlight',    label: 'Anthem Ignite',       needsWords: true  },
  chorus_bloom:        { key: 'chorus_bloom',        label: 'Chorus Bloom',        needsWords: false },
  off:                 { key: 'off',                 label: 'Instant Cut',         needsWords: false }
});

export function resolveKineticPreset(raw) {
  return KINETIC_PRESETS[raw] ? raw : 'sanctuary_breath';
}

/**
 * Wraps whitespace-separated words in Telugu-safe inline-block spans.
 * Strictly preserves Telugu ligatures & conjuncts (క్ష, ష్ట, ద్రాక్షావల్లిలో).
 */
export function wrapKineticWordsHtml(rawText, escFn = escapeHtml) {
  const clean = String(rawText || '').trim();
  if (!clean) return '';
  const words = clean.split(/\s+/).filter(Boolean);
  return words
    .map((w) => `<span class="vc-k-word">${escFn(w)}</span>`)
    .join(' ');
}

export function isChorusOrBridgeSection(sectionCode) {
  const c = String(sectionCode || '').trim().toUpperCase();
  return /^(C|CHORUS|R|REFRAIN|B|BRIDGE|పల్లవి|బ్రిడ్జ్)/.test(c);
}

/**
 * Clamps operator BPM to safe half-note breathing frequency (<= 1.2Hz per WCAG 2.3.1).
 */
export function clampSafeBpm(rawBpm) {
  const bpm = Math.max(55, Math.min(144, Math.round(Number(rawBpm) || 74)));
  const halfNoteHz = Math.min(1.2, bpm / 120);
  return { bpm, halfNoteHz, periodSec: Number((1 / halfNoteHz).toFixed(3)) };
}

/**
 * 4-tap live worship tempo estimator for operator `B` key or Tap button.
 */
export function createTapTempoMeter() {
  let taps = [];
  return function recordTap(nowMs = Date.now()) {
    if (taps.length && (nowMs - taps[taps.length - 1]) > 2400) {
      taps = [];
    }
    taps.push(nowMs);
    if (taps.length > 5) taps = taps.slice(-5);
    if (taps.length < 2) return null;
    let sum = 0;
    for (let i = 1; i < taps.length; i++) sum += (taps[i] - taps[i - 1]);
    const avgMs = sum / (taps.length - 1);
    if (avgMs <= 180) return null;
    return clampSafeBpm(60000 / avgMs);
  };
}

/**
 * Plays compositor-only GSAP 3.12.5 kinetic entrance choreography on live lyrics.
 * Never animates layout properties; clears temporary transform/filter/clipPath on finish.
 */
export function playKineticLyricsEntrance(wrapperEl, opts = {}) {
  if (!wrapperEl) return false;
  const preset = resolveKineticPreset(opts.preset);
  const reducedMotion = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const bpmSync = Boolean(opts.bpmSync) && !opts.motionPaused && !reducedMotion;

  // Toggle gentle BPM half-note lyric breath class (strictly <= 1.2Hz)
  if (bpmSync) {
    const { periodSec } = clampSafeBpm(opts.bpm);
    wrapperEl.style.setProperty('--vc-bpm-period', `${periodSec}s`);
    wrapperEl.classList.add('vc-lyric-bpm-breath');
  } else {
    wrapperEl.classList.remove('vc-lyric-bpm-breath');
  }

  const lines = Array.from(wrapperEl.querySelectorAll('.vc-lyric-line, .vc-lyric-secondary-line'));
  const words = Array.from(wrapperEl.querySelectorAll('.vc-k-word'));
  const gsap = typeof globalThis !== 'undefined' ? globalThis.gsap : null;

  if (!lines.length || preset === 'off' || !gsap) {
    lines.forEach((el) => { el.style.opacity = '1'; el.style.transform = ''; el.style.filter = ''; el.style.clipPath = ''; });
    return true;
  }

  gsap.killTweensOf(lines);
  if (words.length) gsap.killTweensOf(words);

  // Accessibility: calm opacity dissolve under reduced motion (never abrupt 0.01ms flash)
  if (reducedMotion || opts.motionPaused) {
    gsap.fromTo(lines, { opacity: 0 }, { opacity: 1, duration: 0.16, stagger: 0.02, ease: 'power1.out', clearProps: 'opacity' });
    return true;
  }

  if (preset === 'vandanambu_kinetic' && words.length) {
    // 4-Move Live Cinema Choreography: Ramabhadra Lead -> Gold Hairline Draw -> Mallanna Hero Rise + Gold Sheen
    const setupWords = Array.from(wrapperEl.querySelectorAll('.vc-lyric-setup-line .vc-k-word'));
    const heroLine = wrapperEl.querySelector('.vc-lyric-hero-line');
    const heroWords = heroLine ? Array.from(heroLine.querySelectorAll('.vc-k-word')) : [];
    const breathRule = wrapperEl.querySelector('.vc-k-breath-rule');
    const tl = gsap.timeline();

    if (setupWords.length) {
      tl.fromTo(
        setupWords,
        { opacity: 0, y: 34, filter: 'blur(8px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.72, stagger: 0.075, ease: 'expo.out', clearProps: 'transform,filter,opacity' },
        0
      );
    }
    if (breathRule) {
      tl.fromTo(
        breathRule,
        { opacity: 0, scaleX: 0 },
        { opacity: 0.90, scaleX: 1, duration: 0.58, ease: 'power3.out', clearProps: 'transform' },
        0.16
      );
    }
    if (heroWords.length) {
      tl.fromTo(
        heroWords,
        { opacity: 0, y: 44, scale: 0.96, filter: 'blur(10px)' },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.86,
          stagger: 0.09,
          ease: 'expo.out',
          clearProps: 'transform,filter,opacity',
          onStart: () => {
            if (heroLine) {
              heroLine.classList.remove('vc-k-sheen-active');
              void heroLine.offsetWidth;
              heroLine.classList.add('vc-k-sheen-active');
            }
          }
        },
        0.26
      );
    } else if (!setupWords.length) {
      tl.fromTo(
        words,
        { opacity: 0, y: 38, filter: 'blur(8px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.78, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,filter,opacity' },
        0
      );
    }
    return true;
  }

  if (preset === 'starlight_editorial' && words.length) {
    // Cornelius Visual organic randomized word luminous bloom (Telugu-safe: word tokens only, zero split(''))
    gsap.fromTo(
      words,
      { opacity: 0, scale: 0.96, filter: 'blur(9px)' },
      {
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.72,
        stagger: { amount: 0.42, from: 'random' },
        ease: 'power2.out',
        clearProps: 'transform,filter,opacity'
      }
    );
    return true;
  }

  if (preset === 'word_cadence' && words.length) {
    gsap.fromTo(
      words,
      { opacity: 0, y: 14, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: 0.44, stagger: 0.048, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
    return true;
  }

  if (preset === 'anthem_highlight' && words.length) {
    gsap.fromTo(
      words,
      { opacity: 0.36, y: 6 },
      { opacity: 1, y: 0, duration: 0.52, stagger: 0.065, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
    return true;
  }

  if (preset === 'cornelius_slit') {
    gsap.fromTo(
      lines,
      { opacity: 0, clipPath: 'inset(-0.35em 22% -0.35em 22%)' },
      { opacity: 1, clipPath: 'inset(-0.35em -0.1em -0.35em -0.1em)', duration: 0.50, stagger: 0.06, ease: 'power3.out', clearProps: 'clipPath,opacity' }
    );
    return true;
  }

  if (preset === 'focus_rack') {
    gsap.fromTo(
      lines,
      { opacity: 0, scale: 0.965, filter: 'blur(5px)' },
      { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.52, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,filter,opacity' }
    );
    return true;
  }

  if (preset === 'perspective_lift') {
    gsap.fromTo(
      lines,
      { opacity: 0, y: 20, rotationX: 11, transformPerspective: 1200 },
      { opacity: 1, y: 0, rotationX: 0, duration: 0.56, stagger: 0.065, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
    return true;
  }

  if (preset === 'chorus_bloom') {
    const isPeak = isChorusOrBridgeSection(opts.section);
    gsap.fromTo(
      lines,
      { opacity: 0, scale: isPeak ? 0.94 : 1.02, y: isPeak ? 12 : 4 },
      { opacity: 1, scale: 1, y: 0, duration: isPeak ? 0.54 : 0.38, stagger: 0.055, ease: isPeak ? 'back.out(1.25)' : 'power2.out', clearProps: 'transform,opacity' }
    );
    return true;
  }

  // Default: 'sanctuary_breath' (Elevation Worship optical grow-and-fade settle)
  gsap.fromTo(
    lines,
    { opacity: 0, scale: 1.032, y: 6 },
    { opacity: 1, scale: 1, y: 0, duration: 0.42, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' }
  );
  return true;
}

export const lyricsKineticApi = {
  KINETIC_PRESETS,
  resolveKineticPreset,
  wrapKineticWordsHtml,
  isChorusOrBridgeSection,
  clampSafeBpm,
  createTapTempoMeter,
  playKineticLyricsEntrance
};
