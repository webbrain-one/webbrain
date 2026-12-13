// Offline PR control discovery and post-click observation. All navigation is
// intercepted. Scroll counts use a scripted policy, not a latency prediction.
// node test/quality/github-pr-observation-bench.mjs <base-sha> [other-sha] [--sticky]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium, firefox } from 'playwright';

const sticky = process.argv.includes('--sticky');
const revisions = process.argv.slice(2).filter(arg => arg !== '--sticky');
for (const revision of revisions) assert.match(revision, /^[a-f0-9]{7,40}$/i);
const trials = 20;

async function fixture(engine, build, rev) {
  const file = `src/${build}/src/content/page-monitor.js`;
  const code = rev === 'working tree' ? readFileSync(file, 'utf8')
    : execFileSync('git', ['show', rev + ':' + file], { encoding: 'utf8', maxBuffer: 2048 * 1024 });
  const page = await engine.newPage({ viewport: { width: 967, height: 745 } });
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><main></main>' }));
  await page.addInitScript(() => {
    const listeners = [];
    const runtime = {
      onMessage: { addListener(fn) { listeners.push(fn); }, removeListener() {} },
      async sendMessage(message) {
        if (message.action !== 'get_page_monitor_state') return { accepted: true };
        window.docToken = message.documentToken;
        return { active: true, runToken: 'fixture', documentToken: window.docToken };
      },
    };
    window.chrome = window.browser = { runtime };
    window.monitor = (action, params) => new Promise(resolve => {
      for (const listener of listeners) {
        let answered = false;
        const pending = listener({ target: 'content', action, params: { runToken: 'fixture', ...params } }, {},
          value => { answered = true; resolve(value); });
        if (pending || answered) return;
      }
      resolve(null);
    });
  });
  await page.addInitScript({ content: code });
  await page.goto('https://github.com/team/project/pull/7');
  await page.waitForFunction(() => window.__wbPageMonitor?.active);
  return i => page.evaluate(async ({ trial, sticky }) => {
    const variant = trial % 5;
    const main = document.querySelector('main');
    main.innerHTML = `<header><div data-component="PageHeader"><h1>Update #7</h1>
      <div data-component="PageHeader.Description"><span data-component="StateLabel" data-status="pullOpened">Open</span>
      <a data-component="BranchName" href="/team/project/tree/main">main</a>
      <a data-component="BranchName" href="/team/project/tree/topic">topic</a></div></div></header>
      <div style="height:${[800, 1900, 3100, 4600, 5200][Math.floor(trial / 5) + trial % 2]}px"></div>
      <section class="js-merge-box"><h3>No conflicts with base branch</h3><h3>All checks have passed</h3>
      <button>Confirm merge</button></section><div style="height:900px"></div>`;
    window.scrollTo(0, 0);
    const button = main.querySelector('button');
    let scrolls = 0, observed = false;
    for (;;) {
      const state = await window.monitor('page_monitor_capture_model', { includePullPanel: true });
      if (!state?.ready) throw Error('Missing monitor capture');
      const rect = button.getBoundingClientRect();
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      if (button.contains(document.elementFromPoint(x, y))) {
        observed = state.pullPanel?.control === 'Confirm merge' && !!state.pullPanel.pointPercent;
        break;
      }
      if (++scrolls > 20) throw Error('Control was never reached');
      // Model selects the PR control when available, otherwise a normal
      // five-step downward scroll. Each wheel step is 100 CSS pixels.
      const move = state.pullPanel?.scroll || { direction: 'down', amount: 5 };
      window.scrollBy(0, (move.direction === 'down' ? 1 : -1) * move.amount * 100);
      if (sticky && scrolls === 1) main.querySelector('header').insertAdjacentHTML('beforeend', `
        <div data-component="PageHeader" style="position:fixed;top:0">
          <div data-component="PH_LeadingVisual"><span data-component="StateLabel" data-status="pullOpened">Open</span></div>
          <h2 data-component="PH_Title"><a href="#top">Update</a><span>#7</span>
            <a data-component="BranchName" href="/team/project/tree/main">main</a>
            <a data-component="BranchName" href="/team/project/tree/topic">topic</a>
          </h2>
        </div>`);
    }
    const rect = button.getBoundingClientRect(), operationId = 'merge-' + trial;
    const ready = await window.monitor('page_monitor_prepare', { operationId, tool: 'click', visionPoint: true,
      watchPullAction: true, x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    if (!ready?.ready) throw Error('Click was not prepared');
    const badges = main.querySelectorAll('[data-component="StateLabel"]');
    const panel = main.querySelector('section');
    button.onclick = () => {
      if (variant === 0) for (const badge of badges) badge.dataset.status = 'pullMerged';
      if (variant === 1 || variant === 2) {
        panel.innerHTML = `<h3>Pull request successfully merged and closed</h3>
          <code>${variant === 1 ? 'topic' : 'other'}</code><button>Delete branch</button>`;
      }
      if (variant === 3) for (const badge of badges) badge.dataset.status = 'pullClosed';
      if (variant === 4) main.insertAdjacentHTML('beforeend', '<div class="markdown-body">Merged</div>');
    };
    button.click();
    const effect = ready.pullAction === 'merge' && (await window.monitor('page_monitor_wait_dialog',
      { operationId, documentToken: window.docToken, probe: true, timeoutMs: 120 }))?.update === 'merge';
    return { scrolls, observed, effect, positive: variant < 2 };
  }, { trial: i, sticky });
}

for (const [build, browser] of [['chrome', chromium], ['firefox', firefox]]) {
  const engine = await browser.launch({ headless: true });
  try {
    const arms = [];
    for (const revision of [...revisions, 'working tree']) {
      arms.push({ revision, run: await fixture(engine, build, revision), rows: [] });
    }
    for (let i = 0; i < trials; i++) {
      for (const arm of i % 2 ? arms.slice().reverse() : arms) arm.rows.push(await arm.run(i));
    }
    for (const { revision, rows } of arms) {
      const positive = rows.filter(r => r.positive);
      const matches = positive.filter(r => r.effect).length;
      const falsePositives = rows.filter(r => !r.positive && r.effect).length;
      const controlsObserved = rows.filter(r => r.observed).length;
      const counts = rows.map(r => r.scrolls).sort((a, b) => a - b);
      console.log(JSON.stringify({ build, revision, trials, sticky, controlsObserved, scrolls: counts.reduce((a, b) => a + b),
        medianScrolls: (counts[9] + counts[10]) / 2, p95Scrolls: counts[18],
        matches, positives: positive.length, falsePositives, negatives: trials - positive.length }));
      assert.equal(falsePositives, 0);
      if (revision === 'working tree') {
        assert.equal(controlsObserved, trials);
        assert.equal(matches, positive.length);
      }
    }
  } finally { await engine.close(); }
}
