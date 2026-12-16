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

// Keep the player, on-page transcript and structured data on the same edition.
function renderRecording(page, src, poster, narration) {
  const preview = page.previewNote ? esc(page.previewNote)
    : `This demo uses a <a href="https://github.com/esokullu/webbrain/pull/${page.pr}">preview build</a>. Your version may differ.`;
  const caption = `<span id="video-caption">${page.duration} sec · English ${narration ? 'narration &amp; ' : ''}captions</span>`;
  return `<figure class="recording">
      <video id="video" controls playsinline preload="none" width="1440" height="1080" poster="${poster}"
             aria-label="${esc(page.demoTitle)}" aria-describedby="video-caption">
        <source src="${src}" type="video/mp4">
        <a href="${src}">Open the video</a>
      </video>
      <figcaption>
        <span class="recording-title">${esc(page.demoTitle)}</span>
        ${narration ? `<details class="recording-notes">
          <summary>${caption}<span>Transcript &amp; credits</span></summary>
          <p class="transcript">${esc(narration.transcript)}</p>
          <p>${page.productionNote ? esc(page.productionNote) + ' ' : ''}${esc(narration.disclosure)} Music “Switch” by WebBrain, trimmed and mixed under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
        </details>` : caption}${page.released === true ? '' : `
        <p class="preview">${preview}</p>`}
      </figcaption>
    </figure>`;
}

function hero(page, recording) {
  const preview = page.released !== true;
  return `<section class="demo" aria-labelledby="demo-title">
    <div class="intro">
      <p class="category">${esc(page.category)}${preview ? ' <span>Feature preview</span>' : ''}</p>
      <h1 id="demo-title">${esc(page.title)}</h1>
      <p class="description">${esc(page.description)}</p>
      <div class="actions">
        <a class="install" data-install href="${CHROME_STORE_URL}" target="_blank" rel="noopener noreferrer">{{t:hero.cta.install}}</a>
        <a href="/docs/">Read the docs</a>
      </div>
{{hero_proof}}
    </div>
    ${recording}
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

function details(page, narrated) {
  if (narrated && !page.faq?.length) return '';
  const questions = (page.faq || []).map(({ question, answer }) => `<details>
        <summary>${esc(question)}</summary>
        <p>${esc(answer)}</p>
      </details>`).join('\n      ');
  return `<section class="guide" aria-labelledby="details-title">
    <h2 id="details-title">Demo details</h2>
    <div>${narrated ? '' : `
      <details>
        <summary>${page.captions ? 'Video transcript' : 'What the video shows'}</summary>
        <p class="transcript">${esc(page.captions || page.transcript)}</p>
      </details>`}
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
export function renderUseCases(template, pages, styles, { origin, serializeScriptJson, narrations }) {
  if (pages == null) return [];
  if (!Array.isArray(pages)) throw new Error('use-cases.json must be an array');
  const slugs = new Set();
  for (const page of pages) validate(page, slugs);

  return pages.map((page, index) => {
    const narration = narrations?.get(page.slug);
    const narrated = Boolean(narration);
    const transcript = narration?.transcript ?? page.captions;
    const path = pathFor(page.slug);
    const url = origin + path;
    const poster = `/assets/use-cases/${page.slug}.jpg`;
    const src = `/assets/use-cases/${narrated ? 'en/' : ''}${page.slug}.mp4`;
    const title = `${page.title} | WebBrain`;
    const video = {
      '@type': 'VideoObject', '@id': url + '#video',
      name: page.demoTitle, description: page.description,
      thumbnailUrl: origin + poster, contentUrl: origin + src,
      duration: `PT${page.duration}S`, uploadDate: page.date,
      inLanguage: 'en',
      ...(!narrated ? { abstract: page.transcript } : {}),
      ...(transcript ? { transcript } : {}),
      publisher: { '@type': 'Organization', name: 'WebBrain', url: origin + '/' },
    };
    const schema = {
      '@context': 'https://schema.org', '@type': 'WebPage', url,
      name: title, description: page.description, inLanguage: 'en',
      mainEntity: video,
    };
    const recording = renderRecording(page, src, poster, narration);
    const main = [
      hero(page, recording),
      '{{voices}}',
      instructions(page),
      details(page, narrated),
      related(pages, index),
    ].filter(Boolean).join('\n\n');
    const values = {
      landing_title: esc(title), landing_description: esc(page.description),
      landing_og_image: esc(video.thumbnailUrl), landing_twitter_image: esc(video.thumbnailUrl), landing_image_size: '',
      landing_jsonld: serializeScriptJson(schema, 2).replace(/\{\{/g, '\\u007b\\u007b'),
      landing_styles: styles, landing_nav_current: '', page_url: esc(url), landing_main: main,
    };
    // The shared template's default sharing images have a different aspect ratio.
    const html = template
      .replace('<meta name="robots" content="index, follow">', () =>
        `<meta property="og:image:alt" content="${esc(page.demoTitle)}">
  <meta name="twitter:image:alt" content="${esc(page.demoTitle)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1">`)
      .replace(/\{\{(landing_\w+|page_url)\}\}/g, (_, key) => values[key]);
    return { slug: page.slug, title: page.title, duration: page.duration, path, html, video, recording, narrated };
  });
}
