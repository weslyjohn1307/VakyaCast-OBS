/**
 * VakyaCast LT — 12 Optical Shader Families & Telugu Zero-Clip Kinetic Lyrics Unit Tests
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KINETIC_PRESETS,
  resolveKineticPreset,
  wrapKineticWordsHtml,
  isChorusOrBridgeSection,
  clampSafeBpm,
  createTapTempoMeter
} from '../../src/features/lyrics/kinetic.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

test('All 12 optical shader families & 3 GPU tiers exist in vakyacast_shader_engine.js', () => {
  const src = fs.readFileSync(path.join(ROOT, 'vendor/vakyacast_shader_engine.js'), 'utf8');
  const expectedEngines = [
    'fluted_glass', 'eclipse_aura', 'folded_silk', 'gilded_beams', 'starlight_cathedral', 'sanctuary_arch',
    'living_water', 'watercolor_wash', 'iridescent_silk', 'wind_and_fire', 'cathedral_aurora', 'prism_light_leak'
  ];
  for (const key of expectedEngines) {
    assert.ok(src.includes(`${key}:`), `Missing shader engine: ${key}`);
  }
  assert.ok(src.includes('GPU_TIERS'), 'Missing GPU_TIERS registry');
  assert.ok(src.includes('u_bpmPulse'), 'Missing u_bpmPulse uniform');
  assert.ok(src.includes('motionPaused'), 'Missing WCAG 2.2.2 motionPaused handling');
});

test('All 10 Kinetic Lyrics presets (incl. vandanambu_kinetic & starlight_editorial) resolve cleanly with safe fallback', () => {
  const keys = Object.keys(KINETIC_PRESETS);
  assert.equal(keys.length, 10);
  assert.equal(resolveKineticPreset('vandanambu_kinetic'), 'vandanambu_kinetic');
  assert.equal(resolveKineticPreset('starlight_editorial'), 'starlight_editorial');
  assert.equal(resolveKineticPreset('word_cadence'), 'word_cadence');
  assert.equal(resolveKineticPreset('cornelius_slit'), 'cornelius_slit');
  assert.equal(resolveKineticPreset('invalid_mode'), 'sanctuary_breath');
});

test('M-09: Local PC Telugu Font Catalog retires Noto defaults & defaults Lyrics to Ramabhadra', () => {
  const themesSrc = fs.readFileSync(path.join(ROOT, 'src/modules/04_overlay_themes.js'), 'utf8');
  const dataSrc = fs.readFileSync(path.join(ROOT, 'src/modules/01_bible_data.js'), 'utf8');
  assert.match(themesSrc, /LOCAL_TELUGU_FONT_MAP/, 'Local PC Telugu font map required');
  assert.match(themesSrc, /ramabhadra:\s*`'Ramabhadra'/, 'Ramabhadra must be mapped');
  assert.match(themesSrc, /suranna:\s*`'Suranna'/, 'Suranna must be mapped');
  assert.match(dataSrc, /lyricsFontFamily:\s*'ramabhadra'/, 'Default Telugu lyrics font must be Ramabhadra (never Noto)');
});

test('ADR-007 Telugu Zero-Clip: wrapKineticWordsHtml splits by whitespace ONLY, preserving conjuncts', () => {
  const te = 'ద్రాక్షావల్లిలో అద్వితీయకుమారునిగా క్ష్వ ప్రేమ';
  const html = wrapKineticWordsHtml(te);
  const matches = html.match(/<span class="vc-k-word">[^<]+<\/span>/g) || [];
  assert.equal(matches.length, 4);
  assert.ok(html.includes('>ద్రాక్షావల్లిలో<'), 'Telugu conjunct word must remain 100% intact');
  assert.ok(html.includes('>క్ష్వ<'), 'Complex Telugu conjunct must never split by code unit');
});

test('Chorus Bloom section detection works for both English and Telugu labels', () => {
  assert.equal(isChorusOrBridgeSection('C1'), true);
  assert.equal(isChorusOrBridgeSection('పల్లవి'), true);
  assert.equal(isChorusOrBridgeSection('B1'), true);
  assert.equal(isChorusOrBridgeSection('V1'), false);
  assert.equal(isChorusOrBridgeSection('చరణం 1'), false);
});

test('WCAG 2.3.1 BPM Clamping & Tap-Tempo Meter stay strictly <= 1.2Hz', () => {
  assert.equal(clampSafeBpm(240).bpm, 144);
  assert.ok(clampSafeBpm(240).halfNoteHz <= 1.2);
  assert.equal(clampSafeBpm(30).bpm, 55);

  const tap = createTapTempoMeter();
  assert.equal(tap(1000), null);
  const m1 = tap(1750); // 750ms interval = 80 BPM
  assert.equal(m1.bpm, 80);
  assert.ok(m1.halfNoteHz <= 1.2);
});

test('ADR-005 / Chrome Freeze Prevention: Shader main() calls evalScene() ONCE per pixel and enforces single-rAF cancellation', () => {
  const src = fs.readFileSync(path.join(ROOT, 'vendor/vakyacast_shader_engine.js'), 'utf8');
  const mainStart = src.lastIndexOf('void main()');
  const mainBody = src.slice(mainStart, src.indexOf('`;', mainStart));
  const evalCalls = (mainBody.match(/evalScene\(/g) || []).length;
  assert.equal(evalCalls, 1, `main() must call evalScene() exactly ONCE per pixel (found ${evalCalls})`);
  assert.ok(src.includes('cancelAnimationFrame(ctrl.rafId)'), 'syncCanvas must cancel previous rAF before rescheduling');
  assert.ok(src.includes('ctrl.gen = (ctrl.gen || 0) + 1'), 'syncCanvas must guard against stale rAF closures');

  const labSrc = fs.readFileSync(path.join(ROOT, 'src/modules/05_backdrop_lab.js'), 'utf8');
  assert.ok(labSrc.includes('cancelAnimationFrame(ctrl.rafId)'), 'legacy backdrop lab must cancel previous rAF before rescheduling');
});
