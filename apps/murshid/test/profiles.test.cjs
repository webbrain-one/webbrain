'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ProfileStore, DEFAULT_PROFILE, profileArgument } = require('../app/profiles');
const { ProfileController } = require('../app/profile-controller');
const { Companion } = require('../app/companion');

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'murshid-profiles-'));
  const handles = [];
  t.after(() => {
    for (const store of handles) store.close();
    fs.rmSync(root, { recursive: true, force: true });
  });
  function open() {
    const store = new ProfileStore(root);
    handles.push(store);
    return store;
  }
  return { root, open };
}

test('Default keeps the original folder and its contents untouched', t => {
  const { root, open } = fixture(t);
  const file = path.join(root, 'murshid-settings.json');
  fs.writeFileSync(file, '{"language":"tr","unknown":42}');
  const store = open();
  assert.equal(store.startup, 'default');
  assert.deepEqual(store.list(), [{ ...DEFAULT_PROFILE, archived: false, running: false }]);
  assert.equal(store.directory('default'), root);
  store.edit({ id: 'default', name: 'Personal', icon: '⭐', color: '#ab0234' });
  store.edit({ id: 'default', name: 'Private' });
  assert.throws(() => store.archive('default', true));
  const fresh = open();
  assert.equal(fresh.get('default').name, 'Private');
  assert.equal(fresh.get('default').icon, '⭐');
  assert.equal(fresh.get('default').color, '#ab0234');
  assert.equal(fresh.directory('default'), root);
  assert.equal(fs.readFileSync(file, 'utf8'), '{"language":"tr","unknown":42}');
  assert.equal(fs.existsSync(path.join(root, 'profiles')), false);
});

test('an unreadable profile index leaves the original account accessible and the file intact', async t => {
  const { root } = fixture(t);
  const index = path.join(root, 'murshid-profiles.sqlite');
  fs.writeFileSync(index, 'damaged index');
  const controller = new ProfileController(root, []);
  assert.equal(await controller.start(false), true);
  assert.equal(controller.store, null);
  assert.equal(controller.current.id, 'default');
  assert.throws(() => new ProfileController(root, ['--profile-id=0123456789ab']));
  assert.equal(fs.readFileSync(index, 'utf8'), 'damaged index');
});

test('a failure while claiming Default also leaves the original profile accessible', async t => {
  const { root, open } = fixture(t);
  const store = open();
  const controller = new ProfileController(root, []);
  store.db.exec('ALTER TABLE profiles DROP COLUMN pid');
  assert.equal(await controller.start(false), true);
  assert.equal(controller.store, null);
  assert.equal(controller.current.id, 'default');
  assert.equal(store.get('default').name, 'Default');
});

test('an explicit profile or an external destination bypasses the automatic startup picker', async t => {
  const { root, open } = fixture(t);
  const store = open();
  store.setStartup('picker');
  for (const [argv, destination] of [[['--profile-id=default'], false], [[], true]]) {
    const controller = new ProfileController(root, argv);
    assert.equal(await controller.start(destination), true);
    assert.equal(store.get('default').running, true);
    controller.finish(false);
    assert.equal(store.get('default').running, false);
  }
});

test('profile selectors cannot become filesystem paths or fall back to another account', t => {
  const store = fixture(t).open();
  const p = store.create({ name: 'Work' });
  assert.equal(profileArgument(['--mcp']), null);
  assert.equal(profileArgument(['--profile-id=' + p.id]), p.id);
  assert.equal(profileArgument(['--profile-id=default']), 'default');
  for (const value of ['', '../work', '/work', 'default/..', '..', 'DEADBEEFDEAD']) {
    assert.throws(() => profileArgument(['--profile-id=' + value]));
    assert.throws(() => store.directory(value));
  }
  assert.throws(() => profileArgument(['--profile-id=default', '--profile-id=' + p.id]));
  assert.throws(() => store.directory('aaaaaaaaaaaa'));
  assert.throws(() => store.create({ name: '  work  ' }));
  assert.throws(() => store.create({ name: '   ' }));
  assert.throws(() => store.create({ name: 'Test', color: 'black' }));
  assert.throws(() => store.create({ name: 'a\nb' }));
  assert.throws(() => store.setStartup('anything'));
  assert.equal(store.list().length, 2);
});

test('concurrent connections preserve ports and data across rename, archive and restore', t => {
  const { root, open } = fixture(t);
  const a = open(), b = open();
  const first = a.create({ name: 'Client A' });
  b.setStartup('restore');
  assert.equal(a.startup, 'restore');
  const directory = a.directory(first.id);
  assert.ok(directory.startsWith(path.join(root, 'profiles') + path.sep));
  fs.writeFileSync(path.join(directory, 'sentinel'), 'history');
  b.claim(first.id);
  assert.equal(a.get(first.id).running, true);
  assert.throws(() => a.archive(first.id, true));
  assert.deepEqual(a.reopenIds(), [first.id]);
  b.release(first.id, true);
  a.edit({ ...first, name: 'Client B' });
  b.archive(first.id, true);
  assert.deepEqual(a.reopenIds(), []);
  assert.throws(() => a.claim(first.id));
  const next = b.create({ name: 'Client C' });
  assert.deepEqual([first.port, next.port], [17376, 17377]);
  a.archive(first.id, false);
  assert.equal(b.directory(first.id), directory);
  assert.equal(b.get(first.id).port, first.port);
  assert.equal(b.get(first.id).name, 'Client B');
  assert.equal(fs.readFileSync(path.join(directory, 'sentinel'), 'utf8'), 'history');
  a.claim(first.id);
  a.release(first.id, false);
  assert.deepEqual(b.reopenIds(), []);
});

test('missing and symlinked profile directories are never recreated or followed', t => {
  const { root, open } = fixture(t);
  const store = open();
  const { id } = store.create({ name: 'Work' });
  const dir = store.directory(id);
  fs.rmdirSync(dir);
  assert.throws(() => store.claim(id));
  assert.ok(!fs.existsSync(dir));
  fs.symlinkSync(root, dir, 'junction');
  assert.throws(() => store.directory(id));
  fs.unlinkSync(dir);
});

test('a secondary profile cannot replace the shared Compass device', async t => {
  const calls = [];
  t.mock.method(global, 'fetch', async (url, options) => {
    calls.push(JSON.parse(options.body).guid);
    return { ok: true };
  });
  const send = async id => {
    const companion = new Companion({ profile: { id } });
    companion.companionSettings = { token: 'test-only' };
    companion.deviceGuid = id;
    await companion.pushCompassGuid();
  };
  await send('default');
  await send('abcdef123456');
  assert.deepEqual(calls, ['default']);
});
