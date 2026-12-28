'use strict';

// Stdio-to-local-socket MCP bridge.
// Lets Claude Code, Codex, Cursor, Gemini CLI, etc. talk MCP over stdio to a
// running Murshid instance's local socket (Unix socket or Windows named pipe).

const crypto = require('node:crypto');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

function defaultUserData() {
  if (process.env.MURSHID_PROFILE) return path.resolve(process.env.MURSHID_PROFILE);
  const home = os.homedir();
  if (process.platform === 'darwin') return path.join(home, 'Library', 'Application Support', 'Murshid');
  if (process.platform === 'win32') return path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), 'Murshid');
  return path.join(process.env.XDG_CONFIG_HOME || path.join(home, '.config'), 'Murshid');
}

// The MCP client and Electron may have different TMPDIRs. Both must choose
// the same short path when the profile path exceeds sockaddr_un.sun_path.
const shortDir = process.platform === 'win32' ? null : `/tmp/murshid-mcp-${process.getuid()}`;

function defaultSocketPath(userData) {
  if (!userData) return '';
  const hash = dir => crypto.createHash('sha256').update(path.resolve(dir)).digest('hex');
  if (process.platform === 'win32') {
    return `\\\\.\\pipe\\murshid-mcp-${hash(userData).slice(0, 12)}`;
  }
  const file = path.join(userData, 'mcp.sock');
  const limit = process.platform === 'linux' ? 107 : 103;
  // /tmp and /private/tmp (or other aliases) must hash to the same socket.
  // A long alias can also point to a profile with a normal local socket.
  let directory = userData;
  try { directory = fs.realpathSync.native(userData); } catch {}
  const realFile = path.join(directory, 'mcp.sock');
  if (Buffer.byteLength(realFile) > limit) return path.join(shortDir, `${hash(directory).slice(0, 32)}.sock`);
  return Buffer.byteLength(file) <= limit ? file : realFile;
}

function checkSocketDir(socketPath) {
  if (path.dirname(socketPath) !== shortDir) return;
  const dir = fs.lstatSync(shortDir);
  if (!dir.isDirectory() || dir.uid !== process.getuid() || (dir.mode & 0o077)) {
    throw new Error('Expected a private Murshid MCP socket directory.');
  }
}

function resolveSocketPath(argv = process.argv.slice(2)) {
  // Never silently connect an agent to Default when its profile selector
  // is incomplete or belongs to the browser's launch command.
  if (argv.some(arg => arg === '--profile-id' || arg.startsWith('--profile-id='))) {
    throw new Error('--profile-id selects a browser window. For MCP, use --profile <directory> or copy the profile configuration from Settings.');
  }
  const flags = argv.filter(arg => arg === '--profile' || arg.startsWith('--profile='));
  const index = argv.indexOf('--mcp');
  const next = index === -1 ? undefined : argv[index + 1];
  if (next !== undefined && !next.trim()) throw new Error('Expected an MCP socket or profile directory.');
  const socket = next && !next.startsWith('-') ? next : null;
  if (flags.length > 1 || (socket && flags.length) || index !== argv.lastIndexOf('--mcp')) {
    throw new Error('Specify only one MCP socket or profile directory.');
  }
  if (socket) return socket;
  if (!flags.length) return defaultSocketPath(defaultUserData());
  const dir = flags[0] === '--profile' ? argv[argv.indexOf('--profile') + 1] : flags[0].slice('--profile='.length);
  if (!dir?.trim() || dir.startsWith('--')) throw new Error('--profile requires a profile directory.');
  return defaultSocketPath(path.resolve(dir));
}

function bridgeStdio(socketPath) {
  try {
    socketPath ??= resolveSocketPath();
    checkSocketDir(socketPath);
  } catch (err) {
    process.stderr.write(`[murshid-mcp] ${err.message}\n`);
    process.exit(1);
  }
  const sock = net.createConnection(socketPath);
  sock.on('error', (err) => {
    process.stderr.write(`[murshid-mcp] could not connect to ${socketPath}: ${err.message}\n`);
    process.stderr.write('[murshid-mcp] Make sure Murshid is running with Settings > External Agents (MCP) enabled.\n');
    process.exit(1);
  });
  // Windows Electron can expose a dummy stdin that ends immediately even
  // though the MCP client supplied a real pipe on file descriptor zero.
  const input = process.platform === 'win32' && process.stdin.fd == null
    ? require('node:fs').createReadStream(null, { fd: 0, autoClose: false })
    : process.stdin;
  input.on('error', (error) => sock.destroy(error));
  input.pipe(sock);
  sock.pipe(process.stdout);
  sock.on('close', () => process.exit(0));
}

if (require.main === module) {
  bridgeStdio();
}

module.exports = { resolveSocketPath, bridgeStdio, defaultUserData, defaultSocketPath, checkSocketDir };
