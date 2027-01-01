import { dictationCopy } from './locales/dictation-copy.mjs';
import { decisionEnglish, decisionTranslations } from './locales/decision-copy.mjs';
import { onboardingModelsEnglish, onboardingModelsTranslations } from './locales/onboarding-models-copy.mjs';
// Minimal i18n for WebBrain extension pages (sidepanel, settings, traces).
// Reuse the page cache synchronously after the initial language choice.
// Works identically in Chrome MV3 and Firefox MV2.

import en from './locales/en.js';
import { feedbackTranslations } from './feedback-copy.js';
import { quotaTranslations } from './locales/compass-quota-copy.mjs';
import { memcodeEnglish, memcodeTranslations } from './locales/memcode-copy.mjs';
import { captchaEnglish, captchaTranslations } from './locales/captcha-copy.mjs';
import { proxyEnglish, proxyTranslations } from './locales/proxy-copy.mjs';
import { composerDeliveryTranslations } from './locales/composer-delivery-copy.mjs';
import { settingsPresetsEnglish, settingsPresetsTranslations } from './locales/settings-presets-copy.mjs';
import { settingsLayoutEnglish, settingsLayoutTranslations } from './locales/settings-layout-copy.mjs';
import { flashcardTranslations } from './locales/flashcards-copy.mjs';
import { permissionSkipTranslations } from './locales/permission-skip-copy.mjs';
import { cloudBridgeTranslations } from './locales/cloud-bridge-copy.mjs';
import { safeSocialEnglish, safeSocialTranslations } from './locales/safesocial-copy.mjs';
import { responseShareEnglish, responseShareTranslations } from './locales/response-share-copy.mjs';
import es from './locales/es.js';
import fr from './locales/fr.js';
import tr from './locales/tr.js';
import zh from './locales/zh.js';
import ru from './locales/ru.js';
import uk from './locales/uk.js';
import ar from './locales/ar.js';
import ja from './locales/ja.js';
import ko from './locales/ko.js';
import id from './locales/id.js';
import th from './locales/th.js';
import ms from './locales/ms.js';
import tl from './locales/tl.js';
import pl from './locales/pl.js';
import he from './locales/he.js';
import hi from './locales/hi.js';
import pt from './locales/pt.js';
import vi from './locales/vi.js';
import bn from './locales/bn.js';
import fa from './locales/fa.js';
import nl from './locales/nl.js';
import de from './locales/de.js';
import az from './locales/az.js';
import bg from './locales/bg.js';
import el from './locales/el.js';
import ka from './locales/ka.js';
import ku from './locales/ku.js';
import ro from './locales/ro.js';
import { providerGuideEnglish, providerGuideTranslations } from './locales/provider-guide-copy.mjs';
import { pdfViewerEnglish, pdfViewerTranslations } from './locales/pdf-viewer-copy.mjs';
import { inPageOverlayEnglish, inPageOverlayTranslations } from './locales/in-page-overlay-copy.mjs';
import { setRecommendedActionsTranslator } from './recommended-actions-i18n.js';
import { researchCopy } from './locales/research-copy.mjs';
import { failureRecoveryEnglish, failureRecoveryTranslations } from './locales/failure-recovery-copy.mjs';

const DICTS = Object.fromEntries(Object.entries({ en, es, fr, tr, zh, ru, uk, ar, ja, ko, id, th, ms, tl, pl, he, hi, pt, vi, bn, fa, nl, de, az, bg, el, ka, ku, ro })
  .map(([code, dict]) => [code, {
    ...dict,
    ...dictationCopy(code),
    ...researchCopy(code),
    ...feedbackTranslations[code],
    ...(composerDeliveryTranslations[code] || {}),
    ...(permissionSkipTranslations[code] || {}),
    ...(flashcardTranslations[code] || {}),
    ...failureRecoveryEnglish,
    ...(failureRecoveryTranslations[code] || {}),
    ...(cloudBridgeTranslations[code] || {}),
    ...quotaTranslations[code],
    'sp.subscribe.allowance_used': quotaTranslations[code]['quota.used'],
    ...memcodeEnglish,
    ...(memcodeTranslations[code] || {}),
    ...providerGuideEnglish,
    ...pdfViewerEnglish,
    ...inPageOverlayEnglish,
    ...safeSocialEnglish,
    ...responseShareEnglish,
    ...captchaEnglish,
    ...proxyEnglish,
    ...settingsPresetsEnglish,
    ...settingsLayoutEnglish,
    ...decisionEnglish,
    ...(decisionTranslations[code] || {}),
    ...onboardingModelsEnglish,
    ...(onboardingModelsTranslations[code] || {}),
    ...(captchaTranslations[code] || {}),
    ...(proxyTranslations[code] || {}),
    ...(settingsPresetsTranslations[code] || {}),
    ...(settingsLayoutTranslations[code] || {}),
    ...(safeSocialTranslations[code] || {}),
    ...(responseShareTranslations[code] || {}),
    ...(providerGuideTranslations[code] || {}),
    ...(pdfViewerTranslations[code] || {}),
    ...(inPageOverlayTranslations[code] || {}),
  }]));
