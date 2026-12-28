/**
 * VakyaCast LT — Sunday Production Hotfix & FSM Invariant Unit Tests (Tier 1C)
 * Permanently locks commits 0e938fe..2e32f57 + ADR-002..ADR-007 via native ES Module imports.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { disposeVideoElement } from '../../src/core/dom-guards.js';
import { createStore } from '../../src/core/store.js';
import { createObsTallyApi } from '../../src/features/obs-sync/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

test('ADR-004 / 2e32f57: OBS Tally prefers ENABLED source over disabled duplicate (prevents false hidden warning)', () => {
  const pill = { textContent: '', className: '', title: '' };
  globalThis.document = { getElementById: (id) => (id === 'obsWsStatusPill' ? pill : null) };
  try {
    const tally = createObsTallyApi(() => ({}));
    const state = { isLive: true, lyricsIsLive: false, mediaIsLive: false };
    const handled = tally.handleObsMessage(
      {
        op: 7,
        d: {
          requestType: 'GetSceneItemList',
          responseData: {
            sceneItems: [
              { sourceName: 'Lower Thirds Old', inputKind: 'browser_source', sceneItemEnabled: false },
              { sourceName: 'VakyaCast Bible Overlay', inputKind: 'browser_source', sceneItemEnabled: true }
            ]
          }
        }
      },
      state
    );

    assert.equal(handled, true);
    assert.equal(state.obsOverlaySceneVisible, true);
    assert.equal(state.obsOverlaySourceName, 'VakyaCast Bible Overlay');
    assert.match(pill.textContent, /OBS LIVE/);
  } finally {
    delete globalThis.document;
  }
});

test('ADR-005 / a22b741: VideoDeck disposeVideoElement pauses, strips src/sources, and calls load()', () => {
  const calls = [];
  const child = { tagName: 'SOURCE' };
  const fakeVid = {
    firstChild: child,
    pause: () => calls.push('pause'),
    removeAttribute: (attr) => calls.push(`removeAttribute:${attr}`),
    removeChild: () => {
      calls.push('removeChild');
      fakeVid.firstChild = null;
    },
    load: () => calls.push('load')
  };

  disposeVideoElement(fakeVid);
  assert.deepEqual(calls, ['pause', 'removeAttribute:src', 'removeChild', 'load']);
});

test('ADR-003 / 0e938fe: Bridge-Server.ps1 keeps QuickEdit off, MinThreads >= 32, PNA, no-store & atomic prefs', () => {
  const bridgeSrc = fs.readFileSync(path.join(ROOT, 'scripts/Bridge-Server.ps1'), 'utf8');
  assert.match(bridgeSrc, /DisableQuickEdit/, 'QuickEdit must be disabled so console clicks never freeze Bridge');
  assert.match(bridgeSrc, /SetMinThreads\(.*32/, 'ThreadPool MinThreads must be >= 32 for non-blocking Range 206');
  assert.match(bridgeSrc, /Access-Control-Allow-Private-Network/, 'Chrome PNA preflight header required');
  assert.match(bridgeSrc, /no-store, no-cache, must-revalidate/, 'JSON responses must forbid stale caching');
  assert.match(bridgeSrc, /SavePrefsAtomic/, 'Prefs must persist via atomic temp-file + File.Replace');
  assert.match(bridgeSrc, /\$workspaceRoot\s*=\s*Split-Path -Parent \$PSScriptRoot/, 'Bridge must resolve the compiled studio HTML from the repository/install root above scripts/');
});

test('ADR-003 & ADR-004: Monotonic sync guard, coalesced client sync, duplicate OBS scene guard, 4009 auth & atomic Escape', () => {
  const syncSrc = fs.readFileSync(path.join(ROOT, 'src/modules/07_sync_engine.js'), 'utf8');
  const obsSrc = fs.readFileSync(path.join(ROOT, 'src/modules/02_corpus_idb_obs.js'), 'utf8');
  const initSrc = fs.readFileSync(path.join(ROOT, 'src/modules/10_init_events.js'), 'utf8');
  const lyricsUiSrc = fs.readFileSync(path.join(ROOT, 'src/modules/12_lyrics_studio_ui.js'), 'utf8');
  const backdropSrc = fs.readFileSync(path.join(ROOT, 'src/modules/05_backdrop_lab.js'), 'utf8');

  assert.match(syncSrc, /queueBridgeSyncPayload/, 'Client sync must coalesce rapid updates');
  assert.match(syncSrc, /timeoutMs:\s*2500/, 'Client /sync POST must enforce timeout');
  assert.match(initSrc, /data\.timestamp\s*>\s*lastBridgeTimestamp/, 'Receiver must reject out-of-order sync timestamps');
  assert.match(obsSrc, /obsCurrentProgramScene\s*===\s*sceneName/, 'Duplicate OBS scene switch guard required');
  assert.match(obsSrc, /ev\.code\s*===\s*4009/, 'OBS WS 4009 auth failure must be explicitly handled');
  assert.match(lyricsUiSrc, /Single atomic panic close/, 'Escape panic close must remain atomic');
  assert.match(backdropSrc, /isOpaqueNormal\s*=\s*blendMode\s*===\s*'normal'/, 'Hidden WebGL must be skipped behind opaque video');
});

test('ADR-006: Book #22 maps Song of Songs (Telugu) vs Song of Solomon (KJV)', () => {
  const booksSrc = fs.readFileSync(path.join(ROOT, 'src/modules/01_bible_data.js'), 'utf8');
  const corpusSrc = fs.readFileSync(path.join(ROOT, 'src/modules/02_corpus_idb_obs.js'), 'utf8');
  assert.match(booksSrc, /id:\s*22.*Song of Solomon/, 'Book #22 English KJV title must be Song of Solomon');
  assert.match(corpusSrc, /book\.id === 22 \? 'Song of Songs'/, 'Book #22 Telugu filename mapping must be Song of Songs');
});

test('Store ON_AIR_TRANSITION accepts { surface } payload for bible_lt, lyrics_fs & media_full', () => {
  const st = { isLive: false, lyricsIsLive: false, mediaIsLive: false, presentationMode: 'lower_third' };
  const store = createStore(() => st);
  store.dispatch('ON_AIR_TRANSITION', { surface: 'bible_lt' }, st);
  assert.equal(st.isLive, true);
  assert.equal(st.lyricsIsLive, false);
  store.dispatch('ON_AIR_TRANSITION', { surface: 'lyrics_fs' }, st);
  assert.equal(st.lyricsIsLive, true);
  assert.equal(st.isLive, false);
  store.dispatch('ON_AIR_TRANSITION', { surface: 'media_full' }, st);
  assert.equal(st.mediaIsLive, true);
  assert.equal(st.lyricsIsLive, false);
});

test('Owner Mandate M-01: Reference font size MUST ALWAYS exceed Verse font size in Lower-Third & Full-Screen', () => {
  const lyricsSrc = fs.readFileSync(path.join(ROOT, 'src/modules/06_lyrics_engine.js'), 'utf8');
  const renderSrc = fs.readFileSync(path.join(ROOT, 'src/modules/08_ui_render.js'), 'utf8');
  assert.match(lyricsSrc, /ltRefFontSize\s*=\s*`\$\{Math\.max\(/, 'Lower-Third ref must scale dynamically >= 1.22x verse size');
  assert.match(lyricsSrc, /class="lt-stage-book[^"]*"[^>]*font-size:\s*\$\{ltRefFontSize\}/, 'Lower-Third .lt-stage-book must apply dynamic ltRefFontSize');
  assert.match(renderSrc, /targetRefPx\s*=\s*Math\.max\(/, 'Full-Screen autoFit must enforce Reference > Verse ratio');
});

test('Owner Mandate M-02: ?mode=overlay cold-boot NEVER restores stale localStorage live flags & hides #appRoot pre-paint', () => {
  const headHtml = fs.readFileSync(path.join(ROOT, 'src/template/head.html'), 'utf8');
  const initSrc = fs.readFileSync(path.join(ROOT, 'src/modules/10_init_events.js'), 'utf8');
  assert.match(headHtml, /vc-boot-receiver/, '<head> must tag receiver surfaces at 0ms before body paints');
  assert.match(headHtml, /media="print"\s+onload="this\.media='all'"/, 'External Google Fonts link must be non-blocking for offline OBS');
  assert.doesNotMatch(initSrc, /state\.isLive\s*=\s*Boolean\(savedOverlayState\.isLive\)/, 'Overlay cold boot must never restore stale isLive from localStorage');
});
