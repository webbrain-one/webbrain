/**
 * Each entry in use-cases.json describes one captioned 4:3 screen recording.
 * Reuse the landing template for the site navigation, themes and footer.
 * Leave unreleased features marked as previews until they ship in the stores.
 * Translations live in web/build/locales/use-cases/<code>.json (same shape);
 * the shared chrome strings come from the landing locale file.
 */
import { CHROME_STORE_URL, ENGLISH_CHROME, LANDING_CHROME_KEYS, fillChrome } from './landing.mjs';

function esc(value) {
  return String(value).replace(/[&<>"'{]/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '{': '&#123;',
  }[c]));
}

export function useCasePathFor(slug, localeCode = null) {
  return localeCode && localeCode !== 'en'
    ? `/use-cases/${slug}/${localeCode}/`
    : `/use-cases/${slug}`;
}
const pathFor = useCasePathFor;
// Keep in sync with TRANSLATED_DOCS_LANGS in build.mjs / landing.mjs.
const TRANSLATED_DOCS_LANGS = new Set(['zh', 'hi', 'fr', 'es', 'de', 'ar', 'tr', 'nl', 'id', 'tl']);
const hasText = (s) => typeof s === 'string' && s.trim().length > 0;

function validate(page, slugs) {
  const { slug, pr, date, duration, steps, sourceLabel, sourceUrl, faq = [] } = page;
  if (!hasText(slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
    throw new Error(`Invalid or duplicate use case slug: ${slug}`);
  }
  slugs.add(slug);
  for (const key of ['category', 'title', 'description', 'demoTitle', 'transcript']) {
    if (!hasText(page[key])) throw new Error(`${slug}: missing ${key}`);
  }
  if (page.released !== true && !(Number.isSafeInteger(pr) && pr > 0)) {
    throw new Error(`${slug}: a feature preview needs a source PR number`);
  }
  if (!Number.isSafeInteger(duration) || duration <= 0) throw new Error(`${slug}: duration must be in seconds`);
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date) throw new Error(`${slug}: invalid upload date`);
  if (!Array.isArray(steps) || !steps.length || !steps.every(s => hasText(s.title) && hasText(s.body))) {
    throw new Error(`${slug}: include instructions with a title and body for each step`);
  }
  if (!Array.isArray(faq) || !faq.every(q => hasText(q.question) && hasText(q.answer))) {
    throw new Error(`${slug}: invalid FAQ`);
  }
  if (page.captions != null && !hasText(page.captions)) throw new Error(`${slug}: captions must be text`);
  if (sourceUrl || sourceLabel) {
    const url = URL.canParse(sourceUrl) ? new URL(sourceUrl) : null;
    if (!hasText(sourceLabel) || url?.protocol !== 'https:' || url.username || url.password) {
      throw new Error(`${slug}: include a public HTTPS example URL and a link label`);
    }
  }
}

// Keep the player, on-page transcript and structured data on the same edition.
function renderRecording(page, src, poster, narration, chrome) {
  const preview = page.previewNote ? esc(page.previewNote) : '';
  const captionText = (narration ? chrome.uc_caption_narrated : chrome.uc_caption_plain)
    .replace('{duration}', String(page.duration));
  const caption = `<span id="video-caption">${esc(captionText)}</span>`;
  return `<figure class="recording">
      <video id="video" controls playsinline preload="none" width="1440" height="1080" poster="${poster}"
             aria-label="${esc(page.demoTitle)}" aria-describedby="video-caption">
        <source src="${src}" type="video/mp4">
        <a href="${src}">${esc(chrome.uc_open_video)}</a>
      </video>
      <figcaption>
        <span class="recording-title">${esc(page.demoTitle)}</span>
        ${narration ? `<details class="recording-notes">
          <summary>${caption}<span>${esc(chrome.uc_transcript_credits)}</span></summary>
          <p class="transcript">${esc(narration.transcript)}</p>
          <p>${page.productionNote ? esc(page.productionNote) + ' ' : ''}${esc(narration.disclosure)} ${esc(chrome.uc_music_prefix)} <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
        </details>` : caption}${page.released === true || !preview ? '' : `
        <p class="preview">${preview}</p>`}
      </figcaption>
    </figure>`;
}

function hero(page, recording, chrome, localeCode) {
  const preview = page.released !== true;
  const docsHref = TRANSLATED_DOCS_LANGS.has(localeCode) ? `/docs/${localeCode}/` : '/docs/';
  return `<section class="demo" aria-labelledby="demo-title">
    <div class="intro">
      <p class="category">${esc(page.category)}${preview ? ` <span>${esc(chrome.uc_feature_preview)}</span>` : ''}</p>
      <h1 id="demo-title">${esc(page.title)}</h1>
      <p class="description">${esc(page.description)}</p>
      <div class="actions">
        <a class="install" data-install href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">{{t:hero.cta.install}}</a>
        <a href="${docsHref}">${esc(chrome.uc_read_docs)}</a>
      </div>
{{hero_proof}}
    </div>
    ${recording}
  </section>`;
}

