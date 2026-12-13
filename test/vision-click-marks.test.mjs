import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

for (const build of ['chrome', 'firefox']) {
  test(`${build}: click marks recheck the full accessible name even beyond both display limits`, async () => {
    const { visionDomProbeExpression } = await import(`../src/${build}/src/agent/vision-dom-probe.js`);
    const { VisionSession } = await import(`../src/${build}/src/agent/vision-session.js`);
    const { installVisionRuntime } = await import(`../src/${build}/src/agent/vision-runtime.js`);
    class Agent {
      _withIndicatorsHidden(_tab, fn) { return fn(); }
      _wrapUntrusted(_tool, text) { return text; }
    }
    installVisionRuntime(Agent);
    const agent = new Agent();
    const session = new VisionSession();
    agent._visionSessions = new Map([[1, session]]);
    // Exercise the serialized candidate and dispatch probes on the same button.
    let name;
    const button = {
      nodeType: 1, tagName: 'BUTTON', localName: 'button',
      getAttribute: key => key === 'aria-label' ? name : null,
      hasAttribute: () => false, matches: selector => selector.split(',').includes('button'),
      getBoundingClientRect: () => ({ left: 10, top: 20, right: 90, bottom: 60, width: 80, height: 40 }),
    };
    const document = {
      elementFromPoint: () => button,
      querySelectorAll: selector => button.matches(selector) ? [button] : [],
    };
    agent._visionPlatformDomProbe = (_tab, req) => runInNewContext(visionDomProbeExpression(req), {
      document, window: { innerWidth: 320, innerHeight: 240 },
    });
    const attach = async () => {
      const frame = session.registerKeyframe({ imageWidth: 320, imageHeight: 240, cssWidth: 320, cssHeight: 240, devicePixelRatio: 1 });
      const message = agent._visionImageMessage('screen', [{ dataUrl: 'data:image/png;base64,AA==' }],
        { kind: 'key', ids: [frame.id], epoch: 1 });
      const [marked] = await agent._visionWithClickMarks(1, [message], '', true);
      return { mark: frame.id + ':1', text: marked.content.map(block => block.text).join(' ') };
    };
    name = 'A'.repeat(99);
    const { candidates } = await agent._visionLatestDecisionTargets(1);
    assert.equal(candidates[0].label.length, 60);
    assert.equal(candidates[0].markName, undefined, 'decision routing never receives the full mark identity');
    for (const length of [60, 61, 80, 81, 200]) {
      name = 'A'.repeat(length - 1) + 'B';
      const { mark, text } = await attach();
      assert.ok(text.includes(mark + ' button "' + name.slice(0, 60) + '"'), 'short label at length ' + length);
      const check = () => agent._visionClickPreflight(1, { x: 50, y: 40, mark });
      const result = await check();
      assert.ok(result.control, 'unchanged name must pass at length ' + length);
      assert.ok(result.control.name.length <= 80);
      name = name.slice(0, -1) + 'C';
      assert.equal((await check()).refusal.visionCoordinateError, 'stale_mark');
    }
    for (const suffix of [' someone@example.com', ' API key: hidden', 'A'.repeat(141)]) {
      name = 'A'.repeat(60) + suffix;
      assert.doesNotMatch((await attach()).text, /CLICK MARKS/);
    }
  });
}
