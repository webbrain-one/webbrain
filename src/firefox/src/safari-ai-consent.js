// These grants belong to this installed Safari extension. Keeping them in the
// extension origin's localStorage excludes page/content-script storage, synced
// provider settings and imported configurations.
const GRANT_PREFIX = 'wb:safari-ai:approved-v1:';
const PENDING_KEY = 'wb:safari-ai:requested-v1';
const RESEARCH_KEY = 'wb:safari-ai:compass-research-v1';

export function isSafariWebExtension() {
  return globalThis.location?.protocol === 'safari-web-extension:';
}

function endpointOrigin(destination) {
  const url = new URL(destination);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('The AI destination must be an HTTP or HTTPS endpoint without embedded credentials.');
  }
  return url.origin;
}

export function safariRecipient(destination, label = '') {
  const origin = endpointOrigin(destination);
  const host = new URL(origin).hostname;
  const name = String(label || '').trim();
  if (host === 'api.webbrain.one' || host === 'webbrain.one') {
    return { origin, description: 'WebBrain Compass sends requests to WebBrain, OpenRouter and the upstream model provider selected by OpenRouter.' };
  }
  if (host === 'openrouter.ai') {
    return { origin, description: 'OpenRouter receives requests and forwards them to the upstream provider serving the selected model.' };
  }
  if (['localhost', '127.0.0.1', '[::1]'].includes(host)) {
    return { origin, description: `WebBrain sends requests to the service on your Mac${name ? ' (' + name + ')' : ''}. A local model can process them on this device. A proxy or Companion can forward them to its configured provider.` };
  }
  return { origin, description: `WebBrain sends requests directly to ${name ? name + ' at ' : ''}${origin}. The service and any upstream model provider it uses can process them.` };
}

export function activeSafariRecipient(provider) {
  const config = provider.config;
  const destination = config.type === 'aws_bedrock' ? provider._endpoint().url
    : config.type === 'azure_openai' ? provider._chatUrl()
    : config.type === 'vertex_anthropic' ? provider._messagesUrl()
    : provider.baseUrl || config.baseUrl;
  return safariRecipient(destination, config.label);
}

export function hasSafariAIConsent(destination) {
  try { return localStorage.getItem(GRANT_PREFIX + endpointOrigin(destination)) === 'allowed'; }
  catch { return false; }
}

function pendingOrigins() {
  try { return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]').filter(value => endpointOrigin(value) === value); }
  catch { return []; }
}

export function safariAIOrigins() {
  const approved = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(GRANT_PREFIX) && hasSafariAIConsent(key.slice(GRANT_PREFIX.length))) approved.push(key.slice(GRANT_PREFIX.length));
  }
  return { approved, pending: pendingOrigins().filter(origin => !approved.includes(origin)) };
}

export function setSafariAIConsent(destination, allowed) {
  const origin = endpointOrigin(destination);
  if (allowed) localStorage.setItem(GRANT_PREFIX + origin, 'allowed');
  else localStorage.removeItem(GRANT_PREFIX + origin);
  localStorage.setItem(PENDING_KEY, JSON.stringify(pendingOrigins().filter(value => value !== origin)));
}

export async function requireSafariAIConsent(destination, _config, { prompt = true } = {}) {
  if (!isSafariWebExtension()) return;
  const origin = endpointOrigin(destination);
  if (hasSafariAIConsent(origin)) return;
  if (prompt) {
    try { localStorage.setItem(PENDING_KEY, JSON.stringify([...new Set([...pendingOrigins(), origin])].slice(-16))); } catch { /* Deny when storage is unavailable. */ }
  }
  const error = new Error(`AI access to ${origin} needs your permission. Open WebBrain Settings → Advanced → AI data access, review the destination, then retry.`);
  error.code = 'SAFARI_AI_CONSENT_REQUIRED';
  throw error;
}

export function safariResearchEnabled() {
  try { return localStorage.getItem(RESEARCH_KEY) === 'enabled'; } catch { return false; }
}

export function setSafariResearchEnabled(enabled) {
  if (enabled) localStorage.setItem(RESEARCH_KEY, 'enabled');
  else localStorage.removeItem(RESEARCH_KEY);
}
