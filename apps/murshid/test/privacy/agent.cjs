'use strict';

const http = require('node:http');
const assert = require('node:assert/strict');
const { listen } = require('./lab.cjs');

// Exercise WebBrain's normal extension messaging, planning loop and tools.
// The only synthetic part of the agent is the model's deterministic replies.
module.exports = async function agent(page, site, note = 'pears', barrier = async () => {}) {
  const actions = [
    ['read_page', {}], ['navigate', { url: site + '/notes' }],
    ['type_text', { selector: '#note', text: note }], ['click', { selector: '#keep' }],
    ['scroll', { direction: 'down', amount: 450 }],
  ];
  const results = [];
  let turn = 0;
  const provider = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/v1/chat/completions') return res.writeHead(404).end();
    let body = '';
    for await (const chunk of req) body += chunk;
    const { tools, messages } = JSON.parse(body);
    const message = { role: 'assistant', content: 'OK' };
    if (tools?.some(t => t.function?.name === 'read_page')) {
      if (!turn) await barrier();
      if (turn) results.push(messages.findLast(m => m.tool_call_id === 'lab' + turn)?.content || '');
      const next = actions[turn++];
      if (next) {
        message.content = '';
        message.tool_calls = [{ id: 'lab' + turn, type: 'function',
          function: { name: next[0], arguments: JSON.stringify(next[1]) } }];
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ id: 'lab', choices: [{ index: 0, message,
      finish_reason: message.tool_calls ? 'tool_calls' : 'stop' }], usage: { prompt_tokens: 50, completion_tokens: 20 } }));
  });
  const port = await listen(provider);
  try {
    await page.main(async (_, port) => {
      const { ctx, w, tab } = globalThis.lab;
      const url = 'chrome-extension://' + ctx.webBrainId + '/src/ui/settings.html';
      const prefs = w.addTab({ url });
      for (let i = 0; i < 200 && (prefs.wc.getURL() !== url || prefs.wc.isLoading()); i++)
        await new Promise(r => setTimeout(r, 50));
      const send = (action, args) => prefs.wc.executeJavaScript(
        'chrome.runtime.sendMessage(' + JSON.stringify({ target: 'background', action, ...args }) + ')');
      await prefs.wc.executeJavaScript('chrome.storage.local.set({helpImproveWebBrain:false,userMemoryEnabled:false,' +
        'tracingEnabled:false,systemOneEnabled:false,openaiAskStreamingEnabled:false,autoScreenshot:"off",maxAgentSteps:10})');
      if (!(await send('update_provider', { providerId: 'openrouter', config: {
        apiKey: 'loopback-test', baseUrl: 'http://127.0.0.1:' + port + '/v1', model: 'openai/gpt-5.4-mini',
        enabled: true, supportsVision: false, visionMode: 'off', contextWindow: 128000,
      } })).ok || !(await send('set_active_provider', { providerId: 'openrouter' })).ok) throw Error('Provider setup');
      w.selectTab(tab);
      await prefs.wc.executeJavaScript(`window.prompts=[];chrome.runtime.onMessage.addListener(m=>{
        if(m.action!=="agent_update"||m.type!=="clarify"||m.tabId!==${tab.id}||m.requestId!=="lab-task") return;
        const d=m.data;
        prompts.push({kind:d.promptKind, host:d.permission?.host, capability:d.permission?.capability});
        if (d.promptKind==="permission" && /^shop\\.alpha\\.test(:[0-9]+)?$/.test(d.permission.host))
          chrome.runtime.sendMessage({target:"background",action:"clarify_response",tabId:m.tabId,
            clarifyId:d.clarifyId,answer:"once",source:"option"});
      })`);
      Object.assign(globalThis.lab, { prefs, send });
    }, port);
    const start = performance.now();
    const result = await page.main(async (_, text) => {
      const { tab, send, prefs } = globalThis.lab;
      const answer = await Promise.race([
        send('chat', { requestId: 'lab-task', tabId: tab.id, mode: 'act', locale: 'en', text }),
        new Promise(resolve => setTimeout(() => resolve({ error: 'agent timeout' }), 20000)),
      ]);
      const shot = await prefs.wc.executeJavaScript(
        'chrome.tabs.captureVisibleTab(null, {format:"png"}).then(x => x.startsWith("data:image/png") && x.length > 500)');
      return { answer: answer?.error || answer?.content?.slice(0, 100), shot, prompts: await prefs.wc.executeJavaScript('prompts') };
    }, 'Read this page. Navigate to ' + site + '/notes and type "' + note + '" in Note. Click Keep and scroll down.');
    const taskMs = Math.round(performance.now() - start);
    const state = await page.js('({path:location.pathname, title:document.title, y:scrollY, note:document.querySelector("#note")?.value})');
    const checks = { read: results[0]?.includes('orchard') || false, navigate: state.path === '/notes',
      type: state.note === note, click: state.title === note, scroll: state.y > 0, screenshot: result.shot };
    assert.ok(result.answer !== 'agent timeout' && Object.values(checks).every(Boolean),
      JSON.stringify({ result, checks, turn, tools: results.map(x => x.slice(0, 120)) }));
    assert.ok(result.prompts.some(p => p.kind === 'permission'));
    return { taskMs, checks, approvals: result.prompts.length };
  } finally {
    provider.close();
    provider.closeAllConnections();
  }
};
