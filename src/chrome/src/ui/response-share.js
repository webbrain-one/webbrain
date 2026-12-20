import { t } from './i18n.js';
import { sanitizeTraceExport } from '../agent/trace-export.js';
import { projectTraceEventData } from '../trace/privacy.js';

export const SHARE_API_ENDPOINT = 'https://api.webbrain.one/v1/shares';

const MAX_SCREENSHOT_BYTES = 1_800_000;
const MAX_SCREENSHOT_DIMENSION = 1440;
const MAX_TRACE_STEPS = 80;
const MAX_PROMPT_CHARS = 8000;
const MAX_RESPONSE_CHARS = 100000;

/**
 * Link-only share destinations. Every outlet pastes ONLY the generated share
 * URL and never auto-posts or injects prewritten marketing/summary text.
 */
export const RESPONSE_SHARE_DESTINATIONS = Object.freeze([
  { id: 'copy', labelKey: 'sp.share.dest.copy', buildUrl: null },
  { id: 'gmail', label: 'Gmail', buildUrl: (url) => `https://mail.google.com/mail/?view=cm&fs=1&body=${encodeURIComponent(url)}` },
  { id: 'reddit', label: 'Reddit', buildUrl: (url) => `https://www.reddit.com/submit?url=${encodeURIComponent(url)}` },
  { id: 'x', label: 'X', buildUrl: (url) => `https://x.com/intent/tweet?url=${encodeURIComponent(url)}` },
  { id: 'bluesky', label: 'Bluesky', buildUrl: (url) => `https://bsky.app/intent/compose?text=${encodeURIComponent(url)}` },
  { id: 'linkedin', label: 'LinkedIn', buildUrl: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  { id: 'whatsapp', label: 'WhatsApp', buildUrl: (url) => `https://wa.me/?text=${encodeURIComponent(url)}` },
  { id: 'email', labelKey: 'sp.share.dest.email', buildUrl: (url) => `mailto:?body=${encodeURIComponent(url)}` },
]);

export function buildDestinationShareUrl(destinationId, shareUrl) {
  const clean = sanitizeHttpUrl(shareUrl);
  if (!clean) return null;
  const dest = RESPONSE_SHARE_DESTINATIONS.find((entry) => entry.id === destinationId);
  if (!dest || typeof dest.buildUrl !== 'function') return null;
  return dest.buildUrl(clean);
}

export function sanitizeHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    parsed.username = '';
    parsed.password = '';
    return parsed.toString();
  } catch {
    return null;
  }
}

function cleanText(value, maxChars = MAX_RESPONSE_CHARS) {
  const text = String(value == null ? '' : value).replace(/\r\n?/g, '\n').trim();
  if (!text) return '';
  return text.length > maxChars ? text.slice(0, maxChars) : text;
}

function summarizeTraceStep(event) {
  if (!event || typeof event !== 'object') return null;
  const kind = String(event.kind || '').trim();
  const rawData = event.data && typeof event.data === 'object' && !Array.isArray(event.data) ? event.data : {};
  const data = projectTraceEventData(kind, rawData);
  if (kind === 'tool' || kind === 'tool_call' || kind === 'tool_result') {
    const tool = String(data.tool || data.name || rawData.tool || rawData.name || '').trim();
    // Default metadata-only traces already projected raw tool results into
    // resultStatus/resultErrorCode; re-projecting without rawData.result turns
    // resultStatus into 'unknown' and drops resultErrorCode.
    const rawResultAbsent = rawData.result === undefined;
    const preservedStatus = rawResultAbsent && typeof rawData.resultStatus === 'string' && rawData.resultStatus.trim()
      ? rawData.resultStatus.trim()
      : '';
    const projectedStatus = typeof data.resultStatus === 'string' && data.resultStatus.trim()
      ? data.resultStatus.trim()
      : (typeof data.status === 'string' && data.status.trim() ? data.status.trim() : '');
    const rawErrorCode = rawData.resultErrorCode || rawData.errorCode;
    const errorCode = rawResultAbsent && typeof rawErrorCode === 'string' && rawErrorCode.trim()
      ? rawErrorCode.trim()
      : String(data.resultErrorCode || data.errorCode || '').trim();
    const status = preservedStatus || projectedStatus || (errorCode ? 'error' : 'ok');
    const summaryParts = [];
    if (errorCode) summaryParts.push(errorCode);
    const latencyMs = Number(data.latencyMs ?? rawData.latencyMs);
    if (Number.isFinite(latencyMs) && latencyMs > 0) {
      summaryParts.push(`${Math.round(latencyMs)} ms`);
    }
    return {
      seq: Number(event.seq) || 0,
      ts: Number(event.ts) || 0,
      kind: 'tool',
      label: tool || 'Tool call',
      tool: tool || undefined,
      status,
      summary: summaryParts.filter(Boolean).join(' · ').slice(0, 240) || undefined,
    };
  }
  if (kind === 'error') {
    const code = String(data.code || rawData.errorCode || rawData.code || '').trim();
    return {
      seq: Number(event.seq) || 0,
      ts: Number(event.ts) || 0,
      kind: 'error',
      label: 'Error',
      status: 'error',
      summary: (code || 'Run error').slice(0, 240),
    };
  }
  if (kind === 'plan' || kind === 'decision' || kind === 'clarify') {
    return {
      seq: Number(event.seq) || 0,
      ts: Number(event.ts) || 0,
      kind,
      label: kind.charAt(0).toUpperCase() + kind.slice(1),
      status: String(data.status || 'ok'),
      summary: typeof data.reason === 'string' ? data.reason.slice(0, 240) : undefined,
    };
  }
  return null;
}

