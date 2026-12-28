import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

const REQUIRED_LOOPS = [
  'vc_139_c1_candles.mp4',
  'vc_139_v1_bokeh.mp4',
  'vc_139_v2_twilight.mp4',
  'vc_139_v2_dawn.mp4',
  'vc_139_v3_streams.mp4',
  'vc_139_v4_wheat.mp4',
  'vc_139_v4_sun.mp4',
  'vc_139_v5_sunrise.mp4',
  'vc_139_dust_overlay.mp4'
];

test('Task 3A: All 9 #139 loops exist in tracked backgrounds/vandanambu/ and are Git-sized (< 10 MB each)', () => {
  const dir = path.join(ROOT, 'backgrounds', 'vandanambu');
  assert.ok(fs.existsSync(dir), 'backgrounds/vandanambu/ must exist in repo');
  let totalBytes = 0;
  for (const name of REQUIRED_LOOPS) {
    const p = path.join(dir, name);
    assert.ok(fs.existsSync(p), `Missing loop: ${name}`);
    const sz = fs.statSync(p).size;
    assert.ok(sz > 100 * 1024, `${name} must be > 100 KB (got ${sz})`);
    assert.ok(sz < 10 * 1024 * 1024, `${name} must be < 10 MB for clean Git portability (got ${(sz / 1048576).toFixed(2)} MB)`);
    totalBytes += sz;
  }
  assert.ok(totalBytes < 55 * 1024 * 1024, `Total loop pack must be < 55 MB (got ${(totalBytes / 1048576).toFixed(2)} MB)`);
});

test('Task 3B: Offline Mallanna and Ramabhadra fonts exist in tracked fonts/', () => {
  for (const f of ['mallanna.ttf', 'Ramabhadra-Regular.ttf']) {
    const p = path.join(ROOT, 'fonts', f);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 100 * 1024, `Missing font: ${f}`);
  }
});

test('Task 3C: Setup-VakyaCast-OBS.bat syncs both fonts and backgrounds\\vandanambu to OBS target', () => {
  const bat = fs.readFileSync(path.join(ROOT, 'scripts', 'Setup-VakyaCast-OBS.bat'), 'utf8');
  assert.match(bat, /backgrounds\\vandanambu/, 'Installer must copy backgrounds\\vandanambu');
  assert.match(bat, /\\fonts/, 'Installer must copy fonts');
});

test('Task 3D: .gitignore ignores filmcraft_projects/ and tracks backgrounds/vandanambu/*.mp4', () => {
  const gi = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  assert.match(gi, /filmcraft_projects\//, '.gitignore must ignore raw filmcraft_projects/');
  assert.match(gi, /!backgrounds\/vandanambu\/\*\.mp4/, '.gitignore must allow backgrounds/vandanambu/*.mp4');
});
