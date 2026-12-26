#!/usr/bin/env node
/**
 * VakyaCast v2 Pure Module Unit Verification Suite
 * Tests schema migration, rules-engine mutual exclusion, safeRect collisions,
 * contrast evaluation, missing-media shader fallback, em/vu SVG normalization,
 * 2D balanced phrase breaking, Telugu/English worship cues, and Bible pager.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis;

for (const rel of [
  'src/v2/core/schema.js',
  'src/v2/core/rules-engine.js',
  'src/v2/core/store.js',
  'src/v2/engines/backdrop/vector-motifs.js',
  'src/v2/engines/typography/autofit-2d.js',
  'src/v2/engines/lyrics/lyrics-cues-v2.js',
  'src/v2/engines/bible/verse-paginator.js'
]) {
  const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  new Function(code)();
}

const V2 = globalThis.VakyaCastV2;

// 1. Schema migration
const s = V2.schema.migrateState({ bookId: 43, lyricsDensityMode: 'invalid' });
assert.equal(s.schemaVersion, 2);
assert.equal(s.lyricsDensityMode, 'auto');
assert.equal(s.bibleVersesPerPage, 2);
assert.equal(s.lyricsShowRepeatBadges, true);

// 2. Rules Engine Mutual Exclusion & Simultaneous Matrix
const p1 = V2.rules.computeOnAirTransition(
  { isLive: false, lyricsIsLive: true, mediaIsLive: true, mediaType: 'picture', mediaLayout: 'split_right_full' },
  'bible_lt'
);
assert.equal(p1.isLive, true);
assert.equal(p1.lyricsIsLive, false);
assert.equal(p1.mediaIsLive, undefined, 'Bible LT + Split Picture must remain allowed together');

const p2 = V2.rules.computeOnAirTransition(
  { isLive: true, presentationMode: 'lower_third', mediaIsLive: true, mediaType: 'title' },
  'lyrics_fs'
);
assert.equal(p2.lyricsIsLive, true);
assert.equal(p2.isLive, false);
assert.equal(p2.mediaIsLive, false);

// 3. Plane 3 safeRect collision geometry
const rColl = V2.rules.computePlane3SafeRect({ mediaIsLive: true, mediaType: 'picture', mediaLayout: 'split_right_full' });
assert.equal(rColl.hasSplitCollision, true);
assert.ok(rColl.right < 1300);
const rClear = V2.rules.computePlane3SafeRect({ mediaIsLive: false });
assert.equal(rClear.hasSplitCollision, false);

// 4. Contrast & Missing Media Fallback
const cr = V2.rules.evaluateReadability(0.65, true, 10);
assert.equal(cr.safe, false);
assert.ok(cr.recommendedDimmer > 60);
V2.rules.markMediaBroken('/backgrounds/missing_xmas.mp4');
const fb = V2.rules.resolveEffectiveBackdropSource({ fsBackdropSource: 'media', fsCustomBgUrl: '/backgrounds/missing_xmas.mp4' });
assert.equal(fb.source, 'shader');
assert.equal(fb.degraded, true);
V2.rules.clearMediaBroken('/backgrounds/missing_xmas.mp4');

// 5. Vector Motifs em scaling (zero fixed px!)
const normalized = V2.motifs.normalizeMotifSvg(
  '<svg width="18" height="18" viewBox="0 0 24 24" style="display:inline-block;"></svg>',
  'xmas_tree'
);
assert.ok(normalized.includes('width="0.78em"'));
assert.ok(normalized.includes('height="1.08em"'));
assert.ok(!normalized.includes('width="18"'));

// 6. Lyrics v2 Cues, Section Labels, Bilingual & Balanced Breaking
assert.equal(V2.lyricsCues.getSectionLabel('C1', true), 'పల్లవి');
assert.equal(V2.lyricsCues.getSectionLabel('V2', true), 'చరణం 2');
assert.equal(V2.lyricsCues.getSectionLabel('P1', true), 'అనుపల్లవి');
assert.equal(V2.lyricsCues.getSectionLabel('C1', false), 'Chorus');
const cued = V2.lyricsCues.parseLineWithCues('ఈలాటిదా యేసు ప్రేమ నన్ను ||ఈలాటిదా|| (2) ||| Such is the love of Jesus', { showRepeatBadges: true });
assert.equal(cued.text, 'ఈలాటిదా యేసు ప్రేమ నన్ను');
assert.equal(cued.secondary, 'Such is the love of Jesus');
assert.equal(cued.badges.length, 2);
assert.equal(cued.badges[0].label, '↩ ఈలాటిదా');
assert.equal(cued.badges[1].label, '↻ ×2');

// Balanced 5-line 4L chunking (3+2 instead of 4+1!)
const chunks = V2.lyricsCues.chunkByDensity('L1\nL2\nL3\nL4\nL5', '4l');
assert.equal(chunks.length, 2);
assert.equal(chunks[0].length, 3);
assert.equal(chunks[1].length, 2);

// Phrase-balanced line breaking (short stays 1 line; long >32 aksharas splits cleanly with zero 1-word orphan tail!)
const shortBal = V2.autofit2d.balancePhraseLine('ఈలాటిదా యేసు ప్రేమ నన్ను', true);
assert.equal(shortBal.length, 1);
const longBal = V2.autofit2d.balancePhraseLine('ఈలాటిదా యేసు ప్రేమ నన్ను ఎంతో ప్రేమించినావు నా ప్రభువా నీ కృప నాకు నిత్యము తోడైయున్నది', true);
assert.equal(longBal.length, 2);
assert.ok(longBal[0].split(' ').length >= 2 && longBal[1].split(' ').length >= 2);

// ChordPro stacked HTML
const chordHtml = V2.lyricsCues.renderChordProHtml('[G]Amazing [D/F#]grace');
assert.ok(chordHtml.includes('<sup class="vc-chord-tag">G</sup>'));
assert.ok(chordHtml.includes('<sup class="vc-chord-tag">D/F#</sup>'));

// 7. Bible Multi-Verse Auto-Pagination
const pg = V2.biblePager.paginateVerseRange([
  { num: 1, te: 'v1'.repeat(60) },
  { num: 2, te: 'v2'.repeat(60) },
  { num: 3, te: 'v3'.repeat(60) },
  { num: 4, te: 'v4'.repeat(60) },
  { num: 5, te: 'v5'.repeat(60) }
], { enabled: true, versesPerPage: 2, pageIndex: 1 });
assert.equal(pg.totalPages, 3);
assert.equal(pg.pageBadge, '2/3');
assert.equal(pg.activeVerses.length, 2);

console.log('[UNIT OK] ALL 7 VAKYACAST V2 UNIT SUITES PASSED (0 errors)');
