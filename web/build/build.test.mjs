import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { copyFile, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { WEBSITES_LAUNCHED } from './site-footer.mjs';

const runFile = promisify(execFile);
const locale = { code: 'en', bcp47: 'en-US', dir: 'ltr', isDefault: true };
const exportNames = [
  'applyLaunchBlocks', 'applyTemplate', 'buildFaqJsonLd', 'buildFaqLanguageRoutes',
  'buildSoftwareJsonLd', 'escJson', 'htmlToPlain', 'serializeScriptJson',
].sort();
const scriptTemplate = [
  '<script type="application/ld+json" id="faq">{{faq_jsonld}}</script>',
  '<script type="application/ld+json" id="software">{{software_jsonld}}</script>',
  '<script type="application/json" id="inline">{"value":"{{j:value}}"}</script>',
].join('\n');
let builder;
let sandbox;
let isolatedExports;

before(async () => {
  // Test the actual module in a directory with no templates/assets first.
  // An accidental main() call fails there before importing the real builder.
  sandbox = await mkdtemp(path.join(os.tmpdir(), 'webbrain-build-import-'));
  await copyFile(new URL('./build.mjs', import.meta.url), path.join(sandbox, 'build.mjs'));
  await copyFile(new URL('./feature-tools.mjs', import.meta.url), path.join(sandbox, 'feature-tools.mjs'));
  await copyFile(new URL('./plausible.mjs', import.meta.url), path.join(sandbox, 'plausible.mjs'));
  await copyFile(new URL('./site-footer.mjs', import.meta.url), path.join(sandbox, 'site-footer.mjs'));
  await copyFile(new URL('./social-proof.mjs', import.meta.url), path.join(sandbox, 'social-proof.mjs'));
  await copyFile(new URL('./research.mjs', import.meta.url), path.join(sandbox, 'research.mjs'));
  await copyFile(new URL('./landing.mjs', import.meta.url), path.join(sandbox, 'landing.mjs'));
  await copyFile(new URL('./languages.json', import.meta.url), path.join(sandbox, 'languages.json'));
  const script = 'const module = await import(' +
    JSON.stringify(pathToFileURL(path.join(sandbox, 'build.mjs')).href) +
    '); process.stdout.write(JSON.stringify(Object.keys(module).sort()));';
  const result = await runFile(process.execPath, ['--input-type=module', '--eval', script], {
    cwd: sandbox, timeout: 10_000, windowsHide: true,
  });
  assert.equal(result.stderr, '');
  isolatedExports = JSON.parse(result.stdout);
  assert.deepEqual(isolatedExports, exportNames);
  assert.deepEqual((await readdir(sandbox)).sort(), ['build.mjs', 'feature-tools.mjs', 'landing.mjs', 'languages.json', 'plausible.mjs', 'research.mjs', 'site-footer.mjs', 'social-proof.mjs']);
  builder = await import('./build.mjs');
});

after(async () => {
  if (sandbox) await rm(sandbox, { recursive: true, force: true });
});

function dictFor(value, answerHtml = '<p>Ordinary answer.</p>') {
  return {
    'faq.alt_claude.q': value,
    'faq.alt_claude.a_html': answerHtml,
    'meta.description': value,
    'meta.software_version': '40.0.8',
    value,
  };
}

function scriptsFrom(html) {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
  assert.equal(scripts.length, 3, 'only the three authored script boundaries remain');
  return scripts.map((match) => {
    assert.doesNotMatch(match[1], /[<>&]/, 'JSON data cannot create HTML syntax');
    return JSON.parse(match[1]);
  });
}

test('import exposes the actual pure functions without running the website build', () => {
  assert.deepEqual(isolatedExports, exportNames);
  for (const name of exportNames) assert.equal(typeof builder[name], 'function');
});

test('JSON serializer preserves nested values while closing-script syntax stays data', () => {
  const value = {
    text: '</ScRiPt><img src=x onerror="window.injected=true">&',
    nested: ['quotes " and \\', '\n\t', '\\u003c is literal text'],
  };
  const serialized = builder.serializeScriptJson(value, 2);
  assert.doesNotMatch(serialized, /[<>&]/);
  assert.deepEqual(JSON.parse(serialized), value);
});

test('FAQ question closing tags remain a single JSON-LD script', () => {
  const value = '</script><script>window.injected=true</script>';
  const [faq, software, inline] = scriptsFrom(builder.applyTemplate(
    scriptTemplate, dictFor(value), locale,
  ).html);
  assert.equal(faq.mainEntity[0].name, value);
  assert.equal(software.description, value);
  assert.equal(inline.value, value);
});

test('FAQ decoded markup is preserved as plain JSON data after existing HTML stripping', () => {
  const answer = '<p>Use &lt;/script&gt;&lt;img src=x onerror=&quot;bad()&quot;&gt; ' +
    '&amp; &#39;quoted&#39;<br>then <strong>continue</strong>.</p>';
  const expected = 'Use </script><img src=x onerror="bad()"> & \'quoted\' then continue.';
  assert.equal(builder.htmlToPlain(answer), expected);
  const payload = builder.buildFaqJsonLd(dictFor('Question', answer), 'en-US');
  assert.doesNotMatch(payload, /[<>&]/);
  assert.equal(JSON.parse(payload).mainEntity[0].acceptedAnswer.text, expected);
});

test('software description and version cannot escape their JSON-LD script', () => {
  const value = '</script><img src=x onerror="bad()">';
  const dict = { ...dictFor(value), 'meta.software_version': '1"</script>&' };
  const payload = builder.buildSoftwareJsonLd(dict, locale);
  assert.doesNotMatch(payload, /[<>&]/);
  const parsed = JSON.parse(payload);
  assert.equal(parsed.description, value);
  assert.equal(parsed.softwareVersion, dict['meta.software_version']);
});

test('Unicode, quotes, backslashes and line separators round-trip without data loss', () => {
  const value = 'Türkçe 中文 العربية עברית 🧠 \u2028\u2029 "\' \\ \n \t <>&';
  assert.equal(JSON.parse(builder.serializeScriptJson(value)), value);
  const [faq, software, inline] = scriptsFrom(builder.applyTemplate(
    scriptTemplate, dictFor(value), locale,
  ).html);
  assert.equal(faq.mainEntity[0].name, value);
  assert.equal(software.description, value);
  assert.equal(inline.value, value);
});

test('literal replacement dollar sequences survive FAQ, software and inline JSON placeholders', () => {
  const value = ['$&', "$'", '$' + String.fromCharCode(96), '$$', '</script>&'].join(' | ');
  const answer = value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const [faq, software, inline] = scriptsFrom(builder.applyTemplate(
    scriptTemplate, dictFor(value, '<p>' + answer + '</p>'), locale,
  ).html);
  assert.equal(faq.mainEntity[0].name, value);
  assert.equal(faq.mainEntity[0].acceptedAnswer.text, value);
  assert.equal(software.description, value);
  assert.equal(inline.value, value);
});

test('JSON string placeholders preserve null, false, zero and already escaped literal data', () => {
  for (const value of [null, false, 0, '\\u003c/script\\u003e', '"\\\n</script>']) {
    const html = builder.applyTemplate(
      '<script type="application/json">{"value":"{{j:value}}"}</script>',
      { value }, locale,
    ).html;
    const match = html.match(/^<script\b[^>]*>([\s\S]*)<\/script>$/);
    assert.ok(match);
    assert.doesNotMatch(match[1], /[<>&]/);
    assert.equal(JSON.parse(match[1]).value, value == null ? '' : String(value));
  }
});

test('route-map placeholders remain parseable with their existing locale paths', () => {
  const { html } = builder.applyTemplate(
    '{"routes":{{faq_language_routes}},"flags":{{language_flag_codes}}}', {}, locale,
  );
  const parsed = JSON.parse(html);
  assert.deepEqual(parsed.routes, JSON.parse(builder.buildFaqLanguageRoutes()));
  assert.equal(parsed.routes.en, '/docs/faq/');
  assert.equal(parsed.routes.tr, '/docs/tr/faq/');
  assert.equal(parsed.routes.zh, '/docs/zh/faq/');
  assert.equal(parsed.flags.en, 'us');
  assert.equal(parsed.flags.tr, 'tr');
});

test('Mastodon launch blocks keep surrounding markup in both states', () => {
  const source = 'before\n  <!-- if mastodon -->\n  {{t:share.mastodon}}\n  <!-- end mastodon -->\nafter';
  assert.equal(builder.applyLaunchBlocks(source, true, true), 'before\n  {{t:share.mastodon}}\nafter');
  assert.equal(builder.applyLaunchBlocks(source, true, false), 'before\nafter');
});

test('websites launch blocks keep one side of the switch', () => {
  const source = 'a<!-- if websites -->ON<!-- else websites -->OFF<!-- end websites -->b<!-- if websites -->X<!-- end websites -->c';
  assert.equal(builder.applyLaunchBlocks(source, true), 'aONbXc');
  assert.equal(builder.applyLaunchBlocks(source, false), 'aOFFbc');
  assert.equal(builder.applyTemplate(source, {}, locale).html, WEBSITES_LAUNCHED ? 'aONbXc' : 'aOFFbc');
});

test('homepage demo tabs match their scenes and type the commands shown in chat', async () => {
  const template = await readFile(new URL('./template.html', import.meta.url), 'utf8');
  const start = template.indexOf('id="mockup-stack"');
  const hero = template.slice(start, template.indexOf('</section>', start));
  const languages = JSON.parse(await readFile(new URL('./languages.json', import.meta.url), 'utf8'));
  for (const language of languages) {
    const file = `./locales/${language.code}.json`;
    const dict = JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
    const { html } = builder.applyTemplate(hero, dict, language);
    const scenes = html.split(/<div class="browser-mockup\b/).slice(1);
    const tabs = [...html.matchAll(/data-scene="(\d+)" role="tab"[^>]*title="[^"]+">([^<]+)<\/button>/g)];
    const order = ['followup', 'form', 'products', 'video', 'record', 'screenshot', 'spacing'];
    assert.deepEqual(tabs.map(tab => tab[2]), order.map(key => dict[`hero.mockup.tab.${key}`]), file);
    const ids = scenes.map(scene => scene.match(/data-scene="(\d+)"/)[1]);
    assert.deepEqual(ids, order.map((_, i) => String(i)), file);
    assert.deepEqual(tabs.map(tab => tab[1]), ids, file);
    assert.match(scenes[2], /page-products/);
    assert.match(scenes[3], /https:\/\/mytube\.dev\/watch\?/);
    assert.match(scenes[4], /https:\/\/xoom\.dev\//);
    assert.match(scenes[6], /styles\.css/);
    for (const [i, command] of [[4, '/record'], [5, '/screenshot --full-page']]) {
      const typed = scenes[i].match(/<code class="sp-typing"[^>]+--chars:(\d+)">([^<]+)<\/code>/);
      assert.equal(typed?.[2], command, file);
      assert.equal(Number(typed[1]), command.length, file);
      assert.ok(scenes[i].includes(`<code>${command}</code>`), file);
    }
  }
});

test('interactive landing examples have localized two-way links and indexed routes', async () => {
  const read = file => readFile(new URL(file, import.meta.url), 'utf8');
  const { pages } = JSON.parse(await read('./landing.json'));
  const languages = JSON.parse(await read('./languages.json'));
  const sitemap = await read('../sitemap.xml');
  const routes = JSON.parse(await read('../vercel.json')).rewrites;
  for (const { slug, relatedSlugs, example } of pages.filter(page => page.example)) {
    for (const source of [`/${slug}`, `/${slug}/`]) {
      assert.equal(routes.find(route => route.source === source)?.destination, `/${slug}/index.html`);
    }
    for (const { code, isDefault } of languages) {
      const href = target => `/${target}/${isDefault ? '' : code + '/'}`;
      const url = 'https://webbrain.one' + href(slug);
      const html = await read('..' + href(slug) + 'index.html');
      assert.ok(html.includes(`rel="canonical" href="${url}"`), url);
      assert.ok(sitemap.includes(`<loc>${url}</loc>`), url);
      const home = await read(isDefault ? '../index.html' : `../${code}/index.html`);
      const section = home.split('id="use-cases"')[1].split('</section>')[0];
      const menu = home.split('class="wb-footer-usecases-list"')[1].split('</div>')[0];
      const link = `href="${href(slug)}"`;
      assert.ok(section.includes(link) && menu.includes(link), url);
      const title = html.match(/<h1 id="landing-title">([^<]+)<\/h1>/)[1];
      assert.ok(section.includes(`<strong>${title}</strong>`), url);
      const brands = section.split(link)[1].split('</a>')[0].match(/<span dir="auto">([^<]+)<\/span>/)[1];
      for (const brand of brands.split(' · ')) {
        assert.ok(html.split('<main')[1].split('</main>')[0].includes(brand), `${url} missing ${brand}`);
      }
      const hero = html.match(/<figure class="hero-media media-frame landing-example[^"]*">([\s\S]*?)<\/figure>/)?.[1];
      assert.ok(hero, url);
      assert.doesNotMatch(hero, /\{\{|undefined|https?:\/\//, url);
      if (example.type === 'groceries') {
        assert.equal(hero.match(/type="radio"/g)?.length, 2);
        assert.equal(hero.match(/class="example-prompt"/g)?.length, 2);
        for (const index of [0, 1]) {
          assert.ok(hero.includes(`aria-controls="basket-${index}"`));
          const basket = hero.split(`id="basket-${index}">`)[1].split('class="example-prompt"')[0];
          const amounts = [...basket.matchAll(/<bdi>\$(\d+\.\d\d)<\/bdi>/g)].map(m => Number(m[1]));
          assert.equal(amounts.length, 4);
          assert.equal(amounts[0] + amounts[1] + amounts[2], amounts[3]);
        }
      }
      if (example.type === 'coupon') {
        assert.match(hero, /<details>\s*<summary>[^<]+/);
        assert.match(hero, /SAVE10[\s\S]*<s>\$64<\/s> \$58/);
        assert.doesNotMatch(hero, /<script|<form|<a\b/);
      }
      if (example.type === 'support-reply') {
        assert.match(hero, /<blockquote>[^<]+<\/blockquote>/);
        assert.match(hero, /1 XMR.*0\.11 XMR/);
        assert.doesNotMatch(hero, /@|<img\b|<a\b/i);
        assert.ok(hero.includes('src="/assets/landing/copy-prompt.js"'));
      }
      for (const neighbor of relatedSlugs) {
        const other = await read('..' + href(neighbor) + 'index.html');
        assert.ok(html.includes(`class="related-card" href="${href(neighbor)}"`), url);
        assert.ok(other.includes(`class="related-card" href="${href(slug)}"`), href(neighbor));
      }
    }
  }
});
