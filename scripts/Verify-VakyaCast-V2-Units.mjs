#!/usr/bin/env node
/**
 * VakyaCast Pure ES-Module Vertical Slice Unit Verification Suite (Tier 1B)
 * Tests src/core/* + src/features/* directly via native ES Module imports!
 */
import assert from 'node:assert/strict';
import {
  migrateState,
  computeOnAirTransition,
  computeAtomicEscape,
  stampSyncPayload,
  shouldAcceptSyncPacket,
  computeWebGlPowerState,
  computeTitlePhaseTransition,
  computePlane3SafeRect,
  evaluateReadability,
  markMediaBroken,
  clearMediaBroken,
  resolveEffectiveBackdropSource,
  validateAudienceFirewall,
  balancePhraseLine
} from '../src/core/index.js';
import { normalizeMotifSvg } from '../src/features/backdrop/index.js';
import {
  getSectionLabel,
  parseLineWithCues,
  chunkByDensity,
  renderChordProHtml,
  SPECIAL_SHOWCASE_PRESETS,
  resolveEffectiveLyricsState,
  extractSongOverrideSnapshot
} from '../src/features/lyrics/index.js';
import { paginateVerseRange } from '../src/features/bible/index.js';

// 1. Schema migration
const s = migrateState({ bookId: 43, lyricsDensityMode: 'invalid' });
assert.equal(s.schemaVersion, 2);
assert.equal(s.lyricsDensityMode, 'auto');
assert.equal(s.bibleVersesPerPage, 2);
assert.equal(s.lyricsShowRepeatBadges, false);
assert.equal(s.lyricsSectionBadgeMode, 'hidden');

// 2. FSM 1 — Mutual Exclusion, Simultaneous Bible LT + Media Split & Atomic Escape
const p1 = computeOnAirTransition(
  { isLive: false, lyricsIsLive: true, mediaIsLive: true, mediaType: 'picture', mediaLayout: 'split_right_full' },
  'bible_lt'
);
assert.equal(p1.isLive, true);
assert.equal(p1.lyricsIsLive, false);
assert.equal(p1.mediaIsLive, undefined, 'Bible LT + Split Picture must remain allowed together');

const p2 = computeOnAirTransition(
  { isLive: true, presentationMode: 'lower_third', mediaIsLive: true, mediaType: 'title' },
  'lyrics_fs'
);
assert.equal(p2.lyricsIsLive, true);
assert.equal(p2.isLive, false);
assert.equal(p2.mediaIsLive, false);

const esc = computeAtomicEscape({ isLive: true, lyricsIsLive: false, mediaIsLive: true }, 'Bible Overlay', 'Center Stage');
assert.equal(esc.patch.isLive, false);
assert.equal(esc.patch.mediaIsLive, false);
assert.equal(esc.patch.titlePhase, 'idle');
assert.equal(esc.broadcastAtZeroMs, true);
assert.equal(esc.obsSwitchScene, 'Center Stage');
const escNoop = computeAtomicEscape({ isLive: true }, 'Center Stage', 'Center Stage');
assert.equal(escNoop.obsSwitchScene, null, 'Duplicate OBS scene switch must be skipped');

// 3. FSM 2 & 3 & 5 — Monotonic Sync, WebGL Power Budget & Title Lifecycle
const { payload: stamped, nextTs } = stampSyncPayload({ isLive: true }, 5000, 4990);
assert.equal(nextTs, 5001);
assert.equal(stamped.timestamp, 5001);
assert.equal(shouldAcceptSyncPacket({ timestamp: 5000 }, 5001), false);
assert.equal(shouldAcceptSyncPacket({ timestamp: 5002 }, 5001), true);