const LS_KEY = 'wbLocale';
const RTL_LOCALES = new Set(['ar', 'he', 'fa']);

export const LANGUAGES = [
  { code: 'en', label: 'English', englishLabel: 'English', flagCode: 'us' },
  { code: 'zh', label: '中文', englishLabel: 'Chinese', flagCode: 'cn' },
  // English and Chinese stay pinned first; the rest are sorted by English name.
  { code: 'ar', label: 'العربية', englishLabel: 'Arabic', flagCode: 'sa' },
  { code: 'az', label: 'Azərbaycanca', englishLabel: 'Azerbaijani', flagCode: 'az' },
  { code: 'bn', label: 'বাংলা', englishLabel: 'Bengali', flagCode: 'bd' },
  { code: 'bg', label: 'Български', englishLabel: 'Bulgarian', flagCode: 'bg' },
  { code: 'nl', label: 'Nederlands', englishLabel: 'Dutch', flagCode: 'nl' },
  { code: 'tl', label: 'Filipino', englishLabel: 'Filipino', flagCode: 'ph' },
  { code: 'fr', label: 'Français', englishLabel: 'French', flagCode: 'fr' },
  { code: 'ka', label: 'ქართული', englishLabel: 'Georgian', flagCode: 'ge' },
  { code: 'de', label: 'Deutsch', englishLabel: 'German', flagCode: 'de' },
  { code: 'el', label: 'Ελληνικά', englishLabel: 'Greek', flagCode: 'gr' },
  { code: 'he', label: 'עברית', englishLabel: 'Hebrew', flagCode: 'il' },
  { code: 'hi', label: 'हिन्दी', englishLabel: 'Hindi', flagCode: 'in' },
  { code: 'id', label: 'Bahasa Indonesia', englishLabel: 'Indonesian', flagCode: 'id' },
  { code: 'ja', label: '日本語', englishLabel: 'Japanese', flagCode: 'jp' },
  { code: 'ko', label: '한국어', englishLabel: 'Korean', flagCode: 'kr' },
  { code: 'ku', label: 'Kurdî', englishLabel: 'Kurdish (Kurmanji)', flagCode: 'ku' },
  { code: 'ms', label: 'Bahasa Melayu', englishLabel: 'Malay', flagCode: 'my' },
  { code: 'fa', label: 'فارسی', englishLabel: 'Persian', flagCode: 'ir' },
  { code: 'pl', label: 'Polski', englishLabel: 'Polish', flagCode: 'pl' },
  { code: 'pt', label: 'Português', englishLabel: 'Portuguese', flagCode: 'br' },
  { code: 'ro', label: 'Română', englishLabel: 'Romanian', flagCode: 'ro' },
  { code: 'ru', label: 'Русский', englishLabel: 'Russian', flagCode: 'ru' },
  { code: 'es', label: 'Español', englishLabel: 'Spanish', flagCode: 'es' },
  { code: 'th', label: 'ไทย', englishLabel: 'Thai', flagCode: 'th' },
  { code: 'tr', label: 'Türkçe', englishLabel: 'Turkish', flagCode: 'tr' },
  { code: 'uk', label: 'Українська', englishLabel: 'Ukrainian', flagCode: 'ua' },
  { code: 'vi', label: 'Tiếng Việt', englishLabel: 'Vietnamese', flagCode: 'vn' },
];

// Chromium shells can expose a partial browser namespace alongside chrome.
const { browser, chrome } = globalThis;
const localeWriter = typeof browser?.storage?.local?.set === 'function' ? browser.storage.local : chrome?.storage?.local;
const localeReader = typeof browser?.storage?.local?.get === 'function' ? browser.storage.local : chrome?.storage?.local;
const storageChanges = typeof browser?.storage?.onChanged?.addListener === 'function'
  ? browser.storage.onChanged : chrome?.storage?.onChanged;
const LOCALE_TIMEOUT_MS = 1500;

function supportedLocale(tag) {
  const language = String(tag || '').trim().toLowerCase().split(/[-_]/, 1)[0];
  // Chrome uses "fil" for Filipino. WebBrain's existing dictionary is "tl".
  const code = language === 'fil' ? 'tl' : language;
  return Object.hasOwn(DICTS, code) ? code : '';
}

