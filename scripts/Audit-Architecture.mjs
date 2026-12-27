#!/usr/bin/env node
/**
 * VakyaCast LT — Architecture, Governance & Boundary Self-Auditor (Tier 1)
 *
 * Enforces:
 *  1. Lean Governance Budgets (AGENTS.md <= 180L, pointers <= 25L, .mdc <= 80L)
 *  2. Complete Blueprints, ADRs (ADR-001..007) & Sunday Recovery Runbook
 *  3. Single Compiled Artifact (ADR-001: root bible_lower_third_studio.html only)
 *  4. 3-Screen Audience Firewall (ADR-002: zero C1/V1, [2/4], Next:, End on overlay)
 *  5. Vertical-Slice DAG & File-Size Ceilings (<= 500L for src/core|features|surfaces)
 *  6. Zero Dead Facades in src/v2/
 *  7. Secret & Personal-Path Leak Scan across src/, docs/blueprint/, docs/adr/, tests/
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let failCount = 0;
let warnCount = 0;

function pass(name, detail = '') {
  console.log(`[PASS] ${name}${detail ? ' :: ' + detail : ''}`);
}
function warn(name, detail = '') {
  warnCount++;
  console.log(`[WARN] ${name}${detail ? ' :: ' + detail : ''}`);
}
function fail(name, detail = '') {
  failCount++;
  console.error(`[FAIL] ${name}${detail ? ' :: ' + detail : ''}`);
}
function check(name, ok, detail = '') {
  if (ok) pass(name, detail);
  else fail(name, detail);
}

function readLines(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) return null;
  const text = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  return text.split('\n');
}

function walkFiles(dirRel, exts = ['.js', '.mjs', '.css', '.html', '.md', '.mdc', '.py']) {
  const base = path.join(ROOT, dirRel);
  if (!fs.existsSync(base)) return [];
  const out = [];
  const stack = [base];
  while (stack.length) {
    const cur = stack.pop();
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        if (['.git', 'node_modules', '__pycache__', '.agent-memory'].includes(entry.name)) continue;
        stack.push(full);
      } else if (exts.includes(path.extname(entry.name).toLowerCase())) {
        out.push(path.relative(ROOT, full).replace(/\\/g, '/'));
      }
    }
  }
  return out.sort();
}

// 1. Lean Governance Line Budgets
const agentsLines = readLines('AGENTS.md');
check('AGENTS.md exists and <= 180 lines', agentsLines !== null && agentsLines.length <= 180, `${agentsLines?.length ?? 0} lines`);

for (const ptr of ['GEMINI.md', '.cursorrules']) {
  const l = readLines(ptr);
  check(`${ptr} lean canonical pointer (<= 25 lines)`, l !== null && l.length <= 25, `${l?.length ?? 0} lines`);
}

const requiredMdc = [
  '.cursor/rules/01-broadcast-overlay.mdc',
  '.cursor/rules/02-studio-operator-ui.mdc',
  '.cursor/rules/03-sync-bridge-obs.mdc',
  '.cursor/rules/04-telugu-typography.mdc',
  '.cursor/rules/05-testing-and-qa.mdc'
];
for (const mdc of requiredMdc) {
  const l = readLines(mdc);
  check(`Scoped rule ${mdc} (<= 80 lines)`, l !== null && l.length <= 80, `${l?.length ?? 0} lines`);
}

// 2. Blueprint, ADR & Runbook Completeness
const requiredDocs = [
  'docs/blueprint/Overview.md',
  'docs/blueprint/Tech_stack.md',
  'docs/blueprint/Data_models.md',
  'docs/blueprint/User_flows.md',
  'docs/blueprint/DESIGN.md',
  'docs/adr/ADR-001.md',
  'docs/adr/ADR-002.md',
  'docs/adr/ADR-003.md',
  'docs/adr/ADR-004.md',
  'docs/adr/ADR-005.md',
  'docs/adr/ADR-006.md',
  'docs/adr/ADR-007.md',
  'docs/runbooks/SUNDAY_RECOVERY_RUNBOOK.md',
  'docs/incidents/README.md',
  'docs/USER_MANDATES.md'
];
const missingDocs = requiredDocs.filter((d) => !fs.existsSync(path.join(ROOT, d)));
check('Complete docs/blueprint, ADR-001..007, Runbook & USER_MANDATES.md', missingDocs.length === 0, missingDocs.length ? `missing: ${missingDocs.join(', ')}` : `${requiredDocs.length}/${requiredDocs.length} present`);

// 2b. Owner Mandate M-02: 0.00ms Synchronous <head> Receiver Guard (OBS Refresh NEVER flashes Studio UI)
const headHtml = fs.readFileSync(path.join(ROOT, 'src/template/head.html'), 'utf8');
check(
  'Owner Mandate M-02: 0ms <head> vc-boot-receiver pre-paint guard hides #appRoot',
  headHtml.includes('vc-boot-receiver') && headHtml.includes('display: none !important'),
  'src/template/head.html'
);

// 3. Single Compiled Artifact (ADR-001)
check('Root bible_lower_third_studio.html exists', fs.existsSync(path.join(ROOT, 'bible_lower_third_studio.html')));
check('Duplicate src/bible_lower_third_studio.html retired', !fs.existsSync(path.join(ROOT, 'src/bible_lower_third_studio.html')));
check('.gitattributes LF lock present', fs.existsSync(path.join(ROOT, '.gitattributes')));

// 4. Audience Screen Firewall (ADR-002)
const lyricsMod = fs.readFileSync(path.join(ROOT, 'src/modules/06_lyrics_engine.js'), 'utf8');
const backdropMod = fs.readFileSync(path.join(ROOT, 'src/modules/05_backdrop_lab.js'), 'utf8');
check('Audience Firewall: zero vc-lyric-progress-strip in 06_lyrics_engine.js', !lyricsMod.includes('vc-lyric-progress-strip'));
check('Audience Firewall (M-08): zero vc-lyric-return-badge / repeat-badge / vc-broadcast-tag in 06_lyrics_engine.js',
  !lyricsMod.includes('vc-lyric-return-badge') && !lyricsMod.includes('vc-lyric-repeat-badge') && !lyricsMod.includes('vc-broadcast-tag'));
check('Audience Firewall: zero "▪ End" / "Next:" cue in 06_lyrics_engine.js', !lyricsMod.includes('▪ End') && !lyricsMod.includes('Next: ${'));
check('Audience Firewall: zero vc-broadcast-tag counter in 05_backdrop_lab.js', !backdropMod.includes('vc-broadcast-tag'));

// 5. Vertical Slice Boundaries & File-Size Gate (Active for src/core, src/features, src/surfaces)
const slicedDirs = ['src/core', 'src/features', 'src/surfaces'];
const slicedFiles = slicedDirs.flatMap((d) => walkFiles(d, ['.js', '.mjs', '.css']));
const oversize = [];
const boundaryViolations = [];
const importRe = /(?:import\s+[^'"]*from\s+|import\s*\()\s*['"]([^'"]+)['"]/g;

for (const rel of slicedFiles) {
  const full = path.join(ROOT, rel);
  const content = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  const lineCount = content.split('\n').length;
  if (lineCount > 500) oversize.push(`${rel} (${lineCount}L)`);

  let m;
  while ((m = importRe.exec(content)) !== null) {
    const spec = m[1];
    if (!spec.startsWith('.')) continue;
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), spec));
    if (rel.startsWith('src/core/') && (target.startsWith('src/features/') || target.startsWith('src/surfaces/'))) {
      boundaryViolations.push(`${rel} -> ${target} (core cannot import features/surfaces)`);
    }
    if (rel.startsWith('src/surfaces/overlay/') && (target.startsWith('src/surfaces/stage/') || target.startsWith('src/surfaces/studio/'))) {
      boundaryViolations.push(`${rel} -> ${target} (Audience Firewall: overlay cannot import stage/studio)`);
    }
    if (rel.startsWith('src/features/') && target.startsWith('src/features/')) {
      const srcSlice = rel.split('/')[2];
      const dstSlice = target.split('/')[2];
      const dstTail = target.split('/').slice(3).join('/');
      if (srcSlice !== dstSlice && dstTail !== 'index.js' && dstTail !== 'index') {
        boundaryViolations.push(`${rel} -> ${target} (cross-slice deep import; use ${dstSlice}/index.js)`);
      }
    }
  }
}
check('Vertical slice file-size cap (<= 500 lines)', oversize.length === 0, oversize.length ? oversize.join(', ') : `${slicedFiles.length} slice files checked`);
check('Vertical slice dependency DAG & Overlay Firewall', boundaryViolations.length === 0, boundaryViolations.length ? boundaryViolations.join('; ') : '0 violations');

// 6. Zero Dead Facades in Vertical Slices & Surfaces
const allModulesSrc = walkFiles('src/modules', ['.js']).map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const stageSurfaceSrc = walkFiles('src/surfaces/stage', ['.js']).map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const requiredCallSites = [
  ['RulesEngine ON_AIR_TRANSITION', /store\.dispatch\(\s*'ON_AIR_TRANSITION'/, allModulesSrc],
  ['RulesEngine evaluateReadability', /rules\.evaluateReadability\(/, allModulesSrc],
  ['Compositor fadeOutAndClear', /compositor\.fadeOutAndClear\(/, allModulesSrc],
  ['Compositor applyPlane3SafeRect', /compositor\.applyPlane3SafeRect\(/, allModulesSrc],
  ['Stage buildProgressMeta (stage-only)', /buildProgressMeta\(/, stageSurfaceSrc],
  ['Bible Pager paginateVerseRange', /biblePager\.paginateVerseRange\(/, allModulesSrc],
  ['VirtualStage registerVirtualStage', /registerVirtualStage\(/, allModulesSrc]
];
const deadFacades = requiredCallSites.filter(([, re, hay]) => !re.test(hay)).map(([label]) => label);
check('Zero unwired vertical-slice facades', deadFacades.length === 0, deadFacades.length ? deadFacades.join(', ') : `${requiredCallSites.length}/${requiredCallSites.length} wired`);
check('Legacy duplicated src/v2/ retired cleanly', !fs.existsSync(path.join(ROOT, 'src/v2')));

// 7. Secret & Personal Local-Path Leak Scan
const secretRe = /(sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}|AIza[0-9A-Za-z\-_]{35}|BEGIN (?:RSA|OPENSSH|PRIVATE) KEY)/;
const localPathRe = /([A-Za-z]:\\Users\\[^\\\s]+|\/Users\/[^/\s]+|\/home\/[^/\s]+)/i;
const strictScanDirs = ['src', 'docs/blueprint', 'docs/adr', 'docs/runbooks', 'tests', '.cursor/rules'];
const secretHits = [];
const pathHits = [];

for (const dir of strictScanDirs) {
  for (const rel of walkFiles(dir)) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (secretRe.test(text)) secretHits.push(rel);
    if (localPathRe.test(text)) pathHits.push(rel);
  }
}
check('Zero secrets in src/docs/tests/rules', secretHits.length === 0, secretHits.join(', '));
check('Zero personal user paths in src/docs/tests/rules', pathHits.length === 0, pathHits.join(', '));

// Hard enforcement: zero personal C:\Users\ paths across scripts/ too (M5 clean repo gate)
const legacyPathLeaks = walkFiles('scripts', ['.py', '.mjs', '.ps1'])
  .filter((rel) => !rel.endsWith('Audit-Architecture.mjs'))
  .filter((rel) => localPathRe.test(fs.readFileSync(path.join(ROOT, rel), 'utf8')));
check('Zero personal user paths in scripts/', legacyPathLeaks.length === 0, legacyPathLeaks.join(', '));

console.log('--------------------------------------------------------------------');
if (failCount > 0) {
  console.error(`[ARCH AUDIT FAIL] ${failCount} failure(s), ${warnCount} warning(s).`);
  process.exit(1);
}
console.log(`[ARCH AUDIT OK] All architectural & governance checks passed (${warnCount} tracked warnings).`);
