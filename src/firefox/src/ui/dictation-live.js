import { CLOUD_URL, MAX_SECONDS, RATE, speechHeaders } from './dictation-audio.js';

// Buffer only while the ticket and upstream session are negotiated. A
// provider error after admission never replays the recording or bills twice.
const CONNECT_SECONDS = 15;
export function liveDictation(target, signal, { preview, failed, limit }) {
  let socket;
  let state = 'connecting';
  let committed = false;
  let remaining = MAX_SECONDS * RATE;
  let pending = [];
  let resolve;
  const result = new Promise(done => { resolve = done; });
  const timer = setTimeout(() => fail(new Error('timeout')), CONNECT_SECONDS * 1000);

  function close() {
    state = 'closed';
    clearTimeout(timer);
    socket?.close();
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

  async function connect() {
    const response = await fetch(CLOUD_URL + '/live', {
      method: 'POST', signal, credentials: 'omit', cache: 'no-store', redirect: 'error',
      headers: { ...speechHeaders(target), 'Content-Type': 'application/json' },
      body: JSON.stringify({ keywords: ['WebBrain', 'Murshid', 'Companion'] }),
    });
    const data = await response.json().catch(() => ({}));
    if (signal.aborted) return;
    if (response.status === 404 || (response.status === 503
        && data.error?.code === 'webbrain_cloud_live_unavailable')) {
      clearTimeout(timer);
      pending = [];
      state = 'batch';
      resolve(null);
      return;
    }
    if (!response.ok) throw new Error('HTTP ' + response.status);
    if (typeof data.ticket !== 'string' || !data.ticket || !Number.isInteger(data.max_seconds)
        || data.max_seconds < 1 || data.max_seconds > MAX_SECONDS) throw new Error('ticket');
    remaining = data.max_seconds * RATE;
    socket = new WebSocket(CLOUD_URL.replace('https:', 'wss:') + '/stream');
    socket.onopen = () => {
      if (!signal.aborted) socket.send(JSON.stringify({ ticket: data.ticket }));
    };
    socket.onmessage = receive;
    socket.onerror = socket.onclose = () => fail(new Error('disconnected'));
  }

  signal.addEventListener('abort', close, { once: true });
  connect().catch(fail);
  return {
    send,
    finish() {
      committed = true;
      if (state === 'ready') commit();
      return result;
    },
  };
}
