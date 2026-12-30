/** Shared ownership of response readers: cancellation, idle deadlines and byte limits. */
export function responseAbortError(signal) {
  return signal?.reason instanceof Error
    ? signal.reason
    : new DOMException('The operation was aborted', 'AbortError');
}

export function createResponseReader(response, { signal, idleTimeoutMs = 120000 } = {}) {
  const reader = response.body.getReader();
  let closed = false;
  let interrupted = null;
  let rejectRead = null;
  const close = () => {
    if (closed) return;
    closed = true;
    signal?.removeEventListener('abort', onAbort);
    // A broken source's cancel promise must not hold completion or Stop open.
    try { Promise.resolve(reader.cancel()).catch(() => {}); } catch {}
    try { reader.releaseLock(); } catch {}
  };
  const interrupt = (error) => {
    interrupted = error;
    rejectRead?.(error);
    close();
  };
  const onAbort = () => interrupt(responseAbortError(signal));
  if (signal?.aborted) onAbort();
  else signal?.addEventListener('abort', onAbort, { once: true });
  return {
    close,
    async read() {
      if (interrupted) throw interrupted;
      if (closed) return { done: true, value: undefined };
      let timer;
      const interruption = new Promise((_, reject) => {
        rejectRead = reject;
        if (Number.isFinite(idleTimeoutMs) && idleTimeoutMs > 0) {
          timer = setTimeout(() => {
            const error = new Error(`Response body stalled for ${idleTimeoutMs}ms.`);
            error.name = 'TimeoutError';
            error.code = 'response_body_timeout';
            // A generation may already be billed. Do not silently retry it.
            error.isAskStreamTerminalError = true;
            interrupt(error);
          }, idleTimeoutMs);
        }
      });
      try {
        return await Promise.race([reader.read(), interruption]);
      } finally {
        clearTimeout(timer);
        rejectRead = null;
      }
    },
  };
}

function charsetNamed(label) {
  try { return label ? new TextDecoder(label).encoding : ''; } catch { return ''; }
}

// Header first, then the page's own <meta> or XML declaration. Browsers read on
// past the 1024 bytes the HTML spec asks for, and real pages put a <meta> there.
function declaredCharset(bytes, contentType) {
  const header = charsetNamed(/\bcharset\s*=\s*["']?([^\s"';,]+)/i.exec(contentType)?.[1]);
  if (header) return header;
  const head = new TextDecoder('windows-1252').decode(bytes.subarray(0, 4096));
  const inPage = charsetNamed((/<meta\b[^>]*?\bcharset\s*=\s*["']?\s*([^\s"'/>;]+)/i.exec(head)
    || /^\s*<\?xml\b[^>]*?\bencoding\s*=\s*["']([^"']+)/i.exec(head))?.[1]);
  // A tag readable here is not UTF-16, whatever it says. Browsers use UTF-8.
  return inPage && !inPage.startsWith('utf-16') ? inPage : 'utf-8';
}

/**
 * Decode a fetched document as a browser tab would, instead of always as
 * UTF-8: byte order mark, then the declared charset. Valid UTF-8 stays UTF-8
 * whatever is declared, because some pages still name the charset they used
 * before they moved. `stream` drops a character cut off at the end of `bytes`.
 */
export function decodeDocumentText(bytes, contentType = '', { stream = false } = {}) {
  const decode = (charset, fatal = false) => new TextDecoder(charset, { fatal }).decode(bytes, { stream });
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return decode('utf-8');
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return decode('utf-16le');
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return decode('utf-16be');
  const charset = declaredCharset(bytes, contentType);
  // These two can be all ASCII bytes, so passing as UTF-8 proves nothing.
  if (!/^(?:utf-16|iso-2022-jp)/.test(charset)) {
    try { return decode('utf-8', true); } catch {}
  }
  return decode(charset);
}

export async function readResponseText(response, { maxBytes, detectCharset = false, ...options } = {}) {
  const limit = Number.isFinite(maxBytes) && maxBytes > 0 ? Math.floor(maxBytes) : 0;
  if (!response?.body?.getReader) {
    if (options.signal?.aborted) throw responseAbortError(options.signal);
    const text = await response.text();
    const bytesRead = new TextEncoder().encode(text).length;
    return { text, bytesRead, exceeded: !!(limit && bytesRead > limit) };
  }
  const reader = createResponseReader(response, options);
  const decoder = new TextDecoder();
  const chunks = [];
  let text = '';
  let bytesRead = 0;
  const finish = (exceeded) => {
    if (!detectCharset) return { text: text + decoder.decode(), bytesRead, exceeded };
    const bytes = new Uint8Array(bytesRead);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const contentType = response.headers?.get?.('content-type') || '';
    return { text: decodeDocumentText(bytes, contentType, { stream: exceeded }), bytesRead, exceeded };
  };
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
      const allowed = limit ? Math.min(chunk.byteLength, Math.max(0, limit - bytesRead)) : chunk.byteLength;
      // The charset is known only once the declaration has been read.
      if (detectCharset) chunks.push(chunk.subarray(0, allowed));
      else text += decoder.decode(chunk.subarray(0, allowed), { stream: true });
      bytesRead += allowed;
      if (allowed < chunk.byteLength) return finish(true);
    }
    return finish(false);
  } finally {
    reader.close();
  }
}

export function createRequestDeadline({ signal, timeoutMs = 30000 } = {}) {
  const controller = new AbortController();
  const onAbort = () => controller.abort(responseAbortError(signal));
  if (signal?.aborted) onAbort();
  else signal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => {
    const error = new Error(`Request timed out after ${timeoutMs}ms.`);
    error.name = 'TimeoutError';
    controller.abort(error);
  }, timeoutMs);
  return {
    signal: controller.signal,
    dispose() {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      controller.abort();
    },
  };
}
