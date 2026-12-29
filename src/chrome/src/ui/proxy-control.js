import { PROXY_PROVIDERS, proxyEndpoint } from '../network/proxy-providers.js';

// Chrome persists proxy settings across worker and browser restarts. Read
// the effective setting rather than maintaining a second enabled flag.
const scope = 'regular_only';
const bypassList = [
  '<local>', 'localhost', '*.localhost', '*.local', '*.internal', '*.lan', '*.home.arpa',
  '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16',
  '172.16.0.0/12', '192.168.0.0/16', '::1', 'fc00::/7', 'fe80::/10',
];

export async function readProxy(api) {
  const { levelOfControl, value } = await api.proxy.settings.get({ incognito: false });
  if (levelOfControl === 'controllable_by_this_extension') return { selection: null };
  if (levelOfControl !== 'controlled_by_this_extension') return { blocked: true };
  const { proxyForHttp, proxyForHttps } = value.rules || {};
  const provider = PROXY_PROVIDERS.find(p => [proxyForHttp, proxyForHttps].every(
    endpoint => endpoint?.host === p.host && endpoint.scheme === p.scheme && endpoint.port === proxyForHttp.port,
  ));
  if (!provider || value.mode !== 'fixed_servers') return { error: 'error' };
  return { selection: { id: provider.id, port: proxyForHttp.port } };
}

export async function changeProxy(api, selection) {
  if (selection === null) {
    // clear removes only WebBrain's override and restores the previous setting.
    await api.proxy.settings.clear({ scope });
  } else {
    const endpoint = proxyEndpoint(selection);
    if (!endpoint) return { error: 'error' };
    if ((await readProxy(api)).blocked) return { blocked: true };
    const rules = { proxyForHttp: endpoint, proxyForHttps: endpoint, bypassList };
    await api.proxy.settings.set({ scope, value: { mode: 'fixed_servers', rules } });
  }
  const result = await readProxy(api);
  if (!result.blocked && (result.selection?.id !== selection?.id || result.selection?.port !== selection?.port)) {
    result.error = 'error';
  }
  return result;
}

export function watchProxy(api, refresh) {
  api.proxy?.settings?.onChange?.addListener(refresh);
}
