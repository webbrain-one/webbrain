import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const { pages } = JSON.parse(read('./landing.json'));
const published = new Map(pages.map(({ slug }) => [slug, read(`../${slug}/index.html`)]));
const styles = read('./comparisons.css').trim();

test('comparison tables only ship on English landing pages with comparison copy', () => {
  assert.ok(pages.some(page => page.comparisons?.length));
  assert.doesNotMatch(read('../index.html'), /product-comparison|webbrain-vs-/);
  for (const { slug, comparisons = [] } of pages) {
    const html = published.get(slug);
    assert.equal(html.includes(styles), comparisons.length > 0, slug);
    assert.equal(html.match(/class="landing-section product-comparison"/g)?.length ?? 0, comparisons.length, slug);
    if (comparisons.length) assert.doesNotMatch(read(`../${slug}/tr/index.html`), /product-comparison|webbrain-vs-/);
  }
});

for (const { slug, comparisons = [] } of pages) {
  for (const { id, product, rows, sources } of comparisons) {
    test(`${product} has a linked comparison with labeled tasks and sources`, () => {
      assert.match(id, /^[a-z0-9-]+$/);
      const anchor = `webbrain-vs-${id}`;
      const parts = published.get(slug).split(`id="${anchor}"`);
      assert.equal(parts.length, 2);
      const section = parts[1].split('</section>')[0];
      assert.ok(section.includes(`<h2 id="${id}-title">WebBrain vs. ${product} for `));
      assert.ok(section.includes(`<table aria-labelledby="${id}-title">`));
      assert.equal(section.match(/<th scope="col">/g)?.length, 3);
      assert.ok(rows.length > 0 && rows.every(row => row.length === 3 && row.every(cell => cell.trim())));
      assert.equal(section.match(/<th scope="row">/g)?.length, rows.length);
      const links = [...sources.matchAll(/\]\(([^)]+)\)/g)];
      assert.ok(links.length > 0);
      for (const [, href] of links) {
        assert.equal(new URL(href).protocol, 'https:');
        assert.ok(section.includes(`href="${href}"`));
      }
      assert.ok(pages.some(page => page.slug !== slug &&
        published.get(page.slug).includes(`href="/${slug}/#${anchor}"`)), 'missing link from a related page');
    });
  }
}
