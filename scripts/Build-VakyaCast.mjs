#!/usr/bin/env node
/**
 * VakyaCast Single-File Broadcast Compiler
 * Compiles src/template/* + src/v2/* + src/modules/* -> bible_lower_third_studio.html
 * Normalizes line endings to LF so `Build-VakyaCast.mjs --check` is deterministic on Windows & POSIX.
 *
 * Usage:
 *   node scripts/Build-VakyaCast.mjs
 *   node scripts/Build-VakyaCast.mjs --check
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MANIFEST = {
  head: 'src/template/head.html',
  styles: [
    'src/template/styles.css',
    'src/template/styles-v2.css'
  ],
  body: 'src/template/body.html',
  scripts: [
    // v2 core utilities (self-contained, exposed on window.VakyaCastV2)
    'src/v2/core/schema.js',
    'src/v2/core/rules-engine.js',
    'src/v2/core/store.js',
    'src/v2/stage/virtual-stage.js',
    'src/v2/stage/layer-compositor.js',
    'src/v2/engines/backdrop/vector-motifs.js',
    'src/v2/engines/backdrop/video-deck.js',
    'src/v2/engines/typography/autofit-2d.js',
    'src/v2/engines/lyrics/lyrics-cues-v2.js',
    'src/v2/engines/bible/verse-paginator.js',
    'src/v2/stage/stage-confidence.js',
    'src/v2/sync/obs-tally.js',
    'src/v2/ui/monitor-dual.js',
    'src/v2/ui/global-inspector.js',
    // Core studio modules (ordered compilation inside shared runtime scope)
    'src/modules/01_bible_data.js',
    'src/modules/02_corpus_idb_obs.js',
    'src/modules/03_format_parser.js',
    'src/modules/04_overlay_themes.js',
    'src/modules/05_backdrop_lab.js',
    'src/modules/06_lyrics_engine.js',
    'src/modules/07_sync_engine.js',
    'src/modules/08_ui_render.js',
    'src/modules/09_interactions.js',
    'src/modules/10_init_events.js',
    'src/modules/11_media_extensions.js',
    'src/modules/12_lyrics_studio_ui.js'
  ]
};

function normalizeLf(str) {
  return str.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function readIfExists(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  return normalizeLf(fs.readFileSync(full, 'utf8'));
}

function buildHtml() {
  const head = readIfExists(MANIFEST.head);
  if (head === null) throw new Error(`Missing required file: ${MANIFEST.head}`);
  const body = readIfExists(MANIFEST.body);
  if (body === null) throw new Error(`Missing required file: ${MANIFEST.body}`);

  const styleParts = MANIFEST.styles
    .map((p) => {
      const css = readIfExists(p);
      return css !== null ? css : '';
    })
    .filter((s) => s.length > 0);

  const scriptParts = [];
  for (const rel of MANIFEST.scripts) {
    const code = readIfExists(rel);
    if (code === null) {
      if (rel.startsWith('src/v2/')) continue; // Optional until populated in phase
      throw new Error(`Missing required module: ${rel}`);
    }
    if (code.trim().length > 0) {
      scriptParts.push(code);
    }
  }

  const combinedJs = scriptParts.join('\n');
  const html = [
    head,
    '  <style>',
    styleParts.join('\n'),
    '  </style>',
    '</head>',
    body,
    '  <script>',
    combinedJs,
    '  </script>',
    '</body>',
    '</html>'
  ].join('\n');

  return { html, combinedJs, styleCount: styleParts.length, scriptCount: scriptParts.length };
}

function main() {
  const t0 = Date.now();
  const checkOnly = process.argv.includes('--check');
  const { html, combinedJs, styleCount, scriptCount } = buildHtml();

  // Syntax check compiled JS using Node --check via temp file
  const tmpJs = path.join(ROOT, '.vakyacast_build_check.tmp.js');
  try {
    fs.writeFileSync(tmpJs, combinedJs, 'utf8');
    execFileSync(process.execPath, ['--check', tmpJs], { stdio: 'pipe' });
  } catch (err) {
    if (fs.existsSync(tmpJs)) fs.unlinkSync(tmpJs);
    console.error('[BUILD FAIL] JavaScript syntax error in compiled bundle:');
    console.error(err.stderr?.toString() || err.message);
    process.exit(1);
  }
  if (fs.existsSync(tmpJs)) fs.unlinkSync(tmpJs);

  const hash = crypto.createHash('sha256').update(html, 'utf8').digest('hex').slice(0, 16);
  const lines = html.split('\n').length;

  const outMain = path.join(ROOT, 'bible_lower_third_studio.html');

  if (checkOnly) {
    const existing = fs.existsSync(outMain) ? normalizeLf(fs.readFileSync(outMain, 'utf8')) : '';
    const existingHash = crypto.createHash('sha256').update(existing, 'utf8').digest('hex').slice(0, 16);
    if (hash !== existingHash) {
      console.error(`[CHECK MISMATCH] Built hash ${hash} != existing ${existingHash}`);
      process.exit(1);
    }
    console.log(`[CHECK OK] ${lines} lines | ${scriptCount} JS modules | sha256:${hash} | ${Date.now() - t0}ms`);
    return;
  }

  fs.writeFileSync(outMain, html, 'utf8');
  console.log(`[BUILD OK] ${lines} lines | ${styleCount} CSS + ${scriptCount} JS modules | ${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB | sha256:${hash} | ${Date.now() - t0}ms`);
}

main();
