'use strict';

// Stdio-to-local-socket MCP bridge.
// Lets Claude Code, Codex, Cursor, Gemini CLI, etc. talk MCP over stdio to a
// running Murshid instance's local socket (Unix socket or Windows named pipe).

const crypto = require('node:crypto');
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

function resolveSocketPath(argv = process.argv.slice(2)) {
  const idx = argv.indexOf('--mcp');
  if (idx !== -1 && argv[idx + 1] && !argv[idx + 1].startsWith('-')) return argv[idx + 1];
  const profIdx = argv.indexOf('--profile');
  const userData = profIdx !== -1 && argv[profIdx + 1] ? path.resolve(argv[profIdx + 1]) : defaultUserData();
  if (process.platform === 'win32') {
    const hash = crypto.createHash('sha256').update(path.resolve(userData)).digest('hex').slice(0, 12);
    return `\\\\.\\pipe\\murshid-mcp-${hash}`;
  }
  return path.join(userData, 'mcp.sock');
}

function bridgeStdio(socketPath = resolveSocketPath()) {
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

module.exports = { resolveSocketPath, bridgeStdio, defaultUserData };
