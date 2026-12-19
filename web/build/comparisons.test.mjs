import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const escHtml = value => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));
const { pages } = JSON.parse(read('./landing.json'));
const languages = JSON.parse(read('./languages.json'));
const localeCodes = languages.map(({ code }) => code);
const landingHtml = (slug, code) => read(`../${slug}/${code === 'en' ? '' : `${code}/`}index.html`);
const styles = read('./comparisons.css').trim();

// Merged comparison data per locale, following the build's merge contract:
// stable keys (id/product) come from English, copy keys from the locale file.
const comparisonsByLocale = {};
for (const code of localeCodes) {
  comparisonsByLocale[code] = {};
  for (const page of pages) {
    if (!page.comparisons?.length) continue;
    if (code === 'en') { comparisonsByLocale[code][page.slug] = page.comparisons; continue; }
    const file = JSON.parse(read(`./locales/landing/${code}.json`));
    const localized = file.pages.find((item) => item.slug === page.slug);
    assert.ok(localized, `${code}: locale file is missing page ${page.slug}`);
    assert.equal(localized.comparisons?.length, page.comparisons.length,
      `${code}: ${page.slug} must carry ${page.comparisons.length} comparisons`);
    comparisonsByLocale[code][page.slug] = page.comparisons.map((en, i) => {
      const other = localized.comparisons[i];
      return {
        ...en,
        heading: other.heading,
        columns: other.columns,
        rows: en.rows.map((row, r) => row.map((_, c) => other.rows[r][c])),
        note: en.note === undefined ? undefined : other.note,
        sources: other.sources,
      };
    });
  }
}

assert.ok(pages.some(page => page.comparisons?.length), 'expected comparison copy in the landing data');

test('comparison tables ship on every locale of pages with comparison copy', () => {
  for (const code of localeCodes) {
    assert.doesNotMatch(read(`../${code === 'en' ? '' : `${code}/`}index.html`), /product-comparison|webbrain-vs-/);
  }
  for (const { slug, comparisons = [] } of pages) {
    for (const code of localeCodes) {
      const html = landingHtml(slug, code);
      assert.equal(html.includes(styles), comparisons.length > 0, `${slug}/${code}: comparison styles`);
      assert.equal(
        html.match(/class="landing-section product-comparison"/g)?.length ?? 0,
        comparisons.length,
        `${slug}/${code}: comparison count`,
      );
    }
  }
});

for (const { slug, comparisons = [] } of pages) {
  for (const [index, en] of comparisons.entries()) {
    const { id, product, rows } = en;
    for (const code of localeCodes) {
      test(`${product} comparison renders in ${code} with labeled tasks and sources`, () => {
        assert.match(id, /^[a-z0-9-]+$/);
        const anchor = `webbrain-vs-${id}`;
        const html = landingHtml(slug, code);
        const parts = html.split(`id="${anchor}"`);
        assert.equal(parts.length, 2, `${slug}/${code}: ${anchor} must appear exactly once`);
        const section = parts[1].split('</section>')[0];
        const title = `${id}-title`;
        assert.ok(section.includes(`<h2 id="${title}">`), `${slug}/${code}: heading`);
        if (code === 'en') {
          assert.ok(section.includes(`<h2 id="${title}">WebBrain vs. ${product} for `));
        }
        assert.ok(section.includes(`<table aria-labelledby="${title}">`), `${slug}/${code}: table`);
        assert.equal(section.match(/<th scope="col">/g)?.length, 3, `${slug}/${code}: column headers`);
        assert.equal(section.match(/<th scope="row">/g)?.length, rows.length, `${slug}/${code}: row headers`);

        // The locale data must carry real translated copy, stable brand
        // columns, the same row shape and no template leftovers.
        const localized = comparisonsByLocale[code][slug][index];
        assert.ok(localized.heading.trim(), `${slug}/${code}: empty heading`);
        assert.ok(section.includes(`<h2 id="${title}">${escHtml(localized.heading)}</h2>`),
          `${slug}/${code}: localized heading is not the rendered one`);
        assert.equal(localized.columns.length, 3, `${slug}/${code}: column count`);
        assert.equal(localized.columns[1], 'WebBrain', `${slug}/${code}: WebBrain column header`);
        assert.equal(localized.columns[2], product, `${slug}/${code}: brand column header`);
        assert.equal(localized.rows.length, rows.length, `${slug}/${code}: row count`);
        for (const [r, row] of localized.rows.entries()) {
          assert.equal(row.length, 3, `${slug}/${code}: row ${r} cell count`);
          for (const cell of row) assert.ok(cell.trim(), `${slug}/${code}: empty cell in row ${r}`);
          assert.ok(section.includes(`<th scope="row">${escHtml(row[0])}</th>`),
            `${slug}/${code}: row ${r} label is not the rendered one`);
        }
        if (localized.note !== undefined) {
          assert.ok(localized.note.trim(), `${slug}/${code}: empty note`);
          // inline() turns **x**, `x` and [x](y) into markup, so only compare
          // against a leading run that has no markdown at all.
          const plain = localized.note.split(/[*[`]/)[0].slice(0, 40);
          if (plain.length >= 8) {
            assert.ok(section.includes(escHtml(plain)), `${slug}/${code}: note is not the rendered one`);
          }
        }
        assert.ok(localized.sources.trim(), `${slug}/${code}: empty sources line`);
        const enLinks = [...en.sources.matchAll(/\]\(([^)\s]+)\)/g)].map(([, url]) => url);
        assert.ok(enLinks.length > 0, `${slug}: English sources must link out`);
        for (const href of enLinks) {
          assert.equal(new URL(href).protocol, 'https:', `${slug}: source link must be https`);
          assert.ok(section.includes(`href="${href}"`), `${slug}/${code}: source link ${href} is missing`);
        }
        const localizedLinks = [...localized.sources.matchAll(/\]\(([^)\s]+)\)/g)].map(([, url]) => url);
        assert.deepEqual(localizedLinks, enLinks, `${slug}/${code}: source links must stay canonical`);
        if (code !== 'en') {
          for (const [field, label] of [['heading', 'heading'], ['sources', 'sources line'], ['note', 'note']]) {
            if (typeof localized[field] === 'string' && typeof en[field] === 'string') {
              assert.notEqual(localized[field], en[field], `${slug}/${code}: ${label} fell back to English`);
            }
          }
          for (const [r, row] of localized.rows.entries()) {
            assert.notEqual(row[0], rows[r][0], `${slug}/${code}: row ${r} label fell back to English`);
          }
          for (const [needle, label] of [['{{', 'template placeholder'], ['TODO', 'TODO marker'], ['](', 'unrendered link']]) {
            assert.ok(!section.includes(needle), `${slug}/${code}: ${label} left in the comparison`);
          }
        }
      });

      test(`${product} comparison is linked from a related ${code} page`, () => {
        const anchor = `webbrain-vs-${id}`;
        const href = `/${slug}/${code === 'en' ? '' : `${code}/`}#${anchor}`;
        assert.ok(pages.some(page => page.slug !== slug &&
          landingHtml(page.slug, code).includes(`href="${href}"`)), `missing ${code} link to ${href}`);
      });
    }
  }
}
