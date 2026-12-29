import { models } from './models.js';

// Only data files in the checked-in lock can be fetched. Never use a
// server-provided index or execute remotely downloaded code.
export async function readModel(name, cacheName, progress) {
  if (!Object.hasOwn(models.files, name)) throw new Error('tinyasr-language');
  const spec = models.files[name];
  const url = 'https://raw.githubusercontent.com/dkaraush/tinyasr/' + models.revision + '/models/' + name + '.gz';
  try {
    const cache = await caches.open(cacheName);
    let compressed;
    const cached = await cache.match(url);
    if (cached) {
      compressed = await verified(cached, spec);
      if (!compressed) await cache.delete(url);
    }
    if (!compressed) {
      progress(0);
      const response = await fetch(url, {
        credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
        redirect: 'error', signal: AbortSignal.timeout(120_000),
      });
      compressed = await verified(response, spec, progress);
      if (!compressed) throw new Error('bad download');
      await cache.put(url, new Response(compressed));
    }
    // Verified compressed input, with its unpacked length pinned too.
    const stream = new Response(compressed).body.pipeThrough(new DecompressionStream('gzip'));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    if (bytes.length !== spec.size) throw new Error('bad size');
    return bytes;
  } catch {
    throw new Error('tinyasr-download');
  }
}

async function verified(response, spec, progress) {
  if (!response.ok || !response.body) return null;
  const bytes = new Uint8Array(spec.bytes);
  const reader = response.body.getReader();
  let written = 0;
  let last = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (written + value.length > bytes.length) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, written);
    written += value.length;
    const percent = Math.floor(written * 100 / bytes.length);
    if (percent > last) {
      last = percent;
      progress?.(percent);
    }
  }
  if (written !== bytes.length) return null;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const sha = Array.from(digest, x => x.toString(16).padStart(2, '0')).join('');
  return sha === spec.sha256 ? bytes : null;
}
