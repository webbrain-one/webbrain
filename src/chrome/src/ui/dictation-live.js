import { CLOUD_URL, MAX_SECONDS, RATE, speechHeaders } from './dictation-audio.js';

// A ticket temporarily reserves quota. Prepare at most one idle stream per
// panel, never refresh it in the background and rate-limit unused attempts.
// The relay allows 10 seconds beyond the audio duration once it is ready.
const IDLE_MS = 6000;
export function createLiveConnection() {
  let idle, nextAttempt = 0;

  function discard() {
    if (!idle) return;
    const old = idle;
    idle = null;
    clearTimeout(old.timer);
    old.controller.abort();
  }

  function prepare(target) {
    const now = performance.now();
    if (idle || now < nextAttempt || !target.cloud || !target.device) return;
    nextAttempt = now + 30000;
    const slot = idle = {
      device: target.device, controller: new AbortController(), expires: now + IDLE_MS,
      timer: setTimeout(discard, IDLE_MS),
    };
    // No recorder or audio sender is exposed until start() claims this slot.
    slot.live = liveDictation(target, slot.controller.signal, {
      preview: delta => slot.handlers?.preview(delta),
      limit: () => slot.handlers?.limit(),
      failed(error) {
        if (idle === slot) discard();
        else slot.handlers?.failed(error);
      },
    });
  }

  function start(target, signal, handlers) {
    signal.throwIfAborted();
    if (!idle || idle.device !== target.device || performance.now() >= idle.expires) {
      discard();
      return liveDictation(target, signal, handlers);
    }
    const slot = idle;
    idle = null;
    nextAttempt = 0;
    clearTimeout(slot.timer);
    slot.handlers = handlers;
    signal.addEventListener('abort', () => slot.controller.abort(), { once: true });
    return slot.live;
  }

  return { prepare, start, discard };
}

// Buffer only while the ticket and upstream session are negotiated. A
// provider error after admission never replays the recording or bills twice.
const CONNECT_SECONDS = 15;
export function liveDictation(target, signal, { preview, failed, limit }) {
  let socket, openedAt, ticket;
  let authenticated = false;
  let state = 'connecting';
  let committed = false;
  let remaining = MAX_SECONDS * RATE;
  let pending = [];
  let resolve;
  const result = new Promise(done => { resolve = done; });
  const timer = setTimeout(() => fail(new Error('timeout')), CONNECT_SECONDS * 1000);

  function dropSocket() {
    const old = socket;
    socket = null;
    openedAt = undefined;
    old?.close();
  }

  function close() {
    state = 'closed';
    clearTimeout(timer);
    dropSocket();
    pending = [];
    resolve(null);
  }

  function fail(error) {
    if (state === 'closed') return;
    close();
    failed(error);
  }

  function send(chunk) {
    if (state === 'closed' || !remaining) return;
    if (state === 'connecting') {
      pending.push(chunk);
      return;
    }
    if (state === 'batch') return;
    try {
      if (socket.readyState !== 1 || socket.bufferedAmount > RATE * 2 * CONNECT_SECONDS) throw new Error('slow');
      const part = chunk.subarray(0, remaining);
      socket.send(part);
      remaining -= part.length;
      if (!remaining && !committed) limit();
    } catch (error) { fail(error); }
  }

  function commit() {
    state = 'committed';
    socket.send(JSON.stringify({ type: 'commit' }));
  }

  function receive({ data }) {
    if (state === 'closed') return;
    try {
      const message = JSON.parse(data);
      if (message.type === 'ready' && state === 'connecting') {
        state = 'ready';
        clearTimeout(timer);
        for (const chunk of pending) send(chunk);
        pending = [];
        if (committed && state === 'ready') commit();
      } else if (message.type === 'delta' && typeof message.delta === 'string' && state !== 'connecting') {
        preview(message.delta);
      } else if (message.type === 'completed' && state === 'committed'
          && typeof message.text === 'string' && message.text.trim()) {
        resolve(message.text.trim());
        close();
      } else {
        fail(new Error('protocol'));
      }
    } catch (error) { fail(error); }
  }

  // The relay gives us five seconds after the socket opens to send the
  // ticket. A slow HTTP request can outlive the speculative socket. Replace
  // only an unauthenticated socket, never repeat a ticket or any audio.
  function authenticate() {
    if (!ticket || openedAt === undefined || authenticated) return;
    if (socket.readyState !== 1 || performance.now() - openedAt >= 3500) {
      dropSocket();
      openSocket();
      return;
    }
    authenticated = true;
    try { socket.send(JSON.stringify({ ticket })); }
    catch (error) { fail(error); }
  }

  function openSocket() {
    const ws = socket = new WebSocket(CLOUD_URL.replace('https:', 'wss:') + '/stream');
    ws.onopen = () => {
      if (socket !== ws) return;
      openedAt = performance.now();
      authenticate();
    };
    ws.onmessage = event => {
      if (socket !== ws) return;
      if (!authenticated) return dropSocket();
      receive(event);
    };
    ws.onerror = ws.onclose = () => {
      if (socket !== ws) return;
      // Wait for HTTP to distinguish an explicitly disabled live endpoint
      // (batch allowed) from an authorization or transport failure.
      if (!ticket) return dropSocket();
      fail(new Error('disconnected'));
    };
  }

  async function connect() {
    const headers = { ...speechHeaders(target), 'Content-Type': 'application/json' };
    try { openSocket(); } catch { /* HTTP may still select batch. */ }
    const response = await fetch(CLOUD_URL + '/live', {
      method: 'POST', signal, credentials: 'omit', cache: 'no-store', redirect: 'error',
      headers,
      body: JSON.stringify({ keywords: ['WebBrain', 'Murshid', 'Companion'] }),
    });
    const data = await response.json().catch(() => ({}));
    if (signal.aborted || state === 'closed') return;
    if (response.status === 404 || (response.status === 503
        && data.error?.code === 'webbrain_cloud_live_unavailable')) {
      clearTimeout(timer);
      dropSocket();
      pending = [];
      state = 'batch';
      resolve(null);
      return;
    }
    if (!response.ok) throw new Error('HTTP ' + response.status);
    if (typeof data.ticket !== 'string' || !data.ticket || !Number.isInteger(data.max_seconds)
        || data.max_seconds < 1 || data.max_seconds > MAX_SECONDS) throw new Error('ticket');
    remaining = data.max_seconds * RATE;
    ticket = data.ticket;
    if (!socket) openSocket();
    authenticate();
  }

  signal.addEventListener('abort', close, { once: true });
  if (signal.aborted) close();
  else connect().catch(fail);
  return {
    send,
    finish() {
      committed = true;
      if (state === 'ready') commit();
      return result;
    },
  };
}
