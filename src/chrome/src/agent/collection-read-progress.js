import { resourceBucket } from './loop-bucket.js';

// Collection tasks track finite sources. Ask also credits discovery, but has
// one shared allowance for discoveries, continuations and searches per run.
const MAX_SOURCES = 8;
const MAX_ASK_READS = 8;
const MIN_NEW_CHARS = 1000;

function sourceUrl(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    url.hash = '';
    return url.href;
  } catch {
    return '';
  }
}

function successfulRead(args, result, rendered = false) {
  if (String(args.method || 'GET').toUpperCase() !== 'GET'
      || args.body || args.replayRequestId
      || Object.keys(args.headers || {}).some(key => key.toLowerCase() === 'range')
      || result?.success !== true || result.error || result.noProgress
      || result.blocked || result.denied || result.skipped || result.cancelled
      || result.outcomeUnknown || result.inconclusive || result.verified === false
      || result.contentRange || result.status === 206) return false;
  return rendered && result.status == null ? ['background_tab', 'headless'].includes(result.retrieval)
    : result.status >= 200 && result.status < 300;
}

function deliveredWindow(args, result) {
  const field = typeof result.json === 'string' ? 'json' : 'text';
  const body = result[field];
  const { offset, originalLength, maxChars, nextOffset, hasMore } = result;
  const requestedOffset = args.offset === undefined ? 0 : args.offset;
  const url = sourceUrl(result.url);
  if (!url || url !== sourceUrl(args.url)
      || typeof body !== 'string' || !body.trim()
      || !Number.isSafeInteger(originalLength) || originalLength <= 0
      || !Number.isSafeInteger(offset) || offset < 0
      || !Number.isSafeInteger(requestedOffset) || requestedOffset < 0
      || offset !== Math.min(requestedOffset, originalLength)
      || maxChars !== body.length || offset + body.length > originalLength) return null;
  const end = offset + body.length;
  if (hasMore !== (end < originalLength)
      || nextOffset !== (hasMore ? end : null)) return null;
  return { url, field, start: offset, end, originalLength };
}

export function recordCollectionReadProgress(state, args = {}, result = null) {
  const current = state || { sources: new Map() };
  const window = !args.find && successfulRead(args, result) && deliveredWindow(args, result);
  if (!window) return { state: current, madeProgress: false };
  const { url, field, start, end, originalLength } = window;
  let source = current.sources.get(url);
  if (!source) {
    // A first read is discovery, not evidence of advancement. Full one-shot
    // responses have no remaining ranges to track.
    if (originalLength === end - start || current.sources.size >= MAX_SOURCES) {
      return { state: current, madeProgress: false };
    }
    source = { field, originalLength, ranges: [[start, end]], retired: false };
    current.sources.set(url, source);
    return { state: current, madeProgress: false };
  }
  if (source.field !== field || source.originalLength !== originalLength) {
    // Growing/changing representations cannot continually establish a new
    // baseline. A new task/run can legitimately start coverage again.
    source.retired = true;
  }
  if (source.retired) return { state: current, madeProgress: false };
  return { state: current, madeProgress: addRange(source, start, end) };
}

function addRange(source, start, end) {
  let newChars = end - start;
  for (const [coveredStart, coveredEnd] of source.ranges) {
    newChars -= Math.max(0, Math.min(end, coveredEnd) - Math.max(start, coveredStart));
  }
  const merged = [];
  for (const range of [...source.ranges, [start, end]].sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1);
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
  }
  source.ranges = merged;
  // Tiny shifts across a mostly repeated window are still observation
  // drift. Short final/serialization-constrained pages can advance in full.
  return newChars >= Math.min(MIN_NEW_CHARS, end - start);
}

// Track only resource identities and delivered positions. Changing a search
// query, fragment, or spelling of a URL cannot keep buying discovery credit.
export function recordAskReadProgress(state, name, args, result) {
  if (state.credits >= MAX_ASK_READS || !successfulRead(args, result, name === 'research_url')
      || (result.triage && result.triage.verdict !== 'relevant')) return false;
  const url = sourceUrl(result.url);
  if (!url || url !== sourceUrl(args.url)) return false;
  const key = resourceBucket(url);
  const source = state.sources.get(key) || { ranges: [] };
  if (args.find) {
    // A different query that hits the same passage is still a reread.
    if (!result.find || result.find !== String(args.find).trim().slice(0, 200)
        || !Array.isArray(result.matches) || !Number.isSafeInteger(result.originalLength)) return false;
    let novel = false;
    for (const match of result.matches) {
      const pos = match?.offset;
      if (!Number.isSafeInteger(pos) || pos < 0 || pos >= result.originalLength
          || typeof match.text !== 'string' || !match.text.trim()) continue;
      if (source.ranges.some(([start, end]) => pos >= start && pos < end)) continue;
      addRange(source, Math.max(0, pos - 100), Math.min(result.originalLength, pos + 100));
      novel = true;
    }
    if (!novel) return false;
  } else {
    const window = deliveredWindow(args, result);
    if (!window || !addRange(source, window.start, window.end)) return false;
  }
  state.sources.set(key, source);
  state.credits++;
  return true;
}
