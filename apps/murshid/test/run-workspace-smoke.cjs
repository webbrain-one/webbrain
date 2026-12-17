'use strict';

// Runs the Electron workspace smoke checks inside a clean temporary profile.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'murshid-workspace-smoke-'));
try {
  fs.writeFileSync(path.join(profile, 'murshid-settings.json'), JSON.stringify({ startCompanion: false }));
  const env = { ...process.env, MURSHID_PROFILE: profile };
  delete env.MURSHID_COMPANION;
  const result = spawnSync(require('electron'), [path.join(__dirname, 'workspace-smoke.cjs')], {
    env, stdio: 'inherit', timeout: 70000,
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  fs.rmSync(profile, { recursive: true, force: true });
}
