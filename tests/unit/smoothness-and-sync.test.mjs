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
