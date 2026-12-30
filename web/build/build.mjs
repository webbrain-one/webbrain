#!/usr/bin/env node
/**
 * WebBrain marketing-site build.
 *
 * Reads web/build/template.html (the homepage), web/build/websites-template.html,
 * web/build/desktop-template.html, web/build/faq-template.html,
 * web/build/landing-template.html + landing.json + landing.css,
 * web/build/use-cases.json + use-cases.css for published demos,
 * web/build/ambassadors-template.html,
 * and web/build/locales/*.json and writes:
 *   web/index.html                       the homepage: the browser extension
 *   web/{es,fr,tr,zh,...}/index.html     first, then WebBrain for websites
 *   web/websites/index.html              WebBrain for websites (English)
 *   web/{ai-browser-agent,automate-chrome-with-ai,local-ai-browser,
 *        ollama-browser-agent,ai-web-research,web-data-extraction,
 *        ai-page-summarizer}/index.html   search-intent landing pages, plus
 *        /<slug>/<locale>/index.html in every other locale (landing.json
 *        translations in web/build/locales/landing/)
 *   web/use-cases/<slug>/index.html       video walkthroughs, plus
 *        /use-cases/<slug>/<locale>/index.html (locales/use-cases/)
 *   web/desktop/{,es/,fr/,tr/,...}index.html   desktop product chooser
 *   web/docs/faq/index.html
 *   web/docs/{es,fr,tr,zh,...}/faq/index.html
 *   web/ambassadors/index.html            ambassador program (English)
 *   web/privacy.html                     (footer only; the page is hand-written)
 *   web/sitemap.xml
 *   web/robots.txt
 *
 * Template uses {{t:key}} / {{t-html:key}} markers, plus a few build-only
 * placeholders the script fills per locale:
 *   {{locale_code}}      e.g. "en", "es"
 *   {{locale_bcp47}}     e.g. "en-US", "es-ES" (used in og:locale)
 *   {{locale_home_url}}  e.g. "https://webbrain.one/" or ".../es/" (brand link)
 *   {{page_url}}         canonical URL of the page being rendered
 *   {{browser_path}}     the browser extension's page: the localized homepage
 *                        ("/" or "/es/"); /browser/ redirects there
 *   {{companion_path}}   the Companion page: "/companion/" or "/companion/es/"
 *   {{desktop_path}}     localized desktop page: "/desktop/" or "/desktop/es/"
 *   {{standalone_browser_url}} localized Murshid landing page, with English fallback
 *   {{websites_path}}    "/websites/"
 *   <!-- if websites -->…<!-- else websites -->…<!-- end websites -->
 *                        kept or dropped by WEBSITES_LAUNCHED (site-footer.mjs)
 *   {{sites_dashboard_url}} the private WebBrain for websites dashboard
 *   {{docs_url}}         English docs, or the secondary Chinese docs for zh
 *   {{hreflang_links}}   <link rel="alternate" ...> block for this page
 *   {{faq_url}}          localized FAQ path under /docs/
 *   {{faq_language_routes}} safe locale-to-FAQ route map for the selector
 *   {{faq_jsonld}}       FAQPage schema block generated from faq.* keys
 *   {{plausible_analytics}} shared privacy-friendly analytics partial
 *   {{feature_tools_styles}} / {{feature_tools}} shared browser tool links
 *   {{site_footer_styles}} / {{site_footer}} the footer every page shares
 *                        (web/build/site-footer.mjs)
 *   {{sites_demo_site_id}} the site the homepage's live demo loads
 *
 * {{t:key}} → plain-text substitution, HTML-escaped.
 * {{t-html:key}} → raw substitution (value is expected to be HTML-ready).
 * Use t-html only for values containing intentional inline HTML like
 * <strong>, <a>, <code>.
 *
 * There is NO dependency on npm packages — pure Node ESM.
 */

import { copyFile, cp, readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PLAUSIBLE_ANALYTICS } from './plausible.mjs';
import { FEATURE_TOOLS, FEATURE_TOOLS_STYLES } from './feature-tools.mjs';
import { withSocialProof } from './social-proof.mjs';
import {
  BLUESKY_PROFILE_URL,
  HUGGINGFACE_PROFILE_URL,
  MASTODON_PROFILE_URL,
  SHOW_MASTODON,
  SITE_FOOTER_STYLES,
  USE_CASES,
  WEBSITES_LAUNCHED,
  siteFooter,
  useCaseLinks,
  withSiteFooter,
} from './site-footer.mjs';
import { renderResearchPages, researchPathFor } from './research.mjs';
import { renderLandingShell, renderLandingPages, landingPathFor, ENGLISH_CHROME, LANDING_CHROME_KEYS } from './landing.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');           // web/
const BUILD_DIR = __dirname;                          // web/build/
const LOCALES_DIR = path.join(BUILD_DIR, 'locales');
// template.html is the homepage, led by the browser extension.
const TEMPLATE_PATH = path.join(BUILD_DIR, 'template.html');
const WEBSITES_TEMPLATE_PATH = path.join(BUILD_DIR, 'websites-template.html');
const DESKTOP_TEMPLATE_PATH = path.join(BUILD_DIR, 'desktop-template.html');
const FAQ_TEMPLATE_PATH = path.join(BUILD_DIR, 'faq-template.html');
// Research: web/build/research.json rendered into research-template.html.
const RESEARCH_TEMPLATE_PATH = path.join(BUILD_DIR, 'research-template.html');
const RESEARCH_DATA_PATH = path.join(BUILD_DIR, 'research.json');
const RESEARCH_STYLES_PATH = path.join(BUILD_DIR, 'research.css');
// Search-intent landing pages: web/build/landing.json rendered into
// landing-template.html with landing.css.
const LANDING_TEMPLATE_PATH = path.join(BUILD_DIR, 'landing-template.html');
const LANDING_DATA_PATH = path.join(BUILD_DIR, 'landing.json');
const LANDING_STYLES_PATH = path.join(BUILD_DIR, 'landing.css');
const USE_CASES_STYLES_PATH = path.join(BUILD_DIR, 'use-cases.css');
// The ambassador program page is English-only; unlike the landing pages it
// carries its own copy and markup, and just reuses the shared chrome.
const AMBASSADORS_TEMPLATE_PATH = path.join(BUILD_DIR, 'ambassadors-template.html');
const RESEARCH_INDEX_STYLES_PATH = path.join(ROOT, 'assets', 'research', 'mosaic.css');
const SITE_ORIGIN = 'https://webbrain.one';
const SOCIAL_IMAGE_URL = `${SITE_ORIGIN}/og-image.png`;
const WEBSITES_PATH = '/websites/';
// WebBrain for websites: the private dashboard that issues embed scripts.
const SITES_DASHBOARD_URL = 'https://sites.webbrain.one';
// The dashboard site the homepage's "Demo" button loads, so visitors try the
// real assistant on webbrain.one itself. The dashboard creates it on first run.
const SITES_DEMO_SITE_ID = 'site_webbrain_one';
const LOGO_IMAGE_URL = `${SITE_ORIGIN}/logo-github.png`;

// Locale config. The default locale (en) renders to web/index.html;
// the others render to web/<code>/index.html.
const LOCALES = JSON.parse(await readFile(new URL('./languages.json', import.meta.url), 'utf8'));
const DESKTOP_PATH = '/desktop/';
const STANDALONE_BROWSER_URL = 'https://murshid.one/';
const STANDALONE_BROWSER_LOCALES = new Set(['ar', 'az', 'bg', 'el', 'fa', 'he', 'hi', 'ka', 'ku', 'ro', 'ru', 'tr', 'uk']);

// Keep the website on the same bundled 4:3 flag artwork as the extension
// language picker. The web build copies only the flags used by web locales.
const LANGUAGE_FLAG_CODES = {
  en: 'us',
  es: 'es',
  fr: 'fr',
  tr: 'tr',
  zh: 'cn',
  ru: 'ru',
  uk: 'ua',
  ar: 'sa',
  ja: 'jp',
  ko: 'kr',
  id: 'id',
  th: 'th',
  ms: 'my',
  tl: 'ph',
  he: 'il',
  hi: 'in',
  pt: 'br',
  vi: 'vn',
  bn: 'bd',
  fa: 'ir',
  nl: 'nl',
  de: 'de',
  az: 'az',
  el: 'gr',
  ku: 'ku',
  bg: 'bg',
  ro: 'ro',
  ka: 'ge',
};
const FLAG_SOURCE_DIR = path.resolve(ROOT, '../src/chrome/icons/flags');
const FLAG_OUTPUT_DIR = path.join(ROOT, 'assets', 'flags');

// Reuse the exact provider marks shown in Settings instead of maintaining a
// second website-only icon set. These filenames intentionally match provider
// ids so adding or auditing a homepage node stays straightforward.
const PROVIDER_ICON_FILES = [
  'llamacpp.svg',
  'ollama.svg',
  'openai.svg',
  'anthropic.svg',
  'openrouter.svg',
  'lmstudio.svg',
  'vllm.svg',
  'xai.svg',
  'gemini.svg',
  'deepseek.svg',
  'mistral.svg',
  'webbrain_cloud.png',
];
const PROVIDER_ICON_SOURCE_DIR = path.resolve(ROOT, '../src/chrome/icons/providers');
const PROVIDER_ICON_OUTPUT_DIR = path.join(ROOT, 'assets', 'providers');

