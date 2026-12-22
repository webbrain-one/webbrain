import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

// Serve the production dialog and dictionaries locally. The only mocks are
// browser storage, tab state and the side panel's composer callbacks.
const fixture = `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="/styles/sidepanel.css">
<link rel="stylesheet" href="/src/ui/prompt-library.css">
<textarea id="composer"></textarea>
<button id="launch">Open</button>
<script type="module">
  import { openPromptLibrary } from '/src/ui/prompt-library.js';
  const composer = document.querySelector('#composer');
  document.querySelector('#launch').onclick = () => openPromptLibrary({
    query: window.query,
    active: () => window.active,
    isCommand: text => text.trimStart().startsWith('/'),
    insert(text) {
      window.attempts.push(text);
      if (composer.value) return false;
      composer.value = text;
      return true;
    },
    toast: message => window.toasts.push(message),
  });
</script>`;

function mockExtension() {
  window.data = { wbLocale: 'en' };
  window.active = true;
  window.attempts = [];
  window.sent = [];
  window.toasts = [];
  window.reads = 0;
  const sendMessage = (...args) => window.sent.push(args);
  Object.assign(window.chrome ||= {}, {
    extension: { inIncognitoContext: false },
    tabs: { query: async () => [{ id: 1, active: true, incognito: false }], sendMessage },
    runtime: { sendMessage },
    storage: {
      local: {
        async get(keys) {
          if (keys === 'wbSavedPrompts') window.reads++;
          return structuredClone({ ...(typeof keys === 'object' ? keys : {}), ...window.data });
        },
        async set(values) { Object.assign(window.data, structuredClone(values)); },
        async remove(key) { delete window.data[key]; },
      },
    },
  });
}

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(`${build}: saved prompts stay local and insert only as editable drafts`, async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const base = new URL(`../src/${build}/`, import.meta.url);
    const page = await browser.newPage({ viewport: { width: 350, height: 640 }, locale: 'en-US' });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(mockExtension);
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === 'https://fixture.test') {
        if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: fixture });
        if (/^\/(?:styles\/sidepanel\.css|src\/ui\/(?:locales\/)?[\w-]+\.(?:m?js|css))$/.test(url.pathname)) {
          const body = await readFile(new URL(url.pathname.slice(1), base));
          return route.fulfill({ body, contentType: url.pathname.endsWith('.css') ? 'text/css' : 'text/javascript' });
        }
      }
      errors.push(url.href);
      return route.abort();
    });
    await page.goto('https://fixture.test/');
    const dialog = page.getByRole('dialog', { name: 'Saved prompts' });
    const search = dialog.getByRole('searchbox', { name: 'Search prompts' });
    const name = dialog.getByLabel('Name', { exact: true });
    const body = dialog.getByLabel('Prompt', { exact: true });
    const draft = page.locator('#composer');
    const button = label => dialog.getByRole('button', { name: label, exact: true });
    const saved = () => page.evaluate(() => window.data.wbSavedPrompts);
    const open = async (query = '') => {
      await page.evaluate(value => { window.query = value; }, query);
      await page.locator('#launch').click();
      await search.waitFor();
    };
    const closed = () => dialog.waitFor({ state: 'detached' });

    await open();
    await button('New prompt').click();
    const title = 'Summarize <b data-probe>weekly</b>';
    const text = 'Extract the main findings.\n<svg data-probe onload="window.injected=true"></svg>';
    await name.fill(title);
    await body.fill('   /clear');
    await button('Save').click();
    await dialog.getByText('Enter a prompt without slash commands.').waitFor();
    assert.equal(await saved(), undefined);
    await body.fill(text);
    await button('Save').click();
    await search.waitFor();
    assert.equal(await dialog.getByRole('heading', { name: title }).count(), 1);
    assert.equal(await dialog.locator('[data-probe]').count(), 0);
    assert.equal(await page.evaluate(() => window.injected), undefined);
    const [original] = await saved();
    assert.equal(original.text, text);
    assert.equal(original.name, title);
    assert.equal(await draft.inputValue(), '');

    await button('New prompt').click();
    await name.fill('Translate');
    await body.fill('Translate this passage to French.');
    await button('Save').click();
    await search.waitFor();
    assert.equal(await button('Insert').count(), 2);
    await search.fill('no results here');
    await dialog.getByText('No matching prompts').waitFor();
    await search.fill('FINDINGS');
    await button('Edit').click();
    assert.equal(await body.inputValue(), text);
    const edited = text + '\nInclude key numbers.';
    await body.fill(edited);
    await button('Save').click();
    await search.waitFor();
    assert.equal((await saved()).find(row => row.id === original.id).text, edited);
    await search.fill('translate');
    await button('Delete').click();
    await button('Cancel').click();
    assert.equal((await saved()).length, 2);
    await button('Delete').click();
    await button('Delete this prompt?').click();
    await dialog.getByText('No matching prompts').waitFor();
    assert.equal((await saved()).length, 1);
    await button('Dismiss').click();
    await closed();

    await open('weekly');
    assert.equal(await search.inputValue(), 'weekly');
    await page.evaluate(() => { window.active = false; });
    await button('Insert').click();
    await closed();
    assert.deepEqual(await page.evaluate(() => window.attempts), []);
    assert.equal(await draft.inputValue(), '');

    await page.evaluate(() => { window.active = true; });
    await open();
    await draft.evaluate(input => { input.value = 'A different draft'; });
    await button('Insert').click();
    await closed();
    assert.equal(await draft.inputValue(), 'A different draft');
    assert.equal(await page.evaluate(() => window.toasts.length), 1);

    await draft.fill('');
    await open();
    await button('Insert').click();
    await closed();
    assert.equal(await draft.inputValue(), edited);
    assert.deepEqual(await page.evaluate(() => window.attempts), [edited, edited]);

    // A concurrent edit must survive a stale editor. Recheck slash commands
    // on insertion too, including values that came directly from storage.
    await open();
    await button('Edit').click();
    await body.fill('Stale update');
    await page.evaluate(() => { window.data.wbSavedPrompts[0].text = '/clear'; });
    await button('Save').click();
    await dialog.getByRole('alert').waitFor();
    assert.equal((await saved())[0].text, '/clear');
    await page.keyboard.press('Escape');
    await closed();
    await open();
    await button('Insert').click();
    await dialog.getByText('Enter a prompt without slash commands.').waitFor();
    assert.deepEqual(await page.evaluate(() => window.attempts), [edited, edited]);
    await button('Delete').click();
    await button('Delete this prompt?').click();
    await dialog.getByRole('article').waitFor({ state: 'detached' });
    assert.equal(await saved(), undefined);
    await page.keyboard.press('Escape');
    await closed();

    const reads = await page.evaluate(() => {
      chrome.extension.inIncognitoContext = true;
      return window.reads;
    });
    await page.locator('#launch').click();
    assert.equal(await page.evaluate(() => window.toasts.at(-1)), 'Saved prompts are unavailable in private windows.');
    assert.equal(await page.evaluate(() => window.reads), reads);
    assert.equal(await dialog.count(), 0);
    assert.equal(await draft.inputValue(), edited);
    assert.deepEqual(await page.evaluate(() => window.sent), []);
    assert.deepEqual(errors, []);
  });
}
