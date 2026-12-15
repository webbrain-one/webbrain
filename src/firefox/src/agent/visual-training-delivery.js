// Visual uploads have their own fixed routes. The selected model and its API
// key never determine where a screenshot goes or authenticate an upload.
const LOCAL = 'https://webbrain.cloud/api/improvement';
const SESSION = { url: LOCAL + '/', name: 'wbp_session' };
const SESSION_HOST = new URL(LOCAL).hostname;
const EXPIRED_LOGIN_BACKOFF_MS = 5 * 60 * 1000;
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

// A local Help Improve preference does not establish a Platform login.
// Check only the default profile's session presence. Never read its value
// or build a Cookie header. Only the server may authorize collection.
let watchingLogin = false, localStore, retryAfter = 0;
const localWithdrawals = new Set();
function invalidateLogin(until = 0) {
  retryAfter = until;
  version++;
  pending.length = 0;
  sending?.abort();
  for (const controller of localWithdrawals) controller.abort();
  for (const [id, route] of sent) if (!route.managed) sent.delete(id);
}

function loginChanged({ cookie }) {
  if (cookie.name === SESSION.name && cookie.domain === SESSION_HOST && cookie.path === '/'
      && cookie.storeId === localStore && !cookie.partitionKey?.topLevelSite) invalidateLogin();
}

async function hasLocalLogin() {
  const cookies = api().cookies;
  if (!cookies?.get || !cookies.onChanged || Date.now() < retryAfter) return false;
  if (!watchingLogin) {
    cookies.onChanged.addListener(loginChanged);
    watchingLogin = true;
  }
  try {
    const cookie = await cookies.get(SESSION);
    if (!cookie?.httpOnly || !cookie.hostOnly || cookie.path !== '/') return false;
    localStore = cookie.storeId;
    return true;
  } catch { return false; }
}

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
  if (changes.webbrainCloudManaged?.newValue === true && watchingLogin) {
    invalidateLogin();
    api().cookies.onChanged.removeListener(loginChanged);
    watchingLogin = false;
    localStore = undefined;
  } else {
    version++;
    pending.length = 0;
    sending?.abort();
  }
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
    if (!await hasLocalLogin() || epoch !== version) return null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(LOCAL + '/visual-eligibility',
        requestOptions(route.deviceGuid, false, true, controller.signal));
      // The cookie can outlive the server session. A fresh login clears
      // the cooldown immediately, even if the previous check finishes late.
      if (res.status === 401 && epoch === version) invalidateLogin(Date.now() + EXPIRED_LOGIN_BACKOFF_MS);
      if (!res.ok || (await res.json())?.eligible !== true) return null;
    } finally { clearTimeout(timeout); }
  }
  return epoch === version ? route.deviceGuid : null;
}

async function revokeSession(sessionId, { managed, deviceGuid }) {
  // Track before the async storage read so a login change cannot send a
  // withdrawal for the old conversation using the new account's cookie.
  const controller = new AbortController();
  if (!managed) localWithdrawals.add(controller);
  try {
    const route = await routeFor(managed, null, true);
    if (!controller.signal.aborted && route?.deviceGuid === deviceGuid) await post(route, sessionId, null, controller);
  } finally { localWithdrawals.delete(controller); }
}

async function post({ managed, deviceGuid, apiKey }, sessionId, action, controller) {
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const options = requestOptions(deviceGuid, managed, !!action, controller.signal);
    const res = await fetch((managed ? MANAGED + '/improvement' : LOCAL) + '/visual-actions', {
      ...options, method: 'POST',
      headers: { ...options.headers, 'Content-Type': 'application/json',
        ...(managed ? { Authorization: 'Bearer ' + apiKey } : {}) },
      body: JSON.stringify({ session_id: sessionId, visual_consent: !!action, ...(action ? { action } : {}) }),
    });
    if (!managed && action && res.status === 401 && !controller.signal.aborted) invalidateLogin(Date.now() + EXPIRED_LOGIN_BACKOFF_MS);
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
