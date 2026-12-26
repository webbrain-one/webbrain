import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createLiveConnection } from '../src/chrome/src/ui/dictation-live.js';

const cloud = { cloud: true, device: 'test-device' };
const ticket = { ticket: 'single-use', max_seconds: 120 };
const audio = new Int16Array(2400).fill(123);
const auth = { ticket: ticket.ticket };

test('Chrome and Firefox use the same live dictation implementation', async () => {
  const source = browser => readFile('src/' + browser + '/src/ui/dictation-live.js', 'utf8');
  assert.equal(await source('chrome'), await source('firefox'));
});

// Drive admission, socket events and elapsed time independently, including
// events already queued by the browser when the client closes a socket.
function fixture(t) {
  const requests = [], sockets = [], errors = [], previews = [];
  const connection = createLiveConnection();
  const controller = new AbortController();
  let now = 0;
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(performance, 'now', () => now);
  t.mock.method(globalThis, 'fetch', (url, options) => new Promise(resolve => {
    requests.push({ url, options, resolve });
  }));
  const original = globalThis.WebSocket;
  globalThis.WebSocket = class {
    sent = [];
    readyState = 0;
    bufferedAmount = 0;
    constructor(url) { this.url = url; sockets.push(this); }
    open() { this.readyState = 1; this.onopen(); }
    close() { this.readyState = 3; }
    send(data) { this.sent.push(typeof data === 'string' ? JSON.parse(data) : data); }
    emit(type, fields) { this.onmessage({ data: JSON.stringify({ type, ...fields }) }); }
  };
  t.after(() => {
    controller.abort();
    connection.discard();
    globalThis.WebSocket = original;
  });
  return {
    requests, sockets, errors, previews, controller, connection,
    advance(ms, fireTimers = true) {
      now += ms;
      if (fireTimers) t.mock.timers.tick(ms);
    },
    async respond(status = 200, data = ticket, index = 0) {
      requests[index].resolve(Response.json(data, { status }));
      await new Promise(resolve => setImmediate(resolve));
    },
    start(target = cloud) {
      return connection.start(target, controller.signal, {
        preview: delta => previews.push(delta),
        failed: error => errors.push(error.message),
        limit: assert.fail,
      });
    },
  };
}

for (const first of ['HTTP', 'WebSocket']) {
  test(first + ' first: parallel setup authenticates once and buffers audio through early stop', async t => {
    const f = fixture(t);
    const stream = f.start();
    assert.equal(f.requests[0].url, 'https://api.webbrain.one/v1/audio/transcriptions/live');
    const [ws] = f.sockets;
    assert.equal(ws.url, 'wss://api.webbrain.one/v1/audio/transcriptions/stream');
    stream.send(audio);
    const result = stream.finish();
    if (first === 'HTTP') await f.respond();
    else ws.open();
    assert.deepEqual(ws.sent, []);
    if (first === 'HTTP') ws.open();
    else await f.respond();
    assert.deepEqual(ws.sent, [auth]);
    ws.emit('ready');
    assert.deepEqual(ws.sent, [auth, audio, { type: 'commit' }]);
    ws.emit('completed', { text: 'Merhaba' });
    assert.equal(await result, 'Merhaba');
    assert.deepEqual(f.errors, []);
  });
}

for (const [status, code, batch] of [
  [404, 'missing', true], [503, 'webbrain_cloud_live_unavailable', true],
  [503, 'webbrain_cloud_audio_unavailable', false], [403, 'denied', false], [429, 'limit', false],
]) {
  test('early socket refusal defers to HTTP ' + status + ' ' + code, async t => {
    const f = fixture(t);
    const stream = f.start();
    const [ws] = f.sockets;
    ws.onerror();
    ws.onclose();
    assert.deepEqual(f.errors, []);
    await f.respond(status, { error: { code } });
    assert.equal(await stream.finish(), null);
    assert.deepEqual(f.errors, batch ? [] : ['HTTP ' + status]);
    assert.deepEqual(ws.sent, []);
    assert.equal(f.sockets.length, 1);
  });
}

