import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import { applyTemplate, serializeScriptJson } from './build.mjs';
import { makeLocalizeHref, renderLandingPages } from './landing.mjs';
import { renderUseCases } from './use-cases.mjs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const template = read('./landing-template.html');
const css = read('./use-cases.css');
const en = JSON.parse(read('./locales/en.json'));
const locale = { code: 'en', bcp47: 'en-US', dir: 'ltr', isDefault: true };
const origin = 'https://webbrain.one';
const featureTools = [
  ['/video-downloader/', 'features.video_download'],
  ['/full-page-screenshot/', 'features.full_screenshot'],
  ['/screen-recorder/', 'features.screen_recording'],
  ['/ai-form-filler/', 'features.form_filler'],
];
const pages = (items) => renderUseCases(template, items, css, { origin, serializeScriptJson });
const entry = {
  slug: 'test-demo', pr: 733, title: 'Test title', category: 'Programming',
  description: 'Test description', demoTitle: 'Recording', transcript: 'Summary',
  steps: [{ title: 'First step', body: 'Open the page.' }], duration: 30, date: '2026-12-14',
};

test('missing or empty use cases produce no output', () => {
  assert.deepEqual(pages(undefined), []);
  assert.deepEqual(pages([]), []);
});

test('localized links preserve a URL fragment exactly once', () => {
  const landingSlugs = new Set(['ai-browser-agent']);
  const jaHref = makeLocalizeHref('ja', landingSlugs);
  const esHref = makeLocalizeHref('es', landingSlugs);

  // Japanese has no translated docs guide, so keep the English URL as-is.
  assert.equal(jaHref('/docs/settings/#bridge'), '/docs/settings/#bridge');
  assert.equal(jaHref('/docs/captcha/#providers'), '/docs/captcha/#providers');
  // A rewritten localized URL still receives its fragment.
  assert.equal(esHref('/docs/settings/#bridge'), '/docs/es/settings/#bridge');
  assert.equal(jaHref('/ai-browser-agent/#ask'), '/ai-browser-agent/ja/#ask');
  assert.equal(jaHref('/use-cases/trace-news-sources/#video'), '/use-cases/trace-news-sources/ja/#video');
  assert.equal(jaHref('/docs/faq/#topics'), '/docs/ja/faq/#topics');
});

test('every locale pairs featured covers with playable demos and keeps the full catalog in the footer', () => {
  const catalog = JSON.parse(read('./use-cases.json'));
  const home = read('./template.html').match(/<section [^>]*id="use-cases"[\s\S]*?<\/section>/)[0];
  for (const language of JSON.parse(read('./languages.json'))) {
    const dict = JSON.parse(read(`./locales/${language.code}.json`));
    const { html, missing } = applyTemplate(home + '{{site_footer}}', dict, language);
    assert.deepEqual([...missing], [], language.code);
    const [carousel, footer] = html.split('</section>');
    assert.doesNotMatch(carousel, /class="section-subtitle"/, language.code);
    const slides = [...carousel.matchAll(/<article [^>]*id="([^"]+)"([^>]*)>([\s\S]*?)<\/article>/g)];
    const picks = [...carousel.matchAll(/class="case-pick"[^>]*aria-controls="([^"]+)"[^>]*aria-current="(true|false)"/g)];
    assert.equal(slides.length, 4);
    assert.deepEqual(picks.map(p => p[1]), slides.map(s => s[1]));
    for (const [index, [, id, attrs, body]] of slides.entries()) {
      assert.equal(attrs.includes(' inert'), index !== 0, id);
      assert.equal(picks[index][2], String(index === 0), id);
      const slug = body.match(/href="\/use-cases\/([^/]+)\/"/)[1];
      assert.ok(catalog.some(item => item.slug === slug), slug);
      assert.ok(body.includes(`src="/assets/use-cases/${slug}.webp"`));
      assert.ok(body.includes(`href="/assets/use-cases/${slug}.mp4"`));
    }
    const suffix = language.isDefault ? '' : `${language.code}/`;
    for (const { slug } of catalog) assert.ok(footer.includes(`href="/use-cases/${slug}/${suffix}"`));
  }
});

