'use strict';

const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { test } = require('node:test');
const { nativeConfig, webBrainConfig, webBrainKey } = require('../app/profile-mcp');
const { McpServer, defaultSocketPath } = require('../app/mcp/server');
const { resolveSocketPath } = require('../app/mcp/stdio');

function profiles(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'murshid-mcp-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const context = (id, port) => ({
    profile: { id, port, name: "Owner's Work $(not-a-command)" },
    userData: id === 'default' ? root : path.join(root, "Owner's Folder", id),
  });
  return [context('default', 17374), context('ce56a6be341d', 17376), context('ce56a6be341e', 17377)];
}

test('legacy MCP socket, stdio arguments and bridge key still select the default profile', (t) => {
  const [ctx] = profiles(t);
  t.mock.method(os, 'homedir', () => ctx.userData);
  const standard = path.join(os.homedir(), '.webbrain', 'bridge-key');
  fs.mkdirSync(path.dirname(standard), { mode: 0o700 });
  fs.writeFileSync(standard, 'pre-existing-pairing-key\n', { mode: 0o600 });
  const bridge = JSON.parse(webBrainConfig(ctx)).mcpServers.webbrain;
  assert.equal(bridge.env.WEBBRAIN_BRIDGE_PORT, '17374');
  assert.equal(bridge.env.WEBBRAIN_BRIDGE_KEY_FILE, standard);
  assert.equal(webBrainKey(ctx), 'pre-existing-pairing-key');
  assert.equal(fs.readFileSync(standard, 'utf8'), 'pre-existing-pairing-key\n');
  const native = JSON.parse(nativeConfig(ctx, 'json')).mcpServers.murshid;
  assert.equal(native.env.ELECTRON_RUN_AS_NODE, '1');
  assert.equal(resolveSocketPath(native.args), defaultSocketPath(ctx.userData));
  assert.equal(resolveSocketPath(['--mcp', '--profile', ctx.userData]), defaultSocketPath(ctx.userData));
  assert.equal(resolveSocketPath(['--profile=' + ctx.userData, '--mcp']), defaultSocketPath(ctx.userData));
  assert.equal(resolveSocketPath(['--mcp', 'custom-socket']), 'custom-socket');
  if (process.platform !== 'win32') {
    assert.equal(defaultSocketPath('/short/path'), '/short/path/mcp.sock');
  }
});

test('invalid and ambiguous MCP selectors cannot direct an agent to Default', (t) => {
  const [ctx] = profiles(t);
  const id = '--profile-id=ce56a6be341d';
  for (const args of [['--mcp', id], [id, '--mcp'], ['--profile-id', 'work'], ['--profile-id=bad']]) {
    assert.throws(() => resolveSocketPath(args), /--profile-id.*--profile <directory>/);
  }
  for (const args of [
    ['--mcp', '--profile'], ['--profile', '--mcp'], ['--profile', ''], ['--profile='],
    ['--profile', 'work', '--profile=home'], ['--mcp', 'custom-socket', '--profile', 'work'],
    ['--mcp', '--mcp', 'custom-socket'], ['--mcp', ''],
  ]) assert.throws(() => resolveSocketPath(args), /profile directory/);
  const rejected = spawnSync(process.execPath, [require.resolve('../app/mcp/stdio'), id], {
    encoding: 'utf8', timeout: 5000, env: { ...process.env, MURSHID_PROFILE: ctx.userData },
  });
  assert.equal(rejected.status, 1);
  assert.equal(rejected.stdout, '');
  assert.match(rejected.stderr, /^\[murshid-mcp\] --profile-id/);
});

test('long aliases resolve to the same MCP socket as the underlying profile', { skip: process.platform === 'win32' }, (t) => {
  const root = fs.mkdtempSync('/tmp/murshid-alias-');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const directory = path.join(root, 'p'.repeat(110));
  const alias = path.join(root, 'a'.repeat(110));
  const short = path.join(root, 'short');
  fs.mkdirSync(directory);
  fs.symlinkSync(directory, alias);
  fs.symlinkSync(directory, short);
  assert.equal(resolveSocketPath(['--profile', alias]), defaultSocketPath(directory));
  assert.equal(resolveSocketPath(['--profile', short]), defaultSocketPath(directory));
  fs.unlinkSync(alias);
  fs.symlinkSync(root, alias);
  assert.equal(defaultSocketPath(alias), path.join(fs.realpathSync.native(root), 'mcp.sock'));
});

