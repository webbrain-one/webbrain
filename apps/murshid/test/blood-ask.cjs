'use strict';

// Called only by the disposable Electron integration profile. A loopback
// provider requests a real research_url and verifies what comes back to the
// model. No provider keys, paid inference or test hooks in the extension.
const http = require('node:http');
const assert = require('node:assert/strict');
const { once } = require('node:events');

module.exports = async function checkBloodAsk({ ctx, tab, waitFor, signed = false }) {
  const callId = signed ? 'signed-read' : 'public-read';
  let turns = 0;
  let result = '';
  const server = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/v1/chat/completions') {
      res.writeHead(404).end();
      return;
    }
    let body = '';
    for await (const chunk of req) body += chunk;
    const input = JSON.parse(body);
    const message = { role: 'assistant', content: 'Hi' };
    if (input.tools?.some(t => t.function?.name === 'research_url')) {
      if (++turns === 1) {
        message.content = '';
        message.tool_calls = [{ id: callId, type: 'function', function: {
          name: 'research_url', arguments: JSON.stringify({ url: 'https://example.com/' }),
        } }];
      } else {
        result = input.messages.findLast(m => m.role === 'tool' && m.tool_call_id === callId)?.content || '';
        message.content = 'The page title is Example Domain. Blood Browser read it in the background.';
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ id: 'local-test', choices: [{ index: 0, message,
      finish_reason: message.tool_calls ? 'tool_calls' : 'stop' }], usage: { prompt_tokens: 50, completion_tokens: 20 } }));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const win = ctx.windowForTab(tab.id);
  const url = `chrome-extension://${ctx.webBrainId}/src/ui/settings.html`;
  const settings = win.addTab({ url });
  try {
    await waitFor(() => settings.wc.getURL() === url && !settings.wc.isLoading());
    const send = (action, args) => settings.wc.executeJavaScript(
      `chrome.runtime.sendMessage(${JSON.stringify({ target: 'background', action, ...args })})`);
    await settings.wc.executeJavaScript(`chrome.storage.local.set({
      helpImproveWebBrain: false, userMemoryEnabled: false, tracingEnabled: false, systemOneEnabled: false,
      askBeforeConsequentialActions: false, openaiAskStreamingEnabled: false, autoScreenshot: 'off', maxAgentSteps: 6
    })`);
    assert.equal((await send('update_provider', { providerId: 'openrouter', config: {
      apiKey: 'loopback-fake-key', baseUrl: `http://127.0.0.1:${server.address().port}/v1`,
      model: 'openai/gpt-5.4-mini', enabled: true, supportsVision: false, visionMode: 'off', contextWindow: 128000,
    } })).ok, true);
    assert.equal((await send('set_active_provider', { providerId: 'openrouter' })).ok, true);
    win.selectTab(tab);
    const answer = await send('chat', { requestId: 'test-blood-ask-' + signed, tabId: tab.id, mode: 'ask', locale: 'en',
      text: 'Use research_url to read https://example.com/ and report the title and engine.' });
    assert.match(result, /<untrusted_page_content /);
    assert.match(result, /"title":"Example Domain"/);
    assert.match(result, /"retrieval":"headless"/);
    assert.match(result, /"engine":"Blood Browser"/);
    assert.match(result, /"backgroundTabOpened":false/);
    assert.match(result, /"browserCookiesShared":false/);
    assert.ok(result.includes('"chromiumSession":' + signed), 'receipt must identify the selected transport');
    assert.match(answer.content, /Example Domain/);
    assert.equal(win.activeTab.id, tab.id);
  } finally {
    server.close();
    await win.closeTab(settings);
  }
};
