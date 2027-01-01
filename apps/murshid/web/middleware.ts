// Counts Murshid downloads and update checks for the WebBrain stats dashboard
// (https://api.webbrain.one/stats/murshid). Vercel still serves every file from
// its CDN: this only reports the request, after handing it on, and reports
// nothing unless MURSHID_DOWNLOAD_EVENT_SECRET is set for the project.
//
// The receiving server decides what counts (installers, macOS update archives,
// update checks) and keeps the address only as a salted hash.

declare const process: { env: Record<string, string | undefined> };

type RequestContext = { waitUntil: (promise: Promise<unknown>) => void };

export const config = {
  matcher: ['/', '/download/:path*', '/updates/stable.json'],
};

const DEFAULT_ENDPOINT = 'https://api.webbrain.one/v1/murshid/downloads';

// Murshid is deployed separately and has fewer translations than WebBrain.
const languages: Record<string, string> = {
  AZ: 'az', GR: 'el', BG: 'bg', RO: 'ro', GE: 'ka', TR: 'tr', IR: 'fa', IL: 'he', IN: 'hi', RU: 'ru', UA: 'uk',
  FR: 'fr', DE: 'de', AT: 'de', NL: 'nl', CN: 'zh', JP: 'ja', KR: 'ko', ID: 'id', TH: 'th', MY: 'ms',
  PH: 'tl', BR: 'pt', PT: 'pt', VN: 'vi', BD: 'bn',
};
for (const country of 'ES MX AR BO CL CO CR CU DO EC GT HN NI PA PE PR PY SV UY VE'.split(' ')) {
  languages[country] = 'es';
}
for (const country of 'AE BH DZ EG IQ JO KW LB LY MA OM PS QA SA SD SY TN YE'.split(' ')) {
  languages[country] = 'ar';
}

export default function middleware(request: Request, context?: RequestContext): Response | undefined {
  const url = new URL(request.url);
  if (url.pathname === '/') {
    const { headers } = request;
    const locale = languages[(headers.get('x-vercel-ip-country') || '').toUpperCase()];
    if (!locale || request.method !== 'GET' || url.searchParams.has('lang')
        || headers.get('sec-fetch-site') !== 'cross-site'
        || headers.get('sec-fetch-dest') !== 'document') return undefined;
    url.pathname = '/' + locale + '/';
    return new Response(null, {
      status: 307,
      headers: { Location: url.href, 'Cache-Control': 'private, no-store' },
    });
  }

  if (!url.pathname.startsWith('/download/') && url.pathname !== '/updates/stable.json') return undefined;
  const secret = process.env.MURSHID_DOWNLOAD_EVENT_SECRET;
  if (!secret || !context || request.method !== 'GET') return undefined;

  // Download managers and resumed downloads fetch the rest of a file in more
  // requests; only a request from the first byte is a download.
  const range = request.headers.get('range') || '';
  if (range && !/^bytes\s*=\s*0-/i.test(range.trim())) return undefined;

  const headers = request.headers;
  let referrerHost = '';
  try {
    referrerHost = new URL(headers.get('referer') || '').hostname;
  } catch {
    referrerHost = '';
  }
  const event = {
    path: url.pathname,
    method: request.method,
    range,
    ip: headers.get('x-real-ip') || (headers.get('x-forwarded-for') || '').split(',')[0].trim(),
    country: headers.get('x-vercel-ip-country') || '',
    user_agent: (headers.get('user-agent') || '').slice(0, 300),
    referrer_host: referrerHost,
  };

  context.waitUntil(
    fetch(process.env.MURSHID_DOWNLOAD_EVENT_URL || DEFAULT_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${secret}` },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(5000),
    })
      .then((response) => response.body?.cancel())
      .catch(() => undefined),
  );
  // Returning nothing hands the request on to the static file.
  return undefined;
}
