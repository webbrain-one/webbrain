import { strict as assert } from 'node:assert';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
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
  assert.match(manifest.description, /send messages through websites/);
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

  const read = file => readFileSync(path.join(extensionDir, file), 'utf8');
  await t.test('Safari omits browser proxies and their permission', () => {
    assert.ok(!manifest.optional_permissions?.includes('proxy'));
    assert.ok(!manifest.optional_permissions?.includes('webRequestBlocking'));
    assert.doesNotMatch(read(manifest.options_ui.page), /data-tab="proxy"|data-panel="proxy"|proxy-settings\.js/);
    assert.doesNotMatch(read('src/background.js'), /createBrowserProxy|browser_proxy/);
  });

  await t.test('Safari has no new-tab takeover, prompt handoff or automatic install tab', () => {
    assert.equal(manifest.chrome_url_overrides, undefined);
    for (const file of ['newtab', 'src/ui/newtab-handoff.js', 'src/ui/tab-chat-backdrop.js']) {
      assert.equal(existsSync(path.join(extensionDir, file)), false, file);
    }
    const background = read('src/background.js');
    const popup = read(manifest.browser_action.default_popup);
    assert.doesNotMatch(background, /wbNewtabHandoff|WB_NEWTAB_PANEL_OPENED/);
    assert.doesNotMatch(read('src/ui/sidepanel.js'), /newtabHandoff|newtab-handoff/);
    assert.doesNotMatch(popup, /newtab_firefox|firefox_pin|tab-chat-backdrop/);
    assert.doesNotMatch(read(manifest.options_ui.page), /toggle-newtab-firefox|newtab_firefox/);
    const guide = background.match(/function showFirstInstallGuide\(details\) \{[\s\S]*?\n\}/)[0];
    let opened = 0;
    runInNewContext(`${guide}\nshowFirstInstallGuide({ reason: 'install' });`, {
      isSafariWebExtension: () => true,
      browser: { tabs: { create: async () => { opened++; } }, runtime: { getURL: file => file } },
    });
    assert.equal(opened, 0);
  });

  await t.test('Safari does not attach a media recorder at page load', () => {
    assert.equal(existsSync(path.join(extensionDir, 'src/agent/smd-loader.js')), false);
    assert.ok(!manifest.web_accessible_resources.includes('src/agent/social-media-downloader.js'));
    assert.ok(!manifest.content_scripts.flatMap(script => script.js || []).some(file => /smd-loader|social-media-downloader/.test(file)));
    assert.ok(existsSync(path.join(extensionDir, 'src/agent/social-media-downloader.js')));
  });

  await t.test('Safari excludes Phonr from the package, enable-all and restored built-ins', async t => {
    const firefox = await import('../src/firefox/src/agent/skills.js');
    const safari = await import(pathToFileURL(path.join(extensionDir, 'src/agent/skills.js')));
    const phone = firefox.PACKAGED_SKILL_SOURCES.find(source => source.id === 'phonr-calls');
    assert.ok(phone);
    assert.equal(existsSync(path.join(extensionDir, phone.path)), false);
    assert.doesNotMatch(read('src/agent/skills.js'), /phonr/i);
    assert.deepEqual(safari.PACKAGED_SKILL_SOURCES, firefox.PACKAGED_SKILL_SOURCES.filter(s => s !== phone));
    assert.deepEqual(safari.DEFAULT_SKILL_SOURCES, firefox.DEFAULT_SKILL_SOURCES);
    for (const source of safari.PACKAGED_SKILL_SOURCES) assert.ok(read(source.path).trim(), source.path);
    const saved = { id: phone.id, sourceType: 'built-in', sourceUrl: phone.path };
    const custom = { ...saved, sourceType: 'text', content: 'My own instructions' };
    const imported = { ...saved, sourceType: 'url', sourceUrl: 'https://example.org/skill.md' };
    assert.deepEqual(firefox.removeRetiredPackagedSkills([saved]), [saved]);
    const previous = globalThis.location;
    t.after(() => {
      if (previous === undefined) delete globalThis.location;
      else globalThis.location = previous;
    });
    globalThis.location = { protocol: 'safari-web-extension:' };
    assert.deepEqual(safari.removeRetiredPackagedSkills([
      saved, { ...saved, sourceUrl: '', path: phone.path }, custom, imported,
    ]), [custom, imported]);
  });

  await t.test('website messaging is disclosed at first launch and in General settings', async () => {
    assert.match(read('src/ui/sidepanel.js'), /safari\.capabilities/);
    assert.match(read(manifest.options_ui.page), /data-i18n="safari\.capabilities"/);
    assert.match(read('src/ui/safari-ai-consent.js'), /contact names and private messages/);
    assert.match(read('src/agent/tools.js'), /name: 'chat_send'/);
    for (const locale of ['en', 'tr']) {
      const { default: strings } = await import(pathToFileURL(path.join(extensionDir, 'src/ui/locales', locale + '.js')));
      assert.ok(!Object.keys(strings).some(key => key.includes('newtab_firefox')));
      assert.match(strings['safari.capabilities'], /WhatsApp Web.*Telegram Web/);
    }
  });

  await t.test('selection bar respects opt-in and preference removal on Safari', async () => {
    for (const scheme of ['safari-web-extension', 'moz-extension', 'chrome-extension']) {
      const window = { addEventListener() {} };
      window.top = window;
      let change;
      const browser = {
        runtime: {
          getURL: name => `${scheme}://test/${name}`,
          sendMessage: async () => null,
          onMessage: { addListener() {} },
        },
        storage: {
          local: { get: async defaults => defaults },
          onChanged: { addListener: listener => { change = listener; } },
        },
      };
      runInNewContext(read('src/content/selection-shortcut.js'), {
        window, document: { addEventListener() {} }, browser, navigator: { language: 'en' }, clearTimeout,
      });
      const enabled = () => window.__webbrainSelectionShortcut.getState().enabled;
      const expected = scheme !== 'safari-web-extension';
      assert.equal(enabled(), expected, scheme);
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(enabled(), expected, scheme);
      change({ selectionShortcutEnabled: { newValue: true } }, 'local');
      assert.equal(enabled(), true);
      change({ selectionShortcutEnabled: { newValue: false } }, 'local');
      assert.equal(enabled(), false);
      change({ selectionShortcutEnabled: {} }, 'local');
      assert.equal(enabled(), expected, scheme);
    }
  });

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
