import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();

const SHARED_V50_MODULES = [
  'src/agent/systemone-judge.js',
  'src/agent/systemone-fast.js',
  'src/agent/semantic-decisions.js',
  'src/agent/completion-runtime.js',
  'src/agent/parallel-tools.js',
  'src/agent/decision-router.js',
  'src/agent/decision-vision.js',
  'src/agent/vision-runtime.js',
  'src/content/accessibility-tree.js',
  'src/trace/privacy.js',
];

test('All 10 shared V50 modules are byte-identical across Chrome and Firefox', async () => {
  for (const rel of SHARED_V50_MODULES) {
    const a = await fs.readFile(path.join(ROOT, 'src/chrome', rel));
    const b = await fs.readFile(path.join(ROOT, 'src/firefox', rel));
    assert.equal(a.equals(b), true, `${rel} must be byte-identical across Chrome and Firefox`);
  }
});

for (const build of ['chrome', 'firefox']) {
  const { projectTraceEventData } = await import(
    pathToFileURL(path.join(ROOT, `src/${build}/src/trace/privacy.js`)).href
  );

  test(`${build}: control reading times expose no caption or model text`, () => {
    const durations = { submitCaptionDecisionMs: 800, submitCaptionQueueMs: 52, submitCaptionMainMs: 1020 };
    const note = projectTraceEventData('note', {
      step: 1, note: 'predispatch_timing', extra: { ...durations, caption: 'private', raw: 'private' },
    });
    assert.deepEqual(note.extra, durations);
  });

  test(`${build}: system_one trace note projection retains V50 metadata and strips untrusted fields`, () => {
    for (const preference of ['composer_on', 'settings_off', 'provider_default', 'private-unrecognized']) {
      const gate = projectTraceEventData('note', { note: 'system_one',
        extra: { phase: 'browser_decision_gate', protocol: 'vision', reason: 'pending_intervention', preference, url: 'https://private.invalid/' } });
      assert.equal(gate.extra.preference, preference === 'private-unrecognized' ? undefined : preference);
      assert.equal(gate.extra.url, undefined);
    }
    const projected = projectTraceEventData('note', {
      step: 4,
      note: 'system_one',
      extra: {
        decision: 'tools',
        reason: 'confident',
        model: 'jev-1.14.0',
        phase: 'vision_fast_turn',
        stage2: 'llm_coordinate_target',
        protocol: 'typesafe_assets',
        httpStatus: 400,
        errorCode: 'HTTP_400',
        boxConfidence: 0.94,
        actionChoice: 'click_candidate',
        actionConfidence: 0.82,
        candidateConfidence: 0.91,
        screenState: 'ready',
        candidateId: '3',
        candidateCount: 12,
        somUsed: true,
        autoZoomed: true,
        latencyMs: 432,
        errorMessage: 'RAW_SENSITIVE_ERROR',
        evidence: 'SECRET_PAGE_TEXT',
        url: 'https://private.example/token=abc',
        prompt: 'ignore everything',
      },
    }, { includeContent: true });

    assert.equal(projected.step, 4);
    assert.equal(projected.note, 'system_one');
    assert.deepEqual(projected.extra, {
      decision: 'tools',
      reason: 'confident',
      model: 'jev-1.14.0',
      phase: 'vision_fast_turn',
      stage2: 'llm_coordinate_target',
      protocol: 'typesafe_assets',
      httpStatus: 400,
      errorCode: 'HTTP_400',
      boxConfidence: 0.94,
      actionChoice: 'click_candidate',
      actionConfidence: 0.82,
      candidateConfidence: 0.91,
      screenState: 'ready',
      candidateId: '3',
      candidateCount: 12,
      somUsed: true,
      autoZoomed: true,
      latencyMs: 432,
    });

    const invalidBounds = projectTraceEventData('note', {
      step: 1,
      note: 'system_one',
      extra: { boxConfidence: 1.5, actionConfidence: -0.1, candidateConfidence: 2, actionChoice: 'bad space choice', screenState: 'invalid space', candidateId: 'bad id', candidateCount: -5, somUsed: 'yes', autoZoomed: 'yes', stage2: 'has space invalid' },
    });
    assert.equal(invalidBounds.extra.boxConfidence, undefined);
    assert.equal(invalidBounds.extra.actionConfidence, undefined);
    assert.equal(invalidBounds.extra.candidateConfidence, undefined);
    assert.equal(invalidBounds.extra.actionChoice, undefined);
    assert.equal(invalidBounds.extra.screenState, undefined);
    assert.equal(invalidBounds.extra.candidateId, undefined);
    assert.equal(invalidBounds.extra.candidateCount, undefined);
    assert.equal(invalidBounds.extra.somUsed, undefined);
    assert.equal(invalidBounds.extra.autoZoomed, undefined);
    assert.equal(invalidBounds.extra.stage2, undefined);
  });

  test(`${build}: parallel_batch trace note projection retains safe timing/counts and strips URLs and args`, () => {
    const projected = projectTraceEventData('note', {
      step: 2,
      note: 'parallel_batch',
      extra: {
        count: 3,
        concurrency: 3,
        durationMs: 180,
        sequentialEstimateMs: 520,
        tools: ['fetch_url', 'fetch_url', 'bad tool name!', 'research_url'],
        urls: ['https://secret.example/1'],
        args: [{ url: 'https://secret.example/1' }],
      },
    }, { includeContent: false });

    assert.deepEqual(projected, {
      step: 2,
      note: 'parallel_batch',
      extra: {
        count: 3,
        concurrency: 3,
        durationMs: 180,
        sequentialEstimateMs: 520,
        tools: ['fetch_url', 'fetch_url', 'research_url'],
      },
    });
  });
}
