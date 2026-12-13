/**
 * V50 parallel-safe tool execution and research triage helpers.
 * Byte-identical across Chrome and Firefox builds.
 */

import { boundedSystemOneText, redactSystemOneText, systemOneStateBytes, wrapSystemOneData } from './systemone-evidence.js';

export const PARALLEL_SAFE_TOOLS = new Set([
  'fetch_url',
  'research_url',
]);

export const PARALLEL_CONCURRENCY = Object.freeze({
  fetch_url: 6,
  research_url: 4,
  default: 6,
  batchMax: 6,
});

export const RESEARCH_TRIAGE_LABELS = Object.freeze([
  'relevant',
  'duplicate',
  'irrelevant',
  'blocked_or_paywall',
]);

export const RESEARCH_TRIAGE_CRITERIA = Object.freeze({
  relevant: 'Contains useful facts, answers, or primary evidence relevant to the user task.',
  duplicate: 'Mostly repeats information already covered by an earlier source in this batch.',
  irrelevant: 'Off-topic or does not help answer the user task.',
  blocked_or_paywall: 'Access denied, paywalled, login-gated, CAPTCHA-blocked, or empty error page.',
});

function parseArgsObject(rawArgs) {
  if (rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)) {
    return rawArgs;
  }
  if (typeof rawArgs !== 'string') return null;
  try {
    const parsed = JSON.parse(rawArgs || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function isParallelSafeToolCall(toolCall, allowedToolNames) {
  if (!toolCall || toolCall._browserBatch) return false;
  const fnName = String(toolCall?.function?.name || '');
  if (!PARALLEL_SAFE_TOOLS.has(fnName)) return false;
  if (allowedToolNames && !allowedToolNames.has(fnName)) return false;
  const args = parseArgsObject(toolCall?.function?.arguments);
  if (!args || args.replayRequestId || args.apiReplayRequestId || args.body != null) return false;
  // A rendered URL never accepts a method. Resolve every other operation
  // (including requests with HTTP method overrides) through the ordinary gate.
  if (args.headers && Object.keys(args.headers).some(key => /^x-(?:http-)?method(?:-override)?$/i.test(key))) return false;
  if (args.method == null) return true;
  return fnName === 'fetch_url' && typeof args.method === 'string' && /^(?:GET|HEAD)$/i.test(args.method);
}

export function partitionToolCallsForExecution(toolCalls, allowedToolNames) {
  const list = Array.isArray(toolCalls) ? toolCalls : [];
  const segments = [];
  let i = 0;
  while (i < list.length) {
    if (isParallelSafeToolCall(list[i], allowedToolNames)) {
      let j = i + 1;
      while (j < list.length && isParallelSafeToolCall(list[j], allowedToolNames)) {
        j++;
      }
      if (j - i >= 2) {
        segments.push({ kind: 'parallel', startIndex: i, calls: list.slice(i, j) });
      } else {
        segments.push({ kind: 'sequential', startIndex: i, calls: [list[i]] });
      }
      i = j;
    } else {
      segments.push({ kind: 'sequential', startIndex: i, calls: [list[i]] });
      i++;
    }
  }
  return segments;
}

export function spanConcurrencyLimit(calls) {
  const allResearch = calls?.length && calls.every(c => c?.function?.name === 'research_url');
  return allResearch ? PARALLEL_CONCURRENCY.research_url : PARALLEL_CONCURRENCY.batchMax;
}

function abortErrorFrom(signal) {
  if (signal?.reason instanceof Error) return signal.reason;
  return Object.assign(new Error(typeof signal?.reason === 'string' ? signal.reason : 'The operation was aborted.'), {
    name: 'AbortError',
  });
}

export async function runWithConcurrency(items, limit, worker, abortSignal, requiresResearchTab = () => false) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) return [];
  if (abortSignal?.aborted) throw abortErrorFrom(abortSignal);
  const cap = Math.max(1, Math.min(Number(limit) || PARALLEL_CONCURRENCY.default, list.length));
  const results = new Array(list.length);
  const pending = list.map((item, index) => ({ index, tab: requiresResearchTab(item) }));
  let activeTabs = 0;
  let failure = null;

  const next = () => {
    if (failure || abortSignal?.aborted || !pending.length) return null;
    // A queued fifth rendered page must not occupy a lane a plain fetch can use.
    const pos = activeTabs < PARALLEL_CONCURRENCY.research_url ? 0 : pending.findIndex(entry => !entry.tab);
    if (pos < 0) return null;
    const [entry] = pending.splice(pos, 1);
    if (entry.tab) activeTabs++;
    return entry;
  };

  const runLane = async () => {
    for (;;) {
      const entry = next();
      if (!entry) return;
      try {
        results[entry.index] = await worker(list[entry.index], entry.index);
      } catch (error) {
        // Drain the active lanes so cancellation can retain every settled receipt.
        failure ||= error;
        return;
      } finally {
        if (entry.tab) activeTabs--;
      }
    }
  };

  await Promise.all(Array.from({ length: cap }, () => runLane()));
  if (abortSignal?.aborted) throw abortErrorFrom(abortSignal);
  if (failure) throw failure;
  return results;
}

