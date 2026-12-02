import assert from 'node:assert/strict';
import { test } from 'node:test';

const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
const api = {
  storage: { local: area, session: area },
  runtime: { getURL: value => `extension://test/${value}`, sendMessage: async () => ({}) },
};
globalThis.chrome = api;
globalThis.browser = api;

const tools = [{ type: 'function', function: { name: 'read_page', description: 'Read', parameters: { type: 'object', properties: {} } } }];
const history = [
  { role: 'system', content: 'You are a browser agent. '.repeat(50) },
  { role: 'user', content: 'Open the page' },
  { role: 'assistant', content: '', tool_calls: [{ id: 't1', type: 'function', function: { name: 'read_page', arguments: '{}' } }] },
  { role: 'tool', tool_call_id: 't1', name: 'read_page', content: 'page text' },
];
const countMarks = (value) => (JSON.stringify(value).match(/"cache_control"/g) || []).length;

for (const build of ['chrome', 'firefox']) {
  const { AnthropicProvider, AnthropicOAuthProvider } = await import(`../src/${build}/src/providers/anthropic.js`);
  const { VertexAnthropicProvider } = await import(`../src/${build}/src/providers/vertex-anthropic.js`);
  const { AwsBedrockProvider } = await import(`../src/${build}/src/providers/aws-bedrock.js`);

  const anthropicBody = (provider, messages = history, options = { tools }) => {
    const { system, messages: converted } = provider._convertMessages(messages);
    const body = { model: provider.model, max_tokens: 1024, messages: converted };
    if (system) body.system = system;
    if (options.tools) body.tools = provider._convertTools(options.tools);
    return provider._prepareRequestBody(body, options, false);
  };

  test(`${build}: Anthropic marks the system prompt and the last message`, () => {
    const provider = new AnthropicProvider({ model: 'claude-sonnet-4-6', apiKey: 'k' });
    const body = anthropicBody(provider);
    assert.equal(body.system.length, 1);
    assert.deepEqual(body.system[0].cache_control, { type: 'ephemeral' });
    const last = body.messages.at(-1);
    assert.deepEqual(last.content.at(-1).cache_control, { type: 'ephemeral' });
    assert.equal(countMarks(body), 2);
  });

  test(`${build}: Anthropic does not mutate the caller's message blocks`, () => {
    const provider = new AnthropicProvider({ model: 'claude-sonnet-4-6', apiKey: 'k' });
    const doc = { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: 'AA==' } };
    const messages = [{ role: 'user', content: [{ type: 'text', text: 'Read this' }, doc] }];
    const body = anthropicBody(provider, messages, {});
    assert.deepEqual(body.messages[0].content[1].cache_control, { type: 'ephemeral' });
    assert.equal(doc.cache_control, undefined);
  });

  test(`${build}: Anthropic skips empty text and thinking blocks`, () => {
    const provider = new AnthropicProvider({ model: 'claude-sonnet-4-6', apiKey: 'k' });
    const body = { model: provider.model, max_tokens: 10, messages: [{ role: 'user', content: [{ type: 'text', text: 'hi' }, { type: 'text', text: '  ' }] }] };
    const out = provider._prepareRequestBody(body, {}, false);
    assert.deepEqual(out.messages[0].content[0].cache_control, { type: 'ephemeral' });
    assert.equal(out.messages[0].content[1].cache_control, undefined);
    const thinkingOnly = provider._prepareRequestBody({ model: provider.model, max_tokens: 10, messages: [{ role: 'assistant', content: [{ type: 'thinking', thinking: 'x', signature: 's' }] }] }, {}, false);
    assert.equal(countMarks(thinkingOnly), 0);
  });

  test(`${build}: Anthropic keeps a configured cache_control`, () => {
    const provider = new AnthropicProvider({ model: 'claude-sonnet-4-6', apiKey: 'k' });
    const body = { model: provider.model, max_tokens: 10, system: [{ type: 'text', text: 'S', cache_control: { type: 'ephemeral', ttl: '1h' } }], messages: [{ role: 'user', content: 'hi' }] };
    const out = provider._prepareRequestBody(body, {}, false);
    assert.equal(countMarks(out), 1);
    assert.equal(out.messages[0].content, 'hi');
  });

  test(`${build}: a tool input named cache_control does not switch caching off`, () => {
    const provider = new AnthropicProvider({ model: 'claude-sonnet-4-6', apiKey: 'k' });
    const body = { model: provider.model, max_tokens: 10, system: 'S', messages: [
      { role: 'assistant', content: [{ type: 'tool_use', id: 't1', name: 'type_text', input: { cache_control: 'x' } }] },
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: 'ok' }] },
    ] };
    const out = provider._prepareRequestBody(body, {}, false);
    assert.deepEqual(out.system[0].cache_control, { type: 'ephemeral' });
    assert.deepEqual(out.messages[1].content[0].cache_control, { type: 'ephemeral' });
  });

  test(`${build}: Anthropic-compatible servers on a custom base URL get no marks`, () => {
    const provider = new AnthropicProvider({ model: 'claude-sonnet-4-6', apiKey: 'k', baseUrl: 'https://proxy.example.test/anthropic' });
    const body = anthropicBody(provider);
    assert.equal(countMarks(body), 0);
    assert.equal(typeof body.system, 'string');
  });

  test(`${build}: the Claude subscription keeps its system string and marks only the history`, () => {
    const provider = new AnthropicOAuthProvider({ model: 'claude-sonnet-4-6' });
    const body = anthropicBody(provider);
    assert.equal(typeof body.system, 'string');
    assert.equal(countMarks(body), 1);
    assert.deepEqual(body.messages.at(-1).content.at(-1).cache_control, { type: 'ephemeral' });
  });

  test(`${build}: chat() sends the marks after the configured body is merged, and keeps a configured ttl`, async () => {
    const originalFetch = globalThis.fetch;
    const bodies = [];
    globalThis.fetch = async (_url, init) => {
      bodies.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }], usage: { input_tokens: 1, output_tokens: 1 } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    };
    try {
      const provider = new AnthropicProvider({ model: 'claude-sonnet-4-6', apiKey: 'k' });
      await provider.chat(history, { tools });
      assert.deepEqual(bodies[0].system[0].cache_control, { type: 'ephemeral' });
      assert.deepEqual(bodies[0].messages.at(-1).content.at(-1).cache_control, { type: 'ephemeral' });
      await provider.chat(history, { tools, extraBody: { cache_control: { type: 'ephemeral', ttl: '1h' } } });
      assert.deepEqual(bodies[1].cache_control, { type: 'ephemeral', ttl: '1h' });
      assert.equal(countMarks(bodies[1]), 1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test(`${build}: Vertex Claude carries the same marks`, () => {
    const provider = new VertexAnthropicProvider({ model: 'claude-sonnet-4-6', apiKey: 'k', project: 'my-project', location: 'us-east5' });
    const body = anthropicBody(provider);
    assert.equal(body.anthropic_version, 'vertex-2023-10-16');
    assert.equal(countMarks(body), 2);
  });

  test(`${build}: Bedrock adds cache points only for documented Claude models`, () => {
    const make = (modelId) => new AwsBedrockProvider({ model: modelId, region: 'us-east-1', accessKeyId: 'a', secretAccessKey: 'b' });
    const payload = make('us.anthropic.claude-sonnet-4-6')._toBedrockPayload(history, { tools });
    assert.deepEqual(payload.system.at(-1), { cachePoint: { type: 'default' } });
    assert.deepEqual(payload.messages.at(-1).content.at(-1), { cachePoint: { type: 'default' } });
    assert.equal((JSON.stringify(payload).match(/cachePoint/g) || []).length, 2);
    for (const prefix of ['', 'us.', 'eu.', 'au.', 'global.']) {
      const id = prefix + 'anthropic.claude-opus-4-6-v1';
      const opusPayload = make(id)._toBedrockPayload(history, { tools });
      assert.deepEqual(opusPayload.system.at(-1), { cachePoint: { type: 'default' } }, id);
      assert.deepEqual(opusPayload.messages.at(-1).content.at(-1), { cachePoint: { type: 'default' } }, id);
    }
    for (const id of ['anthropic.claude-opus-4-5-20251101-v1:0', 'anthropic.claude-haiku-4-5-20251001-v1:0', 'anthropic.claude-sonnet-5-5', 'global.anthropic.claude-opus-5', 'anthropic.claude-sonnet-5', 'us.anthropic.claude-sonnet-5-20260101-v1:0', 'anthropic.claude-haiku-5-5', 'global.anthropic.claude-sonnet-4-5-20250929-v1:0']) {
      assert.ok(JSON.stringify(make(id)._toBedrockPayload(history, { tools })).includes('cachePoint'), id);
    }
    for (const id of ['anthropic.claude-haiku-5', 'us.anthropic.claude-haiku-5-20260101-v1:0', 'anthropic.claude-sonnet-5-9', 'anthropic.claude-sonnet-4-20250514-v1:0', 'anthropic.claude-3-7-sonnet-20250219-v1:0', 'anthropic.claude-opus-4-1-20250805-v1:0', 'meta.llama3-70b-instruct-v1:0', 'arn:aws:bedrock:us-east-1:123456789012:application-inference-profile/abc']) {
      assert.equal(JSON.stringify(make(id)._toBedrockPayload(history, { tools })).includes('cachePoint'), false, id);
    }
  });
}
