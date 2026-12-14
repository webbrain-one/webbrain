// Visual uploads have their own fixed routes. The selected model and its API
// key never determine where a screenshot goes or authenticate an upload.
const LOCAL = 'https://webbrain.cloud/api/improvement';
const MANAGED = 'https://webbrain.cloud/v1';
const PREFS = ['helpImproveWebBrain', 'webbrainCloudManaged', 'strictSecretMode', 'webbrainDeviceGuid'];
const api = () => globalThis.browser || globalThis.chrome;
const sharing = value => value === true || value === undefined;
const validDevice = value => typeof value === 'string'
  && /^[a-f\d]{8}-[a-f\d]{4}-[1-5][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(value);

export function applyVisualPreferences(agent, values) {
  if (Object.hasOwn(values, 'webbrainCloudManaged')) agent.visualTrainingManaged = values.webbrainCloudManaged === true;
  if (Object.hasOwn(values, 'helpImproveWebBrain')) agent.visualHelpEnabled = sharing(values.helpImproveWebBrain);
}

// This is solely for ordinary managed Compass chat/runtime headers. Never
// attach a visual run id to a third-party provider request.
export function managedCompass(config) {
  return config?.providerName === 'webbrain-cloud' && config.helpImproveWebBrain === true
    && config._providerId === 'webbrain_cloud' && config.baseUrl === MANAGED && !!config.apiKey;
}

let version = 0, watching = false;
let sending = null;
const pending = [];
const sent = new Map();

export function consentVersion() {
  if (!watching) {
    api().storage.onChanged.addListener(preferenceChanged);
    watching = true;
  }
  return version;
}

function preferenceChanged(changes, area) {
  if (area !== 'local' || ![...PREFS, 'activeProvider', 'providers'].some(k =>
    changes[k] && changes[k].oldValue !== changes[k].newValue)) return;
  version++;
  pending.length = 0;
  sending?.abort();
  if (changes.helpImproveWebBrain?.newValue === false) {
    for (const [sessionId, route] of sent) void revokeSession(sessionId, route).catch(() => {});
    sent.clear();
  }
}

function requestOptions(deviceGuid, managed, sharingEnabled, signal) {
  return {
    signal, credentials: managed ? 'omit' : 'include', redirect: 'error',
    cache: 'no-store', referrerPolicy: 'no-referrer',
    headers: {
      'X-WebBrain-Device-Id': deviceGuid, 'X-WebBrain-Client': 'extension',
      'X-WebBrain-Help-Improve': sharingEnabled ? '1' : '0',
      'X-WebBrain-Visual-Training': sharingEnabled ? '1' : '0',
    },
  };
}

async function routeFor(managed, epoch, revoke = false) {
  const prefs = await api().storage.local.get(managed ? [...PREFS, 'providers'] : PREFS);
  const deviceGuid = prefs.webbrainDeviceGuid;
  if (!validDevice(deviceGuid) || (prefs.webbrainCloudManaged === true) !== managed) return null;
  if (!revoke && (epoch !== version || !sharing(prefs.helpImproveWebBrain)
      || (!managed && prefs.strictSecretMode === true))) return null;
  const cloud = prefs.providers?.webbrain_cloud;
  if (managed && (cloud?.baseUrl !== MANAGED || !cloud.apiKey)) return null;
  return { managed, deviceGuid, apiKey: managed ? cloud.apiKey : null };
}

// Probe once per run. A local browser needs an authorized webbrain.cloud
// login. This GET carries no page, prompt, provider or action information.
export async function authorizeRun(managed, epoch) {
  const route = await routeFor(managed, epoch);
  if (!route) return null;
  if (!managed) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(LOCAL + '/visual-eligibility',
        requestOptions(route.deviceGuid, false, true, controller.signal));
      if (!res.ok || (await res.json())?.eligible !== true) return null;
    } finally { clearTimeout(timeout); }
  }
  return epoch === version ? route.deviceGuid : null;
}

async function revokeSession(sessionId, { managed, deviceGuid }) {
  const route = await routeFor(managed, null, true);
  if (route?.deviceGuid === deviceGuid) await post(route, sessionId, null, new AbortController());
}

async function post({ managed, deviceGuid, apiKey }, sessionId, action, controller) {
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const options = requestOptions(deviceGuid, managed, !!action, controller.signal);
    await fetch((managed ? MANAGED + '/improvement' : LOCAL) + '/visual-actions', {
      ...options, method: 'POST',
      headers: { ...options.headers, 'Content-Type': 'application/json',
        ...(managed ? { Authorization: 'Bearer ' + apiKey } : {}) },
      body: JSON.stringify({ session_id: sessionId, visual_consent: !!action, ...(action ? { action } : {}) }),
    });
  } finally { clearTimeout(timeout); }
}

// One in flight and two pending. Never persist frames, provider secrets or
// retries. Losing a sample must not affect the browser operation.
async function drain() {
  if (sending) return;
  while (pending.length) {
    const { sessionId, managed, deviceGuid, epoch, encode } = pending.shift();
    sending = new AbortController();
    try {
      if ((await routeFor(managed, epoch))?.deviceGuid !== deviceGuid) continue;
      const action = await encode();
      if (!action || sending.signal.aborted) continue;
      const route = await routeFor(managed, epoch);
      if (!route || route.deviceGuid !== deviceGuid || sending.signal.aborted) continue;
      sent.set(sessionId, { managed, deviceGuid });
      if (sent.size > 16) sent.delete(sent.keys().next().value);
      await post(route, sessionId, action, sending);
    } catch { /* best effort */ }
    finally { sending = null; }
  }
}

export function queueVisualAction(item) {
  if (pending.length >= 2 || item.epoch !== version || !validDevice(item.deviceGuid)) return;
  pending.push(item);
  void drain();
}
