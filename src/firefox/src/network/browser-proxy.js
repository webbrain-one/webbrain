import { validateFetchUrl } from './network-tools.js';
import { proxyEndpoint } from './proxy-providers.js';
import { PROXY_PERMISSIONS, PROXY_SELECTION_KEY } from './proxy-permissions.js';

// Firefox proxy.settings would require access to private windows. Register
// only while enabled and leave private and local requests to the browser.
export function createBrowserProxy(api) {
  let active = null;
  let route = null;
  let permissionVersion = 0;
  function onRequest({ url, incognito }) {
    if (!route || incognito || !validateFetchUrl(url).ok) return;
    const host = new URL(url).hostname.replace(/\.+$/, '');
    if ((!host.includes('.') && !host.includes(':')) || /\.(?:lan|home\.arpa)$/.test(host)) return;
    // A trailing null prevents Firefox from falling back to the default
    // connection if the selected gateway is unreachable.
    return [route, null];
  }

  function apply(selection) {
    const endpoint = proxyEndpoint(selection);
    if (endpoint) {
      if (!active) api.proxy.onRequest.addListener(onRequest, { urls: ['http://*/*', 'https://*/*'] });
      route = { type: endpoint.scheme, host: endpoint.host, port: endpoint.port };
      active = { id: selection.id, port: endpoint.port };
    } else {
      route = null;
      active = null;
      api.proxy?.onRequest?.removeListener(onRequest);
    }
  }

  async function persist(selection) {
    if (selection) await api.storage.local.set({ [PROXY_SELECTION_KEY]: selection });
    else await api.storage.local.remove(PROXY_SELECTION_KEY);
  }

  async function restore() {
    const version = permissionVersion;
    const stored = (await api.storage.local.get(PROXY_SELECTION_KEY))[PROXY_SELECTION_KEY];
    if (!stored) return;
    if (proxyEndpoint(stored) && await api.permissions.contains(PROXY_PERMISSIONS) && version === permissionVersion) apply(stored);
    else await persist(null);
  }

  // Serialize startup and edits from multiple Settings tabs. A failed save
  // must leave the previous route in effect.
  let pending = restore().catch(() => {});
  function enqueue(task) {
    const result = pending.then(task);
    pending = result.catch(() => {});
    return result;
  }

  api.permissions?.onRemoved?.addListener(removed => {
    if (!removed.permissions?.includes('proxy')
        && !removed.data_collection?.some(type => PROXY_PERMISSIONS.data_collection.includes(type))) return;
    // Invalidate any pending permission check or save before it can route
    // another request, even if Firefox returns the old permission snapshot.
    ++permissionVersion;
    apply(null);
    enqueue(() => persist(null));
  });

  return (message, sender) => {
    if (sender?.id !== api.runtime.id || sender.url?.split(/[?#]/)[0] !== api.runtime.getURL('src/ui/settings.html')) {
      return { ok: false };
    }
    const version = permissionVersion;
    return enqueue(async () => {
      if ('selection' in message) {
        const next = message.selection;
        if (next !== null && (!proxyEndpoint(next) || !await api.permissions.contains(PROXY_PERMISSIONS)
            || version !== permissionVersion)) {
          return { ok: false };
        }
        const selection = next && { id: next.id, port: next.port };
        await persist(selection);
        if (version !== permissionVersion) return { ok: false };
        try {
          apply(selection);
        } catch (error) {
          await persist(active);
          throw error;
        }
      }
      return { ok: true, selection: active };
    });
  };
}