test('MCP names, ports and credentials are stable across rename and distinct between profiles', (t) => {
  const [, a, b] = profiles(t);
  const keys = [];
  for (const ctx of [a, b]) {
    const id = ctx.profile.id;
    const config = webBrainConfig(ctx);
    const server = JSON.parse(config).mcpServers['webbrain-' + id];
    assert.equal(server.env.WEBBRAIN_BRIDGE_PORT, String(ctx.profile.port));
    assert.equal(server.env.WEBBRAIN_BRIDGE_KEY, '');
    const file = server.env.WEBBRAIN_BRIDGE_KEY_FILE;
    assert.equal(path.dirname(file), ctx.userData);
    assert.equal(fs.existsSync(file), false, 'preview/copy config must not create a key');
    const native = JSON.parse(nativeConfig(ctx, 'json')).mcpServers['murshid-' + id];
    assert.equal(resolveSocketPath(native.args), defaultSocketPath(ctx.userData));
    const cli = nativeConfig(ctx, 'cli');
    assert.ok(cli.startsWith('claude mcp add murshid-' + id + ' '));
    assert.ok(!cli.includes('not-a-command'));
    if (process.platform !== 'win32') assert.ok(cli.includes("Owner'\\''s Folder"));
    const key = webBrainKey(ctx);
    keys.push(key);
    assert.match(key, /^[a-zA-Z0-9_-]{43}$/);
    if (process.platform !== 'win32') assert.equal(fs.statSync(file).mode & 0o777, 0o600);
    ctx.profile.name = 'Renamed';
    assert.equal(webBrainKey(ctx), key);
    assert.equal(webBrainConfig(ctx), config);
    assert.ok(!config.includes(key));
  }
  assert.notEqual(keys[0], keys[1]);
});

test('invalid existing key files are neither copied nor replaced', (t) => {
  const [, a, b] = profiles(t);
  const file = JSON.parse(webBrainConfig(a)).mcpServers['webbrain-' + a.profile.id].env.WEBBRAIN_BRIDGE_KEY_FILE;
  fs.mkdirSync(a.userData, { recursive: true });
  fs.writeFileSync(file, 'too-short', { mode: 0o600 });
  assert.throws(() => webBrainKey(a), /Invalid/);
  assert.equal(fs.readFileSync(file, 'utf8'), 'too-short');
  if (process.platform !== 'win32') {
    fs.writeFileSync(file, 'test-key-from-another-file');
    fs.chmodSync(file, 0o644);
    assert.throws(() => webBrainKey(a), /private/);
    webBrainKey(b);
    fs.unlinkSync(file);
    fs.symlinkSync(path.join(b.userData, path.basename(file)), file);
    assert.throws(() => webBrainKey(a));
  }
});

function rpc(server, foreignProfile) {
  const child = spawn(server.command, server.args, {
    env: { ...process.env, ...server.env, MURSHID_PROFILE: foreignProfile },
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  const output = readline.createInterface({ input: child.stdout });
  const reply = once(output, 'line', { signal: AbortSignal.timeout(5000) });
  child.stdin.write(JSON.stringify({
    jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'tabs_list' },
  }) + '\n');
  return reply.then(([line]) => {
    const response = JSON.parse(line);
    assert.equal(response.error, undefined);
    return JSON.parse(response.result.content[0].text).tabs;
  })
    .finally(() => { output.close(); child.kill(); });
}

test('two native servers and generated stdio clients isolate identical tab ids, even for long paths', async (t) => {
  const [, a, b] = profiles(t);
  for (const ctx of [a, b]) {
    ctx.userData = path.join(path.dirname(ctx.userData), '中'.repeat(38), ctx.profile.id);
    const tab = { id: 1, url: 'https://example.org', title: ctx.profile.id };
    const server = new McpServer({
      userData: ctx.userData,
      settings: { get: (key) => key === 'mcpEnabled' || { 'Local Agent': { decision: 'allow' } } },
      windows: [{ id: 1, sesIsPersistent: () => true, tabs: [tab] }],
    });
    server.start();
    t.after(() => server.stop());
    await once(server.server, 'listening');
    if (process.platform !== 'win32') {
      assert.ok(Buffer.byteLength(server.socketPath) <= 103);
      assert.equal(fs.lstatSync(path.dirname(server.socketPath)).mode & 0o777, 0o700);
      assert.equal(fs.statSync(server.socketPath).mode & 0o777, 0o600);
    }
  }
  assert.notEqual(defaultSocketPath(a.userData), defaultSocketPath(b.userData));
  const tabs = await Promise.all([a, b].map((ctx) => {
    const native = JSON.parse(nativeConfig(ctx, 'json')).mcpServers['murshid-' + ctx.profile.id];
    return rpc(native, ctx === a ? b.userData : a.userData);
  }));
  assert.deepEqual(tabs.map(list => list.map(tab => tab.title)), [[a.profile.id], [b.profile.id]]);
});

test('disabled MCP and occupied non-socket paths never remove existing data', { skip: process.platform === 'win32' }, (t) => {
  const [ctx] = profiles(t);
  const file = path.join(ctx.userData, 'mcp.sock');
  const server = new McpServer(ctx, { socketPath: file });
  fs.writeFileSync(file, 'unrelated file');
  server.sync();
  assert.equal(fs.readFileSync(file, 'utf8'), 'unrelated file');
  t.mock.method(console, 'warn', () => {});
  server.start();
  assert.equal(server.server, null);
  assert.equal(fs.readFileSync(file, 'utf8'), 'unrelated file');
});
