/**
 * Dedicated search-intent landing pages and audience-specific walkthroughs.
 *
 * Content lives in web/build/landing.json (English); translations live in
 * web/build/locales/landing/<code>.json with the same shape, plus a `chrome`
 * object for the headings and labels this module hard-codes. The build merges
 * each translation over the English data and validates that every translatable
 * string is present, then renders one page per locale:
 *   /<slug>/            English
 *   /<slug>/<locale>/   every other locale
 */

export const CHROME_STORE_URL = 'https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb';
export const GITHUB_URL = 'https://github.com/webbrain-one/webbrain';

// Shared landing/use-case chrome strings. English is the source; each locale
// file under locales/landing/ carries the same keys translated in `chrome`.
export const ENGLISH_CHROME = {
  star_github: 'Star on GitHub',
  how_title: 'How it works',
  what_it_does: 'What it does',
  what_people_use: 'What people use it for',
  go_deeper: 'Go deeper',
  tutorial_kicker: 'Tutorial & integration',
  questions_answered: 'Questions, answered',
  spotlight_watch_duration: 'Watch the {duration}-second walkthrough',
  spotlight_offline: 'Explore the offline kit',
  spotlight_apocalypse_title: 'Apocalypse Mode',
  main_nav_aria: 'Main navigation',
  firefox_label: 'Add to Firefox — free',
  edge_label: 'Add to Edge — free',
  edge_label_other: 'See download options',
  // Apocalypse Mode page (apocalypse.html)
  watch_film: 'Watch the film',
  film_aria: 'Apocalypse Mode film',
  close_video_aria: 'Close video',
  film_video_aria: 'WebBrain in Apocalypse Mode',
  film_note_before: 'In the current version, go to',
  film_note_link: 'Settings → Offline → Open Apocalypse Mode',
  kit_heading: 'Your offline kit',
  kit_aria: 'Explore the offline kit',
  kit_tab_prepare: 'Before you go',
  kit_tab_offline: 'Offline',
  kit_chat_title: 'Local chat',
  kit_chat_prepared: 'Choose a text model in Apocalypse Mode and let it finish downloading. Try a question before leaving.',
  kit_chat_disconnected: 'Ask your local model to explain a passage or outline a draft. Hosted models still need a connection.',
  kit_vision_title: 'Local vision',
  kit_vision_prepared: 'Choose a model that can read images or set up a separate local vision model on a supported device.',
  kit_vision_disconnected: 'Read a diagram or ask about a screenshot with an image-capable model running on your device.',
  kit_wiki_title: 'Wikipedia',
  kit_wiki_prepared: 'Pick a language, check the file size and confirm the download. You can also import your own ZIM archive.',
  kit_wiki_disconnected: 'Search your downloaded edition and read full articles. The archive works even when no AI model is running.',
  kit_emergency_title: 'Emergency Box',
  kit_emergency_prepared: 'Once the core setup is ready, open the Emergency Box and choose the extra references you want to keep.',
  kit_emergency_disconnected: 'Open the textbooks, reference PDFs and additional Wikipedia editions you saved in advance.',
  kit_setup_before: 'Open',
  kit_setup_strong: 'Settings → Offline → Open Apocalypse Mode',
  kit_setup_after: 'in WebBrain while you’re connected.',
  kit_setup_guide: 'Setup guide',
  // Use-case pages (use-cases.mjs)
  uc_feature_preview: 'Feature preview',
  uc_read_docs: 'Read the docs',
  uc_follow_along: 'Follow along',
  uc_demo_details: 'Demo details',
  uc_transcript_credits: 'Transcript & credits',
  uc_video_transcript: 'Video transcript',
  uc_what_video_shows: 'What the video shows',
  uc_more_use_cases: 'More use cases',
  uc_open_video: 'Open the video',
  uc_caption_narrated: '{duration} sec · English narration & captions',
  uc_caption_plain: '{duration} sec · English captions',
  uc_music_prefix: 'Music “Switch” by WebBrain, trimmed and mixed under',
  uc_disclosure: 'This edited walkthrough uses an AI-generated voice.',
};
export const LANDING_CHROME_KEYS = Object.keys(ENGLISH_CHROME);

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// Keep in sync with TRANSLATED_DOCS_LANGS / TRANSLATED_DOCS_PAGES in build.mjs:
// guides that exist under /docs/<locale>/ for these locales.
const TRANSLATED_DOCS_LANGS = new Set(['zh', 'hi', 'fr', 'es', 'de', 'ar', 'tr', 'nl', 'id', 'tl']);
const DOC_GUIDES = new Set(['settings', 'providers', 'easy-cli-proxy', 'safety',
  'apocalypse-mode', 'formats', 'mcp', 'lm-studio', 'ollama', 'shortcuts']);