test('each homepage shows four localized tools before the six expandable features', () => {
  for (const { code, isDefault } of JSON.parse(read('./languages.json'))) {
    const dict = JSON.parse(read(`./locales/${code}.json`));
    const home = read(isDefault ? '../index.html' : `../${code}/index.html`);
    const features = home.match(/<section [^>]*id="features"[\s\S]*?<\/section>/)[0];
    const [visible, more] = features.split('<details class="features-more">');
    const tools = visible.match(/<ul class="feature-tools">([\s\S]*?)<\/ul>/)?.[1] || '';
    const links = [...tools.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(?:\s*<svg\b[^>]*>[\s\S]*?<\/svg>\s*)?([\s\S]*?)<\/a>/g)];
    // Localized homepages link to the localized tool page (/tool/<locale>/);
    // the English homepage keeps the bare /tool/ path.
    const toolPath = (path) => isDefault ? path : `${path.replace(/\/$/, '')}/${code}/`;
    assert.deepEqual(links.map(([, path, label]) => [path, label.trim()]),
      featureTools.map(([path, key]) => [toolPath(path), dict[key]]), code);
    assert.match(more, /<summary>[\s\S]*?<\/summary>/, code);
    assert.equal(more.split('</details>')[0].match(/<h3>/g)?.length, 6, code);
  }
});

test('homepage tool pages have matching canonical URLs, sitemap entries, media and browser support', () => {
  const sitemap = read('../sitemap.xml');
  for (const [path] of featureTools) {
    const html = read(`..${path}index.html`);
    const url = origin + path;
    assert.ok(html.includes(`rel="canonical" href="${url}"`), path);
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), path);
    const model = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const app = model['@graph'].find(item => item['@type'] === 'SoftwareApplication');
    assert.equal(app.url, url);
    const chromeOnly = path === '/screen-recorder/';
    assert.equal(/<section\b[^>]* data-chrome-only\b/.test(html), chromeOnly, path);
    assert.equal(app.operatingSystem === 'Chrome', chromeOnly, path);
    const media = html.match(/class="hero-media[^"]*">([\s\S]*?)<\/section>/)?.[1] || '';
    assert.match(media, /<(?:video|img)\b[^>]* src="\//, path);
    for (const [, asset] of media.matchAll(/(?:src|poster)="(\/[^"]+)"/g)) {
      assert.ok(statSync(new URL(`..${asset}`, import.meta.url)).size > 0, asset);
    }
  }
});

