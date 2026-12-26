// Only localize external landings. A typed URL, bookmark, or English picker
// link must continue to serve the exact English page the visitor requested.
// Keep `config.matcher` as static string literals; Vercel's AST parser rejects SpreadElement.
const NON_LANDING_MATCHERS = new Set([
  '/', '/desktop', '/companion', '/docs', '/docs/:page', '/use-cases/:slug',
]);
export const config = {
  matcher: [
    '/', '/desktop', '/companion', '/docs', '/docs/:page', '/use-cases/:slug',
    '/voice', '/ai-browser-agent', '/automate-chrome-with-ai', '/apocalypse-mode',
    '/local-ai-browser', '/ollama-browser-agent', '/ai-web-research',
    '/web-data-extraction', '/ai-page-summarizer', '/open-source-browser-automation',
    '/video-downloader', '/full-page-screenshot', '/screen-recorder',
    '/ai-form-filler', '/ai-web-scraping-extension', '/browser-agent-existing-tabs',
    '/no-code-browser-automation', '/ai-for-developers', '/ai-for-lawyers',
    '/ai-for-students', '/ai-research-assistant', '/ai-for-investors',
    '/ai-for-doctors', '/ai-patent-search', '/ai-job-search',
    '/ai-real-estate', '/ai-news-digest', '/ai-travel-planning',
    '/ai-customer-support', '/support-email-actions', '/ai-coupon-finder',
    '/ai-grocery-shopping',
  ],
};
const LANDING_SLUGS = new Set(
  config.matcher.filter((path) => !NON_LANDING_MATCHERS.has(path)).map((path) => path.slice(1)),
);

const languages = {
  TR: 'tr', IN: 'hi', FR: 'fr', DE: 'de', AT: 'de', NL: 'nl', CN: 'zh',
  RU: 'ru', UA: 'uk', JP: 'ja', KR: 'ko', ID: 'id', TH: 'th', MY: 'ms',
  PH: 'tl', IL: 'he', BR: 'pt', PT: 'pt', VN: 'vi', BD: 'bn', IR: 'fa',
  AZ: 'az', BG: 'bg', GR: 'el', CY: 'el', GE: 'ka', RO: 'ro', MD: 'ro',
};
for (const country of 'ES MX AR BO CL CO CR CU DO EC GT HN NI PA PE PR PY SV UY VE'.split(' ')) {
  languages[country] = 'es';
}
for (const country of 'AE BH DZ EG IQ JO KW LB LY MA OM PS QA SA SD SY TN YE'.split(' ')) {
  languages[country] = 'ar';
}

// Only redirect Companion for locales that have a published /companion/<locale>/ page.
const companionLocales = new Set([
  'ar', 'bn', 'de', 'es', 'fa', 'fr', 'he', 'hi', 'id', 'ja', 'ko',
  'ms', 'nl', 'pt', 'ru', 'th', 'tl', 'tr', 'uk', 'vi', 'zh',
]);

// The FAQ has more translations than the rest of the documentation.
const docsLocales = new Set(['ar', 'de', 'es', 'fr', 'hi', 'id', 'nl', 'tl', 'tr', 'zh']);
const guides = new Set(['apocalypse-mode', 'easy-cli-proxy', 'formats', 'lm-studio',
  'mcp', 'ollama', 'providers', 'safety', 'settings', 'shortcuts']);

function localizedPath(path, locale) {
  if (path === '') return '/' + locale + '/';
  if (path === '/desktop') return path + '/' + locale + '/';
  if (path === '/companion') return companionLocales.has(locale) ? path + '/' + locale + '/' : undefined;
  const useCase = path.match(/^\/use-cases\/([\w-]+)$/);
  if (useCase) return `/use-cases/${useCase[1]}/${locale}/`;
  if (LANDING_SLUGS.has(path.slice(1))) return `${path}/${locale}/`;
  if (path === '/docs/faq') return '/docs/' + locale + '/faq/';
  if (!docsLocales.has(locale)) return;
  if (path === '/docs') return '/docs/' + locale + '/';
  const guide = path.slice('/docs/'.length);
  if (path.startsWith('/docs/') && guides.has(guide)) return '/docs/' + locale + '/' + guide + '/';
}

export default function middleware(request) {
  const { headers } = request;
  if (request.method !== 'GET' || headers.get('sec-fetch-site') !== 'cross-site'
      || headers.get('sec-fetch-dest') !== 'document') return;
  const locale = languages[headers.get('x-vercel-ip-country')?.toUpperCase()];
  if (!locale) return;
  const url = new URL(request.url);
  if (url.searchParams.has('lang')) return;
  const target = localizedPath(url.pathname.replace(/\/$/, ''), locale);
  if (!target) return;
  url.pathname = target;
  return new Response(null, {
    status: 307,
    headers: { Location: url.href, 'Cache-Control': 'private, no-store' },
  });
}
