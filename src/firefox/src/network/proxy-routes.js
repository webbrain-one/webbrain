import { validateFetchUrl } from './network-tools.js';
import { proxyEndpoint } from './proxy-providers.js';
import { proxyPermissions } from './proxy-permissions.js';

export const firefox = true;

// proxy.settings needs access to private windows. onRequest lets us leave
// those requests and unrelated destinations to Firefox's existing settings.
export function createProxyRoutes(api, select) {
  let listening = false;
  function onRequest(details) {
    if (details.incognito || !validateFetchUrl(details.url).ok) return;
    const host = new URL(details.url).hostname.replace(/\.+$/, '');
    if ((!host.includes('.') && !host.includes(':')) || /\.(?:lan|home\.arpa)$/.test(host)) return;
    const endpoint = proxyEndpoint(select(details));
    if (!endpoint) return;
    // A trailing null prevents direct fallback on gateway failure.
    return [{ type: endpoint.scheme, host: endpoint.host, port: endpoint.port }, null];
  }
  async function clear() {
    if (listening) {
      listening = false;
      api.proxy?.onRequest?.removeListener(onRequest);
    }
  }
  return {
    allowed: selection => api.permissions.contains(proxyPermissions(selection)),
    blocked: async () => false,
    async apply(active, probe) {
      if (!active && !probe) return clear();
      if (listening) return;
      api.proxy.onRequest.addListener(onRequest, { urls: ['http://*/*', 'https://*/*'] });
      listening = true;
      // Wait for Firefox's parent process to register the listener before a
      // first-click IP test can issue its request.
      if (!await api.permissions.contains({ permissions: ['proxy'] })) {
        await clear();
        throw Error('Proxy permission removed');
      }
    },
    async effective() { return listening && api.proxy?.onRequest?.hasListener(onRequest); },
    clear,
  };
}
