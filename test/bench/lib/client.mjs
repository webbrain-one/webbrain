// OpenAI-compatible multimodal API client with retry, usage tracking,
// and structured + fallback tool-call parsing.

import { extractToolCallFromContent } from '../../llm/lib/content-tool-call-parser.mjs';

export function resolveEndpoint({ base, url } = {}) {
  if (url) return String(url).trim();
  const clean = String(base || 'http://127.0.0.1:8080').trim().replace(/\/+$/, '');
  return clean.endsWith('/v1') ? `${clean}/chat/completions` : `${clean}/v1/chat/completions`;
}

export function parseToolCalls(message) {
  if (!message) return [];
  if (Array.isArray(message.tool_calls) && message.tool_calls.length > 0) {
    return message.tool_calls.map((tc, index) => {
      let args = {};
      let parseError = null;
      const raw = tc?.function?.arguments;
      if (typeof raw === 'string') {
        try {
          args = raw.trim() ? JSON.parse(raw) : {};
        } catch (err) {
          parseError = String(err.message || err);
        }
      } else if (raw && typeof raw === 'object') {
        args = raw;
      }
      return {
        id: tc.id || `call_${index + 1}`,
        name: tc?.function?.name || '',
        args,
        rawArguments: raw,
        parseError,
        source: 'tool_calls',
      };
    });
  }
  const fallback = extractToolCallFromContent(message.content || '');
  if (fallback?.name) {
    return [{
      id: 'call_fallback_1',
      name: fallback.name,
      args: fallback.args || {},
      rawArguments: fallback.raw || '',
      parseError: fallback.parseError || null,
      source: fallback.source || 'content_fallback',
    }];
  }
  return [];
}

export async function callChatCompletion({
  endpoint,
  apiKey = '',
  model = '',
  messages,
  tools = null,
  temperature = 0,
  topP = null,
  topK = null,
  maxTokens = 4096,
  reasoningEffort = null,
  enableThinking = null,
  cachePrompt = null,
  timeoutMs = 120000,
  retryStatuses = [429, 500, 502, 503],
  retryMax = 2,
  retryDelayMs = 3000,
  extraBody = null,
} = {}) {
  const body = {
    ...(model ? { model } : {}),
    messages,
    ...(Array.isArray(tools) && tools.length ? { tools } : {}),
    temperature,
    ...(topP != null ? { top_p: topP } : {}),
    ...(topK != null ? { top_k: topK } : {}),
    max_tokens: maxTokens,
    ...(reasoningEffort ? { reasoning: { effort: reasoningEffort } } : {}),
    ...(enableThinking !== null ? { chat_template_kwargs: { enable_thinking: enableThinking } } : {}),
    ...(cachePrompt !== null ? { cache_prompt: cachePrompt } : {}),
    ...(extraBody && typeof extraBody === 'object' ? extraBody : {}),
  };

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  let attempts = 0;
  let lastError = null;
  let timedOut = false;
  const retrySet = new Set(retryStatuses);

  while (attempts <= retryMax) {
    attempts += 1;
    const startedAt = Date.now();
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: timeoutMs > 0 ? AbortSignal.timeout(timeoutMs) : undefined,
      });
      const rawText = await resp.text();
      const latencyMs = Date.now() - startedAt;
      if (!resp.ok) {
        if (retrySet.has(resp.status) && attempts <= retryMax) {
          await new Promise(r => setTimeout(r, retryDelayMs * attempts));
          continue;
        }
        return {
          ok: false,
          status: resp.status,
          error: `HTTP ${resp.status}: ${rawText.slice(0, 400)}`,
          latencyMs,
          attempts,
          request: body,
          response: null,
          toolCalls: [],
          content: '',
          usage: null,
        };
      }
      const data = JSON.parse(rawText);
      const choice = data?.choices?.[0];
      const msg = choice?.message || {};
      const toolCalls = parseToolCalls(msg);
      return {
        ok: true,
        status: resp.status,
        error: data?.error ? JSON.stringify(data.error) : null,
        latencyMs,
        attempts,
        request: body,
        response: data,
        toolCalls,
        firstToolCall: toolCalls[0] || null,
        content: msg.content || '',
        reasoning: msg.reasoning || msg.reasoning_content || '',
        finishReason: choice?.finish_reason || null,
        usage: data?.usage || null,
      };
    } catch (err) {
      lastError = String(err?.message || err);
      timedOut = err?.name === 'TimeoutError';
      if (attempts <= retryMax) {
        await new Promise(r => setTimeout(r, retryDelayMs * attempts));
        continue;
      }
    }
  }

  return {
    ok: false,
    status: 0,
    error: lastError || 'request_failed',
    timedOut,
    latencyMs: 0,
    attempts,
    request: body,
    response: null,
    toolCalls: [],
    firstToolCall: null,
    content: '',
    usage: null,
  };
}
