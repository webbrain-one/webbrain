import assert from 'node:assert/strict';
import test from 'node:test';

import { decisionFetch } from '../src/firefox/src/agent/decision-config.js';
import { runFalGeneration } from '../src/firefox/src/agent/fal-media.js';
import { runMediaGeneration } from '../src/firefox/src/agent/generative-media.js';
import { OpenAICompatibleProvider } from '../src/firefox/src/providers/openai.js';
import { AnthropicOAuthProvider } from '../src/firefox/src/providers/anthropic.js';
import { fetchAIEndpoint, fetchProviderMetadata } from '../src/firefox/src/providers/ai-endpoint-fetch.js';
import { setSafariAIConsent, safariAIOrigins } from '../src/firefox/src/safari-ai-consent.js';

function extensionStorage() {
  const values = new Map();
  return {
    get length() { return values.size; },
    key: i => [...values.keys()][i],
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  };
}
const missingConsent = { code: 'SAFARI_AI_CONSENT_REQUIRED' };
const messages = [{ role: 'user', content: 'Private test page text' }];

test('Safari blocks AI data and credentials at the network boundary regardless of the caller', async () => {
  globalThis.location = { protocol: 'safari-web-extension:' };
  globalThis.localStorage = extensionStorage();
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    return Response.json({ choices: [{ message: { role: 'assistant', content: 'OK' } }] });
  };
  const endpoint = 'https://example.test/v1';
  const provider = new OpenAICompatibleProvider({ baseUrl: endpoint, apiKey: 'test-key', model: 'test' });
  const auxiliary = 'https://decision.example.test/v1/systemone';
  const oauthProvider = new AnthropicOAuthProvider({});
  await assert.rejects(provider.chat(messages), missingConsent);
  await assert.rejects(provider.chatStream(messages).next(), missingConsent);
  await assert.rejects(oauthProvider.chat(messages), missingConsent);
  await assert.rejects(decisionFetch(auxiliary, {
    method: 'POST', headers: { Authorization: 'Bearer test' }, body: JSON.stringify(messages),
  }), missingConsent);
  const media = { prompt: messages[0].content, config: { provider: 'fal', model: 'fal-ai/test', apiKey: 'test' } };
  await assert.rejects(runFalGeneration(media), missingConsent);
  await assert.rejects(runMediaGeneration(media), missingConsent);
  await assert.rejects(fetchProviderMetadata('http://localhost:11434/api/tags', { method: 'GET' }), missingConsent);
  assert.equal(safariAIOrigins().pending.includes('http://localhost:11434'), false, 'background discovery does not request a grant');
  assert.deepEqual(requests, []);

  setSafariAIConsent(endpoint, true);
  await provider.chat(messages);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, endpoint + '/chat/completions');
  assert.equal(requests[0].options.redirect, 'error');
  assert.match(requests[0].options.body, /Private test page text/);
  await assert.rejects(decisionFetch(auxiliary, { method: 'POST', body: 'private' }), missingConsent);
  setSafariAIConsent(endpoint, false);
  await assert.rejects(provider.chat(messages), missingConsent);
  delete globalThis.localStorage;
  await assert.rejects(fetchAIEndpoint(endpoint, { body: 'private', method: 'POST' }), missingConsent);
  assert.equal(requests.length, 1);
});

test('Firefox provider transport preserves its native fetch options', async () => {
  globalThis.location = { protocol: 'moz-extension:' };
  let received;
  globalThis.fetch = async (_url, options) => { received = options; return Response.json({}); };
  const options = { method: 'GET' };
  await fetchProviderMetadata('https://example.test/', options);
  assert.equal(received, options);
});
