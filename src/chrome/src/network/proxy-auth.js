import { proxyCredentials, proxyEndpoint } from './proxy-providers.js';

export function createProxyAuth(api, { firefox, getSelection }) {
  let attempts = null;

  // Browsers can silently reuse proxy credentials, even after clearing a
  // route. Remember a session-only fingerprint for each challenged gateway
  // so switching country cannot quietly reuse the previous identity.
  const cacheKey = selection => 'browserProxyAuth:' + selection.id + ':' + selection.port;
  async function identity(selection) {
    const data = new TextEncoder().encode(JSON.stringify(proxyCredentials(selection)));
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest)).join('.');
  }
  async function compatible(selection, restoreAfterTest) {
    const key = cacheKey(selection);
    const cached = (await api.storage.session.get(key))[key];
    const sameGateway = restoreAfterTest && key === cacheKey(restoreAfterTest);
    if (!cached && !sameGateway) return true;
    const next = await identity(selection);
    return (!cached || cached === next) && (!sameGateway || next === await identity(restoreAfterTest));
  }

  async function regularRequest(details) {
    if (details.incognito || api.extension?.inIncognitoContext) return false;
    if (firefox) return details.incognito === false;
    // Chrome omits incognito from onAuthRequired. A background request has
    // no tab, so when private access is allowed only trust our own worker.
    if (details.tabId >= 0) return (await api.tabs.get(details.tabId)).incognito === false;
    return details.tabId === -1 && (details.initiator === 'chrome-extension://' + api.runtime.id
      || !await api.extension.isAllowedIncognitoAccess());
  }

  async function respond(details) {
    const current = attempts;
    const { requestId, challenger, proxyInfo } = details;
    if (!current || details.isProxy !== true || !requestId || !challenger) return {};
    try {
      if (!await regularRequest(details)) return {};
      const selection = await getSelection(details);
      const endpoint = proxyEndpoint(selection);
      if (current !== attempts || !endpoint || challenger.host !== endpoint.host || challenger.port !== endpoint.port) return {};
      if (proxyInfo && (proxyInfo.type !== endpoint.scheme || proxyInfo.host !== endpoint.host || proxyInfo.port !== endpoint.port)) return {};
      const authCredentials = proxyCredentials(selection);
      if (!authCredentials) {
        await api.storage.session.set({ [cacheKey(selection)]: await identity(selection) });
        return {};
      }

      // The same request ID recurs on rejected credentials. Remember only
      // recent IDs so the worker needn't wake for every completed request.
      if (current.has(requestId)) {
        // A rejected sign-in can be corrected on this port.
        await api.storage.session.remove(cacheKey(selection));
        return { cancel: true };
      }
      await api.storage.session.set({ [cacheKey(selection)]: await identity(selection) });
      if (current !== attempts || selection !== await getSelection(details)) return {};
      if (current.size >= 1024) current.delete(current.values().next().value);
      current.add(requestId);
      return { authCredentials };
    } catch {
      // A closed tab or lost permission must never expose saved credentials.
      return {};
    }
  }

  // Chrome MV3 requires a callback. Firefox MV2 awaits a blocking promise.
  const listener = firefox ? respond : (details, reply) => { respond(details).then(reply); };
  return {
    compatible,
    enable() {
      if (attempts) return;
      api.webRequest.onAuthRequired.addListener(listener, { urls: ['<all_urls>'] }, [firefox ? 'blocking' : 'asyncBlocking']);
      attempts = new Set();
    },
    disable() {
      if (!attempts) return;
      attempts = null;
      api.webRequest.onAuthRequired.removeListener(listener);
    },
  };
}
