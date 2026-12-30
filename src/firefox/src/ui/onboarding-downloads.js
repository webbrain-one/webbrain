import { D1_CONSENT_VERSION } from '../providers/d1-config.js';
import { normalizeD1Snapshot, d1View } from './install.js';

// ── Onboarding wizard model downloads ────────────────────────────────────
// The first-launch wizard offers the same optional on-device downloads the
// install guide offers: D1, the decision model, and — where the offscreen
// host exists (Chromium) — WebBrain VL 2 450M, the visual model. Both
// downloads run in background/offscreen hosts, so dismissing the wizard
// never interrupts them; the cards here only render progress and start,
// pause and resume the transfers. The download click is the consent, like on
// the install guide.

function backgroundCommand(runtime, action, payload = {}) {
  return Promise.resolve(runtime.sendMessage({ target: 'background', action, ...payload })).then((response) => {
    // A thrown handler error arrives as { error, status: 500 }. A snapshot
    // that carries its own `error` with a string `status`, or `{ ok: false }`
    // as a deliberate answer, is not a transport failure.
    if (response?.error && typeof response.status !== 'string' && response.ok !== false) {
      throw new Error(response.error);
    }
    return response;
  });
}

// ── Decision model (D1) ──────────────────────────────────────────────────
// Same command sequence as the install guide's D1 block: probe the GPU, then
// download with the click's consent, polling status while transferring. No
// chat model is involved: the wizard queues nothing behind D1.

export function d1WizardView(state = {}) {
  const view = d1View(state);
  const action = { idle: 'start', paused: 'start', error: 'start', downloading: 'pause' }[state.status] || null;
  const labelKey = {
    idle: 'install.local_model.download',
    checking: 'install.local_model.download',
    downloading: 'install.local_model.pause',
    paused: 'install.local_model.resume',
    error: 'install.local_model.retry',
  }[state.status] || 'install.local_model.download';
  return { ...view, labelKey, action };
}

export function createD1WizardDownload({
  runtime,
  translate = (key) => key,
  pollMs = 1500,
  onChange = null,
} = {}) {
  if (!runtime?.sendMessage) return null;
  let state = { status: 'idle', progress: 0, error: '', usedForDecisions: false };
  let timer = null;
  let disposed = false;
  let starting = false;
  const command = (name, extra = {}) => backgroundCommand(runtime, 'd1_control', { command: name, ...extra });

  const schedule = () => {
    clearTimeout(timer);
    timer = null;
    if (!disposed && ['checking', 'downloading'].includes(state.status)) timer = setTimeout(() => { void refresh(); }, pollMs);
  };
  const setState = (next) => {
    state = { status: 'idle', progress: 0, error: '', usedForDecisions: false, ...next };
    schedule();
    onChange?.({ ...state });
  };

  async function refresh() {
    try {
      const response = await command('status');
      // A download this call did not start may already be under way; the
      // guard only keeps the click's own states from being overwritten.
      if (!starting && !disposed) setState(normalizeD1Snapshot(response?.result));
    } catch {
      schedule();
    }
  }

  async function start() {
    if (starting || ['checking', 'downloading', 'ready', 'saved'].includes(state.status)) return;
    starting = true;
    try {
      setState({ status: 'checking' });
      try {
        await command('probe');
      } catch (error) {
        setState({ status: 'unsupported', error: error?.message || String(error) });
        return;
      }
      try {
        const response = await command('download', { consent: true, consentVersion: D1_CONSENT_VERSION });
        setState(normalizeD1Snapshot({ status: 'checking', ...response?.result }));
      } catch (error) {
        setState({ status: 'error', error: error?.message || String(error) });
        return;
      }
    } finally {
      starting = false;
    }
    await refresh();
  }

  async function pause() {
    if (!['checking', 'downloading'].includes(state.status)) return;
    try { await command('stop'); } catch { /* the next status read tells */ }
    await refresh();
  }

  void refresh();
  return {
    start,
    pause,
    refresh,
    getState: () => ({ ...state }),
    dispose() {
      disposed = true;
      clearTimeout(timer);
    },
  };
}

// ── Visual model (WebBrain VL 2 450M) ────────────────────────────────────
// The first click calls enable_webgpu_vision: the background checks WebGPU,
// records the vision consent and starts the download — the click is the
// consent, as in Settings → Vision. Later clicks resume or retry through
// start_webgpu_vision_download; Pause goes through pause_webgpu_vision_download.
// Progress arrives via get_webgpu_vision_choice and, when the caller wires
// it, the webgpuVisionDownloadState storage key.

const VISION_WIZARD_STATUSES = new Set(['ready', 'queued', 'loading', 'downloading', 'paused', 'error', 'not-downloaded', 'disabled']);

