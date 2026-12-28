'use strict';

// Runs the Electron integration checks without using an existing profile.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawnSync } = require('node:child_process');

const server = net.createServer();
server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  server.close(() => {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'murshid-test-'));
    try {
      fs.writeFileSync(path.join(profile, 'murshid-settings.json'), JSON.stringify({ startCompanion: false }));
      const env = { ...process.env, MURSHID_PROFILE: profile, MURSHID_TEST_CDP_PORT: String(port) };
      delete env.MURSHID_COMPANION;
      if (env.MURSHID_TEST_BLOOD === '1') {
        // MV3 workers cannot dynamically import modules. Exercise the actual
        // extension module through a test-only binding in a disposable copy.
        env.MURSHID_WEBBRAIN_DIR = path.join(profile, 'test-extension');
        fs.cpSync(path.resolve(__dirname, '../../../src/chrome'), env.MURSHID_WEBBRAIN_DIR,
          { recursive: true, mode: fs.constants.COPYFILE_FICLONE });
        fs.appendFileSync(path.join(env.MURSHID_WEBBRAIN_DIR, 'src/background.js'),
          "\nimport { researchUrl as smokeRead } from './network/network-tools.js';\nglobalThis.testResearchUrl = smokeRead;\n");
      }
      const result = spawnSync(require('electron'), [`--remote-debugging-port=${port}`, path.join(__dirname, 'open-events-smoke.cjs')], {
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
  });
});
server.on('error', (error) => { console.error(error); process.exitCode = 1; });
