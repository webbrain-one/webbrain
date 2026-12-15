import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { applyTemplate, serializeScriptJson } from './build.mjs';
import { renderLandingPages } from './landing.mjs';
import { renderUseCases } from './use-cases.mjs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const template = read('./landing-template.html');
const css = read('./use-cases.css');
const en = JSON.parse(read('./locales/en.json'));
const locale = { code: 'en', bcp47: 'en-US', dir: 'ltr', isDefault: true };
const origin = 'https://webbrain.one';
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
  assert.match(html, /github\.com\/esokullu\/webbrain\/pull\/733/);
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
  const { videos, disclosure } = JSON.parse(read('../../assets/youtube/text/en.json'));
  const narrations = new Map(guides.map(({ slug, pr }) => [slug, {
    transcript: videos[pr].cues.join('\n'), disclosure,
  }]));
  const useCasePages = renderUseCases(template, guides, css, { origin, serializeScriptJson, narrations });
  const landingPages = renderLandingPages(template, data, read('./landing.css'), { origin, useCasePages });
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
    assert.ok(recording.includes(`src="/assets/use-cases/en/${slug}.mp4"`));
    assert.match(recording, /English narration &amp; captions[\s\S]*?CC BY-SA 4.0/);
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
