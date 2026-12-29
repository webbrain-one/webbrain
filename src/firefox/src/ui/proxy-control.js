import { PROXY_PERMISSIONS, PROXY_SELECTION_KEY } from '../network/proxy-permissions.js';

export async function readProxy(api) {
  const result = await api.runtime.sendMessage({ target: 'background', action: 'browser_proxy' });
  return result?.ok ? result : { error: 'error' };
}

export async function changeProxy(api, selection) {
  // Firefox requires the request to start inside the button's user gesture.
  if (selection && !await api.permissions.request(PROXY_PERMISSIONS)) return { error: 'denied' };
  const result = await api.runtime.sendMessage({ target: 'background', action: 'browser_proxy', selection });
  return result?.ok ? result : { error: 'error' };
}

export function watchProxy(api, refresh) {
  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[PROXY_SELECTION_KEY]) refresh();
  });
}