test('use case page and sitemap share the same media, metadata and route', () => {
  const [result] = pages([entry]);
  const { html, missing } = applyTemplate(result.html, en, locale, 'landing');
  assert.equal(missing.size, 0);
  assert.doesNotMatch(html, /\{\{|\bautoplay\b|og:image:width|More use cases/);
  assert.equal(result.path, '/use-cases/test-demo');
  assert.ok(html.includes(`rel="canonical" href="${origin}${result.path}"`));
  assert.match(html, /poster="\/assets\/use-cases\/test-demo\.jpg"/);
  assert.match(html, /src="\/assets\/use-cases\/test-demo\.mp4" type="video\/mp4"/);
  assert.match(html, /controls playsinline preload="none"/);
  assert.doesNotMatch(html, /This demo uses a .*preview build|class="preview"/);
  assert.match(html, /Feature preview/);
  const model = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(model.url, origin + result.path);
  assert.equal(model.mainEntity['@type'], 'VideoObject');
  assert.deepEqual(model.mainEntity, result.video);
  assert.equal(result.video.duration, 'PT30S');
  assert.equal(result.video.contentUrl, origin + '/assets/use-cases/test-demo.mp4');
  assert.equal(result.video.thumbnailUrl, origin + '/assets/use-cases/test-demo.jpg');
  assert.equal(result.video.transcript, undefined);
  assert.ok(html.includes(`property="og:image" content="${result.video.thumbnailUrl}"`));
});

test('localized use-case pages keep the reused English recording language', () => {
  const narrations = new Map([['test-demo', {
    transcript: entry.transcript,
    disclosure: 'This edited walkthrough uses an AI-generated voice.',
  }]]);
  const [result] = renderUseCases(template, [entry], css, {
    origin, serializeScriptJson, narrations, localeCode: 'ja', localeBcp47: 'ja-JP',
  });
  const model = JSON.parse(result.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);

  assert.equal(result.video.inLanguage, 'en');
  assert.equal(model.inLanguage, 'ja-JP');
  assert.equal(model.mainEntity.inLanguage, 'en');
});

test('a custom preview identifies the feature without linking to a different build', () => {
  const [{ recording }] = pages([{ ...entry, previewNote: 'Preview <cards> & tables' }]);
  assert.match(recording, /Preview &lt;cards&gt; &amp; tables/);
  assert.doesNotMatch(recording, /github\.com\/esokullu\/webbrain\/pull/);
});

test('search pages pair relevant walkthroughs with their own cover and keep the shared tool links', () => {
  const { pages } = JSON.parse(read('./landing.json'));
  for (const page of pages) {
    const html = read(`../${page.slug}/index.html`);
    const links = html.match(/<ul class="feature-tools">([\s\S]*?)<\/ul>/)?.[1];
    assert.equal(Boolean(links), Boolean(page.featureTools), page.slug);
    if (links) {
      assert.deepEqual([...links.matchAll(/href="([^"]+)"/g)].map(match => match[1]), featureTools.map(([path]) => path), page.slug);
    }
    if (!page.featuredGuide && !page.offlineGuide) continue;
    const path = page.offlineGuide ? '/apocalypse-mode/' : `/use-cases/${page.featuredGuide}`;
    const spotlight = html.match(/<a class="guide-spotlight" href="([^"]+)">\s*<img src="([^"]+)"/);
    assert.equal(spotlight?.[1], path, page.slug);
    const target = read(`..${path.replace(/\/$/, '')}/index.html`);
    assert.ok(target.includes(`rel="canonical" href="${origin}${path}"`), path);
    assert.ok(statSync(new URL(`..${spotlight[2]}`, import.meta.url)).size > 0);
  }
});

test('Apocalypse Mode has a dedicated guide, opt-in film and setup links distinct from the docs', () => {
  const html = read('../apocalypse-mode/index.html');
  assert.ok(html.includes(`rel="canonical" href="${origin}/apocalypse-mode/"`));
  assert.match(html, /<h1 [^>]*>Apocalypse Mode<\/h1>/);
  assert.match(html, /href="\/assets\/apocalypse-mode.mp4"/);
  assert.doesNotMatch(html, /<video[^>]*\b(?:src|autoplay)=?/);
  assert.match(html, /href="\/docs\/apocalypse-mode\/"/);
  assert.match(html, /href="\/blog\/why-we-built-apocalypse-mode\/"/);
  assert.equal(html.match(/class="prepared"/g)?.length, 4);
  assert.equal(html.match(/class="disconnected"/g)?.length, 4);
  for (const { code, isDefault } of JSON.parse(read('./languages.json'))) {
    const home = read(isDefault ? '../index.html' : `../${code}/index.html`);
    assert.match(home, /<a class="apocalypse-compact-kicker" href="\/apocalypse-mode\/"/, code);
    assert.match(home, /href="\/docs\/apocalypse-mode\/"/, code);
  }
});

test('every research page pairs the PubMed demo with working paper and literature examples', () => {
  const page = JSON.parse(read('./landing.json')).pages.find(p => p.slug === 'ai-research-assistant');
  const examples = page.commands.items.map(item => item.command);
  assert.deepEqual(examples.map(command => command.split(' ').slice(0, 2).join(' ')).slice(0, 5),
    ['/paper --verify', '/paper --review', '/paper --compare', '/paper --audit', '/paper --replicate']);
  assert.match(examples[2], /^\/paper --compare https:\/\/arxiv\.org\/abs\/\S+$/);
  assert.match(examples[5], /^\/lit \S+/);
  for (const asset of [page.media.src, page.media.poster]) {
    assert.ok(statSync(new URL('..' + asset, import.meta.url)).size > 0, asset);
  }
  for (const { code, isDefault } of JSON.parse(read('./languages.json'))) {
    const suffix = isDefault ? '' : code + '/';
    const home = read(`../${suffix}index.html`);
    const href = `/ai-research-assistant/${suffix}`;
    assert.ok(home.split('class="interactive-cases"')[1].split('</ul>')[0].includes(`href="${href}"`), code);
    const html = read(`..${href}index.html`);
    assert.match(html, /<video [^>]*src="\/assets\/pubmed-retraction\.mp4"/, code);
    assert.match(html, /href="https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/9500320\/"/, code);
    assert.doesNotMatch(html, /class="guide-spotlight"|<video [^>]*summarize-pubchem/, code);
    assert.ok(html.includes('href="#commands"'), code);
    const section = html.split('id="commands"')[1].split('</section>')[0];
    const sources = section.split('class="command-sources"')[1].split('</aside>')[0];
    assert.deepEqual([...sources.matchAll(/<dt>[^<]+<\/dt><dd dir="ltr">([^<]+)<\/dd>/g)].map(match => match[1]),
      ['arXiv, PubMed Central', 'OpenAlex, Semantic Scholar', 'OpenAlex, Crossref', 'GitHub, Hugging Face'], code);
    assert.match(sources, /<p>[^<]+<\/p>/, code);
    assert.match(section, /src="\/assets\/landing\/copy-prompt\.js"/, code);
    assert.match(section, /<code>\/lit --author [^<]+<\/code>/, code);
    assert.match(section, /href="https:\/\/arxiv\.org\/abs\/1706\.03762v7"/, code);
    const buttons = [...section.matchAll(/<p id="(command-\d+)" dir="ltr">([^<]+)<\/p>\s*<button [^>]*aria-describedby="\1" data-copied="[^"]+" data-fallback="[^"]+">/g)];
    assert.deepEqual(buttons.map(([, , command]) => command), examples, code);
  }
});

test('research comparisons have linked sources and reachable headings in every locale', () => {
  const locales = JSON.parse(read('./languages.json')).map(({ code }) => code);
  const pageHtml = (slug, code) => read(`../${slug}/${code === 'en' ? '' : `${code}/`}index.html`);
  for (const code of locales) {
    const html = pageHtml('ai-research-assistant', code);
    assert.match(html, /PubMed Central.{1,12}Europe PMC.{1,12}PLOS/, code);
    assert.ok(html.includes(read('./comparisons.css').trim()), `${code}: comparison styles`);
    for (const [slug, product, storeId] of [
      ['ai-page-summarizer', 'moonlight', 'lhipdkibljepmfojllcfflfflhflcbgi'],
      ['ai-web-research', 'citeasy', 'odgmdojokcjkabaafmajcoacjkknlgnk'],
      ['ai-web-research', 'alphaxiv', 'liihfcjialakefgidmaadhajjikbjjab'],
    ]) {
      const id = `webbrain-vs-${product}`;
      const referringPage = pageHtml(slug, code);
      assert.ok(referringPage.includes(`href="/ai-research-assistant/${code === 'en' ? '' : `${code}/`}#${id}"`),
        `${code}: ${slug} comparison link`);
      const section = html.split(`id="${id}"`)[1]?.split('</section>')[0];
      assert.ok(section?.includes(`<h2 id="${product}-title">`), `${code}: ${product} heading`);
      assert.ok(section.includes(`<table aria-labelledby="${product}-title">`), `${code}: ${product} table`);
      const links = Array.from(section.matchAll(/href="([^"]+)"/g), ([, href]) => new URL(href, 'https://www.webbrain.one'));
      assert.ok(links.some(url => url.origin === 'https://chromewebstore.google.com'
        && url.pathname.startsWith('/detail/') && url.pathname.split('/').at(-1) === storeId),
      `${code}: ${product} store link`);
      assert.ok(!referringPage.includes(`id="${id}"`), `${code}: ${slug} carries the table itself`);
    }
  }
});

test('transcript and page content remain plain text through both template passes', () => {
  const text = '$& </script><script>bad()</script> {{site_footer}} & "quotes"';
  const [result] = pages([{ ...entry, title: text, captions: text, released: true }, { ...entry, slug: 'next' }]);
  const { html } = applyTemplate(result.html, en, locale, 'landing');
  assert.doesNotMatch(html, /<script>bad\(\)|Feature preview/);
  assert.match(html, /href="\/use-cases\/next"/);
  assert.match(html, /Video transcript/);
  const model = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(model.mainEntity.transcript, text);
});

test('search pages and guides share the narrated player, credits and homepage endorsements', () => {
  const data = JSON.parse(read('./landing.json'));
  const guides = JSON.parse(read('./use-cases.json'));
  const disclosure = 'This edited walkthrough uses an AI-generated voice.';
  const narrations = new Map(guides.map(({ slug, transcript }) => [slug, {
    transcript, disclosure,
  }]));
  const useCasePages = renderUseCases(template, guides, css, { origin, serializeScriptJson, narrations });
  const landingPages = renderLandingPages(template, data, read('./landing.css'), {
    origin, useCasePages,
    apocalypse: { content: read('./apocalypse.html'), styles: read('./apocalypse.css') },
  });
  for (const { slug, html: source } of [...landingPages, ...useCasePages]) {
    const { html, missing } = applyTemplate(source, en, locale, 'landing');
    assert.equal(missing.size, 0, slug);
    assert.doesNotMatch(html, /\{\{|silent demo|<video[^>]*\b(?:muted|autoplay)\b/i, slug);
    assert.match(html, /data-install[^>]+>Add to Chrome — free<\/a>[\s\S]*?class="hero-proof"/, slug);
    assert.match(html, /Featured in Chrome[\s\S]*?Featured in Firefox[\s\S]*?Product Hunt/, slug);
    assert.match(html, /Chris Messina[\s\S]*?Robert Scoble[\s\S]*?Scott DeVaney/, slug);
  }
  for (const { slug, recording, video } of useCasePages) {
    assert.equal(video.contentUrl, `${origin}/assets/use-cases/en/${slug}.mp4`);
    assert.equal(video.transcript, narrations.get(slug).transcript);
    assert.ok(statSync(new URL(`../assets/use-cases/en/${slug}.mp4`, import.meta.url)).size > 0, slug);
    const published = read(`../use-cases/${slug}/index.html`);
    const schema = JSON.parse(published.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(schema.mainEntity, video);
    assert.ok(published.includes(recording), `Outdated recording or credits for ${slug}`);
    assert.ok(recording.includes(`src="/assets/use-cases/en/${slug}.mp4"`));
    assert.match(recording, /English narration &amp; captions[\s\S]*?Music “Switch” by WebBrain[\s\S]*?CC BY-SA 4\.0/);
    assert.ok(recording.includes(disclosure));
  }
  for (const { slug, media } of data.pages.filter(page => page.media?.type === 'use-case')) {
    const guide = useCasePages.find(item => item.slug === media.slug);
    const landing = landingPages.find(item => item.slug === slug);
    assert.ok(landing.html.includes(guide.recording), slug);
  }
});

test('rejects broken metadata, unsafe links and ambiguous output paths', () => {
  assert.throws(() => pages([entry, entry]), /duplicate/);
  for (const invalid of [
    { slug: '../other' }, { slug: 'Upper case' }, { duration: -1 }, { date: '2026-02-30' },
    { sourceLabel: 'Link', sourceUrl: 'javascript:bad()' }, { description: '' }, { pr: null },
  ]) assert.throws(() => pages([{ ...entry, ...invalid }]));
});
