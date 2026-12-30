import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeSchedulerHarness } from './lib/scheduler-harness.mjs';

const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
globalThis.browser = globalThis.chrome = {
  storage: { local: area, session: area },
  runtime: { getURL: path => `chrome-extension://test/${path}`, sendMessage: async () => ({}) },
  tabs: { get: async id => ({ id, url: 'https://example.org/' }), sendMessage: async () => ({}) },
  scripting: { executeScript: async () => [{ result: null }] },
};

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const scheduler = await import(`../src/${build}/src/agent/scheduler.js`);
  function fixture() {
    const provider = { model: 'fixture', promptTier: 'full', supportsTools: true };
    const agent = new Agent({ getActive: () => provider, getProvider: () => provider });
    const events = [];
    agent._hydrate = async () => {};
    agent._persist = () => {};
    agent._beginReadCompleteness = async () => null;
    agent.browserProxy = {
      async beginTask(tabId, taskId) {
        await Promise.resolve();
        events.push(['begin', tabId, taskId]);
        return async () => {
          await new Promise(resolve => setImmediate(resolve));
          if (tabId != null) assert.ok(agent.isRunning(tabId), 'the tab stays claimed through proxy cleanup');
          events.push(['end', tabId]);
        };
      },
    };
    return { agent, events };
  }

  test(`${build}: only browser automations acquire the proxy, including streamed and resumed runs`, async () => {
    const { agent, events } = fixture();
    agent._processMessageInner = agent._processMessageStreamInner = async tab => events.push(['run', tab]);
    await agent.processMessage(1, 'Read', undefined, 'ask');
    await agent.processMessageStream(2, 'Chat', undefined, 'ask', { standaloneChat: true });
    assert.deepEqual(events.splice(0), [['run', 1], ['run', 2]]);
    await agent.processMessage(3, 'Run', undefined, 'act');
    await agent.processMessageStream(4, 'Debug', undefined, 'dev');
    await agent.continueProcessing(5, undefined, 'act');
    assert.deepEqual(events, [3, 4, 5].flatMap(tab => [['begin', tab, undefined], ['run', tab], ['end', tab]]));
  });

  test(`${build}: a scheduled automation passes its saved job ID to the proxy`, async () => {
    const { agent, events } = fixture();
    agent._processMessageInner = async tab => {
      events.push(['run', tab]);
      return 'Done';
    };
    const h = makeSchedulerHarness(scheduler, { processMessage: agent.processMessage.bind(agent) });
    h.manager.agent.browserProxy = agent.browserProxy;
    const job = await h.manager.createTaskJob({
      tabId: 77, conversationId: 'conv-1', source: 'sidepanel', currentUrl: 'https://example.com/',
      args: { title: 'Visit later', prompt: 'Open the link.', mode: 'act',
        schedule: { after_seconds: 60 }, target: { type: 'current_tab' } },
    });
    assert.equal(job.success, true);
    await h.manager.handleAlarm(h.alarmName(job.jobId));
    assert.deepEqual(events, [['begin', 77, 'job:' + job.jobId], ['run', 77], ['end', 77]]);
    assert.equal(h.jobs()[0].status, 'completed');
  });

  async function scheduledUrl(mode) {
    const { agent, events } = fixture();
    agent._processMessageInner = async tab => {
      events.push(['run', tab]);
      return 'Done';
    };
    const h = makeSchedulerHarness(scheduler, { processMessage: agent.processMessage.bind(agent) });
    h.manager.agent.browserProxy = agent.browserProxy;
    const create = h.manager.api.tabs.create;
    h.manager.api.tabs.create = options => {
      events.push(['navigate', options.url]);
      return create(options);
    };
    const job = await h.manager.createTaskJob({
      tabId: 77, source: 'sidepanel',
      args: { title: 'Visit later', prompt: 'Read this page.', mode,
        schedule: { after_seconds: 60 }, target: { type: 'url', url: 'https://example.org/' } },
    });
    assert.equal(job.success, true);
    return { h, events, jobId: job.jobId, run: () => h.manager.handleAlarm(h.alarmName(job.jobId)) };
  }

  for (const mode of ['act', 'dev', 'ask']) {
    test(`${build}: scheduled ${mode} URL navigation observes the job's proxy scope`, async () => {
      const { h, events, jobId, run } = await scheduledUrl(mode);
      await run();
      const navigate = ['navigate', 'https://example.org/'];
      assert.deepEqual(events, mode === 'ask' ? [navigate, ['run', 100]] : [
        ['begin', null, 'job:' + jobId], navigate,
        ['begin', 100, 'job:' + jobId], ['run', 100], ['end', 100], ['end', null],
      ]);
      assert.equal(h.jobs()[0].status, 'completed');
    });
  }

  test(`${build}: scheduled navigation failure still releases the proxy`, async () => {
    const { h, events, jobId, run } = await scheduledUrl('act');
    h.manager.api.tabs.create = async () => { throw new Error('tab failed'); };
    await run();
    assert.deepEqual(events, [['begin', null, 'job:' + jobId], ['end', null]]);
    assert.equal(h.jobs()[0].lastError, 'tab failed');
  });

  test(`${build}: cancellation during proxy setup skips navigation and cleanup failure releases the job`, async () => {
    const { h, events, jobId, run } = await scheduledUrl('dev');
    h.manager.agent.browserProxy.beginTask = async () => {
      await h.manager.cancelJob(jobId);
      return async () => { throw new Error('release failed'); };
    };
    await assert.rejects(run(), /release failed/);
    assert.deepEqual(events, []);
    assert.equal(h.jobs()[0].status, 'cancelled');
    assert.equal(h.manager._executions.has(jobId), false);
  });

  test(`${build}: automatic routing starts the proxy only after committing to an action`, async () => {
    const { agent, events } = fixture();
    agent._routeAutoRunMode = async tabId => ({ mode: tabId === 6 ? 'act' : 'ask' });
    agent._manageContext = async () => {};
    agent._enrichUserMessageWithCurrentPage = async (tab, _, content) => {
      events.push(['context', tab]);
      return { role: 'user', content, tab };
    };
    agent._userTurnKind = async () => null;
    // Stop at the first post-routing boundary, without a real provider or network request.
    agent._applyUserTurnKind = ({ tab }) => {
      events.push(['ready', tab]);
      throw new Error('end fixture');
    };
    for (const tab of [6, 7]) {
      await assert.rejects(agent.processMessage(tab, 'Visit the link.', undefined, 'auto'), /end fixture/);
      assert.equal(agent.isRunning(tab), false);
    }
    assert.deepEqual(events, [
      ['context', 6], ['begin', 6, undefined], ['ready', 6], ['end', 6],
      ['context', 7], ['ready', 7],
    ]);
  });

  test(`${build}: Stop during proxy activation releases the acquired proxy without starting tools`, async () => {
    const { agent, events } = fixture();
    const begin = agent.browserProxy.beginTask;
    agent.browserProxy.beginTask = tab => {
      agent.abort(tab);
      return begin(tab);
    };
    agent._processMessageInner = async () => assert.fail('stopped run started');
    assert.equal(await agent.processMessage(8, 'Run', undefined, 'act'), '[Stopped by user]');
    assert.equal(agent.isRunning(8), false);
    assert.deepEqual(events, [['begin', 8, undefined], ['end', 8]]);
  });

  test(`${build}: a proxy error stops execution and releases the tab even when cleanup fails`, async () => {
    const { agent } = fixture();
    agent._processMessageInner = async () => assert.fail('activation failure ran the task');
    agent.browserProxy.beginTask = async () => { throw new Error('proxy unavailable'); };
    await assert.rejects(agent.processMessage(9, 'Run', undefined, 'act'), /proxy unavailable/);
    assert.equal(agent.isRunning(9), false);
    agent.browserProxy.beginTask = async () => async () => { throw new Error('cleanup failed'); };
    agent._processMessageInner = async () => 'Done';
    await assert.rejects(agent.processMessage(9, 'Run', undefined, 'act'), /cleanup failed/);
    assert.equal(agent.isRunning(9), false);
  });

  test(`${build}: saved workflow setup failures release the task proxy`, async () => {
    const { agent, events } = fixture();
    agent._currentUrl = async () => { throw new Error('tab closed'); };
    await assert.rejects(agent.replaySavedWorkflow(10, { id: 'reports', steps: [{}] }), /tab closed/);
    assert.deepEqual(events, [['begin', 10, 'workflow:reports'], ['end', 10]]);
    assert.equal(agent.isRunning(10), false);
  });

  test(`${build}: workflow fallback keeps the workflow ID scoped to that run`, async () => {
    const { agent, events } = fixture();
    agent._processMessageInner = async () => 'Done';
    await agent.processMessage(11, 'Fallback', undefined, 'act', [], { savedWorkflowId: 'reports' });
    await agent.processMessage(11, 'Another request', undefined, 'act');
    assert.deepEqual(events, [
      ['begin', 11, 'workflow:reports'], ['end', 11],
      ['begin', 11, undefined], ['end', 11],
    ]);
  });
}
