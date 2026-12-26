import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL('..' + file, import.meta.url), 'utf8');
const path = '/blog/whats-new-in-53';
const page = read(path + '/index.html');

test('the release gallery is one English post in both the archive and release tag', () => {
  const post = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(post['@type'], 'BlogPosting');
  assert.equal(post.headline, "What's new in 53.0.0");
  assert.equal(post.mainEntityOfPage['@id'], 'https://webbrain.one' + path);
  assert.ok(page.includes('<html lang="en">'));
  // The gallery header now carries the blog language picker next to the
  // all-posts link, so the nav no longer closes right after it.
  assert.ok(page.includes('<nav aria-label="Blog"><a href="/blog">All posts</a>'));
  assert.ok(page.includes('<select class="lang-dropdown" id="lang-dropdown" aria-label="Select language">'));
  assert.ok(page.includes('<script defer src="/assets/blog/gallery.js"></script>'));
  for (const file of ['/blog/index.html', '/blog/tag/release/index.html']) {
    const index = read(file);
    assert.equal(index.split('href="' + path + '"').length, 2);
    assert.ok(!index.includes('/assets/blog/gallery.'));
  }
  assert.ok(!read('/blog/webbrain-50/index.html').includes('/assets/blog/gallery.'));
});

test('each gallery slide has a preceding view, readable caption and real image', () => {
  const cards = page.match(/<section class="card" id="[^"]+"[^>]*>[\s\S]*?<\/section>/g);
  assert.equal(cards.length, 6);
  assert.doesNotMatch(page, /id="guides"|href="#guides"|On the website/);
  for (const card of cards) {
    const figures = card.match(/<figure[^>]*>[\s\S]*?<\/figure>/g);
    assert.match(figures[0], /^<figure class="before">/);
    assert.match(figures.at(-1), /<figcaption><h3>/);
    for (const figure of figures) {
      if (figure.includes('class="before"')) continue;
      assert.match(figure, /<figcaption><h3>[^<]+<\/h3><p>[^<]+<\/p><\/figcaption>/);
    }
  }
  const images = [...page.matchAll(/<img[^>]* src="(\/assets\/blog\/[^"]+)"[^>]*>/g)];
  assert.equal(images.length, 33);
  for (const [tag, src] of images) {
    const bytes = readFileSync(new URL('..' + src, import.meta.url));
    assert.match(tag, / alt="[^"]+"/);
    assert.ok(tag.includes('width="' + bytes.readUInt32BE(16) + '" height="' + bytes.readUInt32BE(20) + '"'), src);
  }
});
