// Only the provider ID and port are selectable. Resolve the gateway here even
// when restoring a saved selection, so storage cannot supply a different host.
export const PROXY_PROVIDERS = [
  {
    id: 'byteful', name: 'Byteful', scheme: 'https', host: 'residential.byteful.com', port: 8765,
    url: 'https://byteful.com/?utm_source=github&utm_medium=github-sponsor&utm_campaign=WebBrain+GitHub+Sponsor',
  },
  {
    id: 'swiftproxy', name: 'Swiftproxy', scheme: 'http', host: 'us.swiftproxy.net', port: 7878,
    url: 'https://www.swiftproxy.net/?ref=webbrain',
  },
];

export function proxyEndpoint(selection) {
  const provider = PROXY_PROVIDERS.find(p => p.id === selection?.id);
  const port = selection?.port;
  if (!provider || !Number.isInteger(port) || port < 1 || port > 65535) return null;
  return { scheme: provider.scheme, host: provider.host, port };
}
