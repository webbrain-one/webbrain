import { parse } from '../../vendor/tldts/index.esm.min.js';

// Resolve gateways here so storage cannot redirect traffic or credentials.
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

// ISO 3166-1 alpha-2 identifiers. Actual exit availability varies by provider.
export const PROXY_COUNTRIES = `AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO
BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ
DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP
GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG
KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML
MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE
PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL
SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM
US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW`.split(/\s+/);

// Bound the generated PAC script and the work done for every routed request.
const MAX_DOMAINS = 100;
const MAX_DOMAIN_CHARS = 8192;
const MAX_CREDENTIAL_CHARS = 1024;

function proxyDomains(input = []) {
  if (typeof input === 'string') {
    if (input.length > MAX_DOMAIN_CHARS) return null;
    input = input.trim() ? [input] : [];
  }
  if (!Array.isArray(input) || input.length > MAX_DOMAINS) return null;

  const domains = new Set();
  let count = 0;
  let chars = 0;
  for (const entry of input) {
    if (typeof entry !== 'string') return null;
    chars += entry.length;
    if (chars > MAX_DOMAIN_CHARS) return null;
    for (const name of entry.split(/[\s,]+/)) {
      if (!name) continue;
      if (++count > MAX_DOMAINS) return null;
      // Reject URL syntax before URL can silently discard a path or credentials.
      if (!/^[\p{L}\p{N}\p{M}.-]+$/u.test(name)) return null;
      let host;
      try {
        host = new URL('https://' + name).hostname.replace(/\.$/, '');
      } catch { return null; }
      if (host.length > 253 || host.split('.').some(label =>
        !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null;
      // Don't turn an entire public suffix or shared host like github.io into a site.
      const { domain, isIcann, isPrivate } = parse(host, { allowPrivateDomains: true });
      if (!domain || (!isIcann && !isPrivate) || /\.(arpa|onion)$/.test(host)) return null;
      domains.add(host);
    }
  }
  // A nonempty but malformed list must never expand to all sites.
  if (input.length && !domains.size) return null;
  const result = [...domains];
  return result.join(',').length > MAX_DOMAIN_CHARS ? null : result;
}

export function normalizeProxySelection(input) {
  if (!proxyEndpoint(input)) return null;
  const { id, port, username = '', password = '', country = '', taskOnly = false } = input;
  if (typeof taskOnly !== 'boolean' || typeof username !== 'string' || typeof password !== 'string'
      || typeof country !== 'string' || Boolean(username) !== Boolean(password)) return null;
  if (username.length > MAX_CREDENTIAL_CHARS || password.length > MAX_CREDENTIAL_CHARS) return null;
  // Basic authentication separates username and password with the first colon.
  if (/[:\p{Cc}]/u.test(username) || /\p{Cc}/u.test(password) || (username && !username.trim())) return null;
  if (country && (!username || !/^[a-zA-Z]{2}$/.test(country) || !PROXY_COUNTRIES.includes(country.toUpperCase()))) return null;
  const domains = proxyDomains(input.domains);
  if (!domains) return null;
  return { id, port, username, password, country: country.toUpperCase(), domains, taskOnly };
}

export function proxyCredentials(selection) {
  const valid = normalizeProxySelection(selection);
  if (!valid?.username) return null;
  const { id, username, password, country } = valid;
  if (!country) return { username, password };

  // Replace an existing country in a generated username, preserving session options.
  // https://documentation.byteful.com/general/generating-residential-proxies
  // https://www.swiftproxy.net/proxy/get_pwd
  const byteful = id === 'byteful';
  const suffix = byteful ? '_c_' + country.toLowerCase() : '_custom_zone_' + country;
  const zone = byteful ? /_c_[a-z]{2}(?=_|$)/i : /_custom_zone_(?:[a-z]{2}|global)(?=_|$)/i;
  return { username: zone.test(username) ? username.replace(zone, suffix) : username + suffix, password };
}

// Call after the browser's private/local network bypass.
export function matchesProxyDomains(hostname, domains) {
  const host = hostname.toLowerCase().replace(/\.+$/, '');
  return !domains.length || domains.some(domain => host === domain || host.endsWith('.' + domain));
}