/**
 * Builds a compact, sanitized trace object suitable for server-side shared
 * page rendering, combining recorded trace store data with DOM step fallback.
 */
export function buildShareTraceSummary({ run = null, events = [], domSteps = [] } = {}) {
  let steps = [];
  if (Array.isArray(events) && events.length > 0) {
    // Project safe metadata before export sanitization so keys like result.code
    // are read as resultErrorCode instead of being masked as generic "code"
    // fields, while raw args/results never enter the shared payload.
    steps = events
      .map(summarizeTraceStep)
      .filter(Boolean)
      .slice(0, MAX_TRACE_STEPS);
  }

  if (steps.length === 0 && Array.isArray(domSteps) && domSteps.length > 0) {
    steps = domSteps.slice(0, MAX_TRACE_STEPS).map((step, index) => ({
      seq: index + 1,
      kind: step.tool ? 'tool' : 'step',
      label: cleanText(step.label || step.text || 'Step', 180) || 'Step',
      ...(step.tool ? { tool: cleanText(step.tool, 80) } : {}),
      status: cleanText(step.status || 'done', 40) || 'done',
      ...(step.summary ? { summary: cleanText(step.summary, 240) } : {}),
    }));
  }

  if (steps.length > 0 || run) {
    const sanitized = sanitizeTraceExport({ runs: [{ run: run || {}, events: steps }] }, { allRuns: true });
    run = sanitized?.runs?.[0]?.run || run;
    steps = sanitized?.runs?.[0]?.events || steps;
  }

  if (!run && steps.length === 0) return null;

  const summary = {
    ...(run?.runId ? { runId: String(run.runId).slice(0, 80) } : {}),
    ...(run?.mode ? { mode: String(run.mode).slice(0, 24) } : {}),
    ...(run?.model ? { model: String(run.model).slice(0, 120) } : {}),
    ...(run?.status ? { status: String(run.status).slice(0, 40) } : {}),
    ...(Number.isFinite(Number(run?.durationMs)) && Number(run.durationMs) > 0 ? { durationMs: Math.round(Number(run.durationMs)) } : {}),
    ...(Number.isFinite(Number(run?.stepCount)) && Number(run.stepCount) > 0 ? { stepCount: Math.round(Number(run.stepCount)) } : {}),
    ...(Number.isFinite(Number(run?.toolCallCount)) && Number(run.toolCallCount) > 0 ? { toolCallCount: Math.round(Number(run.toolCallCount)) } : {}),
    steps,
  };

  if (steps.length === 0 && !summary.runId) return null;
  return summary;
}