/** Rewrites an internal copy link to its localized page when one exists. */
export function makeLocalizeHref(localeCode, landingSlugs = new Set()) {
  return (url) => {
    if (!localeCode || localeCode === 'en' || !url.startsWith('/')) return url;
    const [base, ...rest] = url.split('#');
    const hash = rest.length ? `#${rest.join('#')}` : '';
    const clean = base.replace(/\/$/, '') || '/';
    let out;
    const landing = clean.match(/^\/([\w-]+)$/);
    const useCase = clean.match(/^\/use-cases\/([\w-]+)$/);
    const docGuide = clean.match(/^\/docs\/([\w-]+)$/);
    if (landing && landingSlugs.has(landing[1])) {
      out = `/${landing[1]}/${localeCode}/`;
    } else if (useCase) {
      out = `/use-cases/${useCase[1]}/${localeCode}/`;
    } else if (clean === '/docs/faq') {
      out = `/docs/${localeCode}/faq/`;
    } else if (docGuide && DOC_GUIDES.has(docGuide[1]) && TRANSLATED_DOCS_LANGS.has(localeCode)) {
      out = `/docs/${localeCode}/${docGuide[1]}/`;
    } else if (clean === '/docs' && TRANSLATED_DOCS_LANGS.has(localeCode)) {
      out = `/docs/${localeCode}/`;
    }
    return out ? out + hash : url;
  };
}

