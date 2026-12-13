import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { after, before, describe, test } from 'node:test';
import { chromium, firefox } from 'playwright';

const read = async (build, file) => (await fs.readFile(new URL(`../src/${build}/${file}`, import.meta.url), 'utf8')).replace(/\r\n/g, '\n');

// Runs the production decision-model backbone switch (its whole block in
// sidepanel.js) against the real panel markup, styles and English strings. Only
// storage, the provider selection and i18n are fixtures, so the test sees every
// write, browser-decision availability, and the hover popover.
for (const [build, engine, api] of [['chrome', chromium, 'chrome'], ['firefox', firefox, 'browser']]) {
  describe(`${build}: side panel decision-model backbone switch`, () => {
    let browser, block, html;
    before(async () => {
      browser = await engine.launch({ headless: true });
      const source = await read(build, 'src/ui/sidepanel.js');
      const start = source.indexOf('const V50_DECISION_BACKBONE_KEY = ');
      const end = source.indexOf('\nrenderDecisionBackboneControl();\n', start);
      assert.ok(start >= 0 && end > start, 'Use the entire production backbone block.');
      block = source.slice(start, end + '\nrenderDecisionBackboneControl();\n'.length);
      html = (await read(build, 'src/ui/sidepanel.html'))
        .split('\n')
        .filter((line) => !line.trim().startsWith('<script'))
        .join('\n');
    });
    after(async () => { await browser?.close(); });

    async function fixture(run, { provider = 'webbrain_cloud', stored = null, settings = {}, width = 420 } = {}) {
      const context = await browser.newContext({ viewport: { width, height: 640 } });
      const errors = [];
      try {
        await context.route('**/*', async (route) => {
          const pathname = new URL(route.request().url()).pathname;
          if (pathname === '/panel') return route.fulfill({ contentType: 'text/html', body: html });
          if (!pathname.startsWith(`/src/${build}/`) || pathname.includes('..')) return route.fulfill({ status: 404, body: '' });
          try {
            const body = await fs.readFile(new URL(`../src/${build}/${pathname.slice(`/src/${build}/`.length)}`, import.meta.url));
            return route.fulfill({ contentType: pathname.endsWith('.css') ? 'text/css' : 'text/javascript', body });
          } catch { return route.fulfill({ status: 404, body: '' }); }
        });
        await context.addInitScript(() => localStorage.setItem('wbLocale', 'en'));
        const page = await context.newPage();
        page.setDefaultTimeout(2500);
        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto('https://owned-panel.invalid/panel');
        await page.addStyleTag({ content: await read(build, 'styles/sidepanel.css') });
        await page.addScriptTag({ type: 'module', content: `
          import { t, applyDOMTranslations } from '/src/${build}/src/ui/i18n.js';
          import { DECISION_SETTINGS_KEYS, browserDecisionBackboneRequested, decisionFeatureEnabled, resolveDecisionConfig } from '/src/${build}/src/agent/decision-config.js';
          const providerPickerSourceById = new Map();
          const log = window.__log = { writes: [] };
          const store = window.__store = ${JSON.stringify({ ...settings, ...(stored == null ? {} : { v50DecisionBackbone: stored }) })};
          let selectedProviderId = ${JSON.stringify(provider)};
          const ${api} = {
            storage: {
              local: {
                async get(keys) { return Object.fromEntries(keys.filter(key => key in store).map(key => [key, store[key]])); },
                async set(values) { Object.assign(store, values); log.writes.push(values); },
              },
              onChanged: { addListener(fn) { window.__onChanged = fn; } },
            },
          };
          applyDOMTranslations(document);
          ${block}
          Object.assign(window, {
            setProvider(id) { selectedProviderId = id; return renderDecisionBackboneControl(); },
            setSetting(key, value) { store[key] = value; window.__onChanged({ [key]: { newValue: value } }, 'local'); },
          });
          window.__ready = true;
        ` });
        await page.waitForFunction(() => window.__ready === true);
        const state = () => page.evaluate(() => {
          const btn = document.getElementById('btn-decision-backbone');
          const popover = document.getElementById('decision-backbone-popover');
          const menu = document.getElementById('decision-backbone-menu');
          const bolt = btn.querySelector('svg polygon');
          const subscribe = document.getElementById('decision-backbone-subscribe');
          const subscribeStyle = subscribe && getComputedStyle(subscribe);
          const hex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().replace('#', '');
          const digits = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
          const rgb = parseInt(digits, 16);
          return {
            title: btn.title,
            label: btn.getAttribute('aria-label'),
            pressed: btn.getAttribute('aria-pressed'),
            active: btn.classList.contains('is-active'),
            disabled: btn.disabled,
            boltFill: getComputedStyle(bolt).fill,
            popoverOpacity: getComputedStyle(popover).opacity,
            popoverPointerEvents: getComputedStyle(popover).pointerEvents,
            popoverPinned: menu.classList.contains('is-pinned'),
            popoverText: popover.textContent,
            accentColor: `rgb(${(rgb >> 16) & 255}, ${(rgb >> 8) & 255}, ${rgb & 255})`,
            subscribe: subscribe && {
              hidden: subscribe.hidden,
              href: subscribe.getAttribute('href'),
              text: subscribe.textContent,
              color: subscribeStyle.color,
              underline: subscribeStyle.textDecorationLine,
            },
            log: structuredClone(window.__log),
            store: { ...window.__store },
          };
        });
        await run({ page, state });
        assert.deepEqual(errors, [], 'The production switch must not throw.');
      } finally { await context.close(); }
    }

    test('is inactive and outlined by default on a managed provider', async () => {
      await fixture(async ({ state }) => {
        const s = await state();
        assert.equal(s.pressed, 'false');
        assert.equal(s.active, false);
        assert.equal(s.disabled, false, 'available on WebBrain, so not disabled');
        assert.equal(s.title, 'Decision model backbone: off');
        assert.equal(s.label, 'Decision model backbone: off');
        assert.equal(s.boltFill, 'none', 'the bolt is outlined while off');
      }, { provider: 'webbrain_cloud' });
    });

    test('a click fills the bolt, marks it active and stores the switch', async () => {
      await fixture(async ({ page, state }) => {
        await page.click('#btn-decision-backbone');
        await page.waitForFunction(() => window.__log.writes.length === 1);
        const s = await state();
        assert.deepEqual(s.log.writes, [{ v50DecisionBackbone: true }]);
        assert.equal(s.pressed, 'true');
        assert.equal(s.active, true);
        assert.equal(s.title, 'Decision model backbone: on');
        assert.notEqual(s.boltFill, 'none', 'the bolt is filled while on');
        // Clicking again turns it back off.
        await page.click('#btn-decision-backbone');
        await page.waitForFunction(() => window.__log.writes.length === 2);
        assert.deepEqual((await state()).log.writes.at(-1), { v50DecisionBackbone: false });
      }, { provider: 'webbrain_cloud_max' });
    });

    test('it is disabled on a non-managed provider and a click does nothing', async () => {
      await fixture(async ({ page, state }) => {
        let s = await state();
        assert.equal(s.disabled, true);
        assert.match(s.title, /browser decisions are unavailable/);
        // A disabled button takes no click: even a forced one writes nothing.
        await page.click('#btn-decision-backbone', { force: true });
        await page.waitForTimeout(80);
        s = await state();
        assert.deepEqual(s.log.writes, [], 'no write while unavailable');
        assert.equal(s.active, false);
        assert.equal(s.pressed, 'false');
      }, { provider: 'openrouter' });
    });

    test('switching to a provider without browser decisions preserves the saved choice', async () => {
      await fixture(async ({ page, state }) => {
        await page.click('#btn-decision-backbone');
        await page.waitForFunction(() => window.__store.v50DecisionBackbone === true);
        await page.evaluate(() => window.setProvider('openrouter'));
        const s = await state();
        assert.equal(s.store.v50DecisionBackbone, true);
        assert.equal(s.active, false);
        assert.equal(s.disabled, true);
        assert.equal(s.pressed, 'false');
        await page.evaluate(() => window.setProvider('webbrain_cloud'));
        assert.equal((await state()).pressed, 'true');
        assert.equal((await state()).log.writes.length, 1);
      }, { provider: 'webbrain_cloud' });
    });

    const byok = { decisionMode: 'on', decisionProvider: 'typesafe', typesafeApiKey: 'test-key', systemOneFastBrowser: true };

    test('explicit BYOK Jev settings do not enable the Compass switch for another chat provider', async () => {
      await fixture(async ({ page, state }) => {
        assert.equal((await state()).disabled, true);
        await page.click('#btn-decision-backbone', { force: true });
        const s = await state();
        assert.equal(s.pressed, 'false');
        assert.equal(s.store.decisionMode, 'on');
        assert.equal(s.store.v50DecisionBackbone, undefined);
        assert.deepEqual(s.log.writes, []);
      }, { provider: 'openrouter', settings: byok });
    });

    test('an explicit composer Off survives a configured Jev and subsequent feature changes', async () => {
      await fixture(async ({ page, state }) => {
        assert.equal((await state()).pressed, 'false');
        assert.equal((await state()).disabled, true);
        await page.evaluate(() => window.setProvider('webbrain_cloud'));
        assert.equal((await state()).disabled, false);
        assert.equal((await state()).pressed, 'false');
        await page.evaluate(() => window.setSetting('decisionMode', 'off'));
        await page.waitForFunction(() => document.querySelector('#btn-decision-backbone').disabled);
        await page.evaluate(() => window.setSetting('decisionMode', 'on'));
        await page.waitForFunction(() => !document.querySelector('#btn-decision-backbone').disabled);
        assert.equal((await state()).pressed, 'false');
        assert.equal((await state()).store.v50DecisionBackbone, false);
        assert.equal((await state()).log.writes.length, 0);
      }, { provider: 'openrouter', settings: byok, stored: false });
    });

    test('a stored on state is restored for a managed provider', async () => {
      await fixture(async ({ state }) => {
        const s = await state();
        assert.equal(s.active, true);
        assert.equal(s.pressed, 'true');
        assert.notEqual(s.boltFill, 'none');
      }, { provider: 'webbrain_cloud', stored: true });
    });

    test('the hover popover explains the switch and its gating', async () => {
      await fixture(async ({ page, state }) => {
        // Let the load-time transition settle before reading the resting state.
        await page.waitForFunction(() => getComputedStyle(document.getElementById('decision-backbone-popover')).opacity === '0');
        assert.equal((await state()).popoverOpacity, '0', 'the popover is hidden until hovered');
        await page.hover('#decision-backbone-menu');
        await page.waitForFunction(() => getComputedStyle(document.getElementById('decision-backbone-popover')).opacity === '1');
        const s = await state();
        assert.equal(s.popoverOpacity, '1');
        assert.match(s.popoverText, /Decision model backbone/);
        assert.match(s.popoverText, /configured browser decision model/);
      }, { provider: 'webbrain_cloud' });
    });

    // The bolt sits ~127px from the panel's end edge (the permission, mic and
    // send buttons follow it), so a popover anchored to the bolt's own box ran
    // off the start edge of a narrow panel and its first words were clipped.
    // Anchored to the toolbar it stays inside at every width, including below
    // its 272px width cap.
    test('the hover popover stays inside a narrow panel', async () => {
      for (const width of [360, 300, 260]) {
        await fixture(async ({ page }) => {
          await page.hover('#decision-backbone-menu');
          await page.waitForFunction(() => getComputedStyle(document.getElementById('decision-backbone-popover')).opacity === '1');
          const box = await page.locator('#decision-backbone-popover').boundingBox();
          assert.ok(box, 'the shown popover has a box');
          assert.ok(box.x >= 0, `${width}px panel: popover left edge ${box.x} is off-panel`);
          assert.ok(box.x + box.width <= width, `${width}px panel: popover right edge ${box.x + box.width} is off-panel`);
        }, { provider: 'webbrain_cloud', width });
      }
    });

    test('a greyed bolt for want of Compass offers one-click WebBrain Compass subscribe', async () => {
      await fixture(async ({ page, state }) => {
        let s = await state();
        assert.equal(s.disabled, true);
        assert.equal(s.subscribe.hidden, false, 'the popover carries the subscribe link');
        assert.equal(s.subscribe.text, 'Subscribe to WebBrain Compass');
        assert.equal(s.subscribe.underline, 'underline', 'the link is underlined');
        assert.equal(s.subscribe.color, s.accentColor, 'the link is accent-colored');
        assert.equal(s.subscribe.href, 'https://webbrain.one/subscribe', 'no device id yet, no client_reference_id');
        assert.equal(s.popoverPointerEvents, 'none', 'the resting popover takes no clicks');
        await page.hover('#decision-backbone-menu');
        await page.waitForFunction(() => getComputedStyle(document.getElementById('decision-backbone-popover')).opacity === '1');
        s = await state();
        assert.equal(s.popoverPointerEvents, 'auto', 'the shown popover is clickable');
        const popup = page.waitForEvent('popup');
        await page.click('#decision-backbone-subscribe');
        assert.equal((await popup).url(), 'https://webbrain.one/subscribe');
      }, { provider: 'openrouter' });
    });

    test('the subscribe link is bound to this browser once a Compass device id exists', async () => {
      await fixture(async ({ state }) => {
        assert.equal((await state()).subscribe.href, 'https://webbrain.one/subscribe?client_reference_id=device-guid-1');
      }, { provider: 'openrouter', settings: { webbrainDeviceGuid: 'device-guid-1' } });
    });

    test('the subscribe link stays out when the bolt is live or subscribing cannot help', async () => {
      await fixture(async ({ state }) => {
        assert.equal((await state()).subscribe.hidden, true, 'a managed Compass provider needs no nudge');
      }, { provider: 'webbrain_cloud' });
      // Strict Secret mode and an offline browser refuse browser decisions under
      // any provider, so a grey bolt there is not a missing subscription.
      for (const provider of ['webbrain_cloud', 'openrouter']) {
        await fixture(async ({ state }) => {
          const s = await state();
          assert.equal(s.disabled, true);
          assert.equal(s.subscribe.hidden, true, `${provider}: Strict Secret mode is not solved by subscribing`);
        }, { provider, settings: { strictSecretMode: true } });
      }
      await fixture(async ({ page, state }) => {
        assert.equal((await state()).subscribe.hidden, false, 'online, the grey bolt offers the link');
        await page.evaluate(() => {
          Object.defineProperty(navigator, 'onLine', { get: () => false, configurable: true });
          window.dispatchEvent(new Event('offline'));
        });
        await page.waitForFunction(() => document.getElementById('decision-backbone-subscribe').hidden);
        assert.equal((await state()).subscribe.hidden, true, 'offline is not solved by subscribing');
      }, { provider: 'openrouter' });
    });

    // The link sits to the side of the bolt, so the pointer leaves the switch's
    // 28px box on the way to it. A hover-only popover closed there and the link
    // was effectively unclickable; the menu pins it open instead.
    test('the popover survives the sideways trip to the subscribe link', async () => {
      await fixture(async ({ page, state }) => {
        const bolt = await page.locator('#btn-decision-backbone').boundingBox();
        await page.hover('#btn-decision-backbone');
        await page.waitForFunction(() => getComputedStyle(document.getElementById('decision-backbone-popover')).opacity === '1');
        for (let step = 1; step <= 6; step += 1) {
          await page.mouse.move(bolt.x - step * 12, bolt.y + bolt.height / 2);
          const s = await state();
          assert.equal(s.popoverPinned, true, `step ${step}: the menu stays pinned past the switch`);
          assert.equal(s.popoverPointerEvents, 'auto', `step ${step}: the popover stays clickable on the way`);
        }
        const link = await page.locator('#decision-backbone-subscribe').boundingBox();
        await page.mouse.move(link.x + link.width / 2, link.y + link.height / 2);
        assert.equal((await state()).popoverPointerEvents, 'auto', 'the pointer re-enters the pinned popover');
        const popup = page.waitForEvent('popup');
        await page.click('#decision-backbone-subscribe');
        assert.equal((await popup).url(), 'https://webbrain.one/subscribe');
        // Taking the link releases the pin, so the box does not linger behind it.
        await page.waitForFunction(() => !document.getElementById('decision-backbone-menu').classList.contains('is-pinned'));
      }, { provider: 'openrouter' });
    });
  });
}
