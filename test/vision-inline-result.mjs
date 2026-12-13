import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

const pull = 'https://github.com/team/project/pull/7';
const compare = 'https://github.com/team/project/compare/main...alice:feature/one';
const header = `<header><div data-component="PageHeader"><h1>Title <span>#7</span></h1>
  <div data-component="PageHeader.Description">
    <span data-component="StateLabel" data-status="pullOpened">Open</span>
    <a data-component="BranchName" href="/team/project/tree/main">main</a>
    <a data-component="BranchName" href="/alice/project/tree/feature/one">feature/one</a>
  </div></div></header>`;
const controls = `<button id="merge"><span>Confirm merge</span></button>
  <button id="delete">Delete branch</button><button id="restore" hidden>Restore branch</button>
  <button id="toggle" aria-controls="panel">Toggle</button><div id="panel" hidden>Details</div>
  <button id="press" aria-pressed="false">Pin</button>
  <div class="js-discussion"><div class="TimelineItem" id="event-2">
  <div class="TimelineItem-body">deleted the <span class="commit-ref">feature/one</span> branch</div>
  </div><div class="markdown-body"></div></div><div id="ticker">tick</div>`;
const create = '<form><input name="pull_request[title]" value="Title"><button id="create">Create pull request</button></form>';
const html = '<!doctype html><main>' + header + controls + create + '</main>';

