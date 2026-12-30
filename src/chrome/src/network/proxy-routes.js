import { proxyEndpoint } from './proxy-providers.js';

export const firefox = false;
const scope = 'regular_only';
const bypassList = [
  '<local>', 'localhost', '*.localhost', '*.local', '*.internal', '*.lan', '*.home.arpa',
  '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16',
  '172.16.0.0/12', '192.168.0.0/16', '::1', 'fc00::/7', 'fe80::/10',
];

function gateway(selection) {
  const { scheme, host, port } = proxyEndpoint(selection);
  return (scheme === 'https' ? 'HTTPS ' : 'PROXY ') + host + ':' + port;
}

// Chrome cannot scope fixed_servers to a list of sites. The PAC is local,
// with only validated domain names and catalog gateways, never credentials.
export function chromeProxyConfig(active, probe) {
  if (!probe && !active.domains.length) {
    const endpoint = proxyEndpoint(active);
    return { mode: 'fixed_servers', rules: { proxyForHttp: endpoint, proxyForHttps: endpoint, bypassList } };
  }
  const domains = JSON.stringify(active?.domains || []);
  const normal = active ? gateway(active) : 'DIRECT';
  const check = probe ? `if (url.indexOf("https:") === 0 && host === "${probe.host}" && Date.now() < ${probe.until}) return "${gateway(probe.selection)}";` : '';
  const data = `function FindProxyForURL(url, host) {
    if (!/^https?:/.test(url)) return "DIRECT";
    host = host.toLowerCase().replace(/\\.+$/, "");
    ${check}
    var sites = ${domains};
    if (sites.length) {
      for (var i = 0; i < sites.length; i++) {
        if (host === sites[i] || host.slice(-sites[i].length - 1) === "." + sites[i]) return "${normal}";
      }
      return "DIRECT";
    }
    if (isPlainHostName(host) || /\\.(localhost|local|internal|lan|home\\.arpa)$/.test(host) ||
        /^(0|10|127|169\\.254|192\\.168|172\\.(1[6-9]|2[0-9]|3[01])|100\\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7]))\\./.test(host) ||
        /^\\[?(::1$|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:)/.test(host)) return "DIRECT";
    return "${normal}";
  }`;
  return { mode: 'pac_script', pacScript: { data, mandatory: true } };
}

export function createProxyRoutes(api) {
  const settings = api.proxy?.settings;
  const read = () => settings.get({ incognito: false });
  let expected = null;
  async function blocked() {
    const { levelOfControl } = await read();
    return !['controllable_by_this_extension', 'controlled_by_this_extension'].includes(levelOfControl);
  }
  async function effective() {
    const { levelOfControl, value } = await read();
    if (!expected || levelOfControl !== 'controlled_by_this_extension' || value.mode !== expected.mode) return false;
    if (expected.pacScript) return value.pacScript?.data === expected.pacScript.data;
    const endpoint = expected.rules.proxyForHttps;
    return [value.rules?.proxyForHttp, value.rules?.proxyForHttps].every(
      server => server?.host === endpoint.host && server.scheme === endpoint.scheme && server.port === endpoint.port);
  }
  async function clear() {
    // Only our override is removed. A higher priority extension can mask it.
    await settings.clear({ scope });
    expected = null;
  }
  return {
    blocked, effective, clear,
    allowed: async () => true,
    async apply(active, probe) {
      if (!active && !probe) return clear();
      if (await blocked()) throw Error('Proxy controlled by browser policy or another extension');
      const value = chromeProxyConfig(active, probe);
      await settings.set({ scope, value });
      expected = value;
      if (!await effective()) throw Error('Proxy settings did not take effect');
    },
  };
}