/** Inline markup for copy: **bold**, `code` and [label](url); everything else is escaped. */
function inline(text, localizeHref = (u) => u) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      const href = localizeHref(url);
      const external = /^https?:/.test(href);
      return `<a href="${href}"${external ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
    });
}

export function landingPathFor(slug, localeCode = null) {
  return localeCode && localeCode !== 'en' ? `/${slug}/${localeCode}/` : `/${slug}/`;
}

function renderPrompt(prompt, labels, commandId) {
  return `<div class="example-prompt">
      <p${commandId ? ` id="${commandId}" dir="ltr"` : ''}>${esc(prompt)}</p>
      <button type="button" hidden${commandId ? ` aria-describedby="${commandId}"` : ''} data-copied="${esc(labels.copied)}" data-fallback="${esc(labels.fallback)}">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>
        <span aria-live="polite">${esc(labels.copy)}</span>
      </button>
    </div>`;
}

function renderCommands(commands, localizeHref) {
  const sources = commands.sources;
  const rows = commands.items.map(({ command, description }, i) => `<li>
      <p>${inline(description, localizeHref)}</p>
      ${renderPrompt(command, commands, `command-${i}`)}
    </li>`).join('\n    ');
  return `  <section class="command-sheet" id="commands" aria-labelledby="commands-title">
    <div>
      <h2 id="commands-title">${esc(commands.title)}</h2>
      <p>${inline(commands.intro, localizeHref)}</p>
      <p>${inline(commands.note, localizeHref)}</p>
    </div>
    <ul>
    ${rows}
    </ul>
    <aside class="command-sources" aria-labelledby="sources-title">
      <h3 id="sources-title">${esc(sources.title)}</h3>
      <dl>
        <div><dt>${esc(sources.papers)}</dt><dd dir="ltr">arXiv, PubMed Central</dd></div>
        <div><dt>${esc(sources.search)}</dt><dd dir="ltr">OpenAlex, Semantic Scholar</dd></div>
        <div><dt>${esc(sources.notices)}</dt><dd dir="ltr">OpenAlex, Crossref</dd></div>
        <div><dt>${esc(sources.code)}</dt><dd dir="ltr">GitHub, Hugging Face</dd></div>
      </dl>
      <p>${esc(sources.privacy)}</p>
    </aside>
    <script defer src="/assets/landing/copy-prompt.js"></script>
  </section>`;
}

function renderGroceries(example) {
  // Illustrative pack prices in cents. Keep the displayed subtotal tied to its basket.
  const prices = [[250, 300, 450], [550, 650, 500]];
  const money = cents => '$' + (cents / 100).toFixed(2);
  const icons = [
    '<path d="M5 19V9a3 3 0 0 1 1-6 14 14 0 0 1 12 0 3 3 0 0 1 1 6v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"/><path d="M9 10h.1m3.9 5h.1M15 8h.1"/>',
    '<path d="M2 10 16 3q6 2 6 7v10H2V10h20"/><circle cx="9" cy="15" r="1.5"/><path d="M17 14h.1"/>',
    '<path d="m2 14 7-5 13 3v5l-7 4-13-3Z"/><path d="M2 14l13 3 7-5m-7 5v4M6 11V7l6-4 7 2v6"/>',
  ];
  const controls = example.options.map((option, i) =>
    `<label><input type="radio" name="basket" value="${i}" aria-controls="basket-${i}"${i ? '' : ' checked'}>${esc(option.label)}</label>`);
  const baskets = example.options.map((option, i) => {
    const items = option.items.map((item, j) => `<li class="price-line">
          <span><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[j]}</svg>${esc(item)}</span>
          <bdi>${money(prices[i][j])}</bdi>
        </li>`);
    return `<div class="grocery-basket" id="basket-${i}">
      <ul>${items.join('\n        ')}</ul>
      <div class="price-line basket-total"><span>${esc(example.subtotal)}</span><bdi>${money(prices[i].reduce((a, b) => a + b))}</bdi></div>
      ${renderPrompt(option.prompt, example)}
    </div>`;
  });
  return `<figure class="hero-media media-frame landing-example grocery-demo">
      <figcaption id="basket-label">${esc(example.label)}</figcaption>
      <div class="grocery-options" role="radiogroup" aria-labelledby="basket-label">${controls.join('')}</div>
      ${baskets.join('\n      ')}
      <script defer src="/assets/landing/copy-prompt.js"></script>
    </figure>`;
}

function renderExample(example) {
  if (example.type === 'groceries') return renderGroceries(example);
  if (example.type === 'coupon') {
    return `<figure class="hero-media media-frame landing-example coupon-demo">
      <figcaption>
        <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 3h9l10 10-9 9L3 12Z"/><circle cx="8" cy="8" r="1.4"/></svg>
        ${esc(example.label)}
      </figcaption>
      <div class="price-line"><span>${esc(example.item)}</span><bdi>$60</bdi></div>
      <div class="price-line"><span>${esc(example.shipping)}</span><bdi>$4</bdi></div>
      <div class="price-line basket-total"><span>${esc(example.total)}</span><bdi>$64</bdi></div>
      <details>
        <summary>${esc(example.action)}
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
        </summary>
        <div class="price-line"><s>WELCOME</s><span>${esc(example.expired)}</span></div>
        <div class="price-line coupon-success"><bdi>SAVE10</bdi><span>${esc(example.discount)}</span></div>
        <div class="price-line basket-total"><span>${esc(example.saving)}</span><bdi><s>$64</s> $58</bdi></div>
      </details>
    </figure>`;
  }
  if (example.type === 'support-reply') {
    return `<figure class="hero-media media-frame landing-example">
      <figcaption>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
        ${esc(example.label)}
      </figcaption>
      <blockquote>${esc(example.reply)}</blockquote>
      <div class="example-change" dir="ltr"><s>1 XMR</s> → <strong>0.11 XMR</strong></div>
      <div class="example-request">
        <strong>${esc(example.requestLabel)}</strong>
        ${renderPrompt(example.prompt, example)}
      </div>
      <script defer src="/assets/landing/copy-prompt.js"></script>
    </figure>`;
  }
  throw new Error(`Unknown landing example: ${example.type}`);
}

function renderMedia(media, recordings, localizeHref) {
  if (!media) return '';
  if (media.type === 'use-case') {
    const recording = recordings.get(media.slug);
    if (!recording) throw new Error(`Unknown landing page recording: ${media.slug}`);
    return recording;
  }
  if (media.type === 'video') {
    return `<figure class="hero-media">
        <div class="media-frame"><video controls preload="none" playsinline poster="${esc(media.poster)}" src="${esc(media.src)}"${media.caption ? ' aria-labelledby="video-caption"' : ''}></video></div>
        ${media.caption ? `<figcaption id="video-caption" class="media-caption">${inline(media.caption, localizeHref)}</figcaption>` : ''}
      </figure>`;
  }
  if (media.type === 'gallery') {
    const items = (media.items || []).map((item, index) => {
      const size = item.width && item.height ? ` width="${esc(item.width)}" height="${esc(item.height)}"` : '';
      const caption = item.caption ? `<figcaption class="media-caption">${inline(item.caption, localizeHref)}</figcaption>` : '';
      return `<figure class="media-frame">
          <img src="${esc(item.src)}" alt="${esc(item.alt)}"${size} loading="${index ? 'lazy' : 'eager'}">${caption}
        </figure>`;
    }).join('\n        ');
    return `<div class="hero-media"><div class="media-gallery">
        ${items}
      </div></div>`;
  }
  return '';
}

function renderHero(page, recordings, chrome, localizeHref) {
  const secondary = page.commands
    ? `<a class="btn btn-secondary" href="#commands">${esc(page.commands.title)}</a>`
    : `<a class="btn btn-secondary" href="${GITHUB_URL}" target="_blank" rel="noopener">${esc(chrome.star_github)}</a>`;
  return `  <section class="landing-hero" aria-labelledby="landing-title"${page.chromeOnly ? ' data-chrome-only' : ''}>
    <div>
      <p class="kicker">${esc(page.intent)}</p>
      <h1 id="landing-title">${esc(page.headline || page.title)}</h1>
      <p class="lede">${inline(page.lede, localizeHref)}</p>
      <div class="hero-ctas">
        <a class="btn btn-primary" data-install href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">{{t:hero.cta.install}}</a>
        ${secondary}
      </div>
{{hero_proof}}
    </div>
    ${page.example ? renderExample(page.example) : renderMedia(page.media, recordings, localizeHref)}
  </section>`;
}

function renderSteps(page, chrome, localizeHref) {
  if (!page.steps?.length) return '';
  const cards = page.steps.map((step) => `<div class="step-card"><h3>${esc(step.title)}</h3><p>${inline(step.body, localizeHref)}</p></div>`).join('\n      ');
  return `  <section class="landing-section" aria-labelledby="how-title">
    <h2 id="how-title">${esc(chrome.how_title)}</h2>
    <div class="steps">
      ${cards}
    </div>
  </section>`;
}

function renderCards(page, key, heading, localizeHref) {
  if (!page[key]?.length) return '';
  const cards = page[key].map((item) => `<div class="feature-card"><h3>${esc(item.title)}</h3><p>${inline(item.body, localizeHref)}</p></div>`).join('\n      ');
  return `  <section class="landing-section" aria-labelledby="${key}-title">
    <h2 id="${key}-title">${esc(heading)}</h2>
    <div class="card-grid">
      ${cards}
    </div>
  </section>`;
}

function renderComparisons(comparisons, localizeHref) {
  return comparisons.map(({ id, heading, columns, rows, note, sources }) => {
    const title = `${esc(id)}-title`;
    const body = rows.map(([label, webbrain, other]) => `        <tr>
          <th scope="row">${esc(label)}</th>
          <td>${inline(webbrain, localizeHref)}</td>
          <td>${inline(other, localizeHref)}</td>
        </tr>`).join('\n');
    return `  <section class="landing-section product-comparison" id="webbrain-vs-${esc(id)}" aria-labelledby="${title}">
    <h2 id="${title}">${esc(heading)}</h2>
    <table aria-labelledby="${title}">
      <thead>
        <tr><th scope="col">${esc(columns[0])}</th><th scope="col">${esc(columns[1])}</th><th scope="col">${esc(columns[2])}</th></tr>
      </thead>
      <tbody>
