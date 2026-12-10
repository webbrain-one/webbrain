import { strict as assert } from 'node:assert';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { buildSafari } from '../scripts/build-safari.mjs';
import { detectBrowser, getBrowserGuide, openInstalledPanel } from '../src/firefox/src/ui/install.js';

const rootDir = fileURLToPath(new URL('../', import.meta.url));

test('Safari onboarding opens the toolbar popup in the original click handler', async () => {
  const browserKey = await detectBrowser({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.4 Safari/605.1.15',
  });
  assert.equal(getBrowserGuide(browserKey).name, 'Safari');
  const page = readFileSync(path.join(rootDir, 'src/firefox/src/ui/install.html'), 'utf8');
  const [, build] = page.match(/\bdata-build="([^"]+)"/);
  let opened = 0;
  const completion = openInstalledPanel({
    build,
    tabId: 42,
    browserApi: { browserAction: { openPopup() { opened++; return Promise.resolve(); } } },
  });
  // A delayed openPopup call can lose the user gesture on an extension page.
  assert.equal(opened, 1);
  await completion;
});

test('Safari toolbar, background and content scripts resolve in the packaged extension', async (t) => {
  const outDir = mkdtempSync(path.join(tmpdir(), 'webbrain-safari-test-'));
  t.after(() => rmSync(outDir, { recursive: true, force: true }));
  await buildSafari({ rootDir, outDir });

  const extensionDir = path.join(outDir, 'safari');
  const manifest = JSON.parse(readFileSync(path.join(extensionDir, 'manifest.json'), 'utf8'));
  const { version } = JSON.parse(readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  assert.equal(manifest.version, version);
  // App Store Connect rejects a manifest whose name differs from the product name.
  assert.equal(manifest.name, 'WebBrain \u2013 AI Browser Agent');
  assert.equal(manifest.browser_action.default_title, 'WebBrain');
  assert.equal(manifest.browser_action.default_popup, 'src/ui/sidepanel.html');
  assert.equal(manifest.sidebar_action, undefined);
  assert.equal(manifest.commands?._execute_sidebar_action, undefined);
  // WebKit reports a manifest error for more than four default keyboard shortcuts.
  assert.ok(Object.values(manifest.commands ?? {}).filter(command => command.suggested_key).length <= 4);

  // App Store Connect warns about manifest keys Safari does not support.
  for (const script of manifest.content_scripts) {
    for (const key of ['match_about_blank', 'match_origin_as_fallback', 'world']) {
      assert.equal(script[key], undefined, `content_scripts must not carry ${key}`);
    }
  }
  assert.equal(manifest.options_ui.open_in_tab, undefined, 'options_ui must not carry open_in_tab');

  const entryPoints = [];
  for (const icon of Object.values(manifest.icons)) {
    assert.ok(statSync(path.join(extensionDir, icon)).isFile(), icon);
  }
  for (const script of manifest.content_scripts) {
    for (const asset of [...(script.js ?? []), ...(script.css ?? [])]) {
      assert.ok(statSync(path.join(extensionDir, asset)).isFile(), asset);
    }
  }
  for (const page of [manifest.browser_action.default_popup, manifest.background.page, manifest.options_ui.page]) {
    const pagePath = path.join(extensionDir, page);
    const html = readFileSync(pagePath, 'utf8');
    for (const match of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
      const scriptPath = path.resolve(path.dirname(pagePath), match[1]);
      assert.ok(statSync(scriptPath).isFile(), `${page} loads ${match[1]}`);
      if (/\btype=["']module["']/i.test(match[0])) entryPoints.push(scriptPath);
    }
  }
  assert.ok(entryPoints.length > 0);

  // Link the packaged files. A source-only check misses imports filtered out
  // when copying the Firefox modules into Safari's app-extension bundle.
  const result = await build({
    entryPoints,
    bundle: true,
    splitting: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    outdir: path.join(outDir, 'module-check'),
    logLevel: 'silent',
  });
  assert.deepEqual(result.warnings.filter(warning => warning.id === 'import-is-undefined'), []);
});