async function fixture(browser, build) {
  const context = await browser.newContext();
  await context.route('**/*', route => route.fulfill({ contentType: 'text/html', body: html }));
  await context.addInitScript(() => {
    const listeners = [];
    const runtime = {
      onMessage: { addListener: fn => listeners.push(fn), removeListener() {} },
      async sendMessage(message) {
        if (message.action === 'get_page_monitor_state') {
          window.doc = message.documentToken;
          return { active: true, runToken: window.run || 'test', documentToken: window.doc };
        }
        return { accepted: true };
      },
    };
    window.chrome = window.browser = { runtime };
    window.message = (action, params) => new Promise(resolve => {
      for (const listener of listeners) {
        let answered = false;
        const wait = listener({ target: 'content', action, params: { runToken: window.run || 'test', ...params } }, {},
          reply => { answered = true; resolve(reply); });
        if (answered || wait) return;
      }
      resolve();
    });
    window.point = id => {
      const { x, y, width, height } = document.getElementById(id).getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    };
    window.arm = (id, watchPullAction = true) => message('page_monitor_prepare', {
      operationId: id, tool: 'click', visionPoint: true, watchPullAction, ...point(id),
    });
    window.wait = id => message('page_monitor_wait_dialog', { documentToken: window.doc, operationId: id, timeoutMs: 1000 });
    window.setStatus = status => {
      const label = document.querySelector('[data-component="StateLabel"]');
      label.dataset.status = status;
      label.textContent = status;
    };
  });
  await context.addInitScript({ content: fs.readFileSync(new URL(`../src/${build}/src/content/page-monitor.js`, import.meta.url), 'utf8') });
  const page = await context.newPage();
  await page.goto(pull);
  await page.waitForFunction(() => window.__wbPageMonitor?.active);
  return page;
}

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(`${build} inline transition and PR observations`, { timeout: 60000 }, async t => {
    const browser = await engine.launch({ headless: true });
    try {
      const page = await fixture(browser, build);
      await t.test('the GitHub observation is opt-in for the site adapter', async () => {
        assert.equal(await page.evaluate(async () => (await arm('merge', false)).pullAction), undefined);
      });
      await t.test('unrelated DOM changes stay asleep, clicked toggle and panel wake once', async () => {
        assert.deepEqual(await page.evaluate(async () => {
          await arm('toggle');
          const pending = wait('toggle');
          document.querySelector('#ticker').textContent = 'changed';
          document.querySelector('#press').setAttribute('aria-pressed', 'true');
          const early = await Promise.race([pending, new Promise(resolve => setTimeout(() => resolve(null), 60))]);
          document.querySelector('#panel').hidden = false;
          return { early, reply: await pending, consumed: await wait('toggle') };
        }), { early: null, reply: { closed: false, update: 'inline' }, consumed: { closed: false } });
        assert.deepEqual(await page.evaluate(async () => {
          await arm('press');
          document.querySelector('#press').setAttribute('aria-pressed', 'false');
          return wait('press');
        }), { closed: false, update: 'inline' });
      });

      await t.test('the PR badge can settle after the visible text without any other DOM change', async () => {
        const reply = await page.evaluate(async () => {
          await arm('merge');
          const pending = wait('merge');
          const badge = document.querySelector('[data-component="StateLabel"]');
          badge.textContent = 'Merged';
          await new Promise(resolve => setTimeout(resolve, 120));
          badge.dataset.status = 'pullMerged';
          const effect = await pending;
          setStatus('pullOpened');
          return effect;
        });
        assert.deepEqual(reply, { closed: false, update: 'merge' });
      });

      await t.test('only the same open PR and branch pair becoming merged supplies evidence', async () => {
        const result = await page.evaluate(async () => {
          const start = await arm('merge');
          const pending = message('page_monitor_wait_dialog', {
            documentToken: window.doc, operationId: 'merge', probe: true, timeoutMs: 1500,
          });
          document.querySelector('.markdown-body').innerHTML = '<span data-status="pullMerged">Merged</span>';
          setStatus('pullClosed');
          const early = () => Promise.race([pending, new Promise(resolve => setTimeout(() => resolve(null), 50))]);
          const closed = await early();
          const head = document.querySelector('a[href*=alice]');
          const href = head.href;
          head.href = '/alice/project/tree/unrelated';
          setStatus('pullMerged');
          const wrong = await early();
          head.href = href;
          return { start: start.pullAction, closed, wrong, reply: await pending,
            explicit: await wait('merge'), already: (await arm('merge')).pullAction || null };
        });
        assert.deepEqual(result, { start: 'merge', closed: null, wrong: null,
          reply: { closed: false, update: 'merge' }, explicit: { closed: false, update: 'merge' }, already: null });
      });

      await t.test('deletion needs a fresh timeline event on the head and a restore control', async () => {
        const result = await page.evaluate(async () => {
          const op = await arm('delete');
          const pending = wait('delete');
          const sample = document.querySelector('.TimelineItem');
          const timeline = document.querySelector('.js-discussion');
          const stale = sample.cloneNode(true);
          stale.id = 'event-3';
          document.querySelector('.markdown-body').append(stale);
          const other = stale.cloneNode(true);
          other.id = 'event-4';
          other.querySelector('.commit-ref').textContent = 'another';
          timeline.append(other);
          const restore = document.getElementById('restore');
          restore.hidden = false;
          const early = () => Promise.race([pending, new Promise(resolve => setTimeout(() => resolve(null), 50))]);
          const wrong = await early();
          const real = sample.cloneNode(true);
          real.id = 'event-5';
          timeline.append(real);
          const unrelated = await early();
          real.querySelector('.TimelineItem-body').append(restore);
          const stillDeletable = await early();
          restore.hidden = true;
          document.getElementById('delete').remove();
          const hidden = await early();
          restore.hidden = false;
          return { action: op.pullAction, wrong, unrelated, stillDeletable, hidden, reply: await pending };
        });
        assert.deepEqual(result, { action: 'delete', wrong: null, unrelated: null, stillDeletable: null, hidden: null,
          reply: { closed: false, update: 'delete' } });
      });

      await t.test('PR creation checks the compare source, destination, document and PR number', async () => {
        const result = await page.evaluate(async ({ compare, pull }) => {
          history.replaceState(null, '', compare);
          const op = await arm('create');
          history.replaceState(null, '', pull);
          setStatus('pullOpened');
          const verify = async (from = compare, documentToken = window.doc) =>
            (await message('page_monitor_pull_open', { from, url: location.href, documentToken })).opened;
          const ok = await verify();
          const source = await verify(compare.replace('alice', 'bob'));
          const base = await verify(compare.replace('main', 'test'));
          const doc = await verify(compare, 'old');
          history.replaceState(null, '', pull + '8');
          const number = await verify();
          return { action: op.pullAction, ok, source, base, doc, number };
        }, { compare, pull });
        assert.deepEqual(result, { action: 'create', ok: true, source: false, base: false, doc: false, number: false });
      });
    } finally { await browser.close(); }
  });
}

