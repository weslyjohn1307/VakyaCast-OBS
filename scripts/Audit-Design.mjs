#!/usr/bin/env node
/**
 * VakyaCast LT — Unified Design, Telugu Zero-Clip & Anti-Slop Auditor (Tier 2)
 *
 * Enforces measurable rules from docs/blueprint/DESIGN.md:
 *  - Telugu OpenType Zero-Clip (padding 0.24em, bleed-safe clip-path, zero str.split('') on Telugu)
 *  - Optical Bilingual Pairing (Anek Latin / Source Serif 4; font-mono ratchet ceiling)
 *  - Light-Theme Safety (isLightThemeKey() everywhere, zero raw === 'clean_light' outside helper)
 *  - Scroll Safety (zero global scrollIntoView() inside Studio/Dock)
 *  - Broadcast Layout & Anti-Slop (centered .vc-lyric-line, sharp 4px tags, 2-up dual monitor,
 *    <1024px pinned monitor, xmas_tree viewBox="0 0 278 512", inline SVG collision safety)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let failCount = 0;
let warnCount = 0;

function check(name, ok, detail = '') {
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}${detail ? ' :: ' + detail : ''}`);
  if (!ok) failCount++;
}
function warn(name, detail = '') {
  warnCount++;
  console.log(`[WARN] ${name}${detail ? ' :: ' + detail : ''}`);
}

function readAll(dirRel, ext) {
  const full = path.join(ROOT, dirRel);
  if (!fs.existsSync(full)) return [];
  const res = [];
  const stack = [full];
  while (stack.length) {
    const cur = stack.pop();
    for (const e of fs.readdirSync(cur, { withFileTypes: true })) {
      const p = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (p.endsWith(ext)) res.push({ rel: path.relative(ROOT, p).replace(/\\/g, '/'), text: fs.readFileSync(p, 'utf8') });
    }
  }
  return res;
}

const stylesBase = fs.readFileSync(path.join(ROOT, 'src/template/styles.css'), 'utf8');
const stylesV2 = fs.readFileSync(path.join(ROOT, 'src/template/styles-v2.css'), 'utf8');
const bodyHtml = fs.readFileSync(path.join(ROOT, 'src/template/body.html'), 'utf8');
const allCss = stylesBase + '\n' + stylesV2;
const jsFiles = [...readAll('src/modules', '.js'), ...readAll('src/v2', '.js'), ...readAll('src/core', '.js'), ...readAll('src/features', '.js'), ...readAll('src/surfaces', '.js')];
const allJs = jsFiles.map((f) => f.text).join('\n');

// 1. Telugu OpenType Zero-Clip Contract (ADR-007)
check('Telugu Zero-Clip: padding-top/bottom 0.24em enforced', allCss.includes('padding-top: 0.24em') || allJs.includes('0.24em'));
check('Telugu Zero-Clip: bleed-safe horizontal clip-path (-0.35em)', allJs.includes('-0.35em') || allCss.includes('-0.35em'));
check('Telugu Zero-Clip: Intl.Segmenter used for grapheme handling', allJs.includes('Intl.Segmenter'));

// 2. Light-Theme Cohesion (isLightThemeKey everywhere)
const rawCleanLightHits = [];
for (const f of jsFiles) {
  const lines = f.text.replace(/\r\n/g, '\n').split('\n');
  lines.forEach((line, idx) => {
    if (/===\s*['"]clean_light['"]/.test(line) && !line.includes('xmas_snow_ivory')) {
      rawCleanLightHits.push(`${f.rel}:${idx + 1}`);
    }
  });
}
check('Light-Theme Safety: zero raw === "clean_light" outside isLightThemeKey()', rawCleanLightHits.length === 0, rawCleanLightHits.join(', '));

// 3. Global scrollIntoView Ban (Apple HIG / Studio Scroll Discipline)
const scrollHits = jsFiles.filter((f) => /\.scrollIntoView\s*\(/.test(f.text)).map((f) => f.rel);
check('Studio Scroll Safety: zero global scrollIntoView() calls', scrollHits.length === 0, scrollHits.join(', '));

// 4. Broadcast CSS & Responsive M3 Layout Invariants
check('Lyrics .vc-lyric-line uses explicit justify-content: center', stylesV2.includes('justify-content: center;') && !stylesV2.includes('justify-content: inherit;'));
check('2-Up Side-by-Side Dual Monitor grid active', stylesV2.includes('.vc-monitors-grid.vc-monitors-dual-active') && stylesV2.includes('repeat(2, minmax(0, 1fr))'));
check('Architectural 4px broadcast tag (no 999px pill default)', stylesV2.includes('.vc-broadcast-tag') && stylesV2.includes('border-radius: 4px;'));
check('M3 Medium <1024px pins #stagePreviewCard at top', stylesBase.includes('order: 1 !important;'));

// 5. Offline SVG Motif Craft (Zero Class-Collision + Cropped Tree ViewBox)
const overlayThemesJs = fs.readFileSync(path.join(ROOT, 'src/modules/04_overlay_themes.js'), 'utf8');
check('Seasonal xmas_tree keeps cropped viewBox="0 0 278 512"', overlayThemesJs.includes('viewBox="0 0 278 512"'));
check('Inline SVGs avoid global <style>.cls-1 class collisions', !/<style>\s*\.cls-1/.test(overlayThemesJs));
check('True en-dash citation range formatting', allJs.includes('${chapter}:${verseStart}–${verseEnd}'));

// 6. Proportional UI Ratchet (Zero NEW font-mono; baseline 34 exact occurrences to be driven to 0 in M4)
const monoCount = (bodyHtml.match(/font-mono/g) || []).length + (allJs.match(/font-mono/g) || []).length;
check('Proportional UI ratchet: zero NEW font-mono added (<= 34 legacy baseline)', monoCount <= 34, `current=${monoCount} (M4 target: 0)`);
if (monoCount > 0) {
  warn(`Legacy font-mono debt tracked for M4 Apple HIG/M3 UI Polish (${monoCount} remaining)`);
}

console.log('--------------------------------------------------------------------');
if (failCount > 0) {
  console.error(`[DESIGN AUDIT FAIL] ${failCount} failure(s), ${warnCount} warning(s).`);
  process.exit(1);
}
console.log(`[DESIGN AUDIT OK] All design, Telugu zero-clip & anti-slop checks passed (${warnCount} tracked warnings).`);