export function extractDomProgressSteps(assistantEl) {
  if (!assistantEl) return [];
  const compactItems = assistantEl.querySelectorAll('.step-item');
  const out = [];
  if (compactItems.length > 0) {
    for (const item of compactItems) {
      const tool = cleanText(item.dataset?.tool || '', 80);
      const label = cleanText(item.querySelector('.step-label')?.textContent || tool || '', 180);
      if (!label) continue;
      const failed = Boolean(item.querySelector('.step-icon.fail'))
        || item.dataset?.rejectedCompletion === 'true'
        || item.dataset?.doneLabelKey === 'sp.tool.done.failed'
        || item.classList.contains('error')
        || item.classList.contains('failed');
      const status = failed
        ? 'error'
        : (item.querySelector('.step-icon.check') || item.classList.contains('done') ? 'done' : 'ok');
      out.push({ label, ...(tool ? { tool } : {}), status });
      if (out.length >= MAX_TRACE_STEPS) break;
    }
    return out;
  }

  const verboseItems = assistantEl.querySelectorAll('.tool-call');
  for (const item of verboseItems) {
    const tool = cleanText(item.dataset?.toolName || '', 80);
    const label = cleanText(item.querySelector('.tool-call-name')?.textContent || tool || '', 180);
    if (!label) continue;
    const failed = item.dataset?.rejectedCompletion === 'true'
      || Boolean(item.querySelector('.tool-result.error, .tool-result.failed'));
    out.push({ label, ...(tool ? { tool } : {}), status: failed ? 'error' : 'done' });
    if (out.length >= MAX_TRACE_STEPS) break;
  }
  return out;
}

export function extractPrecedingUserPrompt(assistantEl) {
  let prev = assistantEl?.previousElementSibling || null;
  while (prev) {
    if (prev.matches?.('.message.user')) {
      const textEl = prev.querySelector('.message-text') || prev.querySelector('.message-content');
      return cleanText(textEl?.innerText || textEl?.textContent || '', MAX_PROMPT_CHARS);
    }
    if (prev.matches?.('.message.assistant')) break;
    prev = prev.previousElementSibling;
  }
  return '';
}

function dataUrlByteLength(dataUrl) {
  const comma = String(dataUrl || '').indexOf(',');
  if (comma < 0) return 0;
  const b64 = dataUrl.slice(comma + 1).replace(/\s+/g, '');
  return Math.floor((b64.length * 3) / 4);
}

/**
 * Downscales/re-encodes oversized screenshots so they stay safely under
 * webbrain-cloud's 2 MiB screenshot cap while remaining crisp.
 */
export async function prepareShareScreenshot(dataUrl) {
  if (typeof dataUrl !== 'string' || !/^data:image\/(?:png|jpeg|webp);base64,/i.test(dataUrl)) {
    return null;
  }
  if (dataUrlByteLength(dataUrl) <= MAX_SCREENSHOT_BYTES) {
    return dataUrl;
  }
  if (typeof Image !== 'function' || typeof document === 'undefined') {
    return null;
  }
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('decode failed'));
      el.src = dataUrl;
    });
    const scale = Math.min(1, MAX_SCREENSHOT_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, width, height);
    for (const quality of [0.85, 0.72, 0.58]) {
      const candidate = canvas.toDataURL('image/jpeg', quality);
      if (dataUrlByteLength(candidate) <= MAX_SCREENSHOT_BYTES) return candidate;
    }
    return null;
  } catch {
    return null;
  }
}

export async function createSharePage(payload, {
  endpoint = SHARE_API_ENDPOINT,
  deviceId = '',
  fetchImpl = globalThis.fetch,
  signal = undefined,
} = {}) {
  if (typeof fetchImpl !== 'function') throw new Error('Fetch unavailable.');
  const headers = {
    'Content-Type': 'application/json',
    'X-WebBrain-Client': 'extension',
  };
  if (deviceId) headers['X-WebBrain-Device-Id'] = deviceId;
  const timeoutSignal = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(20000) : undefined;
  const effectiveSignal = signal && timeoutSignal && typeof AbortSignal?.any === 'function'
    ? AbortSignal.any([signal, timeoutSignal])
    : (signal || timeoutSignal);
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    credentials: 'omit',
    cache: 'no-store',
    headers,
    body: JSON.stringify(payload),
    signal: effectiveSignal,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.url) {
    throw new Error(data?.error?.message || t('sp.share.error_create'));
  }
  return data;
}

