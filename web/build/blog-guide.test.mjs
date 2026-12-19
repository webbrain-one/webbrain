import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const asset = path => new URL('..' + path, import.meta.url);
const html = path => readFileSync(asset(path + '/index.html'), 'utf8');
const path = '/blog/doomsday-preparedness-guide';
const guide = html(path);

test('the preparedness guide is indexed and only loads its layout on the guide page', () => {
  const post = JSON.parse(guide.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(post['@type'], 'BlogPosting');
  assert.equal(post.mainEntityOfPage['@id'], 'https://webbrain.one' + path);
  assert.ok(guide.includes('href="/assets/blog/guide.css"'));
  for (const page of ['/blog', '/blog/tag/apocalypse-mode', '/blog/tag/disaster-preparedness', '/blog/why-we-built-apocalypse-mode']) {
    const index = html(page);
    assert.ok(index.includes('href="' + path + '"'), page);
    assert.ok(!index.includes('/assets/blog/guide.css'), page);
  }
});

test('every Apocalypse Mode locale links to the English guide and its illustrated setup section', () => {
  const languages = JSON.parse(readFileSync(asset('/build/languages.json'), 'utf8'));
  for (const { code, isDefault } of languages) {
    const suffix = isDefault ? '' : '/' + code;
    const landing = '/apocalypse-mode' + suffix;
    assert.ok(html(landing).includes('href="' + path + '"'), landing);
    const docs = '/docs' + suffix + '/apocalypse-mode';
    if (isDefault || existsSync(asset(docs + '/index.html'))) {
      assert.ok(html(docs).includes('href="' + path + '#apocalypse-mode"'), docs);
    }
  }
  assert.ok(guide.includes('<html lang="en">'));
  assert.ok(guide.includes('<h2 id="apocalypse-mode">'));
});

test('all guide chapter links and print shortcuts reach a unique target', () => {
  const article = guide.match(/<article>([\s\S]*?)<\/article>/)[1];
  const targets = [...article.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(targets).size, targets.length);
  const index = article.match(/<div class="guide-index"[\s\S]*?<\/div>/)[0];
  assert.ok(index.includes('href="#family-sheet"'));
  assert.ok(article.includes('<section class="plan-sheet" id="family-sheet"'));
  for (const [, id] of article.matchAll(/href="#([^"]+)"/g)) assert.ok(targets.includes(id), id);
  for (const [, id] of article.matchAll(/<h2 id="([^"]+)"/g)) {
    if (id !== 'contents') assert.ok(index.includes('href="#' + id + '"'), id);
  }
});

test('guide screenshots link to full-size images with captions and correct dimensions', () => {
  const figures = [...guide.matchAll(/<figure>([\s\S]*?)<\/figure>/g)];
  assert.ok(figures.length);
  for (const [, figure] of figures) {
    const [, src] = figure.match(/<img src="(\/assets\/blog\/[^"]+\.png)"/);
    assert.ok(figure.includes('href="' + src + '"'));
    assert.match(figure, / alt="[^"]+"/);
    assert.match(figure, /<figcaption>[^<]+<\/figcaption>/);
    const bytes = readFileSync(asset(src));
    assert.ok(figure.includes('width="' + bytes.readUInt32BE(16) + '" height="' + bytes.readUInt32BE(20) + '"'), src);
  }
});
