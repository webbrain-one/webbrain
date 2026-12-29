import { models } from './models.js';

export const supportedLanguages = Object.freeze(Object.keys(models.languages));

const CACHE = 'webbrain-tinyasr-v1';
let worker;
let current;
let idle;
let previousLanguage;
let channel;

function dispose() {
  clearTimeout(idle);
  worker?.terminate();
  worker = undefined;
  channel?.close();
  channel = undefined;
}

function reset() {
  current?.cancel();
  dispose();
  previousLanguage = undefined;
}

export async function clearTinyModels() {
  reset();
  // Settings, side panel and the offscreen document have separate workers.
  const broadcast = new BroadcastChannel(CACHE);
  broadcast.postMessage('clear');
  broadcast.close();
  await caches.delete(CACHE);
}

// One isolated recognition at a time in this extension document. Cancel by
// terminating the worker, including during synchronous WebAssembly inference.
export function transcribeTiny(samples, language = 'auto', signal, onProgress) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    if (current) throw new Error('tinyasr-runtime');
    if (language !== 'auto' && !Object.hasOwn(models.languages, language)) throw new Error('tinyasr-language');
    if (!(samples instanceof Float32Array) || samples.length < 1600) throw new Error('tinyasr-silence');
    clearTimeout(idle);
    worker ??= new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    channel ??= new BroadcastChannel(CACHE);
    channel.onmessage = event => { if (event.data === 'clear') reset(); };
    const cancel = () => finish(null, new DOMException('Cancelled', 'AbortError'));
    function finish(text, error) {
      signal?.removeEventListener('abort', cancel);
      current = undefined;
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      if (error) {
        dispose();
        reject(error);
      } else {
        idle = setTimeout(dispose, 90_000);
        resolve(text);
      }
    }
    current = { cancel };
    signal?.addEventListener('abort', cancel, { once: true });
    worker.onerror = worker.onmessageerror = () => finish(null, new Error('tinyasr-runtime'));
    worker.onmessage = ({ data }) => {
      if (data.progress) return onProgress?.(data.progress);
      if (data.error) return finish(null, new Error(data.error));
      if (data.confident) previousLanguage = data.confident;
      finish(data.text);
    };
    try {
      worker.postMessage({ samples, language, previousLanguage, cacheName: CACHE });
    } catch (error) {
      finish(null, error);
    }
  });
}
