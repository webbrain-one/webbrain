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
  const hash = crypto.createHash('sha256').update(path.resolve(userData)).digest('hex');
  if (process.platform === 'win32') {
    return `\\\\.\\pipe\\murshid-mcp-${hash.slice(0, 12)}`;
  }
  const file = path.join(userData, 'mcp.sock');
  const limit = process.platform === 'linux' ? 107 : 103;
  return Buffer.byteLength(file) <= limit ? file : path.join(shortDir, `${hash.slice(0, 32)}.sock`);
}

function checkSocketDir(socketPath) {
  if (path.dirname(socketPath) !== shortDir) return;
  const dir = fs.lstatSync(shortDir);
  if (!dir.isDirectory() || dir.uid !== process.getuid() || (dir.mode & 0o077)) {
    throw new Error('Expected a private Murshid MCP socket directory.');
  }
}

function resolveSocketPath(argv = process.argv.slice(2)) {
  const idx = argv.indexOf('--mcp');
  if (idx !== -1 && argv[idx + 1] && !argv[idx + 1].startsWith('-')) return argv[idx + 1];
  const profIdx = argv.indexOf('--profile');
  const userData = profIdx !== -1 && argv[profIdx + 1] ? path.resolve(argv[profIdx + 1]) : defaultUserData();
  return defaultSocketPath(userData);
}

function bridgeStdio(socketPath = resolveSocketPath()) {
  try { checkSocketDir(socketPath); } catch (err) {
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