function instructions(page, chrome) {
  const steps = page.steps.map(({ title, body }) => `<li>
          <h3>${esc(title)}</h3>
          <p>${esc(body)}</p>
        </li>`).join('\n        ');
  return `<section class="guide" aria-labelledby="steps-title">
    <div>
      <h2 id="steps-title">${esc(chrome.uc_follow_along)}</h2>${page.sourceUrl ? `
      <a class="source" href="${esc(page.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(page.sourceLabel)}
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 3H3v10h10v-3M4 12l9-9M8 3h5v5"/></svg>
      </a>` : ''}
    </div>
    <div>
      <ol>
        ${steps}
      </ol>${page.note ? `
      <p class="note">${esc(page.note)}</p>` : ''}
    </div>
  </section>`;
}

function details(page, narrated, chrome) {
  if (narrated && !page.faq?.length) return '';
  const questions = (page.faq || []).map(({ question, answer }) => `<details>
        <summary>${esc(question)}</summary>
        <p>${esc(answer)}</p>
      </details>`).join('\n      ');
  return `<section class="guide" aria-labelledby="details-title">
    <h2 id="details-title">${esc(chrome.uc_demo_details)}</h2>
    <div>${narrated ? '' : `
      <details>
        <summary>${esc(page.captions ? chrome.uc_video_transcript : chrome.uc_what_video_shows)}</summary>
        <p class="transcript">${esc(page.captions || page.transcript)}</p>
      </details>`}
      ${questions}
    </div>
  </section>`;
}

function related(pages, index, chrome, localeCode) {
  if (pages.length < 2) return '';
  const others = [...pages.slice(index + 1), ...pages.slice(0, index)];
  const links = others.slice(0, 3).map(p => `<li><a href="${pathFor(p.slug, localeCode)}">${esc(p.title)}</a></li>`);
  return `<nav class="guide" aria-labelledby="related-title">
    <h2 id="related-title">${esc(chrome.uc_more_use_cases)}</h2>
    <ul>${links.join('\n      ')}</ul>
  </nav>`;
}

/** Returns the same {slug, path, html} format as landing.mjs, plus sitemap video data. */
export function renderUseCases(template, pages, styles, {
  origin, serializeScriptJson, narrations,
  localeCode = 'en', localeBcp47 = 'en-US', chrome = ENGLISH_CHROME,
}) {
  if (pages == null) return [];
  if (!Array.isArray(pages)) throw new Error('use-cases.json must be an array');
  const missingChrome = LANDING_CHROME_KEYS.filter((key) => typeof chrome[key] !== 'string' || !chrome[key].trim());
  if (missingChrome.length) {
    throw new Error(`[${localeCode}] missing landing chrome strings: ${missingChrome.join(', ')}`);
  }
  const pathCode = localeCode === 'en' ? null : localeCode;
  const slugs = new Set();
  for (const page of pages) validate(page, slugs);

  return pages.map((page, index) => {
    const narration = narrations?.get(page.slug);
    const narrated = Boolean(narration);
    const transcript = narration?.transcript ?? page.captions;
    const path = pathFor(page.slug, pathCode);
    const url = origin + path;
    const poster = `/assets/use-cases/${page.slug}.jpg`;
    const src = `/assets/use-cases/${narrated ? 'en/' : ''}${page.slug}.mp4`;
    const title = `${page.title} | WebBrain`;
    const video = {
      '@type': 'VideoObject', '@id': url + '#video',
      name: page.demoTitle, description: page.description,
      thumbnailUrl: origin + poster, contentUrl: origin + src,
      duration: `PT${page.duration}S`, uploadDate: page.date,
      // The recording itself remains the English-language asset on localized
      // pages; only the enclosing WebPage above takes the page locale.
      inLanguage: 'en',
      ...(!narrated ? { abstract: page.transcript } : {}),
      ...(transcript ? { transcript } : {}),
      publisher: { '@type': 'Organization', name: 'WebBrain', url: origin + '/' },
    };
    const schema = {
      '@context': 'https://schema.org', '@type': 'WebPage', url,
      name: title, description: page.description, inLanguage: localeBcp47,
      mainEntity: video,
    };
    const recording = renderRecording(page, src, poster, narration, chrome);
    const main = [
      hero(page, recording, chrome, localeCode),
      '{{voices}}',
      instructions(page, chrome),
      details(page, narrated, chrome),
      related(pages, index, chrome, pathCode),
    ].filter(Boolean).join('\n\n');
    const values = {
      landing_title: esc(title), landing_description: esc(page.description),
      landing_og_image: esc(video.thumbnailUrl), landing_twitter_image: esc(video.thumbnailUrl), landing_image_size: '',
      landing_jsonld: serializeScriptJson(schema, 2).replace(/\{\{/g, '\\u007b\\u007b'),
      landing_styles: styles, landing_nav_current: '', page_url: esc(url), landing_main: main,
      // Left for applyTemplate(), which knows the locale and slug.
      landing_lang_switch: '{{landing_lang_switch}}',
    };
    // The shared template's default sharing images have a different aspect ratio.
    const html = fillChrome(template, chrome, localeCode)
      .replace('<meta name="robots" content="index, follow">', () =>
        `<meta property="og:image:alt" content="${esc(page.demoTitle)}">
  <meta name="twitter:image:alt" content="${esc(page.demoTitle)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1">`)
      .replace(/\{\{(landing_\w+|page_url)\}\}/g, (_, key) => values[key]);
    return { slug: page.slug, title: page.title, duration: page.duration, path, html, video, recording, narrated };
  });
}
