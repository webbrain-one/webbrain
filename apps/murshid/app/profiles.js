'use strict';

// Only profile metadata lives here. Each browser still has a single settings
// store, extension session and history, rooted in its own userData.
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_PROFILE = { id: 'default', name: 'Default', color: '#3666a8', icon: '', port: 17374 };
const VALID_ID = /^[a-f0-9]{12}$/;
const INDEX_FILE = 'murshid-profiles.sqlite';

function profileArgument(argv) {
  const args = argv.filter(arg => arg === '--profile-id' || arg.startsWith('--profile-id='));
  if (!args.length) return null;
  const id = args[0].slice('--profile-id='.length);
  if (args.length !== 1 || (id !== 'default' && !VALID_ID.test(id))) throw new Error('Invalid profile ID');
  return id;
}

function isRunning(pid) {
  if (!pid) return false;
  try { process.kill(pid, 0); return true; } catch (err) { return err.code !== 'ESRCH'; }
}

function details({ name, color = DEFAULT_PROFILE.color, icon = '' }) {
  const invalid = /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u;
  if (typeof name !== 'string' || !name.trim() || name.length > 40 || invalid.test(name)) {
    throw new Error('Invalid profile name');
  }
  if (typeof color !== 'string' || !/^#[\da-f]{6}$/i.test(color)
    || typeof icon !== 'string' || icon.length > 8 || invalid.test(icon)) {
    throw new Error('Invalid profile appearance');
  }
  return [name.trim(), color, icon];
}

function publicProfile({ id, name, color, icon, port, archived, pid }) {
  // Check persisted data before it can reach a menu, a process or a pairing URL.
  details({ name, color, icon });
  if (typeof id !== 'string' || (id !== 'default' && !VALID_ID.test(id))
    || !Number.isInteger(port) || port > 65535 || (id === 'default' ? port !== DEFAULT_PROFILE.port || archived : port < 17376)
    || !Number.isInteger(pid) || pid < 0 || pid > 0x7fffffff || ![0, 1].includes(archived)) {
    throw new Error('Invalid profile metadata');
  }
  return { id, name, color, icon, port, archived: Boolean(archived), running: isRunning(pid) };
}

class ProfileStore {
  static exists(root) {
    const stat = fs.lstatSync(path.join(root, INDEX_FILE), { throwIfNoEntry: false });
    if (stat && !stat.isFile()) throw new Error('Invalid profile index path');
    return Boolean(stat);
  }

  constructor(root) {
    this.root = root;
    this.base = path.join(root, 'profiles');
    const existing = ProfileStore.exists(root);
    fs.mkdirSync(root, { recursive: true, mode: 0o700 });
    // SQLite ships with Electron. Transactions serialize independent processes
    // creating profiles, allocating ports and archiving during startup.
    const { DatabaseSync } = require('node:sqlite');
    this.db = new DatabaseSync(path.join(root, INDEX_FILE));
    try {
      this.db.exec('PRAGMA busy_timeout = 1500');
      // A second launch needs no schema writes. Leave damaged or unrelated
      // files untouched rather than trying to repair them on startup.
      if (existing) {
        this.get('default');
        return;
      }
      this.db.exec(`
        BEGIN IMMEDIATE;
        CREATE TABLE IF NOT EXISTS profiles (
          id TEXT PRIMARY KEY, name TEXT NOT NULL, color TEXT NOT NULL, icon TEXT NOT NULL,
          port INTEGER UNIQUE NOT NULL, archived INTEGER DEFAULT 0,
          pid INTEGER DEFAULT 0, reopen INTEGER DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      `);
      const { id, name, color, icon, port } = DEFAULT_PROFILE;
      this.db.prepare('INSERT OR IGNORE INTO profiles (id,name,color,icon,port) VALUES (?,?,?,?,?)')
        .run(id, name, color, icon, port);
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.close();
      throw error;
    }
  }

  close() { this.db.close(); }

  write(fn) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  list() {
    return this.db.prepare('SELECT * FROM profiles ORDER BY rowid').all().map(publicProfile);
  }

  get(id) {
    const row = this.db.prepare('SELECT * FROM profiles WHERE id=?').get(id);
    if (!row) throw new Error('Unknown profile');
    return publicProfile(row);
  }

  directory(id) {
    // Never move the original Electron profile, even when renamed.
    if (id === 'default') return this.root;
    if (typeof id !== 'string' || !VALID_ID.test(id) || this.get(id).archived) throw new Error('Unavailable profile');
    const dir = path.join(this.base, id);
    // Do not silently create an empty profile if the original went missing.
    if (!fs.lstatSync(this.base).isDirectory() || !fs.lstatSync(dir).isDirectory()) {
      throw new Error('Invalid profile directory');
    }
    return dir;
  }

  checkName(name, id) {
    if (this.list().some(p => p.id !== id && p.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('A profile already has that name');
    }
  }

  create(input) {
    const [name, color, icon] = details(input);
    return this.write(() => {
      this.checkName(name);
      const id = randomBytes(6).toString('hex');
      // 17373 (Cloud), 17374 (default MCP) and 17375 (LM Studio) are reserved.
      const port = Math.max(17375, this.db.prepare('SELECT max(port) AS port FROM profiles').get().port) + 1;
      if (port > 65535) throw new Error('No available profile ports');
      this.db.prepare('INSERT INTO profiles (id,name,color,icon,port) VALUES (?,?,?,?,?)')
        .run(id, name, color, icon, port);
      fs.mkdirSync(this.base, { recursive: true, mode: 0o700 });
      if (!fs.lstatSync(this.base).isDirectory()) throw new Error('Invalid profiles directory');
      fs.mkdirSync(path.join(this.base, id), { mode: 0o700 });
      return this.get(id);
    });
  }

  edit(input) {
    this.write(() => {
      const existing = this.get(input.id);
      const { id } = existing;
      const [name, color, icon] = details({ ...existing, ...input });
      this.checkName(name, id);
      this.db.prepare('UPDATE profiles SET name=?, color=?, icon=? WHERE id=?').run(name, color, icon, id);
    });
  }

  archive(id, archived) {
    this.write(() => {
      if (id === 'default') throw new Error('The original profile cannot be removed');
      if (this.get(id).running) throw new Error('Close this profile first');
      // Never delete, reuse or relocate the profile directory or its key.
      this.db.prepare('UPDATE profiles SET archived=?, reopen=0 WHERE id=?').run(Number(archived), id);
    });
  }

  get startup() {
    return this.db.prepare("SELECT value FROM preferences WHERE key='startup'").get()?.value || 'default';
  }

  setStartup(mode) {
    if (!['default', 'picker', 'restore'].includes(mode)) throw new Error('Invalid startup mode');
    this.db.prepare("INSERT OR REPLACE INTO preferences VALUES ('startup', ?)").run(mode);
  }

  reopenIds() {
    return this.db.prepare('SELECT id FROM profiles WHERE reopen=1 AND archived=0 ORDER BY rowid').all().map(r => r.id);
  }

  claim(id) {
    return this.write(() => {
      this.directory(id);
      this.db.prepare('UPDATE profiles SET pid=?, reopen=1 WHERE id=?').run(process.pid, id);
      return this.get(id);
    });
  }

  release(id, reopen) {
    this.db.prepare('UPDATE profiles SET pid=0, reopen=? WHERE id=? AND pid=?').run(Number(reopen), id, process.pid);
  }
}

module.exports = { ProfileStore, DEFAULT_PROFILE, profileArgument };
