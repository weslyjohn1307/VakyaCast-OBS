#!/usr/bin/env node
/**
 * VakyaCast LT — Master Self-Auditing Verification Runner
 *
 * Usage:
 *   node scripts/Run-SelfAudit.mjs --fast   # Tiers 0–2 (<5s, pre-commit safe)
 *   node scripts/Run-SelfAudit.mjs          # Full Tiers 0–4 (+ Bridge Contract + Real 3-Tab E2E)
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fastOnly = process.argv.includes('--fast');

const stages = [
  { name: 'Tier 0: Deterministic Single-File Build (--check)', cmd: process.execPath, args: ['scripts/Build-VakyaCast.mjs', '--check'] },
  { name: 'Tier 1A: Architecture, Governance & Firewall Audit', cmd: process.execPath, args: ['scripts/Audit-Architecture.mjs'] },
  { name: 'Tier 1B: Pure v2 Module Unit Suite', cmd: process.execPath, args: ['scripts/Verify-VakyaCast-V2-Units.mjs'] },
  { name: 'Tier 1C: Sunday-Invariant, Shader & Kinetic Unit Tests', cmd: process.execPath, args: ['--test', 'tests/unit/sunday-invariants.test.mjs', 'tests/unit/kinetic-and-shaders.test.mjs'] },
  { name: 'Tier 2: Design System, Telugu Zero-Clip & Anti-Slop Audit', cmd: process.execPath, args: ['scripts/Audit-Design.mjs'] }
];

if (!fastOnly) {
  stages.push(
    { name: 'Tier 3: Live Bridge (:8765) Concurrency & Sync Contract Tests', cmd: process.execPath, args: ['--test', 'tests/contract/bridge.test.mjs'] },
    { name: 'Tier 4: Real 4-Surface Browser E2E (Studio + Overlay + Stage + Dock + Leak Soak)', cmd: 'python', args: ['-u', 'tests/e2e/Verify-MultiSurface-E2E.py'] }
  );
}

const tStart = Date.now();
console.log('====================================================================');
console.log(`  VakyaCast LT Self-Audit (${fastOnly ? 'FAST PRE-COMMIT MODE' : 'FULL 5-TIER VERIFICATION'})`);
console.log('====================================================================');

for (const s of stages) {
  console.log(`\n>>> ${s.name}`);
  const t0 = Date.now();
  const res = spawnSync(s.cmd, s.args, { cwd: ROOT, stdio: 'inherit' });
  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  if (res.status !== 0) {
    console.error(`\n[SELF-AUDIT FAILED] Stage failed (${elapsed}s): ${s.name}`);
    process.exit(res.status || 1);
  }
  console.log(`<<< OK (${elapsed}s)`);
}

console.log('\n====================================================================');
console.log(`  [SELF-AUDIT GREEN] ${stages.length}/${stages.length} stages passed in ${((Date.now() - tStart) / 1000).toFixed(2)}s`);
console.log('====================================================================');
