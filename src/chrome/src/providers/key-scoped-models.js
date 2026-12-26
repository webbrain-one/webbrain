import { ADDITIONAL_PROVIDER_DEFAULTS } from './provider-catalog.js';

const NON_TEXT_MODEL_RE =
  /(?:^|[-_./])(audio|realtime|image|tts|transcri(?:be|ption)?|embed(?:ding)?|rerank|video|moderation|dall-e|sora|seedance|whisper)(?:$|[-_./])/i;

const RESPONSES_ENDPOINT_TYPES = new Set(['openai-response', 'responses']);
const CHAT_ENDPOINT_TYPES = new Set(['openai', 'openai-chat-completions', 'chat', 'chat/completions']);

// /models can mix text, image and audio entries. Prefer explicit non-empty route
// metadata; when metadata is omitted or empty ([]), filter to Responses-capable
// text families (numbered GPT, o-series reasoning, and Codex text models).
export function isResponsesModel(row, id) {
  if (!/^[a-z0-9][a-z0-9_.:/-]{0,255}$/i.test(id)) return false;
  if (NON_TEXT_MODEL_RE.test(id)) return false;
  if (Array.isArray(row?.supported_endpoint_types) && row.supported_endpoint_types.length > 0) {
    return row.supported_endpoint_types.some(
      type => typeof type === 'string' && RESPONSES_ENDPOINT_TYPES.has(type.trim().toLowerCase()),
    );
  }
  if (row?.supported_endpoint_types != null && !Array.isArray(row.supported_endpoint_types)) {
    return false;
  }
  const bare = id.slice(id.lastIndexOf('/') + 1);
  return /^(?:gpt-\d|o\d+(?:$|[-_.])|codex(?:$|[-_.]))/i.test(bare) || /(?:^|[-_.])codex(?:$|[-_.])/i.test(bare);
}

function isChatCatalogModel(row, id) {
  if (!/^[a-z0-9][a-z0-9_.:/-]{0,255}$/i.test(id)) return false;
  if (NON_TEXT_MODEL_RE.test(id)) return false;
  if (Array.isArray(row?.supported_endpoint_types) && row.supported_endpoint_types.length > 0) {
    return row.supported_endpoint_types.some(
      type => typeof type === 'string' && CHAT_ENDPOINT_TYPES.has(type.trim().toLowerCase()),
    );
  }
  return row?.supported_endpoint_types == null || Array.isArray(row.supported_endpoint_types);
}

export async function listKeyScopedCatalogModels(
  definitionId,
  { apiKey, baseUrl } = {},
  { defaultBaseUrl, label, apiFormat, signal } = {},
) {
  const defaults = ADDITIONAL_PROVIDER_DEFAULTS[definitionId] || {};
  const providerLabel = label || defaults.label || definitionId || 'Provider';
  const expectedBase = String(defaultBaseUrl || defaults.baseUrl || '').replace(/\/+$/, '');
  const format = apiFormat || defaults.apiFormat || 'responses';

  const key = String(apiKey || '').trim();
  if (!key) return { ok: false, error: `${providerLabel} API key is required.` };

  const normalizedBase = String(baseUrl || '').trim().replace(/\/+$/, '') || expectedBase;
  if (expectedBase && normalizedBase !== expectedBase) {
    return {
      ok: false,
      error: `Use the ${providerLabel} API base URL to load models or enter a model ID manually.`,
    };
  }
  if (signal?.aborted) {
    return { ok: false, aborted: true, error: `${providerLabel} model request was cancelled.` };
  }

  const timeoutSignal = AbortSignal.timeout(15000);
  const fetchSignal = signal ? AbortSignal.any([timeoutSignal, signal]) : timeoutSignal;

  try {
    const res = await fetch(`${normalizedBase}/models`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${key}` },
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
      signal: fetchSignal,
    });
    if (!res.ok) {
      const hint = res.status === 401 || res.status === 403 ? ' Check your API key and group.' : '';
      return { ok: false, error: `${providerLabel} model list returned HTTP ${res.status}.${hint}` };
    }
    const payload = await res.json();
    if (payload?.error || !Array.isArray(payload?.data)) {
      return { ok: false, error: `Invalid ${providerLabel} model list.` };
    }
    const accept = format === 'responses' ? isResponsesModel : isChatCatalogModel;
    const models = new Set();
    for (const row of payload.data) {
      if (typeof row?.id !== 'string') continue;
      const id = row.id.trim();
      if (accept(row, id)) models.add(id);
    }
    if (!models.size) {
      const protoLabel = format === 'responses' ? 'Responses ' : '';
      return {
        ok: false,
        error: `No ${protoLabel}models found. Check your ${providerLabel} group or enter a model ID manually.`,
      };
    }
    return { ok: true, models: [...models] };
  } catch (err) {
    if (signal?.aborted || err?.name === 'AbortError') {
      return { ok: false, aborted: true, error: `${providerLabel} settings changed. Load models again.` };
    }
    // Do not echo response bodies, URLs or credentials in Settings.
    return { ok: false, error: `Could not load the ${providerLabel} model list.` };
  }
}