export function buildResearchTriageRequest(task, results, capabilities) {
  const entries = [];
  for (let i = 0; i < (results || []).length; i++) {
    const item = results[i];
    if (!item || !['fetch_url', 'research_url'].includes(item.toolName)) continue;
    const res = item.result;
    if (!res || res.success === false || res.denied || res.skipped) continue;
    entries.push({ index: i, toolName: item.toolName, url: item.args?.url || res.url || '', res });
  }
  if (entries.length < 2) return null;

  const maxBytes = Number(capabilities?.maxTextBytes) > 0 ? Number(capabilities.maxTextBytes) : 12_000;
  const perSourceChars = entries.length <= 4 ? 1200 : 700;
  const sourceItems = entries.map(entry => ({
    index: entry.index,
    tool: entry.toolName,
    url: boundedSystemOneText(redactSystemOneText(String(entry.url || '')), 200),
    title: boundedSystemOneText(redactSystemOneText(String(entry.res.title || '')), 160),
    excerpt: boundedSystemOneText(redactSystemOneText(entry.res.text || entry.res.content || entry.res.json
      || (Array.isArray(entry.res.matches) ? entry.res.matches.map(match => match?.text || '').join('\n') : '')), perSourceChars),
  }));

  const questions = {};
  for (const entry of entries) {
    questions[`source_${entry.index}`] = {
      type: 'choice',
      criteria: { ...RESEARCH_TRIAGE_CRITERIA },
      instructions: `Classify source_${entry.index} (${entry.toolName}) for task relevance.`,
    };
  }

  let state = {
    task: wrapSystemOneData(redactSystemOneText(boundedSystemOneText(String(task || ''), 800))),
    sources: wrapSystemOneData(redactSystemOneText(JSON.stringify(sourceItems))),
  };
  if (systemOneStateBytes(state) > maxBytes) {
    const shrunk = sourceItems.map(s => ({ ...s, excerpt: boundedSystemOneText(s.excerpt, 320) }));
    state = {
      task: wrapSystemOneData(redactSystemOneText(boundedSystemOneText(String(task || ''), 400))),
      sources: wrapSystemOneData(redactSystemOneText(JSON.stringify(shrunk))),
    };
  }
  return { state, questions, indices: entries.map(e => e.index) };
}

export function applyResearchTriage(results, answers) {
  if (!Array.isArray(results) || !answers || typeof answers !== 'object') return results;
  return results.map((entry, idx) => {
    const ans = answers[`source_${idx}`];
    if (!ans || typeof ans !== 'object') return entry;
    const choice = String(ans.choice || ans.value || '').trim();
    if (!RESEARCH_TRIAGE_LABELS.includes(choice)) return entry;
    const confidence = typeof ans.confidence === 'number' && Number.isFinite(ans.confidence) ? ans.confidence : null;
    if (entry && typeof entry === 'object' && entry.result && typeof entry.result === 'object') {
      return {
        ...entry,
        result: {
          ...entry.result,
          triage: { verdict: choice, ...(confidence != null ? { confidence } : {}) },
        },
      };
    }
    return entry;
  });
}
