import { normalizeOpenAICompatibleBaseUrl } from '../providers/provider-compatibility.js';

export const CLOUD_URL = 'https://api.webbrain.one/v1/audio/transcriptions';
export const RATE = 24000;
export const MAX_SECONDS = 120;

export function speechDestination(config) {
  if (!config) return { cloud: true, url: CLOUD_URL, label: 'WebBrain Cloud → OpenAI', rate: RATE };
  const base = normalizeOpenAICompatibleBaseUrl(config.baseUrl);
  const parsed = new URL(base);
  if (parsed.username || parsed.password || parsed.search || parsed.hash || !config.model?.trim()
      || !(parsed.protocol === 'https:' || (parsed.protocol === 'http:'
        && ['127.0.0.1', '[::1]', 'localhost'].includes(parsed.hostname)))) {
    throw new Error('endpoint');
  }
  return {
    url: base + '/audio/transcriptions', label: parsed.origin,
    model: config.model.trim(), key: config.apiKey?.trim(), rate: RATE,
  };
}

// Only the port is configurable. A synced remote provider address cannot
// redirect offline recordings outside the machine.
export function companionOrigin(address = 'http://127.0.0.1:8327/v1') {
  const url = new URL(address);
  if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(url.hostname)
      || url.username || url.password || url.search || url.hash
      || !['/', '/v1', '/v1/'].includes(url.pathname)) throw new Error('loopback');
  return 'http://127.0.0.1:' + (url.port || '80');
}

export async function localSpeech(address, signal) {
  const origin = companionOrigin(address);
  const target = {
    local: true, rate: 16000, label: 'Companion · Whisper', model: 'whisper-large-v3-turbo',
    url: origin + '/v1/audio/transcriptions',
  };
  const response = await fetch(origin + '/v1/audio/status', {
    signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
    credentials: 'omit', cache: 'no-store', redirect: 'error', headers: speechHeaders(target),
  });
  if (!response.ok) throw new Error('offline');
  const status = await response.json();
  if (status.ready !== true || status.model !== target.model) throw new Error('offline');
  return target;
}

export function speechHeaders(target) {
  if (target.local) return { 'X-WebBrain-Client': 'extension' };
  if (!target.cloud) return target.key ? { Authorization: 'Bearer ' + target.key } : {};
  if (!target.device) throw new Error('device');
  return {
    'X-WebBrain-Device-Id': target.device, 'X-WebBrain-Client': 'extension',
    'X-WebBrain-Audio-Consent': '1',
  };
}

export function wav(chunks, rate) {
  const bytes = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const view = new DataView(new ArrayBuffer(44));
  function ascii(offset, value) {
    for (let i = 0; i < value.length; ++i) view.setUint8(offset + i, value.charCodeAt(i));
  }
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + bytes, true);
  ascii(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, bytes, true);
  return new Blob([view, ...chunks], { type: 'audio/wav' });
}

export async function transcribe(target, chunks, signal) {
  const body = new FormData();
  body.append('file', wav(chunks, target.rate), 'dictation.wav');
  if (target.cloud) {
    for (const word of ['WebBrain', 'Murshid', 'Companion']) body.append('keywords[]', word);
  } else if (!target.local) {
    body.append('model', target.model);
    body.append('response_format', 'json');
  }
  const res = await fetch(target.url, {
    method: 'POST', body, headers: speechHeaders(target), signal,
    credentials: 'omit', redirect: 'error', cache: 'no-store',
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const { text } = await res.json();
  if (typeof text !== 'string' || !text.trim()) throw new Error('empty');
  return text.trim();
}

// Return the stop handle immediately so a hidden panel can tear the context
// down even while the worklet module loads. No microphone output to speakers.
export function capture(stream, rate, onChunk, onFailure) {
  const ctx = new AudioContext();
  let node, timer, resolveFlush;
  const flushed = new Promise(resolve => { resolveFlush = resolve; });
  const ready = (async () => {
    await ctx.resume();
    await ctx.audioWorklet.addModule(new URL('./dictation-worklet.js', import.meta.url));
    if (ctx.state === 'closed') return;
    node = new AudioWorkletNode(ctx, 'webbrain-dictation', {
      numberOfOutputs: 0, channelCount: 1, channelCountMode: 'explicit',
      processorOptions: { rate },
    });
    node.onprocessorerror = onFailure;
    node.port.onmessage = ({ data }) => data ? onChunk(data) : resolveFlush();
    ctx.createMediaStreamSource(stream).connect(node);
    stream.getAudioTracks()[0].onended = onFailure;
  })();
  return {
    ready,
    flush() {
      node.port.postMessage('flush');
      timer = setTimeout(onFailure, 2000);
      return flushed;
    },
    close() {
      clearTimeout(timer);
      resolveFlush();
      node?.port.close();
      void ctx.close().catch(() => {});
    },
  };
}
