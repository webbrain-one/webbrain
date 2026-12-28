// Shared by the installed extension and Murshid's bundled copy. A transfer is
// a list of sites. Never put page URLs, titles, tab IDs or credentials in it.
export const MAX_BYTES = 128 * 1024;
const FORMAT = 'webbrain-sites/1';

function siteOrigin(input) {
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || url.username || url.password || url.hostname.length > 253) return null;
    // No localhost, IP literals or ambiguous single-label names.
    const labels = url.hostname.split('.');
    if (labels.length < 2 || !labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))
        || /^\d+$/.test(labels.at(-1)) || labels.at(-1) === 'localhost') return null;
    return url.origin;
  } catch { return null; }
}

export function collectSites(tabs) {
  const sites = new Map();
  for (const tab of tabs) {
    if (tab.incognito || !tab.url) continue;
    const origin = siteOrigin(tab.url);
    if (!origin) continue;
    // A hint for the user, never evidence of a login. Only recognize the
    // standard web client path, never import user-specific base paths.
    const jellyfin = /^\/web\/(?:index\.html)?$/.test(new URL(tab.url).pathname)
      && /\bJellyfin\b/i.test(tab.title || '');
    if (!sites.has(origin) || jellyfin) sites.set(origin, { origin, jellyfin, tabId: tab.id });
  }
  return [...sites.values()];
}

// Only these exact public origins get a phone sign-in shortcut. Codes are
// displayed and verified by the site and never pass through the extension.
const phoneSignIn = new Map([
  ['https://web.whatsapp.com', ['WhatsApp', '/']],
  ['https://web.telegram.org', ['Telegram', '/']],
  ['https://discord.com', ['Discord', '/login']],
  ['https://store.steampowered.com', ['Steam', '/login/']],
]);

export function siteFlow({ origin, jellyfin }) {
  if (origin === 'https://www.roblox.com') return {
    url: origin + '/login', approval: origin + '/crossdevicelogin/ConfirmCode',
    label: 'Roblox · Quick Login', help: 'roblox',
  };
  if (phoneSignIn.has(origin)) {
    const [name, path] = phoneSignIn.get(origin);
    return { url: origin + path, label: name + ' · QR', help: 'phone' };
  }
  if (jellyfin) return {
    url: origin + '/web/', approval: origin + '/web/#/quickconnect',
    label: 'Jellyfin · Quick Connect', help: 'jellyfin',
  };
  return { url: origin + '/' };
}

export function encodeSites(sites) {
  const data = JSON.stringify({ format: FORMAT, sites: sites.map(({ origin, jellyfin }) => origin + (jellyfin ? '/web/' : '/')) });
  decodeSites(data);
  return data;
}

export function decodeSites(text) {
  if (typeof text !== 'string' || text.length > MAX_BYTES) throw Error('Invalid selection');
  const data = JSON.parse(text);
  if (data?.format !== FORMAT || Object.keys(data).length !== 2 || !Array.isArray(data.sites)
      || !data.sites.length || data.sites.length > 400) throw Error('Invalid selection');
  const sites = new Map();
  for (const href of data.sites) {
    const origin = typeof href === 'string' && siteOrigin(href);
    if (!origin || (href !== origin + '/' && href !== origin + '/web/')) throw Error('Invalid site');
    sites.set(origin, { origin, jellyfin: href.endsWith('/web/') });
  }
  return [...sites.values()];
}
