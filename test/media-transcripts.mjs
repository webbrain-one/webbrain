import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRecommendedActions as chrome } from '../src/chrome/src/ui/recommended-actions.js';
import { buildRecommendedActions as firefox } from '../src/firefox/src/ui/recommended-actions.js';
import { transcriptDownloadText } from '../src/chrome/src/recorder/transcript-text.js';

test('episode transcript suggestions respect scope and recording support', () => {
  for (const build of [chrome, firefox]) {
    const find = url => build({ url }).find(a => a.id === 'podcast-transcript');
    for (const url of ['https://www.xiaoyuzhoufm.com/episode/abc', 'https://open.spotify.com/episode/abc',
      'https://podcasts.apple.com/us/podcast/show/id123?i=456']) {
      const action = find(url);
      assert.equal(action?.mode, 'ask');
      assert.equal(action.sourceUrl, url);
      assert.ok(!action.prompt.startsWith('/record'));
      assert.equal(action.prompt.includes('/record --transcribe'), build === chrome);
    }
    assert.equal(find('https://open.spotify.com/track/abc'), undefined);
    assert.equal(find('https://podcasts.apple.com/us/podcast/show/id123'), undefined);
    assert.equal(find('https://www.xiaoyuzhoufm.com.example.org/episode/a'), undefined);
  }
});

test('recorded transcript timestamps only replace complete, ordered text', () => {
  const text = 'One two';
  const segments = [{ start: 1.2, text: 'One' }, { start: 3661, text: ' two' }];
  assert.equal(transcriptDownloadText({ text, segments }), '[00:00:01] One\n[01:01:01] two');
  for (const bad of [null, [], segments.slice(1), [...segments].reverse(), [{ start: -1, text }], [{ start: NaN, text }]]) {
    assert.equal(transcriptDownloadText({ text, segments: bad }), text);
  }
});
