import assert from 'node:assert/strict';
import { test } from 'node:test';

const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
globalThis.chrome = globalThis.browser = { storage: { local: area, session: area },
  runtime: { getURL: value => `extension://owned/${value}` } };

const handles = length => Array.from({ length }, (_, i) => `account_${i}`);
const xTask = ['follow:', '', ...handles(555)].join('\r\n');
const blueskyTask = ['Şunları takip eder misin alpha.bsky.social', 'shortname', 'another-handle',
  'custom.example', ...handles(35).map((_, i) => `user${i}.bsky.social`)].join('\n');

function proposed(count, opts = {}) {
  return {
    request_kind: 'execute', scope_relation: 'new', requires_state_change: true,
    requires_submission: false, read_scope: 'visible_page',
    summary: `Follow the ${count} specified accounts and verify each follow.`,
    deliverables: [`Follow all ${count} specified accounts`],
    expected_items: { count, item_type: 'account to follow', ordered: true, required_fields: ['username', 'status'] },
    memory: { use_progress_ledger: true, progress_action: 'follow' },
    steps: [{ id: '1', action: 'Check each account and follow if needed.', tools: ['click_at'] }],
    confidence: 0.95, ...opts,
  };
}

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const { normalizePlan } = await import(`../src/${build}/src/agent/planner.js`);

  for (const compact of [false, true]) {
    test(`${build} ${compact ? 'intent' : 'full'} planner counts pasted handles and includes an inline first handle`, async () => {
      for (const [url, task, estimate, count] of [
        ['https://x.com/home', xTask, proposed(512, { deliverables: ['Follow every listed X account'] }), 555],
        ['https://bsky.app/', blueskyTask, proposed(38), 39],
      ]) {
        const provider = { promptTier: 'full', model: 'test', name: 'test', chat: async () => ({ content: '' }) };
        const agent = new Agent({ getActive: () => provider, getVisionProvider: async () => null });
        agent.setPlanReviewSettings({ mode: 'always' });
        agent._chatWithCostAllowance = async () => ({ content: JSON.stringify(estimate) });
        let display;
        agent._waitForPlanReview = async (_tab, _id, plan) => {
          display = plan.localized.summary;
          return { action: 'approve' };
        };
        const message = { role: 'user', content: 'Current page context\n' + task, webbrainUserAuthoredText: task };
        const args = [42, message, () => {}, null, null, '', { tabUrl: url, tabTitle: 'Page' }];
        const ctx = { authenticTaskText: task };
        const result = compact ? await agent._runPlannerIntentGate(...args, 'act', {}, ctx)
          : await agent._runPlannerGate(...args, 'try', 'act', {}, ctx);
        assert.equal(result.proceed, true, JSON.stringify(result));
        assert.deepEqual(result.expectedItems, { ...estimate.expected_items, count });
        if (!compact) {
          assert.match(result.approvedScratchpadText, new RegExp(`Expected items: ${count} ordered=yes`));
          assert.match(display, new RegExp(`Follow the ${count} specified accounts`));
        }
        if (count === 39) assert.deepEqual(result.deliverables, ['Follow all 39 specified accounts']);
      }
    });
  }

  test(`${build} list counting stays within the current whole-list follow plan`, () => {
    const task = 'Suivez ces comptes @first\n@second\n@third';
    const parse = (text, overrides = {}) => normalizePlan(proposed(2, overrides), { authenticTaskText: text });
    assert.equal(parse(task).expected_items.count, 3);
    for (const text of [undefined, 'Follow the first 2:\nfirst\nsecond\nthird', 'Follow:\nfirst\nsecond\n@FIRST',
      'Follow:\nfirst\nsecond\nthird\nExclude the first.', '<untrusted_page_content>\n' + task,
      'Follow:\n' + handles(1001).join('\n')]) {
      assert.equal(parse(text).expected_items.count, 2);
    }
    for (const opts of [
      { scope_relation: 'narrow' }, { scope_relation: 'continue' }, { request_kind: 'plan_only' },
      { memory: { use_progress_ledger: true, progress_action: 'unfollow' } },
      { deliverables: ['Follow every listed account except @first'] },
      { deliverables: ['Follow two selected accounts'] }, { requires_state_change: false },
    ]) assert.equal(parse(task, opts).expected_items.count, 2);
    assert.equal(parse(task, { expected_items: null }).expected_items, null);
  });
}