assert.equal(computeWebGlPowerState({ documentHidden: true, anyPlaneLive: true, hasOpaqueVideo: false }).run, false);
assert.equal(computeWebGlPowerState({ documentHidden: false, anyPlaneLive: true, hasOpaqueVideo: true }).run, false);
assert.equal(computeWebGlPowerState({ documentHidden: false, anyPlaneLive: false, hasOpaqueVideo: false }).run, false);
assert.equal(computeWebGlPowerState({ documentHidden: false, anyPlaneLive: true, hasOpaqueVideo: false, reducedMotion: false }).run, true);

assert.equal(computeTitlePhaseTransition('idle', 'PLAY'), 'opening');
assert.equal(computeTitlePhaseTransition('opening', 'OPEN_DONE'), 'hold');
assert.equal(computeTitlePhaseTransition('hold', 'CLOSE'), 'closing');
assert.equal(computeTitlePhaseTransition('closing', 'CLOSE_DONE'), 'idle');
assert.equal(computeTitlePhaseTransition('hold', 'WORKSPACE_SWITCH'), 'idle');

// 4. Plane 3 safeRect, Contrast, Missing Media Fallback & Audience Firewall Validator
const rColl = computePlane3SafeRect({ mediaIsLive: true, mediaType: 'picture', mediaLayout: 'split_right_full' });
assert.equal(rColl.hasSplitCollision, true);
assert.ok(rColl.right < 1300);
assert.equal(computePlane3SafeRect({ mediaIsLive: false }).hasSplitCollision, false);

const cr = evaluateReadability(0.65, true, 10);
assert.equal(cr.safe, false);
assert.ok(cr.recommendedDimmer > 60);

markMediaBroken('/backgrounds/missing_xmas.mp4');
const fb = resolveEffectiveBackdropSource({ fsBackdropSource: 'media', fsCustomBgUrl: '/backgrounds/missing_xmas.mp4' });
assert.equal(fb.source, 'shader');
assert.equal(fb.degraded, true);
clearMediaBroken('/backgrounds/missing_xmas.mp4');

assert.equal(validateAudienceFirewall('<div class="vc-lyric-line">యేసు ప్రేమ</div>').clean, true);
assert.equal(validateAudienceFirewall('<div class="vc-lyric-progress-strip">C1</div>').clean, false);
assert.equal(validateAudienceFirewall('<span class="vc-lyric-return-badge">↩ దేవుని</span>').clean, false);
assert.equal(validateAudienceFirewall('<span class="vc-lyric-repeat-badge">↻ ×2</span>').clean, false);
assert.equal(validateAudienceFirewall('Next: Praise the Lord').clean, false);

// 5. Vector Motifs em scaling (zero fixed px!)
const normalized = normalizeMotifSvg(
  '<svg width="18" height="18" viewBox="0 0 24 24" style="display:inline-block;"></svg>',
  'xmas_tree'
);
assert.ok(normalized.includes('width="0.78em"'));
assert.ok(normalized.includes('height="1.08em"'));
assert.ok(!normalized.includes('width="18"'));

// 6. Lyrics Cues, Section Labels, Bilingual & Balanced Breaking
assert.equal(getSectionLabel('C1', true), 'పల్లవి');
assert.equal(getSectionLabel('V2', true), 'చరణం 2');
assert.equal(getSectionLabel('P1', true), 'అనుపల్లవి');
assert.equal(getSectionLabel('C1', false), 'Chorus');
const cleanAudience = parseLineWithCues('[BRIDGE] ఆకాశ విశాలమందు -ఆ..ఆ.. ||దేవుని|| [x4]');
assert.equal(cleanAudience.text, 'ఆకాశ విశాలమందు -ఆ..ఆ..');
assert.equal(cleanAudience.badges.length, 0, 'M-08: Default parseLineWithCues must emit ZERO audience cue badges');
const cued = parseLineWithCues('ఈలాటిదా యేసు ప్రేమ నన్ను ||ఈలాటిదా|| (2) ||| Such is the love of Jesus', { showRepeatBadges: true });
assert.equal(cued.text, 'ఈలాటిదా యేసు ప్రేమ నన్ను');
assert.equal(cued.secondary, 'Such is the love of Jesus');
assert.equal(cued.badges.length, 2);
assert.equal(cued.badges[0].label, '↩ ఈలాటిదా');
assert.equal(cued.badges[1].label, '↻ ×2');

