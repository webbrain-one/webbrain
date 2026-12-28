'use strict';

// Blood gets a fresh, restricted process per public read. There is no CDP
// listener, shared cookie jar, or model-controlled script / command line.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { BlockList, isIP } = require('node:net');
const { lookup } = require('node:dns/promises');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');

const MAX_WORKERS = 4;
const MAX_OUTPUT = 1024 * 1024;
const MAX_SITES = 100;
const MAX_TEXT = 256000;
const privateAddresses = new BlockList();
for (const [network, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24],
  ['224.0.0.0', 3],
]) privateAddresses.addSubnet(network, bits);
const globalV6 = new BlockList();
globalV6.addSubnet('2000::', 3, 'ipv6');
for (const [network, bits] of [['2001::', 32], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]]) {
  privateAddresses.addSubnet(network, bits, 'ipv6');
}

function publicAddress(address) {
  if (isIP(address) === 4) return !privateAddresses.check(address);
  // Require the full 2000::/3 global unicast prefix. Reject transition
  // mechanisms (Teredo, 6to4) and documentation ranges as well.
  return isIP(address) === 6 && globalV6.check(address, 'ipv6') && !privateAddresses.check(address, 'ipv6');
}

function publicUrl(raw) {
  if (typeof raw !== 'string' || raw.length > 2048 || !/^https:\/\//i.test(raw)
      || /[?#@\\\s\x00-\x1f]/.test(raw)) return null;
  let url;
  try { url = new URL(raw); } catch { return null; }
  const host = url.hostname;
  if (url.username || url.password || url.port || isIP(host) || host.length > 253
      || !host.includes('.') || !host.split('.').every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))
      || /\.(?:localhost|local|internal|home|lan|onion|test|invalid|arpa)$/.test(host)
      || ['metadata.goog', 'metadata.azure.com'].includes(host)) return null;
  return url;
}

// Never turn an approval for a path into silent approval for the whole site.
function siteOrigin(raw) {
  const url = publicUrl(raw);
  // URL normalization can turn /guide/.. into / before we see the path.
  return url && /^https:\/\/[^/]+\/?$/i.test(raw) ? url.origin : null;
}

function installation(resources, platform = process.platform, arch = process.arch) {
  const target = platform + '-' + arch;
  if (!['darwin-arm64', 'linux-x64', 'linux-arm64'].includes(target)) return null;
  if (platform === 'darwin' && parseInt(os.release(), 10) < 24) return null;
  const name = '@context-dot-dev/blood-browser-' + target;
  const root = resources ? path.join(resources, 'blood') : path.resolve(__dirname, '../../node_modules', name);
  const launcher = platform === 'darwin' ? '/usr/bin/sandbox-exec' : '/usr/bin/bwrap';
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    if (meta.name !== name || !meta.version) return null;
    const binary = fs.realpathSync(path.join(root, 'bin', 'blood-browser'));
    fs.accessSync(binary, fs.constants.X_OK);
    fs.accessSync(launcher, fs.constants.X_OK);
    return { binary, version: meta.version, launcher };
  } catch { return null; }
}

// The only page program. The URL is a JSON literal in the outer driver,
// never interpolated in page code. Reject overlong documents instead of
// misrepresenting a truncated window as the entire source.
function readScript(url) {
  return `await page.goto(${JSON.stringify(url)});
return await page.evaluate(() => {
  const root = document.querySelector('main,article,[role="main"]') || document.body;
  const text = (root.innerText || '').trim();
  const links = Array.from(document.querySelectorAll('a[href]')).slice(0,50)
    .map(a => ({ text: (a.innerText || a.textContent || '').trim().slice(0,80), href: a.href }));
  return { url: location.href, title: document.title.slice(0,256),
    text: text.length <= ${MAX_TEXT} ? text : '', links };
});`;
}

function cleanPage(page, target) {
  const url = publicUrl(page?.url);
  if (!url || url.origin !== target.origin || typeof page.text !== 'string'
      || page.text.length > MAX_TEXT || !page.text.trim() || !Array.isArray(page.links)) return null;
  const links = [];
  for (const link of page.links.slice(0, 50)) {
    if (typeof link?.href !== 'string' || link.href.length > 2048 || typeof link.text !== 'string') continue;
    try {
      const dest = new URL(link.href, url);
      if (/^https?:$/.test(dest.protocol) && !dest.username && !dest.password && link.text.trim()) {
        links.push({ href: dest.href, text: link.text.trim().slice(0, 80) });
      }
    } catch {}
  }
  return { url: url.href, title: typeof page.title === 'string' ? page.title.slice(0, 256) : '', text: page.text.trim(), links };
}

