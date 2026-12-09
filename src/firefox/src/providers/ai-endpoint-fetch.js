// Only used by AI providers and their discovery endpoints. Other browser tools
// have independent origin permissions and must not use a model-provider grant.
import { isSafariWebExtension, requireSafariAIConsent } from '../safari-ai-consent.js';

export async function fetchAIEndpoint(url, options = {}, { prompt = true } = {}) {
  if (isSafariWebExtension()) {
    await requireSafariAIConsent(url, undefined, { prompt });
    // A 307/308 can otherwise replay a prompt or screenshot to a second origin.
    return globalThis.fetch(url, { ...options, redirect: 'error' });
  }
  return globalThis.fetch(url, options);
}

// Discovery can run in the background when a panel opens. Only a requested
// model operation should populate the consent UI with a new recipient.
export function fetchProviderMetadata(url, options) {
  return fetchAIEndpoint(url, options, { prompt: false });
}