export function normalizeVisionReadiness(response = {}) {
  const readiness = response?.readiness || {};
  const consented = readiness.consented === true;
  const enabled = readiness.enabled === true;
  const raw = String(readiness.status || '');
  let status = VISION_WIZARD_STATUSES.has(raw) ? raw : 'not-downloaded';
  // Without consent nothing is (or may be) downloaded; the wizard offers the
  // same Download click either way.
  if (!consented || !enabled) status = 'needs-consent';
  return {
    status,
    progress: status === 'ready' ? 100 : Math.max(0, Math.min(100, Math.round(Number(readiness.progress) || 0))),
    consented,
    enabled,
    model: String(readiness.modelId || '').trim(),
    error: status === 'error' ? String(readiness.error || '').slice(0, 500) : '',
  };
}

export function visionWizardView(state = {}) {
  const progress = Math.round(Number(state.progress) || 0);
  switch (state.status) {
    case 'ready':
      return { labelKey: 'install.local_model.download', action: null, statusKey: 'st.vision.local.status.ready', params: { model: state.model || 'WebBrain VL 2 450M' }, progress: null };
    case 'checking':
      return { labelKey: 'install.local_model.download', action: null, statusKey: 'install.local_model.checking', progress: null };
    // Loading onto the GPU: the transfer itself cannot be paused any more.
    case 'queued': case 'loading':
      return { labelKey: 'install.local_model.pause', action: null, statusKey: 'st.vision.local.status.preparing', progress: null };
    case 'downloading':
      return { labelKey: 'install.local_model.pause', action: 'pause', statusKey: 'st.providers.webgpu_download.downloading', params: { progress }, progress };
    case 'paused':
      return { labelKey: 'install.local_model.resume', action: 'start', statusKey: 'st.providers.webgpu_download.paused', params: { progress }, progress };
    case 'error':
      return { labelKey: 'install.local_model.retry', action: 'start', statusKey: 'st.providers.webgpu_download.error', isError: true, progress: null };
    case 'needs-consent':
      return { labelKey: 'st.vision.local.download_webbrain_vl', action: 'enable', statusKey: 'st.vision.local.status.needs_consent', progress: null };
    default:
      return { labelKey: 'st.vision.local.download_webbrain_vl', action: 'enable', statusKey: 'st.vision.local.status.not_downloaded', progress: null };
  }
}

export function createVisionWizardDownload({
  runtime,
  translate = (key) => key,
  pollMs = 2000,
  onChange = null,
  // Chromium only: the vision host lives in the offscreen document.
  offscreenAvailable = typeof globalThis.chrome?.offscreen?.createDocument === 'function',
} = {}) {
  if (!offscreenAvailable || !runtime?.sendMessage) return null;
  let state = { status: 'needs-consent', progress: 0, error: '', consented: false, enabled: false, model: '' };
  let timer = null;
  let disposed = false;
  let busy = false;
  const POLLING_STATUSES = new Set(['checking', 'queued', 'loading', 'downloading']);

  const schedule = () => {
    clearTimeout(timer);
    timer = null;
    if (!disposed && POLLING_STATUSES.has(state.status)) timer = setTimeout(() => { void refresh(); }, pollMs);
  };
  const setState = (next) => {
    state = { status: 'needs-consent', progress: 0, error: '', consented: false, enabled: false, model: '', ...next };
    schedule();
    onChange?.({ ...state });
  };

  async function refresh() {
    try {
      const response = await backgroundCommand(runtime, 'get_webgpu_vision_choice');
      if (!busy && !disposed) setState(normalizeVisionReadiness(response));
    } catch {
      schedule();
    }
  }

  async function start() {
    if (busy || ['checking', 'queued', 'loading', 'downloading', 'ready'].includes(state.status)) return;
    busy = true;
    setState({ ...state, status: 'checking' });
    try {
      // Consent already recorded (or a retry after a pause): the plain
      // start is enough. The first click records it and starts the download.
      const response = state.consented
        ? await backgroundCommand(runtime, 'start_webgpu_vision_download')
        : await backgroundCommand(runtime, 'enable_webgpu_vision');
      if (response?.ok === false) {
        busy = false;
        setState({ status: 'error', error: String(response.error || response.code || '') });
        return;
      }
    } catch (error) {
      busy = false;
      setState({ status: 'error', error: error?.message || String(error) });
      return;
    }
    busy = false;
    await refresh();
  }

  async function pause() {
    if (!['queued', 'loading', 'downloading'].includes(state.status)) return;
    try { await backgroundCommand(runtime, 'pause_webgpu_vision_download'); } catch { /* the next read tells */ }
    await refresh();
  }

  void refresh();
  return {
    start,
    pause,
    refresh,
    getState: () => ({ ...state }),
    dispose() {
      disposed = true;
      clearTimeout(timer);
    },
  };
}

/** Both wizard cards. `vision` is null where the offscreen host is missing. */
export function createWizardModelDownloads(options = {}) {
  const d1 = createD1WizardDownload(options);
  const vision = createVisionWizardDownload(options);
  return {
    d1,
    vision,
    dispose() {
      d1?.dispose();
      vision?.dispose();
    },
  };
}