// Exercise the complete background tool wrapper, including click ownership,
// without touching any live account or sending a second click.
for (const build of ['chrome', 'firefox']) {
  test(`${build}: a click can return a scoped PR observation without claiming the whole task`, async () => {
    const previous = globalThis.browser;
    let run, op, action, reads = 0, stale = false, stop = false;
    const controller = new AbortController();
    const tabs = {
      get: async () => ({ url: pull }),
      async sendMessage(tab, message) {
        if (message.action === 'page_monitor_prepare') {
          op = message.params.operationId;
          return { ready: true, pullAction: message.params.watchPullAction ? action : undefined };
        }
        if (message.action === 'page_monitor_wait_dialog') {
          reads++;
          if (stale) run.frames.set(0, { token: 'unexpected' });
          return { update: action };
        }
        if (message.action === 'page_monitor_pull_open') {
          reads++;
          return { opened: message.params.from === compare && message.params.url === pull };
        }
        return {};
      },
    };
    globalThis.browser = { tabs, runtime: {} };
    const { installPageFeedback } = await import(`../src/${build}/src/agent/page-feedback.js`);
    class Agent {
      static STATE_CHANGE_TOOLS = new Set(['click']);
      useSiteAdapters = true;
      _runAbortSignal() { return controller.signal; }
      _visionRunState() { return { active: true }; }
      _checkAbort() { return false; }
      isRunning() { return true; }
      async executeTool(tab, name, args) {
        if (stop) {
          setTimeout(() => controller.abort(), 10);
        } else if (action === 'create') {
          run.frames.delete(0);
          setTimeout(() => {
            run.url = pull;
            run.agentDocument = { operationId: op, url: pull };
            run.onVisionNavigation?.();
            setTimeout(() => run.frames.set(0, { token: 'new' }), 20);
          }, 20);
        }
        return { success: true, dispatched: args.dispatched, outcomeUnknown: args.unknown };
      }
    }
    installPageFeedback(Agent);
    const agent = new Agent();
    const id = 152;
    try {
      await agent._beginPageFeedbackRun(id, 'act');
      run = agent._pageFeedbackRuns.get(id);
      run.frames.set(0, { token: 'top' });
      const click = (dispatched = true, unknown = false) => agent.executeTool(id, 'click', { x: 1, y: 2, dispatched, unknown }, null,
        { _vision: { tool: 'click_at', internalName: 'click', cssPoint: { x: 1, y: 2 } } });
      action = 'merge';
      agent.useSiteAdapters = false;
      assert.equal((await click()).observedEffect, undefined);
      agent.useSiteAdapters = true;
      assert.equal((await click(false)).observedEffect, undefined);
      assert.equal((await click(true, true)).observedEffect, undefined);
      assert.equal(reads, 0);
      const result = await click();
      assert.match(result.observedEffect, /changed from open to merged/);
      assert.equal(result.verified, undefined);
      assert.equal(run.onVisionNavigation, null);
      action = 'delete';
      assert.match((await click()).observedEffect, /deletion event/);
      action = 'create';
      run.url = compare;
      assert.match((await click()).observedEffect, /matching source and destination/);
      assert.equal(reads, 3);
      action = 'merge';
      stale = true;
      assert.equal((await click()).observedEffect, undefined);
      assert.equal(run.onVisionNavigation, null);
      stop = true;
      action = 'create';
      run.url = compare;
      const stopped = await Promise.race([click(), new Promise(resolve => setTimeout(() => resolve(null), 500))]);
      assert.ok(stopped && !stopped.observedEffect);
      assert.equal(run.onVisionNavigation, null);
    } finally {
      agent._finishPageFeedbackRun(id);
      globalThis.browser = previous;
    }
  });
}
