'use strict';

// A single Blood process, reachable only through the two inherited pipe
// descriptors. No listener, shared profile, extensions or webdriver client.
const { spawn } = require('node:child_process');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { sandboxArgs } = require('./index');

const MAX_PACKET = 20 * 1024 * 1024;

class BloodPipe extends EventEmitter {
  constructor(engine) {
    super();
    this.next = 0;
    this.pending = new Map();
    this.closed = false;
    const dir = this.dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'murshid-live-')));
    try {
      const args = sandboxArgs(engine.binary, dir, false, [
        'serve', '--cdp', '--remote-debugging-pipe', '--no-first-page', '--no-proxy-server',
      ]);
      const home = process.platform === 'darwin' ? dir : '/tmp';
      const child = this.child = spawn(engine.launcher, args, {
        cwd: dir, detached: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'],
        env: { HOME: home, TMPDIR: home, BLOOD_JS_CACHE: '0', PATH: '/usr/bin:/bin' },
      });
      const close = () => this.close();
      child.once('error', close);
      child.once('exit', close);
      this.input = child.stdio[3];
      this.input.on('error', close);
      const output = child.stdio[4];
      output.on('error', close);
      output.on('end', close);
      // CDP frames JSON with NUL, not with newlines. Accumulate at most
      // one bounded packet, including when a UTF-8 character straddles reads.
      let parts = [], size = 0;
      output.on('data', bytes => {
        while (bytes.length && !this.closed) {
          const end = bytes.indexOf(0);
          const part = end < 0 ? bytes : bytes.subarray(0, end);
          size += part.length;
          if (size > MAX_PACKET) return this.close();
          parts.push(part);
          if (end < 0) break;
          let message;
          try { message = JSON.parse(Buffer.concat(parts, size).toString()); }
          catch { return this.close(); }
          parts = [];
          size = 0;
          bytes = bytes.subarray(end + 1);
          if (message?.method) {
            this.emit('event', message.method, message.params || {}, message.sessionId);
          } else {
            const call = this.pending.get(message?.id);
            if (!call) continue;
            clearTimeout(call.timer);
            this.pending.delete(message.id);
            if (message.error) call.reject(new Error('Blood command failed'));
            else call.resolve(message.result);
          }
        }
      });
    } catch (error) {
      this.close();
      throw error;
    }
  }

  send(method, params = {}, sessionId) {
    if (this.closed || this.pending.size >= 256) return Promise.reject(new Error('Blood unavailable'));
    return new Promise((resolve, reject) => {
      const id = ++this.next;
      const timer = setTimeout(() => this.close(), 30000);
      this.pending.set(id, { resolve, reject, timer });
      this.input.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
    });
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    if (this.child?.pid) {
      try { process.kill(-this.child.pid, 'SIGKILL'); } catch {}
    }
    for (const call of this.pending.values()) {
      clearTimeout(call.timer);
      call.reject(new Error('Blood closed'));
    }
    this.pending.clear();
    fs.promises.rm(this.dir, { recursive: true, force: true }).catch(() => {});
    this.emit('close');
  }
}

module.exports = { BloodPipe };
