/**
 * VakyaCast LT — Smoothness, Zero-Lag & Live Output Stability Unit Tests
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

test('Task 1: Zero runtime Tailwind Play CDN MutationObserver in compiled Studio HTML', () => {
  const head = fs.readFileSync(path.join(ROOT, 'src/template/head.html'), 'utf8');
  assert.doesNotMatch(head, /vendor\/tailwind-3\.4\.17\.js/, 'Must not load runtime Tailwind Play CDN script');
  const compiled = fs.readFileSync(path.join(ROOT, 'bible_lower_third_studio.html'), 'utf8');
  assert.doesNotMatch(compiled, /vendor\/tailwind-3\.4\.17\.js/);
  assert.match(compiled, /\.flex\s*\{/, 'Pre-compiled Tailwind utility classes must be inlined in compiled HTML');
});

test('Task 2: OBS Overlay (?mode=overlay) never blocks on 15.5 MB Bible/Song bundles in <head>', () => {
  const head = fs.readFileSync(path.join(ROOT, 'src/template/head.html'), 'utf8');
  assert.doesNotMatch(head, /bibles\/telugu_ov_bundle\.js/, 'Bible bundle must be lazy-loaded on Studio only');
  assert.doesNotMatch(head, /bibles\/english_kjv_bundle\.js/, 'KJV bundle must be lazy-loaded on Studio only');
  assert.doesNotMatch(head, /songs\/songs_church_bundle\.js/, 'Songs bundle must be lazy-loaded on Studio only');
  const syncSrc = fs.readFileSync(path.join(ROOT, 'src/modules/07_sync_engine.js'), 'utf8');
  assert.match(syncSrc, /liveVerseTextTe/, 'Sync payload must include pre-resolved Telugu verse text for 0-bundle Overlay');
  assert.match(syncSrc, /liveVerseTextEn/, 'Sync payload must include pre-resolved English verse text for 0-bundle Overlay');
});

test('Task 3: SYNC_STATE_KEYS round-trip guarantees 100% Preview-to-Output parity for all visual & backdrop fields', async () => {
  const schema = await import('../../src/core/schema.js');
  assert.ok(Array.isArray(schema.SYNC_STATE_KEYS), 'SYNC_STATE_KEYS must be exported from src/core/schema.js');
  assert.equal(typeof schema.pickStateKeys, 'function', 'pickStateKeys must be exported');
  assert.equal(typeof schema.applyStateKeys, 'function', 'applyStateKeys must be exported');
  const required = [
    'fsBackdropSource', 'fsShaderEngine', 'fsShaderPreset', 'fsEnergy', 'fsDimmer',
    'fsBgBlend', 'fsBgBlur', 'fsCustomBgUrl', 'fsCustomBgKind', 'fsGpuTier',
    'lyricsFontFamily', 'lyricsHeroFontFamily', 'lyricsTextEffect', 'lyricsEditorialDual',
    'lyricsKineticStyle', 'theme', 'presentationMode', 'lyricsMode'
  ];
  for (const k of required) assert.ok(schema.SYNC_STATE_KEYS.includes(k), `Missing key in SYNC_STATE_KEYS: ${k}`);
  const src = { fsBackdropSource: 'media', fsCustomBgUrl: '/backgrounds/test.mp4', lyricsEditorialDual: true, ignoredSecret: 'x' };
  const picked = schema.pickStateKeys(src, schema.SYNC_STATE_KEYS);
  assert.equal(picked.ignoredSecret, undefined);
  const dst = { fsBackdropSource: 'shader', fsCustomBgUrl: '', lyricsEditorialDual: false };
  schema.applyStateKeys(dst, picked, schema.SYNC_STATE_KEYS);
  assert.equal(dst.fsBackdropSource, 'media');
  assert.equal(dst.fsCustomBgUrl, '/backgrounds/test.mp4');
  assert.equal(dst.lyricsEditorialDual, true);
});

test('Task 4: Backdrop Controller handles rapid Shader -> Video -> Plain -> Shader with deterministic teardown', async () => {
  const { computeBackdropTransitionPlan } = await import('../../src/features/backdrop/controller.js');
  const s1 = computeBackdropTransitionPlan('shader|live_webgl|none', 'media|/backgrounds/a.mp4|v|none|o');
  assert.equal(s1.action, 'replace');
  assert.equal(s1.disposeWebGl, true);

  const s2 = computeBackdropTransitionPlan('media|/backgrounds/a.mp4|v|none|o', 'media|/backgrounds/b.mp4|v|none|o');
  assert.equal(s2.action, 'crossfade');
  assert.equal(s2.disposeVideo, true);

  const s3 = computeBackdropTransitionPlan('media|/backgrounds/b.mp4|v|none|o', 'solid|royal_gold|theme_solid|none');
  assert.equal(s3.action, 'replace');
  assert.equal(s3.disposeVideo, true);

  const s4 = computeBackdropTransitionPlan('shader|live_webgl|none', 'shader|live_webgl|none');
  assert.equal(s4.action, 'noop');
});

test('Task 1 (Zero-Lag Switching): ShaderEngine exposes acquirePersistentCanvas & pauseCanvas to avoid GLSL recompile stalls', () => {
  const src = fs.readFileSync(path.join(ROOT, 'vendor/vakyacast_shader_engine.js'), 'utf8');
  assert.match(src, /function acquirePersistentCanvas\(/, 'Must pool 1 persistent WebGL canvas per host');
  assert.match(src, /function pauseCanvas\(/, 'Must pause rAF without destroying GL context on mode switches');
  assert.match(src, /acquirePersistentCanvas\s*,/, 'Must export acquirePersistentCanvas');
  assert.match(src, /pauseCanvas\s*,/, 'Must export pauseCanvas');
});

test('Task 2 (Instant Boot): Studio defers 14.3MB full-Bible search bundles to idle/on-demand instead of t=0ms', () => {
  const initSrc = fs.readFileSync(path.join(ROOT, 'src/modules/10_init_events.js'), 'utf8');
  assert.match(initSrc, /function ensureFullBibleBundlesLoaded\(/, 'Must expose idempotent on-demand full-Bible bundle loader');
  assert.match(initSrc, /requestIdleCallback|scheduleIdleBibleBundles/, 'Full-Bible bundles must defer to idle time after Studio is interactive');
});

test('Task 3 (M-11 Hymn Integrity): #139 Special Showcase has 12 verbatim cues and ZERO invented intro words', async () => {
  const { SPECIAL_SHOWCASE_PRESETS } = await import('../../src/features/lyrics/overrides.js');
  const te139 = SPECIAL_SHOWCASE_PRESETS.te_139;
  assert.equal(te139.customSlides.length, 12, '#139 must have exactly 12 verbatim cues (Pallavi A/B + V1..V5 A/B)');
  const allText = te139.customSlides.map((s) => s.text).join('\n');
  assert.ok(!allText.includes('నూతన సంవత్సర'), 'Must NEVER invent intro lyrics not in the hymn');
  assert.ok(te139.customSlides[0].text.startsWith('వందనంబొనర్తుమో ప్రభో ప్రభో'), 'Cue 0 must open verbatim on Pallavi');
  assert.ok(allText.includes('నీ వొసంగు వెండి పసిడి జ్ఞానమంత నీ'), 'V3 line 3 must preserve verbatim wording');
});
