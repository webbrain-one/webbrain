// Writes web/sitemap.xml for every localized page (home, /arc/, /docs/ in
// every language in build.mjs, plus the English-only /os/). Each <url> carries
// hreflang alternates for all languages and x-default, mirroring the
// <link rel="alternate"> tags on the pages themselves.
//
//   node scripts/i18n/sitemap.mjs        (or: npm run web:sitemap)

import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, '..', '..', 'web');
const SITE = 'https://murshid.one';
const LANGS = ['tr', 'ar', 'fa', 'hi', 'az', 'he', 'el', 'ru', 'uk', 'ku', 'bg', 'ro', 'ka',
  'es', 'fr', 'zh', 'ja', 'ko', 'id', 'th', 'ms', 'tl', 'pt', 'vi', 'bn', 'nl', 'de'];
const PAGES = ['', 'arc/', 'docs/'];
const ALTS = ['en', ...LANGS];

const urlBlock = (page, lang) => {
  const loc = lang === 'en' ? page : `${lang}/${page}`;
  const links = ALTS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}/${l === 'en' ? '' : l + '/'}${page}" />`).join('\n');
  return `  <url>\n    <loc>${SITE}/${loc}</loc>\n${links}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/${page}" />\n  </url>`;
};

const blocks = [];
for (const p of PAGES) {
  blocks.push(urlBlock(p, 'en'));
  for (const l of LANGS) blocks.push(urlBlock(p, l));
}
blocks.push(`  <url>\n    <loc>${SITE}/os/</loc>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/os/" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/os/" />\n  </url>`);

writeFileSync(resolve(web, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${blocks.join('\n')}\n</urlset>\n`);
console.log(`wrote web/sitemap.xml (${blocks.length} urls)`);
