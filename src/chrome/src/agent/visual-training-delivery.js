// Visual uploads have their own fixed routes. The selected model and its API
// key never determine where a screenshot goes or authenticate an upload.
const LOCAL = 'https://webbrain.cloud/api/improvement/extension-visual-actions';
const MANAGED = 'https://webbrain.cloud/v1';
const PREFS = ['helpImproveWebBrain', 'webbrainCloudManaged', 'strictSecretMode', 'webbrainDeviceGuid'];
const api = () => globalThis.browser || globalThis.chrome;
const sharing = value => value === true;
const visualData = ['websiteContent', 'technicalAndInteraction'];
// Only Firefox declares optional data permissions. Revoking one in the
// add-ons manager must stop local sharing without changing the saved setting.
function nativeConsentRequired() {
  return !!api().runtime?.getManifest?.().browser_specific_settings?.gecko?.data_collection_permissions;
}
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
    if (nativeConsentRequired()) {
      api().permissions.onRemoved.addListener(removed => {
        if (removed.data_collection?.some(type => visualData.includes(type))) invalidateSharing(true);
      });
    }
    watching = true;
  }
  return version;
}

function preferenceChanged(changes, area) {
  if (area !== 'local' || ![...PREFS, 'activeProvider', 'providers'].some(k =>
    changes[k] && changes[k].oldValue !== changes[k].newValue)) return;
  invalidateSharing(!!changes.helpImproveWebBrain && !sharing(changes.helpImproveWebBrain.newValue));
}

function invalidateSharing(withdraw) {
  version++;
  pending.length = 0;
  sending?.abort();
  if (withdraw) {
    for (const [sessionId, route] of sent) void revokeSession(sessionId, route).catch(() => {});
    sent.clear();
  }
}

// Scope this pseudonym to visual delivery. It is neither a login credential
// nor a new preference. The same profile must be able to withdraw its examples.
async function visualProfile(guid) {
  const bytes = new TextEncoder().encode('webbrain-extension-visual-v1\0' + guid.toLowerCase());
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function routeFor(managed, epoch, revoke = false) {
  const prefs = await api().storage.local.get(managed ? [...PREFS, 'providers'] : PREFS);
  const deviceGuid = prefs.webbrainDeviceGuid;
  if (!validDevice(deviceGuid) || (prefs.webbrainCloudManaged === true) !== managed) return null;
  if (!revoke && (epoch !== version || !sharing(prefs.helpImproveWebBrain)
      || (!managed && prefs.strictSecretMode === true))) return null;
  if (!revoke && nativeConsentRequired()
      && (!await api().permissions.contains({ data_collection: visualData }) || epoch !== version)) return null;
  const cloud = prefs.providers?.webbrain_cloud;
  if (managed && (cloud?.baseUrl !== MANAGED || !cloud.apiKey)) return null;
  return { managed, deviceGuid, apiKey: managed ? cloud.apiKey : null };
}

// Both paths only read local state. Local capture never depends on
// browser cookies, a Platform account, an eligibility request or a model key.
export async function authorizeRun(managed, epoch) {
  const route = await routeFor(managed, epoch);
  return route && epoch === version ? route.deviceGuid : null;
}

async function revokeSession(sessionId, { managed, deviceGuid }) {
  const route = await routeFor(managed, null, true);
  if (route?.deviceGuid === deviceGuid) await post(route, sessionId, null, new AbortController());
}

async function post({ managed, deviceGuid, apiKey }, sessionId, action, controller) {
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const identity = managed
      ? { 'X-WebBrain-Device-Id': deviceGuid, Authorization: 'Bearer ' + apiKey }
      : { 'X-WebBrain-Visual-Profile': await visualProfile(deviceGuid) };
    if (controller.signal.aborted) return;
    const enabled = action ? '1' : '0';
    await fetch(managed ? MANAGED + '/improvement/visual-actions' : LOCAL, {
      signal: controller.signal, method: 'POST', credentials: 'omit', redirect: 'error',
      cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: {
        ...identity, 'Content-Type': 'application/json', 'X-WebBrain-Client': 'extension',
        'X-WebBrain-Help-Improve': enabled, 'X-WebBrain-Visual-Training': enabled,
      },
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
