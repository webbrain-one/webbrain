import assert from 'node:assert/strict';
import { test } from 'node:test';

const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
globalThis.chrome = globalThis.browser = {
  storage: { local: area, session: area },
  runtime: { getURL: path => 'extension://test/' + path, sendMessage: async () => ({}) },
};

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);

  function begin(agent, tabId, options = {}) {
    const events = [];
    const onUpdate = (type, data) => events.push({ type, data });
    agent._runningTabs.add(tabId);
    agent._beginLeanRun(tabId, 'act');
    agent._beginSteeringRun(tabId, onUpdate, {
      detachedRequestId: 'panel', allowGuardChoice: true, ...options,
    });
    const pending = agent._notifyActionGuardBlock(tabId, onUpdate);
    const choiceId = events[0]?.data.choiceId;
    const payload = { choiceId, requestId: 'panel', decision: 'disable' };
    return { pending, events, payload, onUpdate };
  }

  test(`${build}: a live choice belongs to one tab, request and snapshot and is consumed once`, async () => {
    const agent = new Agent({});
    const { pending, payload, events, onUpdate } = begin(agent, 10);
    const other = begin(agent, 11);
    const respond = (changes = {}) => agent.respondToGuardNotice(10, { ...payload, ...changes });
    assert.ok(payload.choiceId);
    assert.equal(agent.activeRunState(10).guardChoiceId, payload.choiceId);
    assert.equal(agent.activeRunState(10).pendingCurrentClarification, null);
    assert.equal(agent._notifyActionGuardBlock(10, onUpdate), undefined);
    assert.equal(events.length, 1);
    for (const changes of [{ requestId: 'old' }, { choiceId: other.payload.choiceId },
      { choiceId: '' }, { decision: 'auto' }, { decision: true }]) {
      assert.deepEqual(respond(changes), { accepted: false });
    }
    assert.equal(agent.respondToGuardNotice(11, payload).accepted, false);
    assert.equal(agent._actionGuardsEnabled(10), true);
    assert.deepEqual(respond(), { accepted: true, disabled: true });
    assert.equal(await pending, 'disable');
    assert.deepEqual(events.at(-1), { type: 'guard_supervision_resolved', data: { choiceId: payload.choiceId, decision: 'disable' } });
    assert.equal(agent.activeRunState(10).guardChoiceId, '');
    assert.equal(respond().accepted, false);
    assert.equal(agent._actionGuardsEnabled(10), false);
    assert.equal(agent._actionGuardsEnabled(11), true);
    assert.equal(agent.enforceActionGuards, true);
    agent.respondToGuardNotice(11, { ...other.payload, decision: 'keep' });
    assert.equal(await other.pending, 'keep');
    assert.equal(agent._actionGuardsEnabled(11), true);
    assert.equal(agent._notifyActionGuardBlock(11, other.onUpdate), undefined);
    assert.equal(other.events.length, 2);
    agent._finishSteeringRun(10);
    // Even Continue with the same task token and reused request must start guarded.
    const next = begin(agent, 10);
    assert.notEqual(next.payload.choiceId, payload.choiceId);
    assert.equal(respond().accepted, false);
    assert.equal(agent._actionGuardsEnabled(10), true);
    agent._finishSteeringRun(10);
    assert.equal(await next.pending, 'expired');
  });

  test(`${build}: Stop, correction, clear and completion release the wait without a guard override`, async () => {
    for (const cancel of [
      agent => agent.abort(10),
      agent => agent.steerMessage(10, 'Change the task', { requestId: 'panel', messageId: 'm' }),
      agent => agent.clearConversation(10),
      agent => agent._finishSteeringRun(10),
    ]) {
      const agent = new Agent({});
      const { pending, payload, events } = begin(agent, 10);
      cancel(agent);
      assert.equal(await pending, 'expired');
      assert.equal(events.filter(e => e.type === 'guard_supervision_resolved').length, 1);
      assert.equal(agent.activeRunState(10).guardChoiceId, '');
      assert.equal(agent.respondToGuardNotice(10, payload).accepted, false);
      assert.equal(agent._actionGuardsEnabled(10), true);
    }
  });

  test(`${build}: changing the task revision or run snapshot invalidates an outstanding button`, async () => {
    for (const replace of [
      agent => agent._steeringRuns.get(10).revision++,
      agent => agent._beginLeanRun(10, 'act'),
    ]) {
      const agent = new Agent({});
      const { pending, payload } = begin(agent, 10);
      replace(agent);
      assert.equal(agent.respondToGuardNotice(10, payload).accepted, false);
      assert.equal(agent._actionGuardsEnabled(10), true);
      agent._finishSteeringRun(10);
      assert.equal(await pending, 'expired');
    }
  });

  test(`${build}: only an interactive panel run can pause and accept the choice`, () => {
    for (const options of [{ scheduledRun: true }, { cloudRun: true }, { allowGuardChoice: false }, { detachedRequestId: '' }]) {
      const agent = new Agent({});
      const { pending, events, payload } = begin(agent, 10, options);
      assert.equal(pending, undefined);
      assert.deepEqual(events, [{ type: 'guard_supervision_notice', data: { reason: 'action_guard_refusal' } }]);
      assert.equal(agent.respondToGuardNotice(10, payload).accepted, false);
      assert.equal(agent._actionGuardsEnabled(10), true);
    }
  });
}
