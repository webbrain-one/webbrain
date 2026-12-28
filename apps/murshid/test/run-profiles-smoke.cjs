'use strict';

// Exercise the original on-disk profile, then two live Electron processes. All
// browser, extension, Companion and socket state belongs to this temporary root.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { createInterface } = require('node:readline');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mur-p-'));
const server = http.createServer((_req, res) => res.end('<!doctype html><title>Profile fixture</title>'));
const children = new Set();
const env = { ...process.env, MURSHID_PROFILE: root, WBC_HOME: path.join(root, 'companion') };
delete env.MURSHID_COMPANION;
delete env.MURSHID_WEBBRAIN_DIR;

function spawnTest(exe, args, stdio, overrides) {
  const child = spawn(exe, args, { env: { ...env, ...overrides }, stdio, windowsHide: true });
  children.add(child);
  child.once('exit', () => children.delete(child));
  return child;
}

function start(...args) {
  return spawnTest(require('electron'), [path.join(__dirname, 'profiles-smoke.cjs'), ...args],
    ['ignore', 'inherit', 'inherit', 'ipc']);
}

function settings(folder, extra = {}) {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'murshid-settings.json'), JSON.stringify({
    startCompanion: false, checkUpdates: false, layoutChosen: true, restoreLastSession: true,
    ...extra,
  }));
}

async function exited(child) {
  const [code] = await once(child, 'exit');
  assert.equal(code, 0, 'Electron fixture failed');
}

async function ready(child, command) {
  const result = new Promise((resolve, reject) => {
    const fail = code => reject(new Error('Profile exited before ready: ' + code));
    child.once('exit', fail);
    child.once('message', message => {
      child.off('exit', fail);
      resolve(message);
    });
  });
  if (command) child.send(command);
  return result;
}

// Use the real stdio bridge, including the existing no-argument profile path.
async function listTabs(client, config = {}) {
  const { command = process.execPath, args = [path.resolve(__dirname, '../app/mcp/stdio.js')], env: overrides } = config;
  const bridge = spawnTest(command, args, ['pipe', 'pipe', 'inherit'], overrides);
  const lines = createInterface({ input: bridge.stdout });
  try {
    const call = async (id, method, params) => {
      const reply = once(lines, 'line', { signal: AbortSignal.timeout(10000) });
      bridge.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
      const response = JSON.parse((await reply)[0]);
      assert.ok(!response.error, response.error?.message);
      return response.result;
    };
    await call(1, 'initialize', { clientInfo: { name: client } });
    const result = await call(2, 'tools/call', { name: 'tabs_list' });
    return JSON.parse(result.content[0].text).tabs.map(t => t.url).filter(u => u.startsWith(env.MURSHID_TEST_URL));
  } finally {
    lines.close();
    bridge.stdin.end();
    bridge.kill();
  }
}

async function main() {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = env.MURSHID_TEST_URL = 'http://127.0.0.1:' + server.address().port;
  settings(root, { searchEngine: 'kagi', mcpEnabled: true, mcpApprovedClients: { legacy: { decision: 'allow' } },
    bloodSites: ['https://example.com'], bloodSessionSites: ['https://example.com'] });
  fs.writeFileSync(path.join(root, 'murshid-permissions.json'),
    JSON.stringify({ version: 1, entries: { [base + ' notifications']: true } }));
  fs.writeFileSync(path.join(root, 'murshid-history.json'),
    JSON.stringify({ version: 1, entries: [{ url: base + '/legacy', visits: 9 }] }));
  await exited(start('--seed-legacy'));

  const original = start();
  const { id } = await ready(original);
  assert.match(id, /^[0-9a-f]{12}$/);
  const folder = path.join(root, 'profiles', id);
  settings(folder);
  const work = start('--profile-id=' + id, base + '/work');
  const { config } = await ready(work);
  await ready(original, 'check-running');
  assert.deepEqual(await Promise.all([listTabs('legacy'), listTabs('work', config)]),
    [[base + '/default'], [base + '/work']]);
  work.send('quit');
  await exited(work);
  await ready(original, 'archive-restore');
  assert.deepEqual(await listTabs('legacy'), [base + '/default']);
  original.send('quit');
  await exited(original);

  // Renaming, archiving and restoring must preserve the original storage
  // directory and the independent tabs, permissions and WebBrain state.
  await Promise.all([exited(start('--restart')), exited(start('--profile-id=' + id, '--restart'))]);
  await exited(start('--restore-work-only'));
  console.log('Profiles passed: legacy data, concurrent sessions, native MCP, archive and restart.');
}

const timeout = new Promise((_, reject) => {
  setTimeout(() => reject(new Error('Profile smoke timed out')), 90000).unref();
});
Promise.race([main(), timeout]).catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  await Promise.all([...children].map(child => {
    const done = once(child, 'exit');
    child.kill();
    return done;
  }));
  server.close();
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 });
});
