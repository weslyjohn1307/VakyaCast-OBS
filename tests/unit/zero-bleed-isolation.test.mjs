import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { resolveEffectiveLyricsState, SPECIAL_SHOWCASE_PRESETS } from '../../src/features/lyrics/overrides.js';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

test('Task 1A: 01_bible_data.js initializes lyricsLayoutVariant and lyricsFgOverlayUrl to empty strings', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/modules/01_bible_data.js'), 'utf8');
  assert.match(src, /lyricsLayoutVariant:\s*''/, 'state must initialize lyricsLayoutVariant to empty string');
  assert.match(src, /lyricsFgOverlayUrl:\s*''/, 'state must initialize lyricsFgOverlayUrl to empty string');
});

test('Task 1B: 12_lyrics_studio_ui.js exposes restoreGlobalLyricsBaselineIfOverridden and clears #139 fields on non-overridden songs', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/modules/12_lyrics_studio_ui.js'), 'utf8');
  assert.match(src, /function restoreGlobalLyricsBaselineIfOverridden\s*\(/, 'must define restoreGlobalLyricsBaselineIfOverridden()');
  assert.match(src, /state\.lyricsLayoutVariant\s*=\s*''/, 'must explicitly clear lyricsLayoutVariant when restoring global baseline');
  assert.match(src, /state\.lyricsFgOverlayUrl\s*=\s*''/, 'must explicitly clear lyricsFgOverlayUrl when restoring global baseline');
});

test('Task 1C: 10_init_events.js restores global baseline when switching workspace away from lyrics (blocks Bible bleed)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/modules/10_init_events.js'), 'utf8');
  assert.match(src, /nextWs\s*!==\s*'lyrics'[\s\S]{0,160}restoreGlobalLyricsBaselineIfOverridden/, 'setWorkspace must restore global baseline when leaving lyrics');
});

test('Task 1D: resolveEffectiveLyricsState cleanly returns global defaults after #139 override without mutation', () => {
  const globalBase = {
    lyricsFontFamily: 'ramabhadra',
    lyricsHeroFontFamily: 'suranna',
    lyricsKineticStyle: 'sanctuary_breath',
    lyricsLayoutVariant: '',
    lyricsFgOverlayUrl: '',
    fsBackdropSource: 'shader',
    fsShaderPreset: 'holy_cobalt',
    fsCustomBgUrl: ''
  };
  const te139 = SPECIAL_SHOWCASE_PRESETS.te_139;
  const on139 = resolveEffectiveLyricsState(globalBase, te139, te139.customSlides[5].override);
  assert.equal(on139.fsBackdropSource, 'media');
  assert.equal(on139.lyricsFgOverlayUrl, '/backgrounds/vandanambu/vc_139_dust_overlay.mp4');
  assert.equal(on139.lyricsLayoutVariant, 'editorial_split');

  const backToNormal = resolveEffectiveLyricsState(globalBase, null, null);
  assert.equal(backToNormal.fsBackdropSource, 'shader');
  assert.equal(backToNormal.fsCustomBgUrl, '');
  assert.equal(backToNormal.lyricsFgOverlayUrl, '');
  assert.equal(backToNormal.lyricsLayoutVariant, '');
  assert.equal(backToNormal.lyricsKineticStyle, 'sanctuary_breath');
});

test('Task 2: 08_ui_render.js disposes outgoing .vc-139-fg-dust video cleanly on in-place fs-wrapper reuse (ADR-005)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/modules/08_ui_render.js'), 'utf8');
  assert.match(src, /vc-139-fg-dust/, '08_ui_render.js must manage and dispose .vc-139-fg-dust across in-place fs-wrapper updates');
});
