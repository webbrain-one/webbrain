/**
 * Each entry in use-cases.json describes one captioned 4:3 screen recording.
 * Reuse the English landing template for the site navigation, themes and footer.
 * Leave unreleased features marked as previews until they ship in the stores.
 */
import { CHROME_STORE_URL } from './landing.mjs';

function esc(value) {
  return String(value).replace(/[&<>"'{]/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '{': '&#123;',
  }[c]));
}

const pathFor = (slug) => `/use-cases/${slug}`;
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

function hero(page, media) {
  const preview = page.released !== true;
  return `<section class="demo" aria-labelledby="demo-title">
    <div class="intro">
      <p class="category">${esc(page.category)}${preview ? ' <span>Feature preview</span>' : ''}</p>
      <h1 id="demo-title">${esc(page.title)}</h1>
      <p class="description">${esc(page.description)}</p>
      <div class="actions">
        <a class="install" href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">Get WebBrain for Chrome</a>
        <a href="/docs/">Read the docs</a>
      </div>${preview ? `
      <p class="preview">This demo uses <a href="https://github.com/esokullu/webbrain/pull/${page.pr}">a preview build</a>. The actions in your installed version may differ.</p>` : ''}
    </div>
    <figure>
      <video id="video" controls playsinline preload="none" width="1440" height="1080" poster="${media}.jpg"
             aria-label="${esc(page.demoTitle)}" aria-describedby="video-caption">
        <source src="${media}.mp4" type="video/mp4">
        <a href="${media}.mp4">Open the video</a>
      </video>
      <figcaption id="video-caption"><span>${esc(page.demoTitle)}</span><span>${page.duration} sec · English captions</span></figcaption>
    </figure>
  </section>`;
}

function instructions(page) {
  const steps = page.steps.map(({ title, body }) => `<li>
          <h3>${esc(title)}</h3>
          <p>${esc(body)}</p>
        </li>`).join('\n        ');
  return `<section class="guide" aria-labelledby="steps-title">
    <div>
      <h2 id="steps-title">Follow along</h2>${page.sourceUrl ? `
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

function details(page) {
  const questions = (page.faq || []).map(({ question, answer }) => `<details>
        <summary>${esc(question)}</summary>
        <p>${esc(answer)}</p>
      </details>`).join('\n      ');
  return `<section class="guide" aria-labelledby="details-title">
    <h2 id="details-title">Demo details</h2>
    <div>
      <details>
        <summary>${page.captions ? 'Video transcript' : 'What the video shows'}</summary>
        <p class="transcript">${esc(page.captions || page.transcript)}</p>
      </details>
      ${questions}
    </div>
  </section>`;
}

function related(pages, index) {
  if (pages.length < 2) return '';
  const others = [...pages.slice(index + 1), ...pages.slice(0, index)];
  const links = others.slice(0, 3).map(p => `<li><a href="${pathFor(p.slug)}">${esc(p.title)}</a></li>`);
  return `<nav class="guide" aria-labelledby="related-title">
    <h2 id="related-title">More use cases</h2>
    <ul>${links.join('\n      ')}</ul>
  </nav>`;
}

/** Returns the same {slug, path, html} format as landing.mjs, plus sitemap video data. */
export function renderUseCases(template, pages, styles, { origin, serializeScriptJson }) {
  if (pages == null) return [];
  if (!Array.isArray(pages)) throw new Error('use-cases.json must be an array');
  const slugs = new Set();
  for (const page of pages) validate(page, slugs);

  return pages.map((page, index) => {
    const path = pathFor(page.slug);
    const url = origin + path;
    const media = `/assets/use-cases/${page.slug}`;
    const title = `${page.title} | WebBrain`;
    const video = {
      '@type': 'VideoObject', '@id': url + '#video',
      name: page.demoTitle, description: page.description,
      thumbnailUrl: origin + media + '.jpg', contentUrl: origin + media + '.mp4',
      duration: `PT${page.duration}S`, uploadDate: page.date,
      inLanguage: 'en', abstract: page.transcript,
      ...(page.captions ? { transcript: page.captions } : {}),
      publisher: { '@type': 'Organization', name: 'WebBrain', url: origin + '/' },
    };
    const schema = {
      '@context': 'https://schema.org', '@type': 'WebPage', url,
      name: title, description: page.description, inLanguage: 'en',
      mainEntity: video,
    };
    const main = [hero(page, media), instructions(page), details(page), related(pages, index)].join('\n\n');
    const values = {
      landing_title: esc(title), landing_description: esc(page.description),
      landing_jsonld: serializeScriptJson(schema, 2).replace(/\{\{/g, '\\u007b\\u007b'),
      landing_styles: styles, landing_nav_current: '', page_url: esc(url), landing_main: main,
    };
    // The shared template's default sharing images have a different aspect ratio.
    const html = template
      .replace(/  <meta property="og:image:(?:width|height)"[^>]+>\n/g, '')
      .replace(/https:\/\/webbrain\.one\/(?:og|twitter)-image\.png/g, () => esc(video.thumbnailUrl))
      .replace('<meta name="robots" content="index, follow">', () =>
        `<meta property="og:image:alt" content="${esc(page.demoTitle)}">
  <meta name="twitter:image:alt" content="${esc(page.demoTitle)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1">`)
      .replace(/\{\{(landing_\w+|page_url)\}\}/g, (_, key) => values[key]);
    return { slug: page.slug, path, html, video };
  });
}