// The demo scenes share the same extension chrome and keep their own transcript.
const MOCKUP_PANEL_HEADER = `<div class="sp-header" aria-hidden="true">
              <div class="sp-tools">
                <span class="sp-tool"><svg viewBox="0 0 24 24"><use href="#sp-icon-language"/></svg></span>
                <span class="sp-tool"><svg viewBox="0 0 24 24"><use href="#sp-icon-scale"/></svg></span>
                <span class="sp-tool"><svg viewBox="0 0 24 24"><use href="#sp-icon-settings"/></svg></span>
                <span class="sp-tool"><svg viewBox="0 0 24 24"><use href="#sp-icon-expand"/></svg></span>
              </div>
              <div class="sp-conversation-tools">
                <span class="sp-tool"><svg viewBox="0 0 24 24"><use href="#sp-icon-history"/></svg></span>
                <span class="sp-tool"><svg viewBox="0 0 24 24"><use href="#sp-icon-plus"/></svg></span>
              </div>
            </div>`;

function mockupPanelComposer(command) {
  const typing = command
    ? `<code class="sp-typing" dir="ltr" style="--chars:${command.length}">${escHtml(command)}</code>`
    : '';
  return `<div class="sp-input" aria-hidden="true">
              <div class="sp-input-box">${typing}
                <span class="sp-placeholder">{{t:hero.mockup.input_placeholder}}</span>
                <div class="sp-toolbar">
                  <span class="sp-tool"><svg viewBox="0 0 24 24"><use href="#sp-icon-attach"/></svg></span>
                  <span class="sp-model">
                    <span class="sp-model-icon"><img src="/assets/providers/webbrain_cloud.png" alt="" width="18" height="18"></span>
                    <svg viewBox="0 0 24 24"><use href="#sp-icon-caret"/></svg>
                  </span>
                  <span class="sp-tool sp-permissions"><svg viewBox="0 0 24 24"><use href="#sp-icon-permissions"/></svg></span>
                  <span class="sp-tool"><svg viewBox="0 0 24 24"><use href="#sp-icon-mic"/></svg></span>
                  <span class="sp-tool sp-send"><svg viewBox="0 0 24 24"><use href="#sp-icon-send"/></svg></span>
                </div>
              </div>
            </div>`;
}

async function syncLanguageFlagAssets() {
  const missingFlagLocale = LOCALES.find((locale) => !LANGUAGE_FLAG_CODES[locale.code]);
  if (missingFlagLocale) {
    throw new Error(`Missing website flag mapping for locale: ${missingFlagLocale.code}`);
  }

  await mkdir(FLAG_OUTPUT_DIR, { recursive: true });
  await Promise.all([
    ...new Set(LOCALES.map((locale) => LANGUAGE_FLAG_CODES[locale.code])),
  ].map((flagCode) => copyFile(
    path.join(FLAG_SOURCE_DIR, `${flagCode}.svg`),
    path.join(FLAG_OUTPUT_DIR, `${flagCode}.svg`),
  )));
  await copyFile(
    path.join(FLAG_SOURCE_DIR, 'LICENSE.flag-icons.txt'),
    path.join(FLAG_OUTPUT_DIR, 'LICENSE.flag-icons.txt'),
  );
}

async function syncProviderIconAssets() {
  await mkdir(PROVIDER_ICON_OUTPUT_DIR, { recursive: true });
  await Promise.all(PROVIDER_ICON_FILES.map((file) => copyFile(
    path.join(PROVIDER_ICON_SOURCE_DIR, file),
    path.join(PROVIDER_ICON_OUTPUT_DIR, file),
  )));
}

const FAQ_KEYS = [
  // Order matters — this is the rendered order in-page AND in JSON-LD.
  'faq.why_install_webbrain',
  'faq.alt_claude',
  'faq.cloud_subscription',
  'faq.manage_subscription',
  'faq.subscription_unrecognized',
  'faq.cloud_sync',
  'faq.vs_frameworks',
  'faq.workflow_editor',
  'faq.offline',
  'faq.emergency_box',
  'faq.models_supported',
  'faq.recommended_model',
  'faq.webgpu_apocalypse',
  'faq.cors',
  'faq.ollama_origins',
  'faq.firefox',
  'faq.firefox_sidebar_move',
  'faq.vivaldi_dialogs',
  'faq.safe',
  'faq.cdp',
  'faq.disable_approval_questions',
  'faq.scraping',
  'faq.api_mutations',
  'faq.lm_studio',
  'faq.scroll_during_run',
  'faq.tab_switch_during_run',
  'faq.profile',
  'faq.screenshot_redaction',
  'faq.cookies_paywalls',
  'faq.multilingual',
  'faq.page_context',
  'faq.offline_licensing',
  'faq.token_conscious',
  'faq.contribute',
];

const FAQ_GROUPS = ['about', 'cloud', 'models', 'browsers', 'safety'];
const FAQ_CATEGORY = {
  'faq.why_install_webbrain': 'about',
  'faq.alt_claude': 'about',
  'faq.vs_frameworks': 'about',
  'faq.workflow_editor': 'about',
  'faq.firefox': 'about',
  'faq.scraping': 'about',
  'faq.multilingual': 'about',
  'faq.contribute': 'about',
  'faq.cloud_subscription': 'cloud',
  'faq.manage_subscription': 'cloud',
  'faq.subscription_unrecognized': 'cloud',
  'faq.cloud_sync': 'cloud',
  'faq.token_conscious': 'cloud',
  'faq.offline': 'models',
  'faq.emergency_box': 'models',
  'faq.models_supported': 'models',
  'faq.recommended_model': 'models',
  'faq.webgpu_apocalypse': 'models',
  'faq.cors': 'models',
  'faq.ollama_origins': 'models',
  'faq.lm_studio': 'models',
  'faq.firefox_sidebar_move': 'browsers',
  'faq.vivaldi_dialogs': 'browsers',
  'faq.scroll_during_run': 'browsers',
  'faq.tab_switch_during_run': 'browsers',
  'faq.cookies_paywalls': 'browsers',
  'faq.safe': 'safety',
  'faq.cdp': 'safety',
  'faq.disable_approval_questions': 'safety',
  'faq.api_mutations': 'safety',
  'faq.profile': 'safety',
  'faq.screenshot_redaction': 'safety',
  'faq.page_context': 'safety',
  'faq.offline_licensing': 'safety',
};

const FAQ_PAGE_KEYS = [
  'faq.label',
  'faq.title',
  'faq.page.skip_to_main',
  'faq.page.lede',
  'faq.page.search',
  'faq.page.no_results',
  'faq.page.topics',
  ...FAQ_GROUPS.map((group) => `faq.category.${group}`),
  ...FAQ_KEYS.flatMap((base) => [`${base}.q`, `${base}.a_html`]),
];

const STRIPE_SUBSCRIBE_URL = 'https://buy.stripe.com/bJebJ13at2kc5XP7eY8g00a';

function escHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function serializeScriptJson(value, space) {
  // JSON string escaping does not protect an HTML script element's raw-text
  // boundary. Encode HTML-significant characters without changing JSON data.
  return JSON.stringify(value, null, space)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function escJson(s) {
  return serializeScriptJson(String(s == null ? '' : s)).slice(1, -1);
}

function homeUrlFor(locale) {
  return locale.isDefault ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}/${locale.code}/`;
}

function homePathFor(locale) {
  return locale.isDefault ? '/' : `/${locale.code}/`;
}

// The browser extension lives on the homepage; /browser/ redirects there.
function browserPathFor(locale) {
  return homePathFor(locale);
}

function pageUrlFor(page, locale, slug = null) {
  if (page === 'websites') return websitesUrlFor(locale);
  if (page === 'ambassadors') return `${SITE_ORIGIN}/ambassadors/`;
  if (page === 'desktop') return desktopUrlFor(locale);
  if (page === 'landing' && slug) return `${SITE_ORIGIN}${landingPathFor(slug, locale.isDefault ? null : locale.code)}`;
  if (page === 'use-case' && slug) return `${SITE_ORIGIN}${useCasePathFor(slug, locale.isDefault ? null : locale.code)}`;
  return homeUrlFor(locale);
}

// Localized use-case URL; kept in sync with useCasePathFor in use-cases.mjs
// (imported lazily there so this module's static imports stay sandbox-safe).
function useCasePathFor(slug, localeCode = null) {
  return localeCode && localeCode !== 'en'
    ? `/use-cases/${slug}/${localeCode}/`
    : `/use-cases/${slug}`;
}

function desktopPathFor(locale) {
  return locale.isDefault ? DESKTOP_PATH : `${DESKTOP_PATH}${locale.code}/`;
}

function desktopUrlFor(locale) {
  return `${SITE_ORIGIN}${desktopPathFor(locale)}`;
}

// WebBrain for websites is localized into English plus WEBSITES_LANGS; other
// locales keep linking to the English page (no localized page exists yet).
const WEBSITES_LANGS = ['tr', 'fr', 'zh'];

function websitesHasLocalizedPage(locale) {
  return locale.isDefault || WEBSITES_LANGS.includes(locale.code);
}

function websitesPathFor(locale) {
  if (!websitesHasLocalizedPage(locale)) return WEBSITES_PATH;
  return locale.isDefault ? WEBSITES_PATH : `${WEBSITES_PATH}${locale.code}/`;
}

function websitesUrlFor(locale) {
  return `${SITE_ORIGIN}${websitesPathFor(locale)}`;
}

function standaloneBrowserUrlFor(locale) {
  return STANDALONE_BROWSER_LOCALES.has(locale.code)
    ? `${STANDALONE_BROWSER_URL}${locale.code}/`
    : STANDALONE_BROWSER_URL;
}

// The desktop Companion app's page is published in these non-English locales.
const COMPANION_LOCALES = new Set([
  'ar', 'bn', 'de', 'es', 'fa', 'fr', 'he', 'hi', 'id', 'ja', 'ko',
  'ms', 'nl', 'pt', 'ru', 'th', 'tl', 'tr', 'uk', 'vi', 'zh',
]);

function companionPathFor(locale) {
  return !locale.isDefault && COMPANION_LOCALES.has(locale.code)
    ? `/companion/${locale.code}/`
    : '/companion/';
}

function faqPathFor(locale) {
  return locale.isDefault ? '/docs/faq/' : `/docs/${locale.code}/faq/`;
}

function faqUrlFor(locale) {
  return `${SITE_ORIGIN}${faqPathFor(locale)}`;
}

// Localized blog archives live under /blog/<code>/ like /docs/<code>/; the
// English archive stays at /blog/. Mirror blogPath() in scripts/build-blog.mjs.
function blogPathFor(locale) {
  return locale.isDefault ? '/blog/' : `/blog/${locale.code}/`;
}

function blogUrlFor(locale) {
  return `${SITE_ORIGIN}${blogPathFor(locale)}`;
}

// Localized blog archives are only built for these non-English locales
// (see builtCodes in scripts/build-blog.mjs); other site languages fall
// back to the English archive, so the sitemap must not advertise them.
const BLOG_LOCALES = new Set([
  'ar', 'bn', 'de', 'es', 'fa', 'fr', 'he', 'hi', 'id', 'ja', 'ko',
  'ms', 'nl', 'pt', 'ru', 'th', 'tl', 'tr', 'uk', 'vi', 'zh',
]);

// Locales that have a full translated user-guide set under /docs/<code>/.
const TRANSLATED_DOCS_LANGS = ['zh', 'hi', 'fr', 'es', 'de', 'ar', 'tr', 'nl', 'id', 'tl'];
const TRANSLATED_DOCS = Object.fromEntries(TRANSLATED_DOCS_LANGS.map((code) => [code, `/docs/${code}/`]));
// Guide pages that exist in every translated set.
const TRANSLATED_DOCS_PAGES = ['', 'settings/', 'providers/', 'easy-cli-proxy/', 'safety/', 'apocalypse-mode/', 'formats/', 'mcp/', 'lm-studio/', 'ollama/', 'shortcuts/'];

function docsPathFor(locale) {
  return TRANSLATED_DOCS[locale.code] || '/docs/';
}

// The footer's no-JavaScript language list, in the language picker's order.
const FOOTER_LANGUAGE_ORDER = ['en', 'hi', 'zh', 'ar', 'az', 'bn', 'bg', 'nl', 'tl', 'fr', 'ka', 'de', 'el', 'he', 'id', 'ja', 'ko', 'ku', 'ms', 'fa', 'pt', 'ro', 'ru', 'es', 'th', 'tr', 'uk', 'vi'];

function validateFooterLanguageOrder() {
  const codes = LOCALES.map((l) => l.code);
  const unlisted = codes.filter((code) => !FOOTER_LANGUAGE_ORDER.includes(code));
  const unknown = FOOTER_LANGUAGE_ORDER.filter((code) => !codes.includes(code));
  if (unlisted.length || unknown.length) {
    throw new Error(`FOOTER_LANGUAGE_ORDER is out of date (unlisted: ${unlisted.join(', ') || 'none'}; unknown: ${unknown.join(', ') || 'none'})`);
  }
}

function siteFooterFor(dict, locale, page, slug = null) {
  const languagePathFor = { home: homePathFor, desktop: desktopPathFor }[page];
  const languages = languagePathFor
    ? FOOTER_LANGUAGE_ORDER.map((code) => {
        const target = LOCALES.find((l) => l.code === code);
        return { code, label: target.label, href: languagePathFor(target) };
      })
    : (page === 'landing' && slug)
      ? FOOTER_LANGUAGE_ORDER.map((code) => {
          const target = LOCALES.find((l) => l.code === code);
          return { code, label: target.label, href: landingPathFor(slug, target.isDefault ? null : target.code) };
        })
      : (page === 'use-case' && slug)
        ? FOOTER_LANGUAGE_ORDER.map((code) => {
            const target = LOCALES.find((l) => l.code === code);
            const p = useCasePathFor(slug, target.isDefault ? null : target.code);
            return { code, label: target.label, href: p.endsWith('/') ? p : `${p}/` };
          })
        : [];
  return siteFooter(dict, {
    browserPath: browserPathFor(locale),
    websitesPath: WEBSITES_LAUNCHED ? websitesPathFor(locale) : null,
    companionPath: companionPathFor(locale),
    // Every page's footer points at the Desktop chooser, in the page's language.
    desktopPath: desktopPathFor(locale),
    docsPath: docsPathFor(locale),
    faqPath: faqPathFor(locale),
    languages,
    locale: locale.code,
  });
}

function buildHreflangBlock(urlFor = homeUrlFor) {
  const links = LOCALES.map(
    (l) => `  <link rel="alternate" hreflang="${l.code}" href="${urlFor(l)}">`,
  );
  // x-default points at the default (English) version of the page.
  const xDefault = `  <link rel="alternate" hreflang="x-default" href="${urlFor(LOCALES[0])}">`;
  return [...links, xDefault].join('\n');
}

// Headlines in most languages run longer than the English one. Measure
// roughly how wide the homepage headline will be (CJK and Hangul glyphs are
// about twice as wide as Latin letters) so long ones get the full-width layout.
function headlineWidth(text) {
  let width = 0;
  for (const ch of String(text || '')) {
    width += /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/u.test(ch) ? 2 : 1;
  }
  return width;
}

function homeTitleSize(dict) {
  const suffix = WEBSITES_LAUNCHED ? '' : '_browser';
  return headlineWidth(`${dict[`home.title_line1${suffix}`] || ''} ${dict[`home.title_line2${suffix}`] || ''}`) > 45 ? 'long' : 'short';
}

function hreflangBlockFor(page, slug = null) {
  // WebBrain for websites is localized into English plus WEBSITES_LANGS; only
  // those alternates exist. Research and ambassador pages stay English-only;
  // landing and use-case pages exist in every locale under /<slug>/<locale>/.
  if (page === 'websites') {
    const langs = LOCALES.filter((l) => l.isDefault || WEBSITES_LANGS.includes(l.code));
    const links = langs.map((l) => `  <link rel="alternate" hreflang="${l.code}" href="${websitesUrlFor(l)}">`);
    const xDefault = `  <link rel="alternate" hreflang="x-default" href="${websitesUrlFor(LOCALES[0])}">`;
    return [...links, xDefault].join('\n');
  }
  if (page === 'landing' && slug) {
    return buildHreflangBlock((l) => `${SITE_ORIGIN}${landingPathFor(slug, l.isDefault ? null : l.code)}`);
  }
  if (page === 'use-case' && slug) {
    return buildHreflangBlock((l) => `${SITE_ORIGIN}${useCasePathFor(slug, l.isDefault ? null : l.code)}`);
  }
  if (page === 'research' || page === 'ambassadors') return '';
  if (page === 'desktop') return buildHreflangBlock(desktopUrlFor);
  return buildHreflangBlock(homeUrlFor);
}

function buildFaqHreflangBlock() {
  const links = LOCALES.map(
    (locale) => `  <link rel="alternate" hreflang="${locale.code}" href="${faqUrlFor(locale)}">`,
  );
  const xDefault = `  <link rel="alternate" hreflang="x-default" href="${faqUrlFor(LOCALES[0])}">`;
  return [...links, xDefault].join('\n');
}

function faqAnchorFor(base) {
  return base.replace(/^faq\./, '').replace(/_/g, '-');
}

function faqKeysForGroup(group) {
  return FAQ_KEYS.filter((base) => FAQ_CATEGORY[base] === group);
}

// The WebBrain-vs-AI-agent-frameworks comparison table, rebuilt from the shared
// compare.* locale keys so it can live inside the FAQ answer instead of the
// homepage. The WebBrain column is highlighted on the rows where it is the
// differentiator, exactly as the homepage table did.
function buildFaqCompareTable(dict) {
  const cell = (key) => escHtml(dict[key] || '');
  const rows = [
    ['compare.row.what_is_it', 'compare.cell.extension_end_user', 'compare.cell.framework_sdk', true],
    ['compare.row.target_user', 'compare.cell.anyone', 'compare.cell.developers', true],
    ['compare.row.install', 'compare.cell.one_click', 'compare.cell.python_docker', true],
    ['compare.row.ui', 'compare.cell.builtin_panel', 'compare.cell.no_ui', true],
    ['compare.row.browser_control', 'compare.cell.content_script_lightweight', 'compare.cell.cdp_full', false],
    ['compare.row.multi_tab', 'compare.cell.per_tab_chats', 'compare.cell.programmable_multitab', false],
    ['compare.row.headless', 'compare.cell.headless_no', 'compare.cell.headless_yes', false],
    ['compare.row.extensibility', 'compare.cell.custom_providers', 'compare.cell.python_sdk', false],
    ['compare.row.best_for', 'compare.cell.daily_ai', 'compare.cell.scraping_testing', true],
  ];
  const body = rows
    .map(([aspect, webbrain, frameworks, highlight]) => (
      `            <tr><td>${cell(aspect)}</td><td${highlight ? ' class="highlight"' : ''}>${cell(webbrain)}</td><td>${cell(frameworks)}</td></tr>`
    ))
    .join('\n');
  return `
        <div class="faq-compare">
          <h4 class="faq-compare-heading">${dict['compare.vs_frameworks.heading_html'] || ''}</h4>
          <div class="compare-table-wrap">
            <table class="compare-table">
              <thead>
                <tr>
                  <th>${cell('compare.col_aspect')}</th>
                  <th class="highlight">${cell('compare.col_webbrain')}</th>
                  <th>${cell('compare.col_frameworks')}</th>
                </tr>
              </thead>
              <tbody>
${body}
              </tbody>
            </table>
          </div>
        </div>`;
}

function answerHtml(value) {
  const html = String(value || '').trim();
  return /^<p(?:\s|>)/i.test(html) ? html : `<p>${html}</p>`;
}

function buildFaqSections(dict) {
  return FAQ_GROUPS.map((group) => {
    const items = faqKeysForGroup(group);
    const questions = items.map((base) => {
      const id = faqAnchorFor(base);
      // The "vs. AI agent frameworks" answer carries the comparison table that
      // used to sit on the homepage; build it from the shared compare.* keys.
      const table = base === 'faq.vs_frameworks' ? buildFaqCompareTable(dict) : '';
      return `      <details class="faq-question" id="${id}" data-faq-item>
        <summary><span>${escHtml(dict[`${base}.q`])}</span><span class="faq-question-mark" aria-hidden="true"></span></summary>
        <div class="faq-answer">${answerHtml(dict[`${base}.a_html`])}${table}</div>
      </details>`;
    }).join('\n');
    return `    <section class="faq-topic" id="topic-${group}" data-faq-topic>
      <header class="faq-topic-header">
        <h2>${escHtml(dict[`faq.category.${group}`])}</h2>
        <span aria-label="${items.length}">${items.length}</span>
      </header>
${questions}
    </section>`;
  }).join('\n');
}

function buildFaqSidebarLinks(dict) {
  return FAQ_GROUPS.map((group) => (
    `<a href="#topic-${group}">${escHtml(dict[`faq.category.${group}`])}</a>`
  )).join('');
}

function buildFaqLanguageOptions(activeLocale) {
  return LOCALES.map((locale) => (
    `<option value="${locale.code}"${locale.code === activeLocale.code ? ' selected' : ''}>${escHtml(locale.label)}</option>`
  )).join('');
}

function buildFaqLanguageRoutes() {
  return serializeScriptJson(Object.fromEntries(
    LOCALES.map((locale) => [locale.code, faqPathFor(locale)]),
  ));
}

// The Desktop page's top language picker: options + a JS route map. Without
// scripting the footer's <a href> language list (already rendered by the shared
// footer) is revealed instead, so the picker is progressive enhancement.
function buildDesktopLanguageOptions(activeLocale) {
  return LOCALES.map((locale) => (
    `<option value="${locale.code}"${locale.code === activeLocale.code ? ' selected' : ''}>${escHtml(locale.label)}</option>`
  )).join('');
}

function buildDesktopLanguageRoutes() {
  return serializeScriptJson(Object.fromEntries(
    LOCALES.map((locale) => [locale.code, desktopPathFor(locale)]),
  ));
}

function validateFaqLocale(dict, localeCode) {
  const missing = FAQ_PAGE_KEYS.filter((key) => !String(dict[key] || '').trim());
  if (missing.length) {
    throw new Error(`[${localeCode}] missing FAQ translations: ${missing.join(', ')}`);
  }
}

function validateFaqRegistry() {
  const uncategorized = FAQ_KEYS.filter((base) => !FAQ_CATEGORY[base]);
  const unknown = Object.keys(FAQ_CATEGORY).filter((base) => !FAQ_KEYS.includes(base));
  if (uncategorized.length || unknown.length) {
    throw new Error(`Invalid FAQ category registry. Uncategorized: ${uncategorized.join(', ') || 'none'}; unknown: ${unknown.join(', ') || 'none'}`);
  }
}

function htmlToPlain(html) {
  // Good-enough HTML → plain text for JSON-LD. Strips tags, collapses
  // whitespace, keeps entities like &amp; readable.
  return String(html)
    .replace(/<\/?(p|br|li|ul|ol|div)[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildFaqJsonLd(dict, localeBcp47) {
  // We build the JSON object first, then stringify — safer than string concat
  // on every answer body.
  const mainEntity = [];
  for (const base of FAQ_KEYS) {
    const q = dict[`${base}.q`];
    const aHtml = dict[`${base}.a_html`];
    if (!q || !aHtml) continue;
    mainEntity.push({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: htmlToPlain(aHtml) },
    });
  }
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: localeBcp47,
    mainEntity,
  };
  return serializeScriptJson(payload, 2);
}

function buildSoftwareJsonLd(dict, locale) {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'WebBrain',
    applicationCategory: 'BrowserApplication',
    operatingSystem: 'Chrome, Edge, Firefox',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: dict['meta.description'],
    url: homeUrlFor(locale),
    inLanguage: locale.bcp47,
    downloadUrl: 'https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb',
    softwareVersion: dict['meta.software_version'],
    author: { '@type': 'Person', name: 'Emre Sokullu', url: 'https://emresokullu.com' },
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    isAccessibleForFree: true,
    image: LOGO_IMAGE_URL,
    screenshot: SOCIAL_IMAGE_URL,
  };
  return serializeScriptJson(payload, 2);
}

function buildHomeJsonLd(dict, locale) {
  const payload = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_ORIGIN}/#organization`,
        name: 'WebBrain',
        url: `${SITE_ORIGIN}/`,
        logo: LOGO_IMAGE_URL,
        sameAs: [
          'https://github.com/webbrain-one/webbrain',
          ...(SHOW_MASTODON ? [MASTODON_PROFILE_URL] : []),
          BLUESKY_PROFILE_URL,
          HUGGINGFACE_PROFILE_URL,
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        name: 'WebBrain',
        url: homeUrlFor(locale),
        inLanguage: locale.bcp47,
        // home.meta.description also pitches WebBrain for websites.
        description: WEBSITES_LAUNCHED ? dict['home.meta.description'] : dict['meta.description'],
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      },
    ],
  };
  return serializeScriptJson(payload, 2);
}

function buildSubscribeHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WebBrain Compass Subscribe</title>
  <meta name="robots" content="noindex, follow">
  <link rel="canonical" href="${SITE_ORIGIN}/subscribe/">
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #0b0e17;
      color: #e4e4ec;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif;
      line-height: 1.6;
    }
    main { max-width: 520px; text-align: center; }
    .brand {
      font-size: 20px;
      font-weight: 800;
      margin-bottom: 22px;
      color: #a78bfa;
    }
    h1 {
      margin: 0 0 12px;
      font-size: clamp(28px, 5vw, 42px);
      line-height: 1.1;
    }
    p {
      margin: 0 auto 18px;
      color: #a7adbd;
      font-size: 16px;
    }
    a {
      color: #a78bfa;
      font-weight: 700;
      text-decoration: none;
    }
    a:hover { text-decoration: underline; }
    .spinner {
      width: 30px;
      height: 30px;
      margin: 26px auto;
      border: 3px solid rgba(167, 139, 250, 0.25);
      border-top-color: #a78bfa;
      border-radius: 50%;
      animation: spin 0.85s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <main>
    <div class="brand">WebBrain Compass</div>
    <h1 id="subscribe-title">Redirecting to Stripe</h1>
    <p id="subscribe-copy">The payment page will open in a few seconds.</p>
    <p id="checkout-row">If redirect does not work, <a id="checkout-link" href="${STRIPE_SUBSCRIBE_URL}">open Stripe checkout</a>.</p>
    <div class="spinner" aria-hidden="true"></div>
  </main>
  <script>
    const checkoutUrl = new URL(${JSON.stringify(STRIPE_SUBSCRIBE_URL)});
    const clientReferenceId = new URLSearchParams(window.location.search).get('client_reference_id');
    if (clientReferenceId) {
      checkoutUrl.searchParams.set('client_reference_id', clientReferenceId);
      document.getElementById('checkout-link').href = checkoutUrl.toString();
      setTimeout(function () {
        window.location.href = checkoutUrl.toString();
      }, 3500);
    } else {
      document.getElementById('subscribe-title').textContent = 'Open this link from WebBrain';
      document.getElementById('subscribe-copy').textContent = 'You may be using an outdated version of the WebBrain plugin on your browser, please update.';
      document.getElementById('checkout-row').style.display = 'none';
    }
  </script>
</body>
</html>
`;
}

// Templates mark what depends on WebBrain for websites being open:
//   <!-- if websites -->shown once it launches<!-- else websites -->shown until then<!-- end websites -->
// The else part is optional. See WEBSITES_LAUNCHED in site-footer.mjs.
const WEBSITES_BLOCK_RE = /<!-- if websites -->([\s\S]*?)(?:<!-- else websites -->([\s\S]*?))?<!-- end websites -->/g;

function applyLaunchBlocks(html, launched = WEBSITES_LAUNCHED, showMastodon = SHOW_MASTODON) {
  return html
    .replace(WEBSITES_BLOCK_RE, (_, on, off = '') => (launched ? on : off))
    .replace(/^[ \t]*<!-- if mastodon -->\n([\s\S]*?)[ \t]*<!-- end mastodon -->\n/gm, showMastodon ? '$1' : '');
}

// The footer lists every guide. Only these demos have localized homepage
// copy and a wide cover illustration in addition to the video poster.
const FEATURED_CASES = [
  { key: 'news', slug: 'trace-news-sources', site: 'The Guardian' },
  { key: 'hotel', slug: 'check-hotel-cancellation-rules', site: 'Travelodge' },
  { key: 'study', slug: 'make-flashcards-from-wikipedia', site: 'Wikipedia' },
  { key: 'patent', slug: 'read-patent-claims', site: 'Google Patents' },
];

function buildInteractiveCases(locale) {
  const guides = useCaseLinks(locale.code, 'home');
  return guides.map(({ title, href, sites }) => `
    <li><a href="${escHtml(href)}">
      <strong>${escHtml(title)}</strong>
      <span dir="auto">${escHtml(sites)}</span>
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg>
    </a></li>`).join('');
}

function buildUseCasesSection() {
  const slides = [];
  const picks = [];
  for (const { key, slug, site } of FEATURED_CASES) {
    const demo = USE_CASES.find(item => item.slug === slug);
    if (!demo) throw new Error(`Missing featured use case: ${slug}`);
    const duration = `${Math.floor(demo.duration / 60)}:${String(demo.duration % 60).padStart(2, '0')}`;
    const title = `{{t:home.usecases.${key}.title}}`;
    const asset = `/assets/use-cases/${slug}`;
    const current = slides.length === 0;
    slides.push(`
      <article class="case-slide case-${key}" id="case-${key}" aria-labelledby="case-${key}-title"${current ? '' : ' inert'}>
        <img class="case-cover" loading="lazy" src="${asset}.webp" alt="">
        <div class="case-copy">
          <span class="case-source" lang="en" dir="ltr">${escHtml(site)}</span>
          <h3 id="case-${key}-title">${title}</h3>
          <p>{{t:home.usecases.${key}.desc}}</p>
          <div class="case-actions">
            <a class="case-play" href="${asset}.mp4" aria-haspopup="dialog" aria-controls="home-video-dialog">
              <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4 3.5a1.5 1.5 0 0 1 2.25-1.3l11 6.5a1.5 1.5 0 0 1 0 2.6l-11 6.5A1.5 1.5 0 0 1 4 16.5z"/></svg>
              {{t:home.usecases.watch}} <span>${duration}</span>
            </a>
            <a class="case-steps" href="/use-cases/${slug}/" hreflang="en">
              {{t:home.usecases.steps}}
              <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg>
            </a>
          </div>
        </div>
      </article>`);
    picks.push(`
      <button class="case-pick" type="button" aria-controls="case-${key}" aria-label="${title}" aria-current="${current}">
        <img loading="lazy" src="${asset}.webp" alt="">
      </button>`);
  }
  return `<div class="case-slides" aria-live="polite">${slides.join('')}
    </div>
    <div class="case-picks" role="group" aria-label="{{t:hero.mockup.scene_nav_aria}}" hidden>${picks.join('')}
    </div>`;
}

// The /websites/ page language switcher: a dropdown listing only the languages
// that have a localized websites page (English plus WEBSITES_LANGS).
const WEBSITES_LANG_LABELS = { en: 'English', tr: 'Türkçe', fr: 'Français', zh: '中文' };
function buildWebsitesLangSwitch(locale) {
  const langs = LOCALES.filter((l) => websitesHasLocalizedPage(l));
  if (langs.length < 2) return '';
  const current = langs.find((l) => l.code === locale.code) || langs[0];
  const items = langs
    .map((l) => `<a href="${websitesPathFor(l)}" lang="${l.code}"${l.code === current.code ? ' aria-current="true"' : ''}>${escHtml(WEBSITES_LANG_LABELS[l.code] || l.code)}</a>`)
    .join('');
  return `<details class="wb-lang-switch">
      <summary class="wb-lang-switch-btn" aria-label="{{t:nav.language_aria}}" title="{{t:nav.language_aria}}">
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 2a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v3h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-3H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1z"/></svg>
        <span>${escHtml((current.code || 'en').toUpperCase())}</span>
        <svg class="wb-lang-switch-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
      </summary>
      <div class="wb-lang-switch-menu">${items}</div>
    </details>`;
}

// The landing / use-case page header language switcher: a dropdown linking the
// same page in every site language (all exist). Native labels keep it readable;
// the button shows the current language.
function buildLandingLangSwitch(locale, page, slug) {
  if (!slug) return '';
  const hrefFor = (l) => {
    const p = page === 'use-case'
      ? useCasePathFor(slug, l.isDefault ? null : l.code)
      : landingPathFor(slug, l.isDefault ? null : l.code);
    return p.endsWith('/') ? p : `${p}/`;
  };
  const items = LOCALES.map((l) =>
    `<a href="${hrefFor(l)}" lang="${l.code}"${l.dir === 'rtl' ? ' dir="rtl"' : ''}${l.code === locale.code ? ' aria-current="true"' : ''}>${escHtml(l.label)}</a>`,
  ).join('');
  return `<details class="wb-lang-switch">
      <summary class="wb-lang-switch-btn" aria-label="{{t:nav.language_aria}}" title="{{t:nav.language_aria}}">
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 2a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v3h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-3H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1z"/></svg>
        <span>${escHtml(locale.label)}</span>
        <svg class="wb-lang-switch-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
      </summary>
      <div class="wb-lang-switch-menu">${items}</div>
    </details>`;
}

function applyTemplate(template, dict, locale, page = 'home', pageSlug = null) {
  const canonical = homeUrlFor(locale);
  const docsUrl = docsPathFor(locale);

  // Build-time placeholders first (they're fixed per locale, not per key).
  let out = withSocialProof(applyLaunchBlocks(template))
    .replace(/\{\{desktop_path\}\}/g, desktopPathFor(locale))
    .replace(/\{\{standalone_browser_url\}\}/g, standaloneBrowserUrlFor(locale))
    .replace(/\{\{companion_screenshot_locale\}\}/g, locale.code === 'tr' ? 'tr' : 'en')
    .replace(/\{\{locale_code\}\}/g, locale.code)
    .replace(/\{\{locale_code_upper\}\}/g, locale.code.toUpperCase())
    .replace(/\{\{locale_flag_code\}\}/g, LANGUAGE_FLAG_CODES[locale.code])
    .replace(/\{\{language_flag_codes\}\}/g, () => serializeScriptJson(LANGUAGE_FLAG_CODES))
    .replace(/\{\{locale_bcp47\}\}/g, locale.bcp47)
    .replace(/\{\{locale_dir\}\}/g, locale.dir || 'ltr')
    .replace(/\{\{locale_home_url\}\}/g, canonical)
    .replace(/\{\{page_url\}\}/g, pageUrlFor(page, locale, pageSlug))
    .replace(/\{\{browser_path\}\}/g, browserPathFor(locale))
    .replace(/\{\{companion_path\}\}/g, companionPathFor(locale))
    .replace(/\{\{websites_path\}\}/g, websitesPathFor(locale))
    .replace(/\{\{sites_dashboard_url\}\}/g, SITES_DASHBOARD_URL)
    .replace(/\{\{sites_demo_site_id\}\}/g, SITES_DEMO_SITE_ID)
    .replace(/\{\{mockup_panel_header\}\}/g, () => MOCKUP_PANEL_HEADER)
    .replace(/\{\{mockup_panel_composer(?::(\/[a-z -]+))?\}\}/g, (_, command) => mockupPanelComposer(command))
    .replace(/\{\{home_title_size\}\}/g, homeTitleSize(dict))
    .replace(/\{\{use_cases_section\}\}/g, buildUseCasesSection)
    .replace(/\{\{interactive_cases\}\}/g, () => buildInteractiveCases(locale))
    .replace(/\{\{feature_tools_styles\}\}/g, () => FEATURE_TOOLS_STYLES)
    .replace(/\{\{feature_tools\}\}/g, () => FEATURE_TOOLS)
    .replace(/\{\{tool_path:([\w-]+)\}\}/g, (_, toolSlug) => landingPathFor(toolSlug, locale.isDefault ? null : locale.code))
    .replace(/\{\{websites_lang_switch\}\}/g, () => buildWebsitesLangSwitch(locale))
    .replace(/\{\{landing_lang_switch\}\}/g, () => buildLandingLangSwitch(locale, page, pageSlug))
    .replace(/\{\{docs_url\}\}/g, docsUrl)
    .replace(/\{\{docs_language_label\}\}/g, TRANSLATED_DOCS[locale.code]
      ? (LOCALES.find((l) => l.code === locale.code)?.label || locale.code.toUpperCase())
      : 'EN')
    .replace(/\{\{faq_url\}\}/g, faqPathFor(locale))
    .replace(/\{\{faq_canonical\}\}/g, faqUrlFor(locale))
    .replace(/\{\{plausible_analytics\}\}/g, PLAUSIBLE_ANALYTICS)
    .replace(/\{\{site_footer_styles\}\}/g, () => SITE_FOOTER_STYLES)
    .replace(/\{\{site_footer\}\}/g, () => siteFooterFor(dict, locale, page, pageSlug))
    .replace(/\{\{hreflang_links\}\}/g, () => hreflangBlockFor(page, pageSlug))
    .replace(/\{\{faq_hreflang_links\}\}/g, buildFaqHreflangBlock())
    .replace(/\{\{faq_language_options\}\}/g, buildFaqLanguageOptions(locale))
    .replace(/\{\{faq_language_routes\}\}/g, () => buildFaqLanguageRoutes())
    .replace(/\{\{desktop_language_options\}\}/g, buildDesktopLanguageOptions(locale))
    .replace(/\{\{desktop_language_routes\}\}/g, () => buildDesktopLanguageRoutes())
    .replace(/\{\{faq_sidebar_links\}\}/g, buildFaqSidebarLinks(dict))
    .replace(/\{\{faq_sections\}\}/g, buildFaqSections(dict))
    .replace(/\{\{faq_jsonld\}\}/g, () => buildFaqJsonLd(dict, locale.bcp47))
    .replace(/\{\{software_jsonld\}\}/g, () => buildSoftwareJsonLd(dict, locale))
    .replace(/\{\{home_jsonld\}\}/g, () => buildHomeJsonLd(dict, locale));

  // String substitutions. Missing keys fall back to English (already loaded
  // via the English dict being the default we pass in); we flag them below.
  const missing = new Set();

  // t-html first so {{t:...}} inside t-html values (rare but possible) is
  // replaced. Most values don't need both.
  out = out.replace(/\{\{t-html:([a-zA-Z0-9_.-]+)\}\}/g, (_, k) => {
    if (!(k in dict)) { missing.add(k); return ''; }
    return dict[k];
  });
  out = out.replace(/\{\{t:([a-zA-Z0-9_.-]+)\}\}/g, (_, k) => {
    if (!(k in dict)) { missing.add(k); return ''; }
    return escHtml(dict[k]);
  });
  // JSON-embedded values use {{j:key}} so we escape for JSON string context.
  out = out.replace(/\{\{j:([a-zA-Z0-9_.-]+)\}\}/g, (_, k) => {
    if (!(k in dict)) { missing.add(k); return ''; }
    return escJson(dict[k]);
  });
  // URL-encoded values for share intents etc. — {{u:key}} → encodeURIComponent.
  out = out.replace(/\{\{u:([a-zA-Z0-9_.-]+)\}\}/g, (_, k) => {
    if (!(k in dict)) { missing.add(k); return ''; }
    return encodeURIComponent(dict[k]);
  });

  return { html: out, missing };
}

// Identifiers, brand names, URLs and numbers are shared; comparison copy is
// translated in every locale file under locales/landing/.
const LANDING_NON_TRANSLATABLE = new Set(['slug', 'featuredGuide', 'offlineGuide', 'relatedSlugs',
  'id', 'product', 'featureTools', 'chromeOnly', 'relatedGroup', 'type', 'src', 'poster', 'width', 'height', 'href', 'command']);
const USE_CASE_NON_TRANSLATABLE = new Set(['pr', 'slug', 'sourceUrl', 'date', 'duration']);

/**
 * Merges a locale's landing/use-case data over the English data, requiring a
 * non-empty translation for every translatable string (same contract as the
 * Desktop keys in main()). Non-translatable fields always come from English.
 */
function mergeLocalizedData(enValue, localizedValue, nonTranslatable, localeCode, at) {
  if (typeof enValue === 'string') {
    if (typeof localizedValue !== 'string' || !localizedValue.trim()) {
      throw new Error(`[${localeCode}] missing translation at ${at}`);
    }
    return localizedValue;
  }
  if (Array.isArray(enValue)) {
    if (!Array.isArray(localizedValue) || localizedValue.length !== enValue.length) {
      throw new Error(`[${localeCode}] translation at ${at} must have ${enValue.length} items`);
    }
    return enValue.map((item, i) => mergeLocalizedData(item, localizedValue[i], nonTranslatable, localeCode, `${at}[${i}]`));
  }
  if (enValue && typeof enValue === 'object') {
    if (!localizedValue || typeof localizedValue !== 'object') {
      throw new Error(`[${localeCode}] missing translation at ${at}`);
    }
    const out = {};
    for (const [key, value] of Object.entries(enValue)) {
      out[key] = nonTranslatable.has(key)
        ? value
        : mergeLocalizedData(value, localizedValue[key], nonTranslatable, localeCode, `${at}.${key}`);
    }
    return out;
  }
  return enValue;
}

function assertUseCaseAssets() {
  const assets = path.join(ROOT, 'assets', 'use-cases');
  for (const { slug } of USE_CASES) {
    const featured = FEATURED_CASES.some(item => item.slug === slug);
    const files = [`en/${slug}.mp4`, `${slug}.jpg`];
    if (featured) files.push(`${slug}.mp4`, `${slug}.webp`);
    for (const name of files) {
      const file = path.join(assets, name);
      if (!existsSync(file)) throw new Error(`Missing use case asset: ${file}`);
    }
  }
}

async function renderUseCasesForLocale(template, pagesData, styles, chrome, locale) {
  if (!pagesData.length) return [];
  const { renderUseCases } = await import('./use-cases.mjs');
  // The web edits and their spoken transcripts are independent of the YouTube archive.
  const narrations = new Map(pagesData.map(({ slug, transcript }) => [slug, {
    transcript, disclosure: chrome.uc_disclosure,
  }]));
  return renderUseCases(template, pagesData, styles, {
    origin: SITE_ORIGIN, serializeScriptJson, narrations,
    localeCode: locale.code, localeBcp47: locale.bcp47, chrome,
  });
}

function sitemapVideo(video) {
  if (!video) return '';
  const seconds = /^PT(\d+)S$/.exec(video.duration)?.[1];
  return [
    '    <video:video>',
    `      <video:thumbnail_loc>${escHtml(video.thumbnailUrl)}</video:thumbnail_loc>`,
    `      <video:title>${escHtml(video.name)}</video:title>`,
    `      <video:description>${escHtml(video.description)}</video:description>`,
    `      <video:content_loc>${escHtml(video.contentUrl)}</video:content_loc>`,
    ...(seconds ? [`      <video:duration>${seconds}</video:duration>`] : []),
    `      <video:publication_date>${escHtml(video.uploadDate)}</video:publication_date>`,
    '    </video:video>',
  ].join('\n') + '\n';
}

async function main() {
  const { version } = JSON.parse(await readFile(path.join(ROOT, '..', 'package.json'), 'utf8'));
  const template = await readFile(TEMPLATE_PATH, 'utf8');
  const websitesTemplate = await readFile(WEBSITES_TEMPLATE_PATH, 'utf8');
  const desktopTemplate = await readFile(DESKTOP_TEMPLATE_PATH, 'utf8');
  const desktopKeys = ['nav.desktop', ...Array.from(desktopTemplate.matchAll(/\{\{t:([\w.]+)\}\}/g), ([, key]) => key)];
  const websitesKeys = Array.from(websitesTemplate.matchAll(/\{\{t(?:-html)?:([\w.]+)\}\}/g), ([, key]) => key);
  const faqTemplate = await readFile(FAQ_TEMPLATE_PATH, 'utf8');
  const researchTemplate = await readFile(RESEARCH_TEMPLATE_PATH, 'utf8');
  const researchData = JSON.parse(await readFile(RESEARCH_DATA_PATH, 'utf8'));
  const researchStyles = await readFile(RESEARCH_STYLES_PATH, 'utf8');
  const researchIndexStyles = await readFile(RESEARCH_INDEX_STYLES_PATH, 'utf8');
  const researchPages = renderResearchPages(researchTemplate, researchData, {
    origin: SITE_ORIGIN,
    styles: researchStyles,
    indexStyles: researchIndexStyles,
  });
  const landingTemplate = await readFile(LANDING_TEMPLATE_PATH, 'utf8');
  const voiceTemplate = await readFile(path.join(BUILD_DIR, 'voice.html'), 'utf8');
  const voiceStyles = await readFile(path.join(BUILD_DIR, 'voice.css'), 'utf8');
  const landingData = JSON.parse(await readFile(LANDING_DATA_PATH, 'utf8'));
  const landingStyles = await readFile(LANDING_STYLES_PATH, 'utf8');
  const comparisonStyles = await readFile(path.join(BUILD_DIR, 'comparisons.css'), 'utf8');
  const exampleStyles = await readFile(path.join(BUILD_DIR, 'landing-examples.css'), 'utf8');
  const commandStyles = await readFile(path.join(BUILD_DIR, 'landing-commands.css'), 'utf8');
  const useCasesStyles = await readFile(USE_CASES_STYLES_PATH, 'utf8');
  assertUseCaseAssets();
  // Landing + use-case translations: one JSON file per locale under
  // locales/landing/ and locales/use-cases/, merged over the English data and
  // fully validated before anything is written.
  const landingByLocale = {};
  const useCasesByLocale = {};
  const chromeByLocale = {};
  for (const locale of LOCALES) {
    if (locale.isDefault) {
      landingByLocale[locale.code] = landingData;
      useCasesByLocale[locale.code] = USE_CASES;
      chromeByLocale[locale.code] = ENGLISH_CHROME;
      continue;
    }
    const landingFile = JSON.parse(await readFile(path.join(LOCALES_DIR, 'landing', `${locale.code}.json`), 'utf8'));
    const chrome = { ...ENGLISH_CHROME, ...(landingFile.chrome || {}) };
    const missingChrome = LANDING_CHROME_KEYS.filter((key) => typeof (landingFile.chrome || {})[key] !== 'string' || !(landingFile.chrome || {})[key].trim());
    if (missingChrome.length) {
      throw new Error(`[${locale.code}] missing landing chrome strings: ${missingChrome.join(', ')}`);
    }
    chromeByLocale[locale.code] = chrome;
    landingByLocale[locale.code] = mergeLocalizedData(landingData, landingFile, LANDING_NON_TRANSLATABLE, locale.code, 'landing');
    const useCaseFile = JSON.parse(await readFile(path.join(LOCALES_DIR, 'use-cases', `${locale.code}.json`), 'utf8'));
    useCasesByLocale[locale.code] = mergeLocalizedData(USE_CASES, useCaseFile, USE_CASE_NON_TRANSLATABLE, locale.code, 'use-cases');
  }
  const englishLocale = LOCALES[0];
  const englishUseCasePages = await renderUseCasesForLocale(landingTemplate, USE_CASES, useCasesStyles, ENGLISH_CHROME, englishLocale);
  const apocalypseContent = await readFile(path.join(BUILD_DIR, 'apocalypse.html'), 'utf8');
  const apocalypseStyles = await readFile(path.join(BUILD_DIR, 'apocalypse.css'), 'utf8');
  const ambassadorsTemplate = await readFile(AMBASSADORS_TEMPLATE_PATH, 'utf8');
  validateFaqRegistry();
  validateFooterLanguageOrder();
  await syncLanguageFlagAssets();
  await syncProviderIconAssets();
  // Keep the published Companion download page in sync with the standalone app.
  await cp(path.join(ROOT, '..', 'apps', 'webbrain-systray', 'web'), path.join(ROOT, 'companion'), {
    recursive: true,
    force: true,
    filter: (source) => !['build.py', 'README.md', 'tools', 'locales', '__pycache__'].includes(path.basename(source)),
  });
  await mkdir(path.join(ROOT, 'desktop'), { recursive: true });
  await cp(path.join(ROOT, '..', 'apps', 'murshid', 'web', 'art', 'screenshot', 'murshid-webbrain-1x.webp'),
    path.join(ROOT, 'desktop', 'murshid.webp'));

  // Load English first so others can fall back for missing keys.
  const en = JSON.parse(await readFile(path.join(LOCALES_DIR, 'en.json'), 'utf8'));

  let totalMissing = 0;
  for (const locale of LOCALES) {
    const raw = locale.isDefault
      ? en
      : JSON.parse(await readFile(path.join(LOCALES_DIR, `${locale.code}.json`), 'utf8'));
    const voice = JSON.parse(await readFile(path.join(LOCALES_DIR, 'voice', locale.code + '.json'), 'utf8'));
    for (const [key, value] of Object.entries(voice)) raw['voice.' + key] = value;
    validateFaqLocale(raw, locale.code);
    const missingDesktopKeys = desktopKeys.filter((key) => typeof raw[key] !== 'string' || !raw[key].trim());
    if (missingDesktopKeys.length) {
      throw new Error(`[${locale.code}] missing Desktop translations: ${missingDesktopKeys.join(', ')}`);
    }
    if (WEBSITES_LANGS.includes(locale.code)) {
      const missingWebsitesKeys = websitesKeys.filter((key) => typeof raw[key] !== 'string' || !raw[key].trim());
      if (missingWebsitesKeys.length) {
        throw new Error(`[${locale.code}] missing websites translations: ${missingWebsitesKeys.join(', ')}`);
      }
    }

    let dict = raw;
    if (!locale.isDefault) {
      // Fall back to English for any untranslated key so the build never
      // produces an empty slot.
      dict = { ...en, ...raw };
    }
    // Synthesize per-locale share-intent URLs from the locale's share text
    // and page URL. Computed here (not in the JSON) so URL encoding stays
    // out of the locale files. The share buttons share the homepage in the
    // visitor's language.
    const shareUrl = homeUrlFor(locale);
    const shareText = dict['share.text'] || '';
    const shareTextWithUrl = `${shareText} ${shareUrl}`.trim();
    dict = {
      ...dict,
      'meta.software_version': version,
      'share.x_intent_url': `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      'share.linkedin_intent_url': `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      'share.mastodon_intent_url': `${new URL(MASTODON_PROFILE_URL).origin}/share?text=${encodeURIComponent(shareTextWithUrl)}`,
      'share.bluesky_intent_url': `https://bsky.app/intent/compose?text=${encodeURIComponent(shareTextWithUrl)}`,
    };

    const localeDir = locale.isDefault ? ROOT : path.join(ROOT, locale.code);
    const pages = [
      { page: 'home', source: template, outPath: path.join(localeDir, 'index.html') },
      { page: 'desktop', source: desktopTemplate, outPath: path.join(ROOT, desktopPathFor(locale), 'index.html') },
    ];
    // WebBrain for websites is localized into English plus WEBSITES_LANGS.
    if (locale.isDefault || WEBSITES_LANGS.includes(locale.code)) {
      pages.push({ page: 'websites', source: websitesTemplate, outPath: path.join(ROOT, websitesPathFor(locale), 'index.html') });
    }
    // Search-intent landing pages and video walkthroughs, in this locale.
    const localeChrome = chromeByLocale[locale.code];
    const voicePath = landingPathFor('voice', locale.code);
    const voiceUrl = SITE_ORIGIN + voicePath;
    pages.push({
      page: 'landing', slug: 'voice', outPath: path.join(ROOT, voicePath, 'index.html'),
      source: renderLandingShell(landingTemplate, {
        chrome: localeChrome, localeCode: locale.code, url: voiceUrl,
        title: `${voice.title} | Chrome & WebBrain Companion`, description: voice.intro,
        ogImage: SITE_ORIGIN + '/assets/voice/chrome.jpg', width: 1600, height: 900,
        structuredData: serializeScriptJson({
          '@context': 'https://schema.org', '@type': 'WebPage',
          name: voice.title, description: voice.intro, inLanguage: locale.bcp47, url: voiceUrl,
        }),
        styles: voiceStyles, main: voiceTemplate,
      }),
    });
    const localizedUseCasePages = await renderUseCasesForLocale(
      landingTemplate, useCasesByLocale[locale.code], useCasesStyles, localeChrome, locale,
    );
    const localizedLandingPages = renderLandingPages(landingTemplate, landingByLocale[locale.code], landingStyles, {
      origin: SITE_ORIGIN,
      useCasePages: localizedUseCasePages,
      apocalypse: { content: apocalypseContent, styles: apocalypseStyles },
      localeCode: locale.code,
      localeBcp47: locale.bcp47,
      commandStyles,
      chrome: localeChrome,
      comparisonStyles,
      exampleStyles,
    });
    for (const landing of localizedLandingPages) {
      pages.push({
        page: 'landing',
        slug: landing.slug,
        source: landing.html,
        outPath: path.join(ROOT, landing.path.replace(/^\//, ''), 'index.html'),
      });
    }
    for (const useCase of localizedUseCasePages) {
      pages.push({
        page: 'use-case',
        slug: useCase.slug,
        source: useCase.html,
        outPath: path.join(ROOT, 'use-cases', useCase.slug, ...(locale.isDefault ? [] : [locale.code]), 'index.html'),
      });
    }
    if (locale.isDefault) {
      // Research is English-only.
      for (const research of researchPages) {
        pages.push({
          page: 'research',
          source: research.html,
          outPath: path.join(ROOT, researchPathFor(research.slug).replace(/^\//, ''), 'index.html'),
        });
      }
      // The ambassador program page is English-only.
      pages.push({
        page: 'ambassadors',
        source: ambassadorsTemplate,
        outPath: path.join(ROOT, 'ambassadors', 'index.html'),
      });
    }
    for (const { page, slug, source, outPath } of pages) {
      const { html, missing } = applyTemplate(source, dict, locale, page, slug ?? null);
      if (missing.size) {
        totalMissing += missing.size;
        console.warn(`[${locale.code}/${page}] ${missing.size} missing keys:`, [...missing].slice(0, 10).join(', '), missing.size > 10 ? '…' : '');
      }
      await mkdir(path.dirname(outPath), { recursive: true });
      await writeFile(outPath, html, 'utf8');
      console.log(`✓ wrote ${path.relative(process.cwd(), outPath)} (${html.length.toLocaleString()} bytes)`);
    }

    const { html: faqHtml, missing: faqMissing } = applyTemplate(faqTemplate, dict, locale, 'faq');
    if (faqMissing.size) {
      totalMissing += faqMissing.size;
      console.warn(`[${locale.code}] ${faqMissing.size} missing FAQ page keys:`, [...faqMissing].join(', '));
    }
    const faqOutPath = path.join(ROOT, faqPathFor(locale).replace(/^\//, ''), 'index.html');
    await mkdir(path.dirname(faqOutPath), { recursive: true });
    await writeFile(faqOutPath, faqHtml, 'utf8');
    console.log(`✓ wrote ${path.relative(process.cwd(), faqOutPath)} (${faqHtml.length.toLocaleString()} bytes)`);
  }

  // The privacy policy and terms of service are written by hand; keep their
  // footers the same as every other page's.
  const privacyPath = path.join(ROOT, 'privacy.html');
  const privacy = await readFile(privacyPath, 'utf8');
  const privacyWithFooter = withSiteFooter(privacy, en, { desktopPath: DESKTOP_PATH });
  if (privacyWithFooter !== privacy) {
    await writeFile(privacyPath, privacyWithFooter, 'utf8');
    console.log('✓ updated privacy.html footer');
  }

  const termsPath = path.join(ROOT, 'terms.html');
  const terms = await readFile(termsPath, 'utf8');
  const termsWithFooter = withSiteFooter(terms, en, { desktopPath: DESKTOP_PATH });
  if (termsWithFooter !== terms) {
    await writeFile(termsPath, termsWithFooter, 'utf8');
    console.log('✓ updated terms.html footer');
  }

  // sitemap.xml — localized homes, the websites page, plus
  // public utility, blog, and user-doc pages.
  const sitemapUrls = [
    ...LOCALES.map((l) => ({ loc: homeUrlFor(l), alternates: 'home' })),
    ...LOCALES.map((l) => ({ loc: desktopUrlFor(l), alternates: 'desktop' })),
    ...(WEBSITES_LAUNCHED
      ? LOCALES.filter((l) => l.isDefault || WEBSITES_LANGS.includes(l.code)).map((l) => ({ loc: websitesUrlFor(l), alternates: 'websites' }))
      : []),
    ...[...landingData.pages, { slug: 'voice' }].flatMap(({ slug }) => LOCALES.map((l) => ({
      loc: `${SITE_ORIGIN}${landingPathFor(slug, l.isDefault ? null : l.code)}`,
      alternates: 'landing',
      slug,
    }))),
    ...USE_CASES.flatMap(({ slug }) => LOCALES.map((l) => ({
      loc: `${SITE_ORIGIN}${useCasePathFor(slug, l.isDefault ? null : l.code)}`,
      alternates: 'use-case',
      slug,
      ...(l.isDefault ? { video: englishUseCasePages.find((p) => p.slug === slug)?.video } : {}),
    }))),
    ...researchPages.map(({ slug }) => ({ loc: `${SITE_ORIGIN}${researchPathFor(slug)}` })),
    ...LOCALES.map((l) => ({ loc: faqUrlFor(l), alternates: 'faq' })),
    { loc: `${SITE_ORIGIN}/privacy` },
    { loc: `${SITE_ORIGIN}/terms` },
    { loc: `${SITE_ORIGIN}/subscribe/` },
    ...LOCALES.filter((l) => l.isDefault || BLOG_LOCALES.has(l.code)).map((l) => ({ loc: blogUrlFor(l), alternates: 'blog' })),
    { loc: `${SITE_ORIGIN}/ambassadors/` },
    { loc: `${SITE_ORIGIN}/docs/` },
    { loc: `${SITE_ORIGIN}/docs/settings/` },
    { loc: `${SITE_ORIGIN}/docs/captcha/` },
    { loc: `${SITE_ORIGIN}/docs/providers/` },
    ...LOCALES.filter((locale) => locale.isDefault || COMPANION_LOCALES.has(locale.code)).map((locale) => ({ loc: `${SITE_ORIGIN}${companionPathFor(locale)}` })),
    { loc: `${SITE_ORIGIN}/docs/easy-cli-proxy/`, alternates: 'easy-cli-proxy' },
    { loc: `${SITE_ORIGIN}/docs/safety/` },
    { loc: `${SITE_ORIGIN}/docs/apocalypse-mode/` },
    { loc: `${SITE_ORIGIN}/docs/formats/` },
    { loc: `${SITE_ORIGIN}/docs/google-workspace/` },
    { loc: `${SITE_ORIGIN}/docs/mcp/` },
    { loc: `${SITE_ORIGIN}/docs/deepseek-harness/` },
    { loc: `${SITE_ORIGIN}/docs/coding-agents/` },
    { loc: `${SITE_ORIGIN}/docs/omarchy/` },
    { loc: `${SITE_ORIGIN}/docs/lm-studio/` },
    { loc: `${SITE_ORIGIN}/docs/ollama/` },
    { loc: `${SITE_ORIGIN}/docs/shortcuts/` },
    // Every translated guide set: the same page list under /docs/<code>/.
    ...TRANSLATED_DOCS_LANGS.flatMap((code) => TRANSLATED_DOCS_PAGES.map((page) => ({
      loc: `${SITE_ORIGIN}/docs/${code}/${page}`,
      ...(page === 'easy-cli-proxy/' ? { alternates: 'easy-cli-proxy' } : {}),
    }))),
  ];
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    ...(englishUseCasePages.length ? ['        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"'] : []),
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...sitemapUrls.map((u) => {
      const alternateUrlFor = {
        desktop: desktopUrlFor,
        faq: faqUrlFor,
        home: homeUrlFor,
        blog: blogUrlFor,
        websites: websitesUrlFor,
        landing: (l) => `${SITE_ORIGIN}${landingPathFor(u.slug, l.isDefault ? null : l.code)}`,
        'use-case': (l) => `${SITE_ORIGIN}${useCasePathFor(u.slug, l.isDefault ? null : l.code)}`,
      }[u.alternates];
      const alternateLocales = u.alternates === 'websites'
        ? LOCALES.filter((l) => l.isDefault || WEBSITES_LANGS.includes(l.code))
        : u.alternates === 'blog'
          ? LOCALES.filter((l) => l.isDefault || BLOG_LOCALES.has(l.code))
          : LOCALES;
      const alts = u.alternates === 'easy-cli-proxy'
        ? ['en', ...TRANSLATED_DOCS_LANGS]
            .map((code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${SITE_ORIGIN}/docs/${code === 'en' ? '' : `${code}/`}easy-cli-proxy/"/>`)
            .concat([`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/docs/easy-cli-proxy/"/>`])
            .join('\n') + '\n'
        : u.alternates
          ? alternateLocales.map(
              (l) => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${alternateUrlFor(l)}"/>`,
            ).concat([`    <xhtml:link rel="alternate" hreflang="x-default" href="${alternateUrlFor(LOCALES[0])}"/>`]).join('\n') + '\n'
          : '';
      return `  <url>\n    <loc>${u.loc}</loc>\n${alts}${sitemapVideo(u.video)}  </url>`;
    }),
    '</urlset>',
  ].join('\n');
  await writeFile(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');
  console.log('✓ wrote sitemap.xml');

  const subscribeDir = path.join(ROOT, 'subscribe');
  await mkdir(subscribeDir, { recursive: true });
  await writeFile(path.join(subscribeDir, 'index.html'), buildSubscribeHtml(), 'utf8');
  console.log('✓ wrote subscribe/index.html');

  // robots.txt
  const robots = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
  await writeFile(path.join(ROOT, 'robots.txt'), robots, 'utf8');
  console.log('✓ wrote robots.txt');

  if (totalMissing) {
    console.warn(`\nBuild finished with ${totalMissing} missing translation keys (filled with English fallback).`);
  } else {
    console.log('\nBuild OK — all locales translated fully.');
  }
}

export {
  serializeScriptJson, escJson, htmlToPlain, buildFaqJsonLd,
  buildSoftwareJsonLd, buildFaqLanguageRoutes, applyTemplate, applyLaunchBlocks,
};

// Importing the pure builders must not generate site files.
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
