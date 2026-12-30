#!/usr/bin/env node
/**
 * VakyaCast LT — Single-File Broadcast Compiler (esbuild ESM + LF Deterministic Lock)
 *
 * Compiles:
 *  1. CSS: src/core/tokens.css + src/template/styles.css + src/template/styles-v2.css
 *  2. ES Modules: src/app.entry.js (bundles src/core/* + src/features/* + src/surfaces/* via esbuild IIFE)
 *  3. Runtime Controller Modules: src/modules/01..12
 * -> root bible_lower_third_studio.html (100% offline, zero runtime deps on church PCs!)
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
import { buildSync } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MANIFEST = {
  head: 'src/template/head.html',
  styles: [
    'src/core/tokens.css',
    'src/template/styles.css',
    'src/template/styles-v2.css'
  ],
  body: 'src/template/body.html',
  esmEntry: 'src/app.entry.js',
  modules: [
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

function bundleEsmEntry(relEntry) {
  const entryPath = path.join(ROOT, relEntry);
  if (!fs.existsSync(entryPath)) throw new Error(`Missing ESM entrypoint: ${relEntry}`);
  const result = buildSync({
    entryPoints: [entryPath],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: ['chrome100'],
    charset: 'utf8',
    legalComments: 'none',
    banner: { js: '/* === VakyaCast Vertical-Slice Kernel (esbuild ESM bundle) === */' }
  });
  return normalizeLf(result.outputFiles[0].text).trim();
}

function buildStaticTailwindCss() {
  const twBin = path.join(ROOT, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
  const inputCss = path.join(ROOT, 'src', 'template', 'tailwind-input.css');
  const cfgPath = path.join(ROOT, 'tailwind.config.cjs');
  const outTmp = path.join(ROOT, '.vakyacast_tw.tmp.css');
  if (!fs.existsSync(twBin)) {
    throw new Error('Missing devDependency tailwindcss (run: npm install)');
  }
  try {
    execFileSync(process.execPath, [twBin, '-c', cfgPath, '-i', inputCss, '-o', outTmp, '--minify'], {
      cwd: ROOT,
      stdio: 'pipe'
    });
    return normalizeLf(fs.readFileSync(outTmp, 'utf8')).trim();
  } finally {
    if (fs.existsSync(outTmp)) fs.unlinkSync(outTmp);
  }
}

function bundleVandanambuWebGL() {
  const entryPath = path.join(ROOT, 'src', 'features', 'lyrics', 'vandanambu-webgl.js');
  if (!fs.existsSync(entryPath)) return null;
  const result = buildSync({
    entryPoints: [entryPath],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: ['chrome100'],
    charset: 'utf8',
    legalComments: 'none'
  });
  return normalizeLf(result.outputFiles[0].text).trim();
}

function buildHtml() {
  const head = readIfExists(MANIFEST.head);
  if (head === null) throw new Error(`Missing required file: ${MANIFEST.head}`);
  const body = readIfExists(MANIFEST.body);
  if (body === null) throw new Error(`Missing required file: ${MANIFEST.body}`);

  const tailwindCss = buildStaticTailwindCss();
  const styleParts = MANIFEST.styles
    .map((p) => readIfExists(p) || '')
    .filter((s) => s.length > 0);

  const esmBundleJs = bundleEsmEntry(MANIFEST.esmEntry);
  const scriptParts = [esmBundleJs];

  for (const rel of MANIFEST.modules) {
    const code = readIfExists(rel);
    if (code === null) throw new Error(`Missing required module: ${rel}`);
    if (code.trim().length > 0) scriptParts.push(code);
  }

  const combinedJs = scriptParts.join('\n');
  const html = [
    head,
    '  <style id="vcTailwindStatic">',
    tailwindCss,
    '  </style>',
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

  return { html, combinedJs, styleCount: styleParts.length + 1, moduleCount: MANIFEST.modules.length };
}

function main() {
  const t0 = Date.now();
  const checkOnly = process.argv.includes('--check');
  const { html, combinedJs, styleCount, moduleCount } = buildHtml();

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
  const vWebglJs = bundleVandanambuWebGL();
  const outVWebgl = path.join(ROOT, 'vendor', 'vandanambu_139_webgl.js');

  if (checkOnly) {
    const existing = fs.existsSync(outMain) ? normalizeLf(fs.readFileSync(outMain, 'utf8')) : '';
    const existingHash = crypto.createHash('sha256').update(existing, 'utf8').digest('hex').slice(0, 16);
    if (hash !== existingHash) {
      console.error(`[CHECK MISMATCH] Built hash ${hash} != existing ${existingHash}`);
      process.exit(1);
    }
    if (vWebglJs !== null) {
      const existingV = fs.existsSync(outVWebgl) ? normalizeLf(fs.readFileSync(outVWebgl, 'utf8')).trim() : '';
      if (existingV !== vWebglJs) {
        console.error('[CHECK MISMATCH] vendor/vandanambu_139_webgl.js is out of sync with src/features/lyrics/vandanambu-webgl.js');
        process.exit(1);
      }
    }
    console.log(`[CHECK OK] ${lines} lines | esbuild ESM + ${moduleCount} modules | sha256:${hash} | ${Date.now() - t0}ms`);
    return;
  }

  fs.writeFileSync(outMain, html, 'utf8');
  if (vWebglJs !== null) {
    fs.writeFileSync(outVWebgl, vWebglJs + '\n', 'utf8');
  }
  console.log(`[BUILD OK] ${lines} lines | ${styleCount} CSS + esbuild ESM + ${moduleCount} modules | ${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB | sha256:${hash} | ${Date.now() - t0}ms`);
}

main();
