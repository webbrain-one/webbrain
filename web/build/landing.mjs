/**
 * Dedicated search-intent landing pages and audience-specific walkthroughs.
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

function renderMedia(media, recordings) {
  if (!media) return '';
  if (media.type === 'use-case') {
    const recording = recordings.get(media.slug);
    if (!recording) throw new Error(`Unknown landing page recording: ${media.slug}`);
    return recording;
  }
  if (media.type === 'video') {
    return `<figure class="hero-media">
        <div class="media-frame"><video controls preload="none" playsinline poster="${esc(media.poster)}" src="${esc(media.src)}"${media.caption ? ' aria-labelledby="video-caption"' : ''}></video></div>
        ${media.caption ? `<figcaption id="video-caption" class="media-caption">${inline(media.caption)}</figcaption>` : ''}
      </figure>`;
  }
  if (media.type === 'gallery') {
    const items = (media.items || []).map((item, index) => {
      const size = item.width && item.height ? ` width="${esc(item.width)}" height="${esc(item.height)}"` : '';
      const caption = item.caption ? `<figcaption class="media-caption">${inline(item.caption)}</figcaption>` : '';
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

function renderHero(page, recordings) {
  return `  <section class="landing-hero" aria-labelledby="landing-title"${page.chromeOnly ? ' data-chrome-only' : ''}>
    <div>
      <p class="kicker">${esc(page.intent)}</p>
      <h1 id="landing-title">${esc(page.title)}</h1>
      <p class="lede">${inline(page.lede)}</p>
      <div class="hero-ctas">
        <a class="btn btn-primary" data-install href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">{{t:hero.cta.install}}</a>
        <a class="btn btn-secondary" href="${GITHUB_URL}" target="_blank" rel="noopener">Star on GitHub</a>
      </div>
{{hero_proof}}
    </div>
    ${renderMedia(page.media, recordings)}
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
  const others = pages.filter((other) => other.slug !== page.slug &&
    (!page.relatedGroup || other.relatedGroup === page.relatedGroup));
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
      <a class="btn btn-primary" data-install href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">${esc(closing.cta)}</a>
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
      operatingSystem: page.chromeOnly ? 'Chrome' : 'Chrome, Edge, Firefox',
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
export function renderLandingPages(template, data, styles, { origin, useCasePages = [] }) {
  const recordings = new Map(useCasePages.map(({ slug, recording }) => [slug, recording]));
  return data.pages.map((page) => {
    const url = `${origin}${landingPathFor(page.slug)}`;
    const main = [
      renderHero(page, recordings),
      '{{voices}}',
      renderSteps(page),
      renderCards(page, 'capabilities', 'What it does'),
      renderCards(page, 'useCases', 'What people use it for'),
      renderTutorial(page),
      renderFaq(page),
      renderClosing({ ...data.closing, ...page.closing }),
      renderRelated(page, data.pages, data.relatedTitle),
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