function cachedLocale() {
  try {
    return supportedLocale(localStorage.getItem(LS_KEY));
  } catch { return ''; }
}

async function detect() {
  try {
    const i18n = typeof browser?.i18n?.getUILanguage === 'function' ? browser.i18n : chrome?.i18n;
    const ui = supportedLocale(i18n?.getUILanguage?.());
    if (ui) return ui;
  } catch { /* Extension APIs can be unavailable in previews. */ }
  try {
    const i18n = typeof browser?.i18n?.getAcceptLanguages === 'function' ? browser.i18n : chrome?.i18n;
    const preferred = await i18n?.getAcceptLanguages?.();
    const match = preferred?.map(supportedLocale).find(Boolean);
    if (match) return match;
  } catch { /* Fall back to the web platform. */ }
  return navigatorLocale();
}

function navigatorLocale() {
  const nav = globalThis.navigator;
  return [nav?.language, ...(nav?.languages || [])].map(supportedLocale).find(Boolean) || 'en';
}

// Keep this part read-only. A late result must never overwrite a manual choice.
async function readInitialLocale(code) {
  let stored;
  try { stored = await localeReader?.get({ wbLocale: '' }); } catch { /* storage denied */ }
  const saved = supportedLocale(stored?.wbLocale);
  return { choice: code || saved || await detect(), needsMirror: !!stored && !saved };
}

async function persistDetectedLocaleIfUnset(code) {
  let timer;
  try {
    const result = await Promise.race([
      readInitialLocale(code),
      new Promise(resolve => { timer = setTimeout(() => resolve(null), LOCALE_TIMEOUT_MS); }),
    ]);
    // Don't cache a temporary fallback over a preference we couldn't read.
    if (!result) return cachedLocale() || code || navigatorLocale();
    const locale = cachedLocale() || result.choice;
    if (!code) {
      try { localStorage.setItem(LS_KEY, locale); } catch { /* storage denied */ }
    }
    if (result.needsMirror) {
      // First paint does not depend on the background storage write completing.
      void writeLocale(locale);
    }
    return locale;
  } finally {
    clearTimeout(timer);
  }
}

async function writeLocale(code) {
  try {
    await localeWriter?.set?.({ wbLocale: code });
  } catch { /* storage denied */ }
}

// Resolve the locale before page modules render dynamic onboarding text.
let currentLocale = cachedLocale();
const initialLocale = persistDetectedLocaleIfUnset(currentLocale);
if (!currentLocale) currentLocale = await initialLocale;

export function getLocale() {
  return currentLocale;
}

export async function setLocale(code) {
  if (!DICTS[code] || code === currentLocale) return;
  currentLocale = code;
  try { localStorage.setItem(LS_KEY, code); } catch { /* ignore */ }
  // Paint immediately, but only announce the choice that is still current after persistence.
  applyDOMTranslations(document);
  await writeLocale(code);
  if (code !== currentLocale) return;
  document.dispatchEvent(new CustomEvent('wb-locale-changed', { detail: { code } }));
}

export function t(key, params) {
  const dict = DICTS[currentLocale] || DICTS.en;
  let s = dict[key];
  if (s == null) s = DICTS.en[key];
  if (s == null) return key;
  if (params) {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? String(params[k]) : `{${k}}`));
  }
  return s;
}
setRecommendedActionsTranslator(t);

export function translationsForKey(key) {
  const fallback = DICTS.en[key];
  return [...new Set(Object.values(DICTS)
    .map((dict) => dict[key] ?? fallback)
    .filter((value) => typeof value === 'string'))];
}

export function applyDOMTranslations(root) {
  root = root || document;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    let params;
    try { params = JSON.parse(el.dataset.i18nParams || '{}'); } catch { /* ignore malformed optional parameters */ }
    el.textContent = t(el.dataset.i18n, params);
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  root.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  });
  document.documentElement.lang = currentLocale;
  document.documentElement.dir = RTL_LOCALES.has(currentLocale) ? 'rtl' : 'ltr';
}

// Cross-page sync: if another page changes the locale, reflect it here too.
try {
  storageChanges?.addListener?.((changes, area) => {
    if (area !== 'local' || !changes.wbLocale) return;
    const code = changes.wbLocale.newValue;
    if (code && DICTS[code] && code !== currentLocale) {
      currentLocale = code;
      try { localStorage.setItem(LS_KEY, code); } catch { /* ignore */ }
      applyDOMTranslations(document);
      document.dispatchEvent(new CustomEvent('wb-locale-changed', { detail: { code } }));
    }
  });
} catch { /* ignore */ }

// Apply on first load. If the DOM isn't ready yet, wait for it.
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => applyDOMTranslations(document));
  } else {
    applyDOMTranslations(document);
  }
}