const chunks = chunkByDensity('L1\nL2\nL3\nL4\nL5', '4l');
assert.equal(chunks.length, 2);
assert.equal(chunks[0].length, 3);
assert.equal(chunks[1].length, 2);

assert.equal(balancePhraseLine('ఈలాటిదా యేసు ప్రేమ నన్ను', true).length, 1);
const longBal = balancePhraseLine('ఈలాటిదా యేసు ప్రేమ నన్ను ఎంతో ప్రేమించినావు నా ప్రభువా నీ కృప నాకు నిత్యము తోడైయున్నది', true);
assert.equal(longBal.length, 2);
assert.ok(longBal[0].split(' ').length >= 2 && longBal[1].split(' ').length >= 2);

const chordHtml = renderChordProHtml('[G]Amazing [D/F#]grace');
assert.ok(chordHtml.includes('<sup class="vc-chord-tag">G</sup>'));
assert.ok(chordHtml.includes('<sup class="vc-chord-tag">D/F#</sup>'));

// 7. Bible Multi-Verse Auto-Pagination
const pg = paginateVerseRange([
  { num: 1, te: 'v1'.repeat(60) },
  { num: 2, te: 'v2'.repeat(60) },
  { num: 3, te: 'v3'.repeat(60) },
  { num: 4, te: 'v4'.repeat(60) },
  { num: 5, te: 'v5'.repeat(60) }
], { enabled: true, versesPerPage: 2, pageIndex: 1 });
assert.equal(pg.totalPages, 3);
assert.equal(pg.pageBadge, '2/3');
assert.equal(pg.activeVerses.length, 2);

// 8. M-10: Per-Song & Per-Slide 3-Tier Cascade + #139 Vandanambu Live Cinema Showcase
const te139 = SPECIAL_SHOWCASE_PRESETS.te_139;
assert.ok(te139 && te139.customSlides.length === 12, '#139 showcase must define 12 verbatim poetic cues');
const globalBase = { lyricsFontFamily: 'ramabhadra', fsShaderPreset: 'holy_cobalt', lyricsTextEffect: 'distance_crisp', lyricsEditorialDual: false };
const effCue5 = resolveEffectiveLyricsState(globalBase, te139, te139.customSlides[5].override);
assert.equal(effCue5.lyricsFontFamily, 'ramabhadra');
assert.equal(effCue5.lyricsHeroFontFamily, 'mallanna');
assert.equal(effCue5.fsBackdropSource, 'media', 'Cue 5 (New Year) must use real FilmCraft seamless video loop');
assert.equal(effCue5.fsCustomBgUrl, '/backgrounds/vandanambu/vc_139_v2_dawn.mp4');
assert.equal(effCue5.lyricsKineticStyle, 'vandanambu_kinetic');
assert.equal(effCue5.lyricsLayoutVariant, 'editorial_split');
assert.equal(effCue5.lyricsFgOverlayUrl, '/backgrounds/vandanambu/vc_139_dust_overlay.mp4');
assert.equal(effCue5.lyricsTextEffect, 'warm_gold_glow');
assert.equal(effCue5.lyricsEditorialDual, true);
assert.equal(globalBase.fsShaderPreset, 'holy_cobalt', 'Cascade must never mutate global default');
const snapOv = extractSongOverrideSnapshot(effCue5);
assert.equal(snapOv.lyricsHeroFontFamily, 'mallanna');

console.log('[UNIT OK] ALL 8 VAKYACAST ES-MODULE CORE & FEATURE UNIT SUITES PASSED (0 errors)');
