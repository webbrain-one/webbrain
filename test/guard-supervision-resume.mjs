import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withoutFixedChoiceAnswers } from './semantic-decision-stub.mjs';

// The planner and browser I/O are fixtures. The interactive run, tool batch,
// publication guard, notice and subsequent model decisions run as in the panel.
const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
const api = {
  storage: { local: area, session: area, onChanged: { addListener() {} } },
  runtime: { getURL: path => `extension://test/${path}`, sendMessage: async () => ({}), getManifest: () => ({ version: '0.0.0' }) },
  tabs: { sendMessage: async () => ({ ready: true }), executeScript: async () => [null] },
  webNavigation: { getAllFrames: async () => [] },
  scripting: { executeScript: async () => [{ result: null }] },
};
globalThis.chrome = globalThis.browser = api;

const click = id => ({ id, function: { name: 'click_ax', arguments: JSON.stringify({ ref_id: `ref_${id}` }) } });
let nextTab = 9200;

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  for (const streaming of [false, true]) for (const decision of ['disable', 'keep', 'stop']) {
    const url = streaming ? 'https://bsky.app/profile/example.bsky.social' : 'https://x.com/example';
    test(`${build} ${streaming ? 'streaming' : 'plain'}: ${decision} after a social refusal preserves earlier work and cancels stale clicks`, { timeout: 15000 }, async () => {
      const tab = nextTab++;
      const options = { detachedRequestId: `guard-${tab}`, allowGuardChoice: true };
      const calls = [], notices = [], turns = [], permissionTurns = [];
      const provider = {
        model: 'fixture', contextWindow: 128000, supportsTools: true, supportsVision: false, promptTier: 'full',
        chat: withoutFixedChoiceAnswers(async (messages, params) => {
          if (!params?.tools?.length) return { content: '{}' };
          turns.push({
            enabled: agent._actionGuardsEnabled(tab),
            offPrompt: /action guards are off for this run/i.test(messages[0].content),
            requestId: agent._steeringRuns.get(tab)?.requestId,
            dispatched: [...calls],
            replies: messages.filter(m => m.role === 'tool').map(m => m.tool_call_id),
          });
          if (turns.length === 1) return { toolCalls: [click('prior'), click('blocked'), click('suffix')] };
          if (turns.length === 2) return { toolCalls: [click('fresh')] };
          return { content: 'Finished.' };
        }),
        async *chatStream(messages, options) {
          const result = await this.chat(messages, options);
          if (result.content) yield { type: 'text', content: result.content };
          if (result.toolCalls) yield { type: 'tool_call', content: result.toolCalls.map((call, index) => ({ ...call, index })) };
          yield { type: 'done' };
        },
      };
      const agent = new Agent({ getActive: () => provider, getProvider: () => provider, getVisionProvider: async () => null });
      Object.assign(agent, {
        leanMode: 'on', maxSteps: 5, _pageFeedbackIdleMs: 0,
        _hydrate: async () => {}, _persist: () => {}, _persistNow: async () => ({ ok: true }), _persistSubmittedTurn: async () => {},
        _startTraceRun: async () => null, _endTraceRun: async () => {}, _beginReadCompleteness: async () => null,
        _manageContext: async () => {}, _checkCostAllowance: async () => null, _recordCostUsage: async () => null,
        _currentUrl: async () => url, _getTabUrlTitle: async () => ({ tabUrl: url, tabTitle: 'Profile' }),
        _enrichUserMessageWithCurrentPage: async (_tab, _messages, content) => ({ role: 'user', content }),
        _plannerMode: () => 'off',
        _runPlannerIntentGate: async () => ({ proceed: true, requestKind: 'execute', requiresStateChange: true, requiresSubmission: false }),
        _skipPermissionGate: false, _ensureGateSetting: async () => false, _shouldAutoScreenshot: () => false,
        _chromeProtectedPageFailure: async () => null, _captchaMutationPreflight: async () => null,
        _captureFormValidationState: async () => [], _messageRecipientGuardBlock: async () => null,
        _detectLikelySubmitAction: async (_tab, _name, args) => args.ref_id === 'ref_prior'
          ? { isSubmit: false, resolvedNavigationTarget: true } : null,
        _executeToolWithLifecycle: async (_tab, name, args) => {
          if (name === 'click_ax') calls.push(args.ref_id);
          return { success: true, dispatched: true };
        },
      });
      agent.permissions.check = () => {
        permissionTurns.push(turns.length);
        return { allowed: true, needsPrompt: false };
      };
      const update = (type, data) => {
        if (type !== 'guard_supervision_notice') return;
        const notice = { reason: data.reason, hasChoice: !!data.choiceId };
        notices.push(notice);
        // Simulate the panel responding later. Nothing else in this batch
        // should run and the model should not get a new turn while waiting.
        setImmediate(() => {
          notice.turns = turns.length;
          notice.calls = [...calls];
          if (decision === 'stop') agent.abort(tab);
          notice.answer = agent.respondToGuardNotice(tab, { requestId: options.detachedRequestId, choiceId: data.choiceId,
            decision: decision === 'stop' ? 'disable' : decision });
        });
      };
      const request = 'Open the profile and follow the account.';
      if (streaming) await agent.processMessageStream(tab, request, update, 'act', options);
      else await agent.processMessage(tab, request, update, 'act', [], options);

      const disabled = decision === 'disable';
      assert.equal(agent.enforceActionGuards, true);
      assert.equal(agent._actionGuardsEnabled(tab), true, 'the override ends with the run');
      assert.equal(agent.isRunning(tab), false);
      if (decision === 'stop') {
        assert.deepEqual(notices, [{ reason: 'action_guard_refusal', hasChoice: true, turns: 1, calls: ['ref_prior'], answer: { accepted: false } }]);
        assert.equal(turns.length, 1);
        assert.deepEqual(calls, ['ref_prior']);
        return;
      }
      assert.deepEqual(notices, [{ reason: 'action_guard_refusal', hasChoice: true, turns: 1, calls: ['ref_prior'], answer: { accepted: true, disabled } }]);
      assert.equal(turns.length, 3);
      assert.ok(turns.every(turn => turn.requestId === options.detachedRequestId));
      assert.deepEqual(turns.map(turn => turn.enabled), [true, !disabled, !disabled]);
      assert.deepEqual(turns.map(turn => turn.offPrompt), [false, disabled, disabled]);
      assert.deepEqual(turns[1].replies, ['prior', 'blocked', 'suffix'], 'each earlier call is answered once');
      assert.deepEqual(turns[1].dispatched, ['ref_prior'], 'no automatic retry or stale suffix');
      assert.deepEqual(calls, disabled ? ['ref_prior', 'ref_fresh'] : ['ref_prior']);
      assert.deepEqual(permissionTurns, disabled ? [1, 2] : [1], 'each dispatched click still checks site permission');
    });
  }
}
