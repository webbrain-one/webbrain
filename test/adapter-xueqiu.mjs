import test from 'node:test';
import assert from 'node:assert/strict';
import { getActiveAdapter as chrome, listAdapterWorkflowProfiles as profiles } from '../src/chrome/src/agent/adapters.js';
import { getActiveAdapter as firefox } from '../src/firefox/src/agent/adapters.js';

test('Xueqiu recognizes the intended hosts and shares guidance across browsers', () => {
  assert.ok(!profiles().some(p => p.name === "xueqiu"));
  for (const page of ['xueqiu.com/S/SH600519', 'www.xueqiu.com/123/456']) {
    const url = 'https://' + page;
    const adapter = chrome(url);
    assert.equal(adapter?.name, 'xueqiu', url);
    assert.equal(adapter.category, 'finance');
    assert.equal(firefox(url)?.notes, adapter.notes);
    assert.match(adapter.notes, /quote timestamp/);
    const host = new URL(url).hostname;
    for (const spoof of [host + '.example.org', host + '@example.org', 'fake-' + host]) {
      for (const resolve of [chrome, firefox]) {
        assert.notEqual(resolve('https://' + spoof + '/')?.name, 'xueqiu');
      }
    }
  }
});
