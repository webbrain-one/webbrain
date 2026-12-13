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

      await t.test('the current PR panel isolates the real controls, scroll distance and checks', async () => {
        const result = await page.evaluate(async () => {
          const main = document.querySelector('main');
          const old = main.innerHTML;
          try {
            main.querySelector('header').insertAdjacentHTML('afterend', `
              <div class="pull-discussion-timeline" data-telemetry-action="pull_requests.conversation.region">
                <div class="js-discussion"><div class="markdown-body">
                  <h3>All checks have passed</h3><button>Merge pull request</button>
                </div></div>
                <div style="height:5200px"></div>
                <div id="widget">
                  <ul><li><strong>Some checks were not successful</strong></li></ul>
                  <a href="#"><strong>This branch has conflicts</strong></a>
                  <div>Some checks were not successful</div>
                  <button><strong>All checks have passed</strong></button>
                  <h3 id="checks">Some checks were not successful</h3>
                  <h3 id="conflict">No conflicts with base branch</h3>
                  <button id="action"><span>Merge pull request</span></button>
                </div>
              </div>`);
            const capture = async (include = true) => (await message('page_monitor_capture_model', { includePullPanel: include })).pullPanel;
            const off = await capture(false);
            const down = await capture();
            const action = document.getElementById('action');
            action.scrollIntoView({ block: 'center' });
            const checks = document.getElementById('checks');
            checks.textContent = "Some checks haven't completed yet";
            const point = await capture();
            checks.remove();
            const checkName = await capture();
            main.querySelector('#widget').prepend(checks);
            checks.textContent = 'All checks have passed';
            document.getElementById('conflict').textContent = 'This branch has conflicts that must be resolved';
            action.disabled = true;
            const disabled = await capture();
            action.remove();
            const comment = await capture();
            return { off, down, point, checkName, disabled, comment };
          } finally { main.innerHTML = old; window.scrollTo(0, 0); }
        });
        assert.equal(result.off, undefined);
        assert.deepEqual(result.down, { number: 7, state: 'open', checks: 'failed', mergeability: 'no_conflicts',
          control: 'Merge pull request', scroll: { direction: 'down', amount: 30 } });
        assert.equal(result.point.checks, 'pending');
        assert.equal(result.checkName.checks, 'unknown');
        assert.ok(result.point.pointPercent.y > 0 && result.point.pointPercent.y < 100);
        assert.equal(result.point.scroll, undefined);
        assert.equal(result.disabled.checks, 'passed');
        assert.equal(result.disabled.mergeability, 'conflicts');
        assert.equal(result.disabled.disabled, true);
        assert.equal(result.disabled.pointPercent, undefined);
        assert.deepEqual(result.comment, { number: 7, state: 'open', checks: 'unknown', mergeability: 'unknown' });
      });

      await t.test('a matching sticky header keeps current conflict evidence after scrolling past a review', async () => {
        const result = await page.evaluate(async () => {
          const main = document.querySelector('main');
          const old = main.innerHTML;
          try {
            const header = main.querySelector('header');
            const original = header.firstElementChild;
            const widget = document.createElement('section');
            widget.className = 'js-merge-box';
            widget.innerHTML = '<h3>This branch has conflicts that must be resolved</h3><button disabled>Merge pull request</button>';
            header.insertAdjacentHTML('afterend', `
              <div class="TimelineItem" style="height:1800px">
                <section class="js-merge-box"><h3>No conflicts with base branch</h3><button>Merge pull request</button></section>
              </div>`);
            main.append(widget);
            const capture = async () => (await message('page_monitor_capture_model', { includePullPanel: true })).pullPanel;
            const before = await capture();
            window.scrollTo(0, 1500);
            header.insertAdjacentHTML('beforeend', `
              <div data-component="PageHeader" style="position:fixed;top:0">
                <div data-component="PH_LeadingVisual"><span data-component="StateLabel" data-status="pullOpened">Open</span></div>
                <h2 data-component="PH_Title"><a href="#top">Title</a><span>#7</span>
                  <a data-component="BranchName" href="/team/project/tree/main">main</a>
                  <a data-component="BranchName" href="/alice/project/tree/feature/one">feature/one</a>
                </h2>
              </div>`);
            const sticky = header.lastElementChild;
            const after = await capture();
            const badge = sticky.querySelector('[data-component="StateLabel"]');
            const number = sticky.querySelector('h2 span');
            const head = sticky.querySelector('a[href*="alice"]');
            const extra = badge.cloneNode(true);
            badge.after(extra);
            const twoBadges = await capture();
            extra.remove();
            badge.dataset.status = 'pullMerged';
            const mismatch = await capture();
            badge.dataset.status = 'pullOpened';
            number.textContent = '#70';
            const different = await capture();
            number.textContent = '#7';
            head.href = '/alice/project/tree/other';
            const wrongHead = await capture();
            head.href = '/alice/project/tree/feature/one';
            original.hidden = true;
            const hidden = await capture();
            original.hidden = false;
            widget.insertAdjacentHTML('beforeend', '<h3>No conflicts with base branch</h3>');
            const contradictory = await capture();
            widget.lastElementChild.remove();
            widget.querySelector('h3').hidden = true;
            const refreshed = await capture();
            sticky.replaceWith(original.cloneNode(true));
            const duplicate = await capture();
            return { before, after, twoBadges, mismatch, different, wrongHead, hidden, contradictory, refreshed, duplicate };
          } finally { main.innerHTML = old; window.scrollTo(0, 0); }
        });
        assert.deepEqual(result.before, { number: 7, state: 'open', checks: 'unknown', mergeability: 'conflicts',
          control: 'Merge pull request', disabled: true });
        assert.deepEqual(result.after, result.before);
        for (const key of ['twoBadges', 'mismatch', 'different', 'wrongHead', 'hidden', 'duplicate']) assert.equal(result[key], undefined, key);
        assert.equal(result.contradictory.mergeability, 'unknown');
        assert.equal(result.contradictory.control, undefined);
        assert.equal(result.refreshed.mergeability, 'unknown');
      });

      await t.test('a new same-head merge panel can precede the header without trusting comments or stale text', async () => {
        const result = await page.evaluate(async () => {
          const main = document.querySelector('main');
          const old = main.innerHTML;
          try {
            main.querySelector('#delete').remove();
            const region = document.createElement('div');
            region.className = 'pull-discussion-timeline';
            main.append(region);
            const widget = document.createElement('div');
            widget.className = 'js-merge-box';
            region.append(widget);
            widget.append(main.querySelector('#merge'));
            const label = '<h3>Pull request successfully merged and closed</h3>';
            const html = label + '<span class="commit-ref">feature/one</span><button>Delete branch</button>';
            widget.insertAdjacentHTML('afterbegin', label);
            await arm('merge');
            const confirm = widget.querySelector('button');
            widget.innerHTML = html;
            const stale = await message('page_monitor_wait_dialog', { operationId: 'merge', documentToken: doc, timeoutMs: 100 });
            widget.replaceChildren(confirm);
            await arm('merge');
            const pending = wait('merge');
            const other = widget.cloneNode(false);
            other.innerHTML = html;
            region.prepend(other);
            const early = () => Promise.race([pending, new Promise(resolve => setTimeout(() => resolve(null), 90))]);
            const duplicate = await early();
            other.remove();
            main.querySelector('.markdown-body').innerHTML = html;
            widget.innerHTML = html.replace('feature/one', 'other') + '<li><code>feature/one</code></li>';
            const wrong = await early();
            widget.innerHTML = html;
            return { stale, duplicate, wrong, update: await pending };
          } finally { main.innerHTML = old; }
        });
        assert.deepEqual(result, { stale: { closed: false }, duplicate: null, wrong: null, update: { closed: false, update: 'merge' } });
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

      await t.test('a delayed deletion reaches only the same fresh model turn after the probe expires', async () => {
        const { pageFeedbackMethods } = await import(`../src/${build}/src/agent/page-feedback.js`);
        const previous = globalThis.browser;
        const original = await page.locator('main').innerHTML();
        try {
          await page.addScriptTag({ content: fs.readFileSync(new URL(`../src/${build}/src/content/accessibility-tree.js`, import.meta.url), 'utf8') });
          const [token, timeout] = await page.evaluate(async () => {
            await arm('delete');
            const timeout = await message('page_monitor_wait_dialog', {
              operationId: 'delete', documentToken: doc, timeoutMs: 65, probe: true,
            });
            document.getElementById('delete').remove();
            const row = document.querySelector('.TimelineItem').cloneNode(true);
            row.id = 'event-701';
            row.querySelector('.TimelineItem-body').insertAdjacentHTML('beforeend', '<button>Restore branch</button>');
            document.querySelector('.js-discussion').append(row);
            return [doc, timeout];
          });
          assert.deepEqual(timeout, { closed: false });
          const screen = { keyframe: { id: 'f9', url: pull }, updateSeq: 9 };
          let owner = 'task-1', requested;
          globalThis.browser = { tabs: { get: async () => ({ url: pull }), sendMessage: async (_, msg) => {
            requested = msg.params;
            return page.evaluate(msg => message(msg.action, msg.params), msg);
          } } };
          const run = { token: 'test', url: pull, documents: new Map(), events: new Map(), revision: 0, lastUserAt: 0,
            frames: new Map([[0, { token }]]), ownedMessages: new WeakSet(),
            lastVisionClick: { operationId: 'other', pendingPull: 'delete', documentToken: token, userAt: 0, at: Date.now() } };
          const host = { ...pageFeedbackMethods, _pageFeedbackRuns: new Map([[1, run]]), useSiteAdapters: true,
            _visionSessions: new Map([[1, screen]]), _visionRunState: () => ({ active: true }),
            _nativeChatOwnerScope: () => owner, _effectiveRunMode: () => 'act',
            _appOwnedUserMessage: (content, webbrainAppOwnedKind) => ({ role: 'user', content, webbrainAppOwnedKind }),
            _wrapUntrusted: (name, value) => '<untrusted:' + name + '>' + value + '</untrusted>' };
          const history = [];
          const observe = async () => {
            await host._capturePageFeedbackModelState(1, history);
            return host._currentPullPanel(1);
          };
          assert.deepEqual(await observe(), { number: 7, state: 'merged', checks: 'unknown', mergeability: 'unknown' });
          run.lastVisionClick.operationId = 'delete';
          assert.equal((await observe()).freshEffect, 'delete');
          assert.match(host._withPullRequestGuidance(1, history).at(-1).content, /<untrusted:page_feedback>.*"freshEffect":"delete".*<\/untrusted>/);
          assert.deepEqual(history, []);
          owner = 'task-2';
          assert.equal(host._currentPullPanel(1), null);
          owner = 'task-1';
          screen.updateSeq++;
          assert.equal(host._currentPullPanel(1), null);
          run.lastVisionClick.at -= 40000;
          assert.equal((await observe()).freshEffect, undefined);
          assert.equal(requested.pullOperation, undefined);
          run.frames.set(0, { token: 'reloaded' });
          assert.equal(host._currentPullPanel(1), null);
          run.frames.set(0, { token });
          for (const setting of ['strictSecretMode', 'screenshotRedaction', 'useSiteAdapters']) {
            host[setting] = setting !== 'useSiteAdapters';
            assert.equal(await observe(), null);
            assert.equal(requested.includePullPanel, undefined);
            host[setting] = !host[setting];
          }
        } finally {
          globalThis.browser = previous;
          await page.evaluate(html => { document.querySelector('main').innerHTML = html; }, original);
        }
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
          assert.ok(message.params.timeoutMs <= 1800);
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