${body}
      </tbody>
    </table>${note ? `\n    <p>${inline(note, localizeHref)}</p>` : ''}
    <p>${inline(sources, localizeHref)}</p>
  </section>`;
  }).join('\n\n');
}

function renderTutorial(page, chrome, localizeHref) {
  if (!page.tutorial) return '';
  const t = page.tutorial;
  const href = localizeHref(t.href);
  const external = /^https?:/.test(href);
  return `  <section class="landing-section" aria-labelledby="tutorial-title">
    <h2 id="tutorial-title">${esc(chrome.go_deeper)}</h2>
    <a class="tutorial-card" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>
      <span class="tutorial-kicker">${esc(chrome.tutorial_kicker)}</span>
      <strong>${esc(t.title)}</strong>
      <p>${inline(t.body, localizeHref)}</p>
    </a>
  </section>`;
}

function renderFaq(page, chrome, localizeHref) {
  if (!page.faq?.length) return '';
  const items = page.faq.map((entry) => `<details class="faq-item">
        <summary>${esc(entry.q)}</summary>
        <div class="faq-a">${inline(entry.a, localizeHref)}</div>
      </details>`).join('\n      ');
  return `  <section class="landing-section" aria-labelledby="faq-title">
    <h2 id="faq-title">${esc(chrome.questions_answered)}</h2>
    <div class="faq-list">
      ${items}
    </div>
  </section>`;
}

function renderSpotlight(page, guides, chrome, localeCode, localizeHref) {
  if (!page.featuredGuide && !page.offlineGuide) return '';
  const guide = guides.find(item => item.slug === page.featuredGuide);
  if (page.featuredGuide && (!guide || guide.slug === page.media?.slug)) {
    throw new Error(`Missing or repeated guide on ${page.slug}: ${page.featuredGuide}`);
  }
  const src = guide ? `/assets/use-cases/${guide.slug}.webp` : '/assets/landing/apocalypse-mode.webp';
  const href = guide ? localizeHref(guide.path) : landingPathFor('apocalypse-mode', localeCode);
  const label = guide
    ? chrome.spotlight_watch_duration.replace('{duration}', guide.duration)
    : chrome.spotlight_offline;
  return `  <a class="guide-spotlight" href="${esc(href)}">
    <img src="${src}" alt="" loading="lazy">
    <span class="spotlight-copy">
      <strong>${guide ? esc(guide.title) : esc(chrome.spotlight_apocalypse_title)}</strong>
      <span>${esc(label)} <span aria-hidden="true">→</span></span>
    </span>
  </a>`;
}

function renderRelated(page, pages, relatedTitle, localeCode) {
  // Focused guides link both ways with their neighbors, without joining every catalog.
  const others = pages.filter((other) => {
    if (other.slug === page.slug) return false;
    if (page.relatedSlugs || other.relatedSlugs) {
      return page.relatedSlugs?.includes(other.slug) || other.relatedSlugs?.includes(page.slug);
    }
    return !page.relatedGroup || other.relatedGroup === page.relatedGroup;
  });
  const cards = others.map((other) => `<a class="related-card" href="${landingPathFor(other.slug, localeCode)}">
        <strong>${esc(other.title)}</strong>
        <span>${esc(other.intent)}</span>
      </a>`).join('\n      ');
  if (others.length > 4) {
    return `  <details class="more-guides">
    <summary>${esc(relatedTitle)}</summary>
    <div class="related-grid">
      ${cards}
    </div>
  </details>`;
  }
  return `  <section class="landing-section" aria-labelledby="related-title">
    <h2 id="related-title">${esc(relatedTitle)}</h2>
    <div class="related-grid">
      ${cards}
    </div>
  </section>`;
}

function renderClosing(closing, localizeHref) {
  return `  <section class="cta-band" aria-labelledby="cta-title">
    <h2 id="cta-title">${esc(closing.title)}</h2>
    <p>${inline(closing.body, localizeHref)}</p>
    <div class="hero-ctas">
      <a class="btn btn-primary" data-install href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">${esc(closing.cta)}</a>
      <a class="btn btn-secondary" href="${GITHUB_URL}" target="_blank" rel="noopener">${esc(closing.github)}</a>
    </div>
  </section>`;
}

function jsonLd(value) {
  return JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
}

function renderJsonLd(page, url, image, localeBcp47) {
  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'WebBrain',
      applicationCategory: 'BrowserApplication',
      operatingSystem: page.chromeOnly ? 'Chrome' : 'Chrome, Edge, Firefox',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: page.metaDescription,
      url,
      inLanguage: localeBcp47,
      downloadUrl: CHROME_STORE_URL,
      license: 'https://www.gnu.org/licenses/gpl-3.0.html',
      isAccessibleForFree: true,
      image,
    },
  ];
  if (page.faq?.length) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faq.map((entry) => ({
        '@type': 'Question',
        name: entry.q,
        acceptedAnswer: { '@type': 'Answer', text: entry.a.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') },
      })),
    });
  }
  return jsonLd({ '@context': 'https://schema.org', '@graph': graph });
}

export function fillChrome(text, chrome, localeCode) {
  return text
    .replace(/\{\{chrome_js:([\w]+)\}\}/g, (_, key) => {
      if (!chrome[key]) throw new Error(`Missing landing chrome string: ${key} (${localeCode})`);
      return JSON.stringify(chrome[key]);
    })
    .replace(/\{\{chrome:([\w]+)\}\}/g, (_, key) => {
      if (!chrome[key]) throw new Error(`Missing landing chrome string: ${key} (${localeCode})`);
      return esc(chrome[key]);
    });
}

// Dedicated feature pages share the navigation, themes and metadata with the guides.
export function renderLandingShell(template, {
  chrome, localeCode, title, description, ogImage, twitterImage = ogImage,
  width, height, structuredData, styles, extension = false, url, main,
}) {
  return fillChrome(template, chrome, localeCode)
    .replace(/\{\{landing_title\}\}/g, () => esc(title))
    .replace(/\{\{landing_description\}\}/g, () => esc(description))
    .replace('{{landing_og_image}}', ogImage)
    .replace('{{landing_twitter_image}}', twitterImage)
    .replace('{{landing_image_size}}', `
  <meta property="og:image:width" content="${width}">
  <meta property="og:image:height" content="${height}">`)
    .replace(/\{\{landing_jsonld\}\}/g, () => structuredData)
    .replace(/\{\{landing_styles\}\}/g, () => styles)
    .replace(/\{\{landing_nav_current\}\}/g, () => extension ? ' aria-current="page"' : '')
    .replace(/\{\{page_url\}\}/g, () => url)
    .replace(/\{\{landing_main\}\}/g, () => main);
}

/**
 * Every landing page for one locale, ready for applyTemplate():
 * [{ slug, path, html }]. `origin` is the site origin used for canonical URLs.
 */
export function renderLandingPages(template, data, styles, {
  origin, useCasePages = [], apocalypse,
  localeCode = 'en', localeBcp47 = 'en-US', chrome = ENGLISH_CHROME,
  comparisonStyles, exampleStyles, commandStyles,
}) {
  const missingChrome = LANDING_CHROME_KEYS.filter((key) => typeof chrome[key] !== 'string' || !chrome[key].trim());
  if (missingChrome.length) {
    throw new Error(`[${localeCode}] missing landing chrome strings: ${missingChrome.join(', ')}`);
  }
  const recordings = new Map(useCasePages.map(({ slug, recording }) => [slug, recording]));
  const landingSlugs = new Set(data.pages.map((page) => page.slug));
  const localizeHref = makeLocalizeHref(localeCode, landingSlugs);
  const pathCode = localeCode === 'en' ? null : localeCode;
  return data.pages.map((page) => {
    const productComparisons = page.comparisons?.length ? page.comparisons : null;
    const url = `${origin}${landingPathFor(page.slug, pathCode)}`;
    const offline = page.slug === 'apocalypse-mode';
    const ogImage = origin + (offline ? '/assets/landing/apocalypse-mode.webp' : '/og-image.png');
    const pageStyles = [styles, offline && apocalypse.styles, page.featureTools && '{{feature_tools_styles}}',
      page.example && exampleStyles, page.commands && commandStyles].filter(Boolean).join('\n');
    const closing = renderClosing({ ...data.closing, ...page.closing }, localizeHref);
    const apocalypseContent = offline ? fillChrome(apocalypse.content, chrome, localeCode)
      .replace('{{kit_title}}', esc(page.title))
      .replace('{{kit_lede}}', inline(page.lede, localizeHref))
      .replace('{{kit_store}}', CHROME_STORE_URL)
      .replaceAll('{{kit_docs_url}}', esc(localizeHref('/docs/apocalypse-mode/'))) : '';
    const main = (offline ? [
      apocalypseContent,
      renderFaq(page, chrome, localizeHref),
      '{{voices}}',
      closing,
      '{{hero_proof}}',
    ] : [
      renderHero(page, recordings, chrome, localizeHref),
      page.commands && renderCommands(page.commands, localizeHref),
      page.featureTools && '{{feature_tools}}',
      '{{voices}}',
      renderSteps(page, chrome, localizeHref),
      renderSpotlight(page, useCasePages, chrome, pathCode, localizeHref),
      renderCards(page, 'capabilities', chrome.what_it_does, localizeHref),
      renderCards(page, 'useCases', chrome.what_people_use, localizeHref),
      renderTutorial(page, chrome, localizeHref),
      productComparisons && renderComparisons(productComparisons, localizeHref),
      renderFaq(page, chrome, localizeHref),
      closing,
      renderRelated(page, data.pages, data.relatedTitle, pathCode),
    ]).filter(Boolean).join('\n\n');
    const html = renderLandingShell(template, {
      chrome, localeCode, title: page.metaTitle, description: page.metaDescription,
      ogImage, twitterImage: offline ? ogImage : origin + '/twitter-image.png',
      width: offline ? 1942 : 1200, height: offline ? 809 : 630,
      structuredData: renderJsonLd(page, url, ogImage, localeBcp47),
      styles: [pageStyles, productComparisons && comparisonStyles].filter(Boolean).join('\n'),
      extension: !offline, url, main,
    });
    return { slug: page.slug, path: landingPathFor(page.slug, pathCode), html };
  });
}