function launchArgs(binary, dir, origin) {
  const args = ['run', 'read.js', '--allow-origin', origin, '--tools', 'goto,evaluate'];
  if (process.platform === 'darwin') {
    const policy = fs.readFileSync(path.join(__dirname, 'macos.sb'), 'utf8');
    return ['-D', 'ENGINE=' + binary, '-D', 'JOB=' + dir, '-p', policy, binary, ...args];
  }
  // A private filesystem and PID namespace. Blood controls the allowed
  // HTTPS origin and rejects private addresses on its own connections.
  return ['--die-with-parent', '--unshare-all', '--share-net', '--cap-drop', 'ALL',
    '--ro-bind', '/usr', '/usr', '--ro-bind-try', '/lib', '/lib', '--ro-bind-try', '/lib64', '/lib64',
    ...['/etc/hosts', '/etc/resolv.conf', '/etc/nsswitch.conf', '/etc/ssl', '/etc/pki', '/etc/fonts']
      .flatMap(file => ['--ro-bind-try', file, file]),
    '--dev', '/dev', '--proc', '/proc', '--tmpfs', '/tmp', '--ro-bind', binary, '/blood-browser',
    '--ro-bind', dir, '/job', '--chdir', '/job', '/blood-browser', ...args];
}

async function render(engine, url, signal) {
  const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'murshid-blood-'));
  try {
    await fs.promises.writeFile(path.join(dir, 'read.js'), readScript(url.href), { mode: 0o600, flag: 'wx' });
    const args = launchArgs(engine.binary, await fs.promises.realpath(dir), url.origin);
    const home = process.platform === 'darwin' ? dir : '/tmp';
    signal.throwIfAborted();
    return await new Promise((resolve, reject) => {
      const child = spawn(engine.launcher, args, {
        cwd: dir, detached: true, stdio: ['ignore', 'pipe', 'ignore'],
        env: { HOME: home, TMPDIR: home, BLOOD_JS_CACHE: '0', PATH: '/usr/bin:/bin' },
      });
      // Blood may fork a page worker. Stop the entire private process group.
      const kill = () => {
        if (!child.pid) return;
        try { process.kill(-child.pid, 'SIGKILL'); } catch {}
      };
      const chunks = [];
      let size = 0;
      signal.addEventListener('abort', kill, { once: true });
      child.on('error', reject);
      child.stdout.on('error', kill);
      child.stdout.on('data', chunk => {
        size += chunk.length;
        if (size > MAX_OUTPUT) return kill();
        chunks.push(chunk);
      });
      child.once('close', code => {
        signal.removeEventListener('abort', kill);
        if (code !== 0 || signal.aborted || size > MAX_OUTPUT) return resolve(null);
        try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
        catch { resolve(null); }
      });
    });
  } finally {
    await fs.promises.rm(dir, { recursive: true, force: true });
  }
}

class BloodBrowser {
  constructor({ settings, engine, resolve = lookup, run = render, onActivity }) {
    this.settings = settings;
    this.engine = engine;
    this.resolve = resolve;
    this.run = run;
    this.onActivity = onActivity;
    this.jobs = new Map();
  }

  get sites() {
    const sites = this.settings.get('bloodSites');
    return Array.isArray(sites) ? [...new Set(sites.slice(0, MAX_SITES).map(siteOrigin).filter(Boolean))] : [];
  }

  setSite(value, enabled) {
    const origin = siteOrigin(value);
    if ((!this.engine && enabled) || !origin || typeof enabled !== 'boolean') return null;
    const sites = new Set(this.sites);
    if (enabled) sites.add(origin);
    else {
      sites.delete(origin);
      this.stop(job => job.origin === origin);
    }
    if (sites.size > MAX_SITES) return null;
    this.settings.set('bloodSites', [...sites]);
    this.settings.flush();
    return [...sites];
  }

  stop(matches = () => true) {
    for (const job of this.jobs.values()) if (matches(job)) job.controller.abort();
  }

  // null only before dispatch, when the ordinary Chromium route applies.
  // Never repeat an attempted anonymous read in a signed-in session.
  async read(raw, { id = randomUUID(), owner, sourceTabId, timeoutMs } = {}) {
    const url = publicUrl(raw);
    if (!url || !this.engine || !this.sites.includes(url.origin)) return null;
    if (this.jobs.size >= MAX_WORKERS || this.jobs.has(id)) return { failed: true };
    const controller = new AbortController();
    const { signal } = controller;
    const job = { id, owner, sourceTabId, origin: url.origin, controller };
    this.jobs.set(id, job);
    const timeout = setTimeout(() => controller.abort('timeout'),
      Math.max(1, Math.min(Number(timeoutMs) || 8000, 15000)));
    try {
      this.onActivity?.();
      const stopped = new Promise((_, reject) =>
        signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
      const addresses = await Promise.race([this.resolve(url.hostname, { all: true }), stopped]);
      if (!addresses.length || !addresses.every(a => publicAddress(a.address))) return { failed: true };
      signal.throwIfAborted();
      const result = await this.run(this.engine, url, signal);
      signal.throwIfAborted();
      return cleanPage(result, url) || { failed: true };
    } catch {
      return signal.aborted && signal.reason !== 'timeout' ? { cancelled: true } : { failed: true };
    } finally {
      clearTimeout(timeout);
      this.jobs.delete(id);
      this.onActivity?.();
    }
  }
}

module.exports = { BloodBrowser, installation, publicUrl, siteOrigin, publicAddress, render, cleanPage };
