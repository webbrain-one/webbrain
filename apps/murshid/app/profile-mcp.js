'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Profile names can change and can contain shell syntax. Use immutable ids in
// MCP server names and leave existing single-profile configurations valid.
function serverName(base, profile) {
  return profile.id === 'default' ? base : `${base}-${profile.id}`;
}

function nativeConfig({ profile, userData }, kind) {
  // Electron's Node mode reads app.asar and keeps stdin/stdout piped on Windows.
  const name = serverName('murshid', profile);
  const args = [path.join(__dirname, 'mcp', 'stdio.js'), '--profile', userData];
  const server = { command: process.execPath, args, env: { ELECTRON_RUN_AS_NODE: '1' } };
  if (kind === 'cli') {
    const quote = (s) => process.platform === 'win32' ? `"${s}"` : `'${s.replaceAll("'", "'\\''")}'`;
    const command = [server.command, ...args].map(quote).join(' ');
    return `claude mcp add ${name} -e ELECTRON_RUN_AS_NODE=1 -- ${command}`;
  }
  return JSON.stringify({ mcpServers: { [name]: server } }, null, 2);
}

function keyFile({ profile, userData }) {
  return profile.id === 'default'
    ? path.join(os.homedir(), '.webbrain', 'bridge-key')
    : path.join(userData, 'webbrain-bridge-key');
}

function webBrainConfig(context) {
  const { profile } = context;
  const name = serverName('webbrain', profile);
  const server = {
    command: 'npx',
    args: ['-y', '@webbrain/mcp-server@0.1.2'],
    env: {
      WEBBRAIN_BRIDGE_PORT: String(profile.port),
      WEBBRAIN_BRIDGE_PATH: '/extension',
      // An inherited inline key takes precedence over the per-profile file.
      WEBBRAIN_BRIDGE_KEY: '',
      WEBBRAIN_BRIDGE_KEY_FILE: keyFile(context),
    },
  };
  return JSON.stringify({ mcpServers: { [name]: server } }, null, 2);
}

// Called only for the explicit Copy pairing key action. Match the server's
// key format and exclusive creation (integrations/mcp-server/src/pairing.ts).
// Never put this secret into the JSON config, a profile record or page state.
function webBrainKey(context) {
  const file = keyFile(context);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const key = crypto.randomBytes(32).toString('base64url');
  try {
    fs.writeFileSync(file, `${key}\n`, { mode: 0o600, flag: 'wx' });
    return key;
  } catch (err) {
    if (err.code !== 'EEXIST') throw err;
  }
  const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || (process.platform !== 'win32' && (stat.uid !== process.getuid() || (stat.mode & 0o077)))) {
      throw new Error('Expected a private WebBrain pairing key file.');
    }
    const existing = fs.readFileSync(fd, 'utf8').trim();
    if (existing.length < 16) throw new Error('Invalid WebBrain pairing key.');
    return existing;
  } finally {
    fs.closeSync(fd);
  }
}

module.exports = { nativeConfig, webBrainConfig, webBrainKey };
