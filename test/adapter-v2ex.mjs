import test from 'node:test';
import assert from 'node:assert/strict';
import { getActiveAdapter as chrome, listAdapterWorkflowProfiles as profiles } from '../src/chrome/src/agent/adapters.js';
import { getActiveAdapter as firefox } from '../src/firefox/src/agent/adapters.js';

test('V2EX recognizes the intended hosts and shares guidance across browsers', () => {
  assert.ok(!profiles().some(p => p.name === "v2ex"));
  for (const page of ['www.v2ex.com/t/1024?p=2#reply32', 'v2ex.com/go/programmer', 'edge.v2ex.com/member/example']) {
    const url = 'https://' + page;
    const adapter = chrome(url);
    assert.equal(adapter?.name, 'v2ex', url);
    assert.equal(adapter.category, 'general');
    assert.equal(firefox(url)?.notes, adapter.notes);
    assert.match(adapter.notes, /reply anchors/);
    const host = new URL(url).hostname;
    for (const spoof of [host + '.example.org', host + '@example.org', 'fake-' + host]) {
      for (const resolve of [chrome, firefox]) {
        assert.notEqual(resolve('https://' + spoof + '/')?.name, 'v2ex');
      }
    }
  }
});
