import assert from 'node:assert/strict';
import test from 'node:test';
import { fixtures, score, html } from './quality/vision-click-fixtures.mjs';

for (const build of ['chrome', 'firefox']) {
  const { clickMetrics } = await import(`../src/${build}/src/trace/recorder.js`);
  const { projectTraceEventData } = await import(`../src/${build}/src/trace/privacy.js`);
  const { installVisionRuntime } = await import(`../src/${build}/src/agent/vision-runtime.js`);
  test(build + ' click metadata omits names, coordinates and arbitrary roles in both tiers', async () => {
    const notes = [];
    class Agent { _withIndicatorsHidden(id, fn) { return fn(); } }
    installVisionRuntime(Agent, { trace: { recordNote: (_, step, note, extra) => notes.push({ step, note, extra }) } });
    const agent = new Agent();
    agent.currentRunId = new Map([[1, 'test']]);
    agent._visionDomProbe = async () => ({ candidates: [], points: [
      { found: true, clickable: true, role: 'private', controlName: 'private' },
    ] });
    await agent._visionLatestDecisionTargets(1, '', { clickMarks: true });
    await agent._visionClickPreflight(1, { x: 12345, y: 65432 });
    assert.deepEqual(notes.map(n => n.note), ['vision_candidates', 'vision_hit']);
    for (const includeContent of [true, false]) {
      const projected = notes.map(n => projectTraceEventData('note', n, { includeContent }));
      assert.equal(projected[0].extra.candidateCount, 0);
      assert(projected[0].extra.collectionMs >= 0);
      assert.equal(projected[1].extra.role, 'unknown');
      assert.equal(projected[1].extra.interactive, true);
      assert.doesNotMatch(JSON.stringify(projected), /private|12345|65432/);
    }
  });
  test(build + ' click evidence separates decisions, marks, AX and repeated points', () => {
    const state = {};
    const note = (note, extra) => clickMetrics(state, 'note', { note, extra });
    const tool = (args, result, name = 'click') => clickMetrics(state, 'tool', { name, args, result });
    const point = { x: 345, y: 89, coordinate_space: 'css' };
    note('vision_hit', { selected: true, role: 'button', interactive: true });
    const mark = tool(point, { dispatched: true, control: { name: 'private' } });
    assert.equal(mark.source, 'llm_mark');
    assert.equal(mark.role, 'button');
    assert.doesNotMatch(JSON.stringify(mark), /private|345/);
    note('vision_hit', { outsideMenu: true, interactive: false });
    const miss = tool({ ...point, x: 347 }, { dispatched: true });
    assert.equal(miss.attempt, 2);
    assert.equal(miss.grounding, 'suspected_miss');
    assert.equal(miss.source, 'llm_coordinates');
    note('decision_click');
    assert.equal(tool(point, { dispatched: true }).source, 'decision');
    clickMetrics(state, 'step_start', {});
    const ax = tool({ ref_id: 'ref_1' }, { changed: false, tag: 'button' }, 'click_ax');
    assert.equal(ax.source, 'ax');
    assert.equal(ax.grounding, 'unknown');
    assert.equal(ax.attempt, 1);
    assert.equal(tool({ ref_id: 'ref_1' }, {}, 'click_ax').attempt, 2);
    for (const code of ['invalid_mark', 'stale_mark']) {
      const failure = tool({ mark: 'private' }, { visionCoordinateError: code, noDispatch: true }, 'click_at');
      assert.equal(failure.validation, code);
      assert.equal(failure.grounding, 'verified_rejection');
      assert.equal(failure.dispatched, false);
    }
  });
}

test('fixture oracle counts adjacent menu misses and requires the whole sequence', () => {
  for (const f of fixtures) {
    for (const id of f.expected) assert(html(f).includes('id="' + id + '"'));
    assert.equal(score(f.expected, []).firstClick, null);
    assert.equal(score(f.expected, f.expected).completed, true);
    assert.equal(score(f.expected, f.expected.slice(1)).completed, false);
  }
  const expected = fixtures.find(f => f.id === 'collection').expected;
  assert.deepEqual(score(expected, ['more','doi','add','collection']), {
    firstClick: true, firstHits: 2, attemptedTargets: 3, targets: 3, completed: true, retries: 1, misses: 1,
  });
});

for (const build of ['chrome', 'firefox']) {
  test(build + ' click metrics stay out of shared diagnostics', async () => {
    const { buildShareDiagnosticItem } = await import(`../src/${build}/src/trace/webbrain-share-outbox.js`);
    const item = buildShareDiagnosticItem({ runId: 'test', events: [
      { kind: 'llm_request', data: { step: 1 } },
      { kind: 'tool', data: { name: 'click', resultStatus: 'success', click: { source: 'llm_mark' } } },
      ...['vision_marks', 'vision_hit', 'vision_candidates', 'decision_click'].map(note => ({ kind: 'note', data: { note } })),
    ] });
    assert.equal(item.diagnostic.event.data.events.length, 2);
    assert.doesNotMatch(JSON.stringify(item), /llm_mark|vision_marks|decision_click|vision_hit|vision_candidates/);
  });
}