for (const reason of ['expired', 'closing', 'disconnected', 'unsolicited ready']) {
  test('replace only the unauthenticated socket when ' + reason, async t => {
    const f = fixture(t);
    const stream = f.start();
    const [old] = f.sockets;
    old.open();
    stream.send(audio);
    if (reason === 'expired') f.advance(3800);
    else if (reason === 'closing') old.readyState = 2;
    else if (reason === 'disconnected') old.onerror();
    else old.emit('ready');
    await f.respond();
    assert.equal(old.readyState, 3);
    assert.deepEqual(old.sent, []);
    const ws = f.sockets[1];
    ws.open();
    old.onclose();
    old.emit('ready');
    old.emit('delta', { delta: 'stale' });
    assert.deepEqual(ws.sent, [auth]);
    ws.emit('ready');
    ws.emit('delta', { delta: 'fresh' });
    assert.deepEqual(f.previews, ['fresh']);
    assert.deepEqual(ws.sent, [auth, audio]);
    ws.onerror();
    ws.onclose();
    ws.emit('ready');
    stream.send(audio);
    assert.equal(await stream.finish(), null);
    assert.deepEqual(f.errors, ['disconnected']);
    assert.deepEqual(ws.sent, [auth, audio]);
    assert.equal(f.requests.length, 1);
    assert.equal(f.sockets.length, 2);
  });
}

test('adopt a ready connection once and detach its idle timer, then cancel without replay', async t => {
  const f = fixture(t);
  f.connection.prepare(cloud);
  f.connection.prepare(cloud);
  const [ws] = f.sockets;
  ws.open();
  await f.respond();
  ws.emit('ready');
  f.advance(2500);
  assert.deepEqual(ws.sent, [auth]);
  const stream = f.start();
  f.advance(6000);
  stream.send(audio);
  ws.emit('delta', { delta: 'live' });
  assert.deepEqual(ws.sent, [auth, audio]);
  assert.deepEqual(f.previews, ['live']);
  assert.equal(f.requests.length, 1);
  assert.equal(f.sockets.length, 1);
  f.controller.abort();
  ws.emit('delta', { delta: 'late' });
  assert.equal(ws.readyState, 3);
  assert.equal(f.requests[0].options.signal.aborted, true);
  assert.deepEqual(f.previews, ['live']);
  assert.deepEqual(f.errors, []);
});

test('adoption during setup keeps buffered audio private until ready and respects cancellation', async t => {
  const f = fixture(t);
  f.connection.prepare(cloud);
  const stream = f.start();
  stream.send(audio);
  const [ws] = f.sockets;
  ws.open();
  f.controller.abort();
  await f.respond();
  ws.emit('ready');
  assert.equal(await stream.finish(), null);
  assert.deepEqual(ws.sent, []);
  assert.equal(f.requests.length, 1);
  assert.equal(f.sockets.length, 1);
  assert.deepEqual(f.errors, []);
});

test('unused connections expire, never refresh themselves and throttle speculative retries only', async t => {
  const f = fixture(t);
  f.connection.prepare({ cloud: false, device: cloud.device });
  f.connection.prepare({ cloud: true });
  assert.equal(f.requests.length, 0);
  f.connection.prepare(cloud);
  f.advance(6000);
  assert.equal(f.requests[0].options.signal.aborted, true);
  assert.equal(f.sockets[0].readyState, 3);
  await f.respond();
  f.connection.prepare(cloud);
  assert.equal(f.requests.length, 1);
  f.advance(24000);
  assert.equal(f.requests.length, 1);
  f.connection.prepare(cloud);
  assert.equal(f.requests.length, 2);
  f.connection.discard();
  f.start();
  assert.equal(f.requests.length, 3);
});

for (const reason of ['device change', 'delayed idle timer']) {
  test('never claim a stale preparation after ' + reason, async t => {
    const f = fixture(t);
    f.connection.prepare(cloud);
    if (reason === 'delayed idle timer') f.advance(6100, false);
    const device = reason === 'device change' ? 'different' : cloud.device;
    f.start({ cloud: true, device });
    assert.equal(f.requests[0].options.signal.aborted, true);
    assert.equal(f.requests[1].options.headers['X-WebBrain-Device-Id'], device);
    await f.respond();
    assert.equal(f.sockets[0].readyState, 3);
    assert.deepEqual(f.sockets[0].sent, []);
    assert.deepEqual(f.errors, []);
  });
}

test('a failed preparation stays silent and a click can start a fresh session', async t => {
  const f = fixture(t);
  f.connection.prepare(cloud);
  const [first] = f.sockets;
  first.open();
  await f.respond();
  first.onerror();
  f.connection.prepare(cloud);
  assert.equal(f.requests.length, 1);
  assert.equal(first.readyState, 3);
  assert.deepEqual(first.sent, [auth]);
  const live = f.start();
  live.send(audio);
  const second = f.sockets[1];
  second.open();
  await f.respond(200, { ...ticket, ticket: 'fresh' }, 1);
  second.emit('ready');
  const result = live.finish();
  assert.deepEqual(second.sent, [{ ticket: 'fresh' }, audio, { type: 'commit' }]);
  second.emit('completed', { text: 'Selam' });
  assert.equal(await result, 'Selam');
  assert.deepEqual(f.errors, []);
});
