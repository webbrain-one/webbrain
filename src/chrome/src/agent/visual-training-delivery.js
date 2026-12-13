// Deliberately separate from the durable text/terminal outboxes. A worker
// restart, overflow or network failure can lose a sample. Never retry images.
const LOCAL = 'https://api.webbrain.one/v1';
const MANAGED = 'https://webbrain.cloud/v1';
const PREFS = ['visualTrainingEnabled', 'helpImproveWebBrain', 'webbrainCloudManaged', 'strictSecretMode', 'webbrainDeviceGuid'];
const api = () => globalThis.browser || globalThis.chrome;

// Settings, onboarding and profile imports can all change Help Improve.
// Re-enabling text collection must never restore a revoked visual opt-in.
export function applyVisualPreferences(agent, values) {
  if (Object.hasOwn(values, 'visualTrainingEnabled')) agent.visualTrainingEnabled = values.visualTrainingEnabled === true;
  if (Object.hasOwn(values, 'webbrainCloudManaged')) agent.visualTrainingManaged = values.webbrainCloudManaged === true;
  if (Object.hasOwn(values, 'helpImproveWebBrain')) agent.visualHelpEnabled = values.helpImproveWebBrain !== false;
  if (agent.visualHelpEnabled === false && agent.visualTrainingEnabled && agent.visualTrainingManaged === false) {
    agent.visualTrainingEnabled = false;
    void api().storage.local.set({ visualTrainingEnabled: false }).catch(() => {});
  }
}

export function compassConfig(config, managed) {
  return config?.providerName === 'webbrain-cloud' && config.helpImproveWebBrain === true
    && ['webbrain_cloud', 'webbrain_cloud_max'].includes(config._providerId)
    && config.baseUrl === (managed ? MANAGED : LOCAL)
    && (!managed || (config._providerId === 'webbrain_cloud' && !!config.apiKey))
    && /^[a-f\d]{8}-[a-f\d]{4}-[1-5][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(config.deviceGuid);
}

let version = 0, watching = false;
let sending = null;
const pending = [];
const sent = new Map();

export async function consent(config, managed, epoch) {
  if (!compassConfig(config, managed)) return false;
  const prefs = await api().storage.local.get(PREFS);
  return (epoch == null || epoch === version)
    && prefs.visualTrainingEnabled === true
    && (prefs.helpImproveWebBrain === true || prefs.helpImproveWebBrain === undefined)
    && (prefs.webbrainCloudManaged === true) === managed
    && (managed || prefs.strictSecretMode !== true)
    && prefs.webbrainDeviceGuid === config.deviceGuid;
}

export function consentVersion() {
  if (!watching) {
    api().storage.onChanged.addListener(preferenceChanged);
    watching = true;
  }
  return version;
}

function preferenceChanged(changes, area) {
  if (area !== 'local') return;
  const revoke = changes.visualTrainingEnabled?.oldValue === true && changes.visualTrainingEnabled.newValue !== true
    || changes.helpImproveWebBrain?.newValue === false;
  if (!revoke && ![...PREFS, 'activeProvider', 'providers'].some(k => changes[k] && changes[k].oldValue !== changes[k].newValue)) return;
  version++;
  pending.length = 0;
  sending?.abort();
  if (revoke) {
    for (const [sessionId, route] of sent) {
      void revokeSession(sessionId, route, changes.helpImproveWebBrain?.newValue === false).catch(() => {});
    }
    sent.clear();
  }
}

async function revokeSession(sessionId, { managed, deviceGuid }, disableAll) {
  const stored = await api().storage.local.get(managed ? [...PREFS, 'providers'] : PREFS);
  if (stored.webbrainDeviceGuid !== deviceGuid || (stored.webbrainCloudManaged === true) !== managed) return;
  const cloud = stored.providers?.webbrain_cloud;
  if (managed && (cloud?.baseUrl !== MANAGED || !cloud.apiKey)) return;
  await post({ sessionId, managed, deviceGuid, apiKey: managed ? cloud.apiKey : null },
    null, new AbortController(), !disableAll && stored.helpImproveWebBrain !== false);
}

async function post({ sessionId, managed, deviceGuid, apiKey }, action, controller, improve = true) {
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    await fetch((managed ? MANAGED : LOCAL) + '/improvement/visual-actions', {
      method: 'POST', signal: controller.signal, credentials: 'omit', redirect: 'error',
      cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: {
        'Content-Type': 'application/json', 'X-WebBrain-Device-Id': deviceGuid,
        'X-WebBrain-Client': 'extension', 'X-WebBrain-Help-Improve': improve ? '1' : '0',
        'X-WebBrain-Visual-Training': action ? '1' : '0',
        ...(managed ? { Authorization: 'Bearer ' + apiKey } : {}),
      },
      body: JSON.stringify({ session_id: sessionId, visual_consent: !!action, ...(action ? { action } : {}) }),
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function drain() {
  if (sending) return;
  while (pending.length) {
    const { sessionId, managed, config, epoch, encode } = pending.shift();
    sending = new AbortController();
    try {
      if (!await consent(config, managed, epoch)) continue;
      const action = await encode();
      if (!action || !await consent(config, managed, epoch) || sending.signal.aborted) continue;
      const { deviceGuid, apiKey } = config;
      // Keep a bounded revocation address book, never images or credentials.
      sent.set(sessionId, { managed, deviceGuid });
      if (sent.size > 16) sent.delete(sent.keys().next().value);
      await post({ sessionId, managed, deviceGuid, apiKey }, action, sending);
    } catch { /* A dropped sample must never affect the user's run. */ }
    finally { sending = null; }
  }
}

// encode closes over only masked canvases and a fixed-schema action. Up to
// two pending samples and one in flight across all tabs in this worker.
export function queueVisualAction(item) {
  if (pending.length >= 2 || item.epoch !== version) return;
  pending.push(item);
  void drain();
}
