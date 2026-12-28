import test from 'node:test';
import assert from 'node:assert/strict';
import { getActiveAdapter as chrome, listAdapterWorkflowProfiles as profiles } from '../src/chrome/src/agent/adapters.js';
import { getActiveAdapter as firefox } from '../src/firefox/src/agent/adapters.js';

test('Douban recognizes the intended hosts and shares guidance across browsers', () => {
  assert.ok(!profiles().some(p => p.name === "douban"));
  for (const page of ['movie.douban.com/subject/123/', 'book.douban.com/subject/234/', 'www.douban.com/group/topic/123/', 'music.douban.com/subject/345/']) {
    const url = 'https://' + page;
    const adapter = chrome(url);
    assert.equal(adapter?.name, 'douban', url);
    assert.equal(adapter.category, 'general');
    assert.equal(firefox(url)?.notes, adapter.notes);
    assert.match(adapter.notes, /rating count/);
    const host = new URL(url).hostname;
    for (const spoof of [host + '.example.org', host + '@example.org', 'fake-' + host]) {
      for (const resolve of [chrome, firefox]) {
        assert.notEqual(resolve('https://' + spoof + '/')?.name, 'douban');
      }
    }
  }
});