export async function deleteSharePage(id, deleteToken, {
  endpoint = SHARE_API_ENDPOINT,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!id || !deleteToken || typeof fetchImpl !== 'function') return false;
  const response = await fetchImpl(`${endpoint.replace(/\/$/, '')}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'omit',
    cache: 'no-store',
    headers: { 'X-WebBrain-Share-Delete-Token': deleteToken },
    signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(15000) : undefined,
  });
  return response.ok;
}

function el(tag, text = '', cls = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function btn(text, onClick, cls = '') {
  const node = el('button', text, cls);
  node.type = 'button';
  if (onClick) node.addEventListener('click', onClick);
  return node;
}

export function installResponseShare(host) {
  const api = globalThis.browser || globalThis.chrome;
  const dialog = el('dialog', '', 'rs-dialog');
  dialog.id = 'response-share';
  const titleEl = el('h2', '', 'rs-title');
  titleEl.id = 'response-share-title';
  dialog.setAttribute('aria-labelledby', titleEl.id);
  const closeBtn = btn('×', () => closeDialog(), 'rs-close');
  const top = el('div', '', 'rs-top');
  top.append(titleEl, closeBtn);
  const body = el('div', '', 'rs-body');
  dialog.append(top, body);
  document.body.appendChild(dialog);

  // Floating "Share" pill shown alongside #selection-ask-action when part of an assistant response is selected.
  const selectionShareBtn = el('button', '', 'selection-share-action hidden');
  selectionShareBtn.id = 'selection-share-action';
  selectionShareBtn.type = 'button';
  document.body.appendChild(selectionShareBtn);

  let activeSelection = null;
  let openSeq = 0;
  let activeCreateAbort = null;

  function applySelectionShareLabel() {
    const label = t('sp.share.selection');
    selectionShareBtn.textContent = label;
    selectionShareBtn.title = label;
    selectionShareBtn.setAttribute('aria-label', label);
  }

  function hideSelection() {
    activeSelection = null;
    selectionShareBtn.classList.add('hidden');
  }

  function syncSelection(selection, askActionEl) {
    if (!selection?.text || !selection?.assistantEl) {
      hideSelection();
      return;
    }
    activeSelection = {
      text: selection.text,
      assistantEl: selection.assistantEl,
    };
    applySelectionShareLabel();
    selectionShareBtn.classList.remove('hidden');
    const zoom = typeof host.uiScaleZoom === 'function' ? host.uiScaleZoom() : 1;
    const vw = window.innerWidth;
    const askRect = askActionEl?.getBoundingClientRect?.();
    const shareRect = selectionShareBtn.getBoundingClientRect();
    const shareWidth = shareRect.width || 72;
    if (askRect && (askRect.width || askRect.height)) {
      const gap = 6;
      const rightLeft = askRect.right + gap;
      const left = rightLeft + shareWidth <= vw - 8
        ? rightLeft
        : Math.max(8, askRect.left - shareWidth - gap);
      selectionShareBtn.style.left = `${left / zoom}px`;
      selectionShareBtn.style.top = `${askRect.top / zoom}px`;
    } else if (askActionEl) {
      selectionShareBtn.style.left = askActionEl.style.left;
      selectionShareBtn.style.top = askActionEl.style.top;
    }
  }

  selectionShareBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
  });
  selectionShareBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation();
  });
  selectionShareBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const captured = activeSelection;
    host.dismissSelection?.();
    hideSelection();
    if (captured?.assistantEl && captured?.text) {
      void openDialog(captured.assistantEl, { selectedText: captured.text });
    }
  });

  function closeDialog() {
    openSeq++;
    activeCreateAbort?.abort();
    activeCreateAbort = null;
    if (dialog.open) dialog.close();
    body.replaceChildren();
  }

  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const { left, right, top: tEdge, bottom } = dialog.getBoundingClientRect();
    if (e.clientX < left || e.clientX > right || e.clientY < tEdge || e.clientY > bottom) closeDialog();
  });
  dialog.addEventListener('cancel', () => {
    openSeq++;
    activeCreateAbort?.abort();
    activeCreateAbort = null;
  });
  dialog.addEventListener('close', () => {
    // HTMLDialogElement.close() queues the 'close' event asynchronously; if
    // the dialog was reopened before that task ran, leave the new session intact.
    if (dialog.open) return;
    openSeq++;
    activeCreateAbort?.abort();
    activeCreateAbort = null;
    body.replaceChildren();
  });

  const messagesEl = document.getElementById('messages');
  if (messagesEl) {
    messagesEl.addEventListener('click', (e) => {
      const trigger = e.target?.closest?.('.msg-share-btn');
      if (!trigger) return;
      e.stopPropagation();
      const assistantEl = trigger.closest('.message.assistant');
      if (!assistantEl) return;
      const liveSelected = host.selectedTextForAssistant?.(assistantEl) || '';
      void openDialog(assistantEl, { selectedText: liveSelected });
    });
  }

  async function openUrlInNewTab(url) {
    if (typeof host.openUrl === 'function') {
      await host.openUrl(url);
      return;
    }
    if (api?.tabs?.create) {
      await api.tabs.create({ url });
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function openDialog(assistantEl, { selectedText = '' } = {}) {
    const fullText = cleanText(host.getMessageText?.(assistantEl) || '');
    const initialExcerpt = cleanText(selectedText);
    if (!fullText && !initialExcerpt) return;

    const seq = ++openSeq;
    activeCreateAbort?.abort();
    activeCreateAbort = null;

    const promptText = extractPrecedingUserPrompt(assistantEl);
    const runId = String(assistantEl?.dataset?.runId || '').trim();
    const domSteps = extractDomProgressSteps(assistantEl);
    const tabId = host.tab?.();
    const domModel = cleanText(
      (typeof host.model === 'function' ? host.model(assistantEl) : '') || assistantEl?.dataset?.model || '',
      120,
    );
    const rawDomMode = cleanText(
      (typeof host.mode === 'function' ? host.mode(assistantEl) : '') || assistantEl?.dataset?.runMode || '',
      24,
    ).toLowerCase();
    const domMode = ['ask', 'act', 'dev'].includes(rawDomMode) ? rawDomMode : '';

    titleEl.textContent = t('sp.share.dialog.title');
    closeBtn.setAttribute('aria-label', t('sp.page.close'));
    body.replaceChildren();

    const state = {
      scope: initialExcerpt ? 'excerpt' : 'full',
      fullText,
      excerptText: initialExcerpt || fullText,
      sourceUrl: null,
      sourceTitle: '',
      model: domModel,
      mode: domMode,
      trace: domSteps.length ? buildShareTraceSummary({ domSteps }) : null,
      screenshot: null,
      screenshotReady: false,
      screenshotError: '',
      includePage: false,
      includePrompt: Boolean(promptText),
      includeTrace: domSteps.length > 0,
      includeScreenshot: false,
      creating: false,
    };

    // Scope switcher (Whole response vs Selected part)
    const scopeBar = el('div', '', 'rs-scope');
    const fullScopeBtn = btn(t('sp.share.scope.full'), () => setScope('full'), 'rs-scope-btn');
    const partScopeBtn = btn(t('sp.share.scope.part'), () => setScope('excerpt'), 'rs-scope-btn');
    scopeBar.append(fullScopeBtn, partScopeBtn);

    const previewWrap = el('div', '', 'rs-preview-wrap');
    const previewLabel = el('label', t('sp.share.preview.label'), 'rs-field-label');
    const excerptInput = el('textarea', '', 'rs-excerpt');
    excerptInput.rows = 5;
    excerptInput.setAttribute('aria-label', t('sp.share.preview.label'));
    excerptInput.addEventListener('input', () => {
      state.excerptText = excerptInput.value;
      updateCreateButton();
    });
    const fullPreview = el('pre', state.fullText, 'rs-full-preview');
    previewWrap.append(previewLabel, fullPreview, excerptInput);

    // Checkboxes for page, prompt, trace, screenshot
    const optionsWrap = el('div', '', 'rs-options');

    function makeOptionRow(id, labelText, onToggle) {
      const row = el('label', '', 'rs-option');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = id;
      input.addEventListener('change', () => onToggle(input.checked));
      const textWrap = el('span', '', 'rs-option-text');
      const main = el('strong', labelText);
      const sub = el('small', '');
      textWrap.append(main, sub);
      row.append(input, textWrap);
      return { row, input, main, sub };
    }

    const userToggled = { page: false, prompt: false, trace: false, screenshot: false };

    const pageOpt = makeOptionRow('rs-opt-page', t('sp.share.include.page'), (v) => {
      userToggled.page = true;
      state.includePage = v;
    });
    pageOpt.input.disabled = true;
    pageOpt.sub.textContent = t('sp.share.loading');

    const promptOpt = makeOptionRow('rs-opt-prompt', t('sp.share.include.prompt'), (v) => {
      userToggled.prompt = true;
      state.includePrompt = v;
    });
    promptOpt.input.checked = state.includePrompt;
    promptOpt.input.disabled = !promptText;
    promptOpt.sub.textContent = promptText ? promptText.slice(0, 80) + (promptText.length > 80 ? '…' : '') : t('sp.share.unavailable');

    const traceOpt = makeOptionRow('rs-opt-trace', t('sp.share.include.trace'), (v) => {
      userToggled.trace = true;
      state.includeTrace = v;
    });
    traceOpt.input.checked = state.includeTrace;
    traceOpt.sub.textContent = state.trace ? t('sp.share.trace_steps', { count: state.trace.steps.length }) : t('sp.share.loading');

    const shotOpt = makeOptionRow('rs-opt-screenshot', t('sp.share.include.screenshot'), (v) => {
      userToggled.screenshot = true;
      state.includeScreenshot = v;
      shotPreview.hidden = !v || !state.screenshot;
    });
    shotOpt.input.disabled = true;
    shotOpt.sub.textContent = t('sp.share.loading');
    const shotPreview = el('img', '', 'rs-shot-preview');
    shotPreview.alt = t('sp.share.include.screenshot');
    shotPreview.hidden = true;

    optionsWrap.append(pageOpt.row, promptOpt.row, traceOpt.row, shotOpt.row, shotPreview);

    const privacyNote = el('p', t('sp.share.privacy_note'), 'rs-note');
    const errorNote = el('p', '', 'rs-error');
    errorNote.setAttribute('role', 'alert');
    errorNote.hidden = true;

    const createBtn = btn(t('sp.share.create'), () => void handleCreate(), 'rs-primary');
    const actionsRow = el('div', '', 'rs-actions');
    actionsRow.append(createBtn);

    body.append(scopeBar, previewWrap, optionsWrap, privacyNote, errorNote, actionsRow);

    function setScope(next) {
      state.scope = next;
      const isPart = next === 'excerpt';
      fullScopeBtn.setAttribute('aria-pressed', String(!isPart));
      partScopeBtn.setAttribute('aria-pressed', String(isPart));
      fullScopeBtn.classList.toggle('active', !isPart);
      partScopeBtn.classList.toggle('active', isPart);
      fullPreview.hidden = isPart;
      excerptInput.hidden = !isPart;
      if (isPart) {
        excerptInput.value = state.excerptText;
      }
      updateCreateButton();
    }

    function activeResponseText() {
      return cleanText(state.scope === 'excerpt' ? state.excerptText : state.fullText, MAX_RESPONSE_CHARS);
    }

    function updateCreateButton() {
      createBtn.disabled = state.creating || !activeResponseText();
    }

    setScope(state.scope);
    if (!dialog.open) dialog.showModal();
    closeBtn.focus();

    // Load tab metadata, trace, and screenshot concurrently while user reviews options.
    const tabTask = (async () => {
      try {
        const tab = tabId != null && host.getTab ? await host.getTab(tabId) : (tabId != null && api?.tabs?.get ? await api.tabs.get(tabId) : null);
        if (seq !== openSeq || !dialog.open || state.creating) return;
        const cleanUrl = sanitizeHttpUrl(tab?.url || '');
        if (cleanUrl) {
          state.sourceUrl = cleanUrl;
          state.sourceTitle = cleanText(tab?.title || '', 300);
          pageOpt.input.disabled = false;
          if (!userToggled.page) {
            state.includePage = true;
            pageOpt.input.checked = true;
          }
          pageOpt.sub.textContent = state.sourceTitle || cleanUrl;
        } else {
          pageOpt.input.disabled = true;
          pageOpt.input.checked = false;
          state.includePage = false;
          pageOpt.sub.textContent = t('sp.share.unavailable');
        }
      } catch {
        if (seq !== openSeq || !dialog.open || state.creating) return;
        pageOpt.input.disabled = true;
        pageOpt.sub.textContent = t('sp.share.unavailable');
      }
    })();

    const traceTask = (async () => {
      try {
        const loaded = runId && typeof host.readTrace === 'function' ? await host.readTrace(tabId, runId) : null;
        if (seq !== openSeq || !dialog.open || state.creating) return;
        const summary = loaded ? buildShareTraceSummary({ ...loaded, domSteps }) : state.trace;
        if (summary) {
          state.trace = summary;
          if (summary.model) {
            state.model = cleanText(summary.model, 120);
          }
          const runMode = cleanText(summary.mode || '', 24).toLowerCase();
          if (['ask', 'act', 'dev'].includes(runMode)) {
            state.mode = runMode;
          }
          traceOpt.input.disabled = false;
          if (!userToggled.trace) {
            state.includeTrace = true;
            traceOpt.input.checked = true;
          }
          const count = summary.steps?.length || 0;
          traceOpt.sub.textContent = count > 0
            ? t('sp.share.trace_steps', { count })
            : (summary.status || t('sp.share.trace_ready'));
        } else {
          traceOpt.input.disabled = true;
          traceOpt.input.checked = false;
          state.includeTrace = false;
          traceOpt.sub.textContent = t('sp.share.unavailable');
        }
      } catch {
        if (seq !== openSeq || !dialog.open || state.creating) return;
        if (!state.trace) {
          traceOpt.input.disabled = true;
          traceOpt.input.checked = false;
          traceOpt.sub.textContent = t('sp.share.unavailable');
        }
      }
    })();

    const shotTask = (async () => {
      try {
        const rawShot = typeof host.captureScreenshot === 'function' && tabId != null
          ? await host.captureScreenshot(tabId)
          : null;
        if (seq !== openSeq || !dialog.open || state.creating) return;
        const prepared = rawShot ? await prepareShareScreenshot(rawShot) : null;
        if (seq !== openSeq || !dialog.open || state.creating) return;
        if (prepared) {
          state.screenshot = prepared;
          state.screenshotReady = true;
          shotOpt.input.disabled = false;
          if (!userToggled.screenshot) {
            state.includeScreenshot = true;
            shotOpt.input.checked = true;
          }
          shotOpt.sub.textContent = t('sp.share.screenshot_ready');
          shotPreview.src = prepared;
          shotPreview.hidden = !state.includeScreenshot;
        } else {
          shotOpt.input.disabled = true;
          shotOpt.input.checked = false;
          state.includeScreenshot = false;
          shotOpt.sub.textContent = t('sp.share.unavailable');
        }
      } catch {
        if (seq !== openSeq || !dialog.open || state.creating) return;
        shotOpt.input.disabled = true;
        shotOpt.input.checked = false;
        shotOpt.sub.textContent = t('sp.share.unavailable');
      }
    })();

    void Promise.allSettled([tabTask, traceTask, shotTask]);

    async function handleCreate() {
      const responseText = activeResponseText();
      if (!responseText || state.creating) return;
      // Snapshot the exact user-reviewed options synchronously before any await
      // so background loaders cannot include unreviewed media or metadata.
      const payload = {
        scope: state.scope,
        response_text: responseText,
        ...(state.includePage && state.sourceTitle ? { title: state.sourceTitle.slice(0, 200) } : {}),
        ...(state.includePrompt && promptText ? { prompt: promptText } : {}),
        ...(state.includePage && state.sourceUrl ? { source_url: state.sourceUrl } : {}),
        ...(state.includePage && state.sourceTitle ? { source_title: state.sourceTitle } : {}),
        ...(state.model ? { model: state.model } : {}),
        ...(state.mode && ['ask', 'act', 'dev'].includes(state.mode) ? { mode: state.mode } : {}),
        ...(state.includeTrace && state.trace ? { trace: state.trace } : {}),
        ...(state.includeScreenshot && state.screenshot ? { screenshot: state.screenshot } : {}),
      };
      state.creating = true;
      errorNote.hidden = true;
      createBtn.disabled = true;
      createBtn.textContent = t('sp.share.creating');
      const abortController = typeof AbortController === 'function' ? new AbortController() : null;
      activeCreateAbort = abortController;
      try {
        const deviceId = typeof host.deviceId === 'function' ? await host.deviceId().catch(() => '') : '';
        if (seq !== openSeq || !dialog.open) return;
        const created = await createSharePage(payload, {
          endpoint: host.endpoint || SHARE_API_ENDPOINT,
          deviceId,
          fetchImpl: host.fetchImpl || globalThis.fetch,
          signal: abortController?.signal,
        });
        if (seq !== openSeq || !dialog.open) return;
        renderShareDestinations(created);
      } catch (err) {
        if (seq !== openSeq || !dialog.open) return;
        state.creating = false;
        createBtn.textContent = t('sp.share.create');
        updateCreateButton();
        errorNote.textContent = err?.message || t('sp.share.error_create');
        errorNote.hidden = false;
      } finally {
        if (activeCreateAbort === abortController) activeCreateAbort = null;
      }
    }

    function renderShareDestinations(created) {
      const shareUrl = String(created.url || '');
      body.replaceChildren();

      const readyNote = el('p', t('sp.share.ready_note'), 'rs-note');
      const linkRow = el('div', '', 'rs-link-row');
      const urlInput = document.createElement('input');
      urlInput.type = 'text';
      urlInput.readOnly = true;
      urlInput.value = shareUrl;
      urlInput.className = 'rs-url-input';
      urlInput.setAttribute('aria-label', t('sp.share.link_label'));
      urlInput.addEventListener('focus', () => urlInput.select());

      const copyTopBtn = btn(t('sp.share.dest.copy'), async () => {
        try {
          await navigator.clipboard.writeText(shareUrl);
          copyTopBtn.textContent = t('sp.copied');
          setTimeout(() => { copyTopBtn.textContent = t('sp.share.dest.copy'); }, 1500);
        } catch {
          host.toast?.(t('sp.page.copyFail'));
        }
      }, 'rs-primary');
      linkRow.append(urlInput, copyTopBtn);

      const destLabel = el('div', t('sp.share.choose_outlet'), 'rs-field-label');
      const destGrid = el('div', '', 'rs-dest-grid');

      for (const dest of RESPONSE_SHARE_DESTINATIONS) {
        const label = dest.labelKey ? t(dest.labelKey) : dest.label;
        const destBtn = btn(label, async () => {
          if (dest.id === 'copy') {
            try {
              await navigator.clipboard.writeText(shareUrl);
              destBtn.textContent = t('sp.copied');
              setTimeout(() => { destBtn.textContent = label; }, 1500);
            } catch {
              host.toast?.(t('sp.page.copyFail'));
            }
            return;
          }
          const targetUrl = buildDestinationShareUrl(dest.id, shareUrl);
          if (targetUrl) await openUrlInNewTab(targetUrl);
        }, 'rs-dest-btn');
        destBtn.dataset.shareDest = dest.id;
        destGrid.append(destBtn);
      }

      const footerRow = el('div', '', 'rs-result-footer');
      const openBtn = btn(t('sp.share.open_page'), () => void openUrlInNewTab(shareUrl), 'rs-link-btn');
      footerRow.append(openBtn);

      if (created.id && created.delete_token) {
        const deleteBtn = btn(t('sp.share.delete_link'), async () => {
          deleteBtn.disabled = true;
          const ok = await deleteSharePage(created.id, created.delete_token, {
            endpoint: host.endpoint || SHARE_API_ENDPOINT,
            fetchImpl: host.fetchImpl || globalThis.fetch,
          }).catch(() => false);
          if (seq !== openSeq || !dialog.open) return;
          if (ok) {
            body.replaceChildren(el('p', t('sp.share.deleted'), 'rs-note'));
          } else {
            deleteBtn.disabled = false;
            host.toast?.(t('sp.share.error_delete'));
          }
        }, 'rs-link-btn rs-danger');
        footerRow.append(deleteBtn);
      }

      body.append(readyNote, linkRow, destLabel, destGrid, footerRow);
      copyTopBtn.focus();
    }
  }

  return {
    open: openDialog,
    syncSelection,
    hideSelection,
    dialog,
    selectionShareBtn,
  };
}
