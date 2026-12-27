import test from 'node:test';
import assert from 'node:assert/strict';

for (const build of ['chrome', 'firefox']) {
  test(`${build} resolves the first-run language before onboarding renders`, async (t) => {
    let run = 0;
    const apiName = build === 'chrome' ? 'chrome' : 'browser';
    const originals = new Map();
    function install(name, value) {
      if (!originals.has(name)) originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
      Object.defineProperty(globalThis, name, { configurable: true, value });
    }
    t.after(() => {
      for (const [name, descriptor] of originals) {
        if (descriptor) Object.defineProperty(globalThis, name, descriptor);
        else delete globalThis[name];
      }
    });

    async function load({ ui, preferred = [], cached = '', saved = '', nav = ['en'], denied = false,
      partial, read, write, timeout = false }) {
      const writes = [];
      const root = {};
      const changes = [];
      install('document', {
        documentElement: root,
        querySelectorAll: () => [],
        dispatchEvent(event) {
          if (event.type === 'wb-locale-changed') changes.push([event.detail.code, root.lang]);
        },
      });
      install(apiName === 'chrome' ? 'browser' : 'chrome', partial);
      install('navigator', { language: nav[0], languages: nav });
      install('localStorage', {
        getItem: () => cached,
        setItem: (key, value) => { if (key === 'wbLocale') cached = value; },
      });
      let listener;
      install(apiName, {
        i18n: {
          getUILanguage() {
            if (denied) throw new Error('Unavailable');
            return ui;
          },
          async getAcceptLanguages() {
            if (denied) throw new Error('Unavailable');
            return preferred;
          },
        },
        storage: { onChanged: { addListener(fn) { listener = fn; } }, local: {
          async get() {
            if (denied) throw new Error('Unavailable');
            if (read) return read();
            return { wbLocale: saved };
          },
          async set(value) { writes.push(value.wbLocale); return write?.(); },
        } },
      });
      const mod = await import(`../src/${build}/src/ui/i18n.js?case=${++run}`);
      assert.equal(root.lang, mod.getLocale());
      assert.equal(cached, timeout ? '' : root.lang);
      return { ...root, writes, changes, t: mod.t, mod, listener, cache: () => cached };
    }

    const first = await load({ ui: 'tr-TR', preferred: ['de'], nav: ['en-US'] });
    assert.equal(first.lang, 'tr');
    assert.equal(first.t('install.installed'), 'WebBrain yüklendi');
    assert.equal(first.t('ob.welcome.title'), 'WebBrain’e hoş geldiniz');
    assert.deepEqual(first.writes, ['tr']);
    for (const [ui, code] of [['fil-PH', 'tl'], ['pt_BR', 'pt'], ['zh-Hant-TW', 'zh'], ['FI', 'en']]) {
      assert.equal((await load({ ui })).lang, code);
    }
    const fallback = await load({ ui: 'it', preferred: ['fi', 'ar-EG', 'fr'] });
    assert.equal(fallback.lang, 'ar');
    assert.equal(fallback.dir, 'rtl');
    assert.equal((await load({ denied: true, nav: ['it', 'nl-NL'] })).lang, 'nl');
    const restored = await load({ saved: 'fr', ui: 'de' });
    assert.equal(restored.lang, 'fr');
    assert.deepEqual(restored.writes, []);
    assert.equal((await load({ cached: 'en', ui: 'tr' })).lang, 'en');

    // Tests use real module initialization so an unbounded await would fail the test.
    const never = () => new Promise(() => {});
    const pendingWrite = await load({ ui: 'pt-BR', write: never });
    assert.equal(pendingWrite.lang, 'pt');
    assert.deepEqual(pendingWrite.writes, ['pt']);

    // A slow storage mirror must not delay the picker or announce an obsolete choice.
    let release;
    const slow = new Promise(resolve => { release = resolve; });
    const manual = await load({ saved: 'en', write: () => slow });
    const firstChoice = manual.mod.setLocale('ar');
    assert.equal(document.documentElement.dir, 'rtl');
    assert.equal(document.documentElement.lang, 'ar');
    const secondChoice = manual.mod.setLocale('tr');
    assert.equal(document.documentElement.dir, 'ltr');
    assert.equal(manual.cache(), 'tr');
    assert.equal(document.documentElement.lang, 'tr');
    assert.deepEqual(manual.changes, []);
    release();
    await Promise.all([firstChoice, secondChoice]);
    assert.deepEqual(manual.writes, ['ar', 'tr']);
    assert.deepEqual(manual.changes, [['tr', 'tr']]);

    for (const operation of ['storage', 'languages']) {
      let finish;
      const pending = new Promise(resolve => { finish = resolve; });
      const result = await load({
        ui: 'it', nav: ['nl-NL'], timeout: true,
        ...(operation === 'storage' ? { read: () => pending } : { preferred: pending }),
      });
      assert.equal(result.lang, 'nl');
      await result.mod.setLocale('tr');
      finish(operation === 'storage' ? { wbLocale: 'es' } : ['de']);
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(result.mod.getLocale(), 'tr');
      assert.equal(result.cache(), 'tr');
      assert.deepEqual(result.writes, ['tr']);
    }

    if (build === 'chrome') {
      const partial = { i18n: {}, storage: { local: {}, onChanged: {} } };
      const restored = await load({ partial, saved: 'fr', ui: 'tr' });
      assert.equal(restored.lang, 'fr');
      assert.equal((await load({ partial, ui: 'fil' })).lang, 'tl');
      partial.i18n.getUILanguage = () => 'it';
      partial.storage.local.get = async () => ({ wbLocale: '' });
      const mixed = await load({ partial, ui: 'en', preferred: ['ar-EG'] });
      assert.equal(mixed.lang, 'ar');
      assert.deepEqual(mixed.writes, ['ar']);
      mixed.listener({ wbLocale: { newValue: 'fr' } }, 'local');
      assert.equal(mixed.mod.getLocale(), 'fr');
      await mixed.mod.setLocale('nl');
      assert.deepEqual(mixed.writes, ['ar', 'nl']);
    }
  });
}

test('Companion dictation and pairing instructions cover every locale in both builds', async () => {
  const { LANGUAGES } = await import('../src/chrome/src/ui/i18n.js');
  const { dictationCopy } = await import('../src/chrome/src/ui/locales/dictation-copy.mjs');
  const { dictationCopy: firefoxCopy } = await import('../src/firefox/src/ui/locales/dictation-copy.mjs');
  const english = dictationCopy('en');
  for (const { code } of LANGUAGES) {
    const copy = dictationCopy(code);
    assert.deepEqual(copy, firefoxCopy(code), code);
    for (const [key, value] of Object.entries(english)) {
      assert.ok(copy[key]?.trim(), `${code} is missing ${key}`);
      if (code !== 'en') assert.notEqual(copy[key], value, `${code} still uses English for ${key}`);
    }
    assert.match(copy['dictation.consent'], /\{target\}/);
    assert.match(copy['dictation.companion'], /WebBrain Companion.*Whisper/);
  }
});
