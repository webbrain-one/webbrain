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

    async function load({ ui, preferred = [], cached = '', saved = '', nav = ['en'], denied = false }) {
      const writes = [];
      const root = {};
      install('document', { documentElement: root, querySelectorAll: () => [] });
      install('navigator', { language: nav[0], languages: nav });
      install('localStorage', {
        getItem: () => cached,
        setItem: (key, value) => { if (key === 'wbLocale') cached = value; },
      });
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
        storage: { local: {
          async get() {
            if (denied) throw new Error('Unavailable');
            return { wbLocale: saved };
          },
          async set(value) { writes.push(value.wbLocale); },
        } },
      });
      const mod = await import(`../src/${build}/src/ui/i18n.js?case=${++run}`);
      assert.equal(root.lang, mod.getLocale());
      assert.equal(cached, root.lang);
      return { ...root, writes, t: mod.t };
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
  });
}
