/**
 * Dedicated search-intent landing pages: /ai-browser-agent/,
 * /automate-chrome-with-ai/, /local-ai-browser/, /ollama-browser-agent/,
 * /ai-web-research/, /web-data-extraction/, /ai-page-summarizer/,
 * /open-source-browser-automation/, /ai-form-filler/,
 * /ai-web-scraping-extension/, /browser-agent-existing-tabs/,
 * /no-code-browser-automation/.
 *
 * Content lives in web/build/landing.json; this module turns it into the
 * {{landing_*}} placeholders that web/build/landing-template.html expects.
 * Pages are English-only, like the websites and research pages.
 */

export const CHROME_STORE_URL = 'https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb';
export const GITHUB_URL = 'https://github.com/webbrain-one/webbrain';

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/** Inline markup for copy: **bold**, `code` and [label](url); everything else is escaped. */
function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      const external = /^https?:/.test(url);
      return `<a href="${url}"${external ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
    });
}

export function landingPathFor(slug) {
  return `/${slug}/`;
}

function renderMedia(media) {
  if (!media) return '';
  if (media.type === 'video') {
    return `<div class="hero-media">
        <div class="media-frame"><video controls preload="none" playsinline poster="${esc(media.poster)}" src="${esc(media.src)}"></video></div>
        ${media.caption ? `<p class="media-caption">${inline(media.caption)}</p>` : ''}
      </div>`;
  }
  if (media.type === 'gallery') {
    const items = (media.items || []).map((item) => `<figure class="media-frame">
          <img src="${esc(item.src)}" alt="${esc(item.alt)}" loading="lazy">
          ${item.caption ? `<figcaption class="media-caption">${inline(item.caption)}</figcaption>` : ''}
        </figure>`).join('\n        ');
    return `<div class="hero-media"><div class="media-gallery">
        ${items}
      </div></div>`;
  }
  return '';
}

function renderHero(page) {
  return `  <section class="landing-hero" aria-labelledby="landing-title">
    <div>
      <p class="kicker">${esc(page.intent)}</p>
      <h1 id="landing-title">${esc(page.title)}</h1>
      <p class="lede">${inline(page.lede)}</p>
      <div class="hero-ctas">
        <a class="btn btn-primary" href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">Add to Chrome — free</a>
        <a class="btn btn-secondary" href="${GITHUB_URL}" target="_blank" rel="noopener">Star on GitHub</a>
      </div>
    </div>
    ${renderMedia(page.media)}
  </section>`;
}

function renderSteps(page) {
  if (!page.steps?.length) return '';
  const cards = page.steps.map((step) => `<div class="step-card"><h3>${esc(step.title)}</h3><p>${inline(step.body)}</p></div>`).join('\n      ');
  return `  <section class="landing-section" aria-labelledby="how-title">
    <h2 id="how-title">How it works</h2>
    <div class="steps">
      ${cards}
    </div>
  </section>`;
}

function renderCards(page, key, heading) {
  if (!page[key]?.length) return '';
  const cards = page[key].map((item) => `<div class="feature-card"><h3>${esc(item.title)}</h3><p>${inline(item.body)}</p></div>`).join('\n      ');
  return `  <section class="landing-section" aria-labelledby="${key}-title">
    <h2 id="${key}-title">${esc(heading)}</h2>
    <div class="card-grid">
      ${cards}
    </div>
  </section>`;
}

function renderTutorial(page) {
  if (!page.tutorial) return '';
  const t = page.tutorial;
  const external = /^https?:/.test(t.href);
  return `  <section class="landing-section" aria-labelledby="tutorial-title">
    <h2 id="tutorial-title">Go deeper</h2>
    <a class="tutorial-card" href="${esc(t.href)}"${external ? ' target="_blank" rel="noopener"' : ''}>
      <span class="tutorial-kicker">Tutorial &amp; integration</span>
      <strong>${esc(t.title)}</strong>
      <p>${inline(t.body)}</p>
    </a>
  </section>`;
}

function renderFaq(page) {
  if (!page.faq?.length) return '';
  const items = page.faq.map((entry) => `<details class="faq-item">
        <summary>${esc(entry.q)}</summary>
        <div class="faq-a">${inline(entry.a)}</div>
      </details>`).join('\n      ');
  return `  <section class="landing-section" aria-labelledby="faq-title">
    <h2 id="faq-title">Questions, answered</h2>
    <div class="faq-list">
      ${items}
    </div>
  </section>`;
}

function renderRelated(page, pages, relatedTitle) {
  const others = pages.filter((other) => other.slug !== page.slug);
  const cards = others.map((other) => `<a class="related-card" href="${landingPathFor(other.slug)}">
        <strong>${esc(other.title)}</strong>
        <span>${esc(other.intent)}</span>
      </a>`).join('\n      ');
  return `  <section class="landing-section" aria-labelledby="related-title">
    <h2 id="related-title">${esc(relatedTitle)}</h2>
    <div class="related-grid">
      ${cards}
    </div>
  </section>`;
}

function renderClosing(closing) {
  return `  <section class="cta-band" aria-labelledby="cta-title">
    <h2 id="cta-title">${esc(closing.title)}</h2>
    <p>${inline(closing.body)}</p>
    <div class="hero-ctas">
      <a class="btn btn-primary" href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">${esc(closing.cta)}</a>
      <a class="btn btn-secondary" href="${GITHUB_URL}" target="_blank" rel="noopener">${esc(closing.github)}</a>
    </div>
  </section>`;
}

function jsonLd(value) {
  return JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
}

function renderJsonLd(page, url) {
  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'WebBrain',
      applicationCategory: 'BrowserApplication',
      operatingSystem: 'Chrome, Edge, Firefox',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: page.metaDescription,
      url,
      inLanguage: 'en-US',
      downloadUrl: CHROME_STORE_URL,
      license: 'https://www.gnu.org/licenses/gpl-3.0.html',
      isAccessibleForFree: true,
      image: 'https://webbrain.one/og-image.png',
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

/**
 * Every landing page, ready for applyTemplate(): [{ slug, path, html }].
 * `origin` is the site origin used for canonical URLs.
 */
export function renderLandingPages(template, data, styles, { origin }) {
  return data.pages.map((page) => {
    const url = `${origin}${landingPathFor(page.slug)}`;
    const main = [
      renderHero(page),
      renderSteps(page),
      renderCards(page, 'capabilities', 'What it does'),
      renderCards(page, 'useCases', 'What people use it for'),
      renderTutorial(page),
      renderFaq(page),
      renderRelated(page, data.pages, data.relatedTitle),
      renderClosing(data.closing),
    ].filter(Boolean).join('\n\n');
    const html = template
      .replace(/\{\{landing_title\}\}/g, () => esc(page.metaTitle))
      .replace(/\{\{landing_description\}\}/g, () => esc(page.metaDescription))
      .replace(/\{\{landing_jsonld\}\}/g, () => renderJsonLd(page, url))
      .replace(/\{\{landing_styles\}\}/g, () => styles)
      .replace(/\{\{landing_nav_current\}\}/g, () => ' aria-current="page"')
      .replace(/\{\{page_url\}\}/g, () => url)
      .replace(/\{\{landing_main\}\}/g, () => main);
    return { slug: page.slug, path: landingPathFor(page.slug), html };
  });
}
