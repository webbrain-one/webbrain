'use strict';

// Clean up the isolated profile in the parent after Electron releases its
// file locks. Deleting it in the running app hangs the quota check on Windows.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'murshid-workspace-smoke-'));
try {
  fs.writeFileSync(path.join(profile, 'murshid-settings.json'), JSON.stringify({ startCompanion: false }));
  const env = { ...process.env, MURSHID_PROFILE: profile };
  delete env.MURSHID_COMPANION;
  const suite = process.argv.includes('--blood') ? 'blood-session-smoke.cjs'
    : process.argv.includes('--quota') ? 'quota-pill-smoke.cjs' : 'workspace-smoke.cjs';
  const result = spawnSync(require('electron'), [path.join(__dirname, suite)], {
    env, stdio: 'inherit', timeout: 70000,
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
