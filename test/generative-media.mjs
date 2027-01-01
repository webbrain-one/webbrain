import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
const workflow = { '6': { class_type: 'CLIPTextEncode', inputs: { text: '{{prompt}}' } }, '9': { class_type: 'SaveImage', inputs: { images: ['6', 0] } } };

// The fields of a Studio Router catalog entry (GET /v1/models/{id}) WebBrain reads.
const studioRouterModel = type => ({
  id: `muse-${type}-2`, type,
  modes: [{ mode: type === 'image' ? 'text_to_image' : 'text', options: [
    { name: 'resolution', type: 'string', values: type === 'image' ? ['1k', '2k'] : ['720p'] },
    ...(type === 'video' ? [{ name: 'duration', type: 'integer', min: 4, max: 30, default: 5 }] : []),
    { name: 'aspect_ratio', type: 'string', values: ['16:9', '9:16', '1:1'] },
  ] }],
});

// The fields of loopling's model list (GET /v1/models) WebBrain reads, with one
// model (magi-2) and one resolution (happywan's 1080p) closed for the tests.
const looplingVideoModel = (id, resolutions, min, max, more = {}) => ({ id, type: 'video', available: true,
  availability: { resolutions: Object.fromEntries(resolutions.map(size => [size, true])) },
  constraints: { resolutions, aspect_ratios: ['16:9', '9:16', 'adaptive'], duration_seconds: { min, max } }, ...more });
const looplingModels = { object: 'list', data: [
  looplingVideoModel('happywan', ['480p', '720p', '1080p'], 2, 45, { availability: { resolutions: { '480p': true, '720p': true, '1080p': false } } }),
  looplingVideoModel('kling-4.5', ['480p', '1080p'], 3, 45),
  looplingVideoModel('magi-2', ['1080p'], 4, 30, { available: false }),
  { id: 'nano-banana-3', type: 'image', available: true, constraints: { sizes: ['1K', '2K'] } },
] };
const looplingId = { image: 'img_0b9f6c1e-5d3a-4c1b-9d57-2f1f4f0f7a10', video: 'vgen_7c1d9e52-3b8f-4a60-9e2d-5f0a1c6b8d34' };
const looplingError = (status, type, code, message, extra = {}) => json({ error: { type, code, message, request_id: 'req_1', ...extra } }, status);

for (const build of ['chrome', 'firefox']) {
  const media = await import(`../src/${build}/src/agent/generative-media.js`);
  const legacyMedia = await import(`../src/${build}/src/agent/fal-media.js`);
  const config = await import(`../src/${build}/src/agent/media-config.js`);
  const gate = await import(`../src/${build}/src/agent/permission-gate.js`);
  const journal = await import(`../src/${build}/src/run-ui-journal.js`);

  test(`${build}: generated assets survive the actual background broadcast and bounded replay`, async () => {
    const source = await readFile(`src/${build}/src/background.js`, 'utf8');
    const start = source.indexOf('function sendAgentUpdate(');
    // End at the function's own closing brace; top-level declarations may follow it.
    const sendSource = source.slice(start, source.indexOf('\n}\n', start) + 2);
    const runJournal = new journal.RunUiJournal();
    runJournal.begin(11, 'media-run');
    const delivered = [];
    const api = { runtime: { sendMessage: async message => { delivered.push(message); } } };
    const send = new Function('recordRunUiEvent', 'agent', 'chrome', 'browser', 'notifyPlanReview',
      'clearPlanReviewAttention', 'planReviewAttentionByTab', `return (${sendSource});`)(
      (...args) => runJournal.record(...args), { currentRunId: new Map() }, api, api,
      () => {}, () => {}, new Map(),
    );
    const results = [
      { success: true, provider: 'fal', model: 'fal-ai/flux/schnell', url: 'https://cdn.example/image.png' },
      { success: true, provider: 'comfyrouter', model: 'luma/ray-2', url: 'https://cdn.example/video.mp4' },
      { success: true, provider: 'comfyui', model: 'ComfyUI workflow', url: 'http://127.0.0.1:8188/view?filename=image.png&type=output' },
      { success: true, provider: 'openrouter', model: 'image-model', inlineMedia: true, mediaId: 'f0c21b19-32d0-44f4-93cd-1031c6bb9a4d', mimeType: 'image/png' },
    ];
    for (const result of results) send(11, 'media-run', 'tool_result', { name: 'generate_image', result });
    assert.deepEqual(delivered.map(message => message.data.result), results);
    const persisted = journal.compactRunUiSnapshotForPersist(runJournal.get(11), { tight: true });
    assert.ok(JSON.stringify(persisted).length < journal.RUN_UI_PERSIST_RETRY_BUDGET);
    assert.equal(persisted.discardedBeforeSeq, 0);
    const restored = new journal.RunUiJournal();
    restored.restore(11, structuredClone(persisted));
    assert.deepEqual(restored.get(11).events.map(event => event.data.result), results);
    assert.equal(journal.compactRunUiData('tool_result', { name: 'read_page', result: { success: true, url: 'https://secret.example', mediaId: 'private' } }).result.url, undefined);
  });

  test(`${build}: old fal settings and selected provider hosts remain correctly scoped`, () => {
    assert.equal(config.mediaProvider({ apiKey: 'k', model: 'fal-ai/flux/schnell' }), 'fal');
    assert.equal(config.isImageGenConfigured({ apiKey: 'k', model: 'fal-ai/flux/schnell' }), true);
    assert.equal(config.isImageGenConfigured({ provider: 'other', apiKey: 'k', model: 'x' }), false);
    for (const [provider, host] of [['fal', 'queue.fal.run'], ['openrouter', 'openrouter.ai'], ['comfyrouter', 'api.comfy.org'], ['yir', 'gateway.yir.ai'], ['atlascloud', 'api.atlascloud.ai'], ['studiorouter', 'api.studiorouter.com'], ['loopling', 'loopling.ai'], ['comfyui', '127.0.0.1']]) {
      assert.equal(gate.hostForCapability(gate.Capability.NETWORK, { _generativeMediaUrl: config.mediaPermissionUrl({ provider }) }, 'evil.example', 'generate_image'), host);
    }
    assert.equal(gate.hostForCapability(gate.Capability.NETWORK, { url: 'https://evil.example', provider: 'fal' }, 'example.com', 'generate_image'), '');
    for (const baseUrl of ['https://evil.example', 'http://localhost.evil.test:8188', 'http://user:pass@localhost:8188', 'http://localhost:8188?x=1', 'file:///tmp/x']) assert.throws(() => config.comfyBaseUrl(baseUrl));
    assert.equal(config.comfyBaseUrl('http://[::1]:8188/'), 'http://[::1]:8188');
    // The Fal provider's own server: any https host, or a loopback one over http.
    assert.equal(config.falBaseUrl({}), 'https://queue.fal.run');
    assert.equal(config.falBaseUrl({ baseUrl: 'http://127.0.0.1:8008/queue/' }), 'http://127.0.0.1:8008/queue');
    assert.equal(config.falBaseUrl({ baseUrl: 'https://fal.example.test:8443/queue' }), 'https://fal.example.test:8443/queue');
    assert.equal(config.isHostedFal({}), true);
    assert.equal(config.isHostedFal({ baseUrl: 'http://127.0.0.1:8008/queue' }), false);
    for (const baseUrl of ['http://fal.example.test/queue', 'https://user:pass@fal.example.test/queue', 'https://fal.example.test/queue?token=1', 'ftp://fal.example.test']) {
      assert.throws(() => config.falBaseUrl({ baseUrl }), /fal server URL/, baseUrl);
      assert.equal(config.isImageGenConfigured({ provider: 'fal', model: 'qwen/image-2.1/text-to-image', baseUrl }), false, baseUrl);
    }
    assert.equal(gate.hostForCapability(gate.Capability.NETWORK, { _generativeMediaUrl: config.mediaPermissionUrl({ provider: 'fal', baseUrl: 'http://127.0.0.1:8008/queue' }) }, 'evil.example', 'generate_image'), '127.0.0.1');
    assert.equal(gate.hostForCapability(gate.Capability.NETWORK, { _generativeMediaUrl: config.mediaPermissionUrl({ provider: 'fal', baseUrl: 'https://fal.example.test/queue' }) }, 'evil.example', 'generate_image'), 'fal.example.test');
    assert.equal(config.isImageGenConfigured({ provider: 'comfyui', workflow }), true);
    assert.throws(() => config.validateMediaConfig({ provider: 'comfyui', workflow: { nodes: [] } }), /API format/);
    assert.throws(() => config.validateMediaConfig({ provider: 'comfyui', workflow: { '6': { class_type: 'CLIPTextEncode', inputs: { text: 'fixed' } } } }), /positive prompt/);
  });

  test(`${build}: the Fal provider also runs on your own fal-style server`, async () => {
    const base = 'http://127.0.0.1:8008/queue';
    const imageModel = 'qwen/image-2.1/text-to-image';
    const videoModel = 'wan/v2.2/text-to-video';
    // One document, every route: the image endpoint is listed first, so the
    // video request must read its own operation and not this one.
    const openapi = { openapi: '3.0.4',
      paths: {
        '/queue/qwen/image-2.1/text-to-image': { post: { requestBody: { content: {
          'application/json': { schema: { $ref: '#/components/schemas/ImageInput' } } } } } },
        '/queue/wan/v2.2/text-to-video': { post: { requestBody: { content: {
          'application/json': { schema: { $ref: '#/components/schemas/VideoInput' } } } } } },
      },
      components: { schemas: {
        ImageInput: { type: 'object', properties: { prompt: { type: 'string' }, resolution: { type: 'string', enum: ['768P'] } } },
        VideoInput: { type: 'object', properties: {
          prompt: { type: 'string' }, duration: { type: 'integer', enum: [5, 10] }, resolution: { type: 'string', enum: ['480P', '768P'] },
        } },
      } } };
    assert.equal(config.validateMediaConfig({ provider: 'fal', baseUrl: base, model: imageModel }), 'fal', 'a server of your own needs no key');
    assert.throws(() => config.validateMediaConfig({ provider: 'fal', model: imageModel }), /API Key is required/, 'fal.ai still does');
    const calls = []; const bodies = [];
    const fetchImpl = async (url, init = {}) => {
      calls.push([init.method || 'GET', url]);
      assert.equal(init.credentials, 'omit'); assert.equal(init.redirect, 'error');
      assert.equal(init.headers?.Authorization, undefined, 'a server without a key gets no Authorization header');
      if (url === 'http://127.0.0.1:8008/openapi.json') return json(openapi);
      if (init.method === 'POST') {
        bodies.push(JSON.parse(init.body));
        const job = `${url}/requests/one`;
        return json({ request_id: 'one', status_url: `${job}/status`, response_url: job, cancel_url: `${job}/cancel` });
      }
      if (url.endsWith('/status')) return json({ status: 'COMPLETED' });
      return json({ images: [{ url: 'http://127.0.0.1:8008/files/one.png' }] });
    };
    const run = (settings, extra = {}) => media.runMediaGeneration({ prompt: 'a red apple', config: { provider: 'fal', baseUrl: base, model: imageModel, videoModel, ...settings }, pollIntervalMs: 1, fetchImpl, ...extra });
    assert.equal((await run()).url, 'http://127.0.0.1:8008/files/one.png');
    assert.deepEqual(calls[0], ['POST', `http://127.0.0.1:8008/queue/${imageModel}`], 'the queue base is where requests go');
    // Its own OpenAPI document supplies the clip lengths and the resolution
    // spelling; fal.ai's catalog is never read for it.
    await run({ videoResolution: '480p' }, { media: 'video', video: { estimated_duration: 4 } });
    assert.deepEqual(bodies[1], { prompt: 'a red apple', duration: 5, resolution: '480P' });
    assert.ok(calls.some(([, url]) => url === 'http://127.0.0.1:8008/openapi.json'), 'the server publishes its own schema');
    assert.ok(!calls.some(([, url]) => url.includes('fal.ai')), 'no fal.ai catalog for a server of your own');
    // A route the server does not publish constrains nothing.
    await run({ videoModel: 'unlisted/v1/text-to-video' }, { media: 'video', video: { duration: 7 } });
    assert.deepEqual(bodies[2], { prompt: 'a red apple', duration: 7 });
    // A server with no default model says which setting to fill.
    await assert.rejects(media.runMediaGeneration({ prompt: 'x', config: { provider: 'fal', baseUrl: base }, pollIntervalMs: 1, fetchImpl: async () => json({}) }), /no default model/);
    // A queued response may only point back at the configured server.
    await assert.rejects(media.runMediaGeneration({ prompt: 'x', config: { provider: 'fal', baseUrl: base, model: imageModel }, pollIntervalMs: 1,
      fetchImpl: async (url, init) => init.method === 'POST'
        ? json({ request_id: 'two', status_url: 'https://evil.example/status', response_url: `http://127.0.0.1:8008/queue/${imageModel}/requests/two` })
        : json({ status: 'COMPLETED' }) }), /missing trusted status_url\/response_url/);
    await assert.rejects(media.runMediaGeneration({ prompt: 'x', config: { provider: 'fal', baseUrl: base, model: imageModel }, pollIntervalMs: 1,
      fetchImpl: async (url, init) => init.method === 'POST'
        ? json({ request_id: 'three', status_url: `http://127.0.0.1:8008/queue/${imageModel}/requests/three/status`, response_url: `http://127.0.0.1:8008/queue/${imageModel}/requests/three` })
        : url.endsWith('/status') ? json({ status: 'COMPLETED' }) : json({ images: [{ url: 'http://evil.example/one.png' }] }) }), /no media URL/);
  });

  test(`${build}: image and video model settings may be left empty, and are checked when filled`, () => {
    for (const settings of [
      { provider: 'openrouter', apiKey: 'k' }, { provider: 'fal', apiKey: 'k', model: '', videoModel: '' },
      { provider: 'comfyrouter', apiKey: 'k', videoModel: 'luma/ray-2', videoParameters: '{"duration":"5s"}' },
      { provider: 'comfyui', videoWorkflow: workflow },
    ]) assert.equal(config.isImageGenConfigured(settings), true, JSON.stringify(settings));
    for (const [settings, error] of [
      [{ provider: 'openrouter', model: 'image-model' }, /API Key is required/],
      [{ provider: 'fal', apiKey: 'k', videoModel: '../escape' }, /video model ID is not valid/],
      [{ provider: 'comfyrouter', apiKey: 'k', videoModel: 'single' }, /provider\/model/],
      [{ provider: 'comfyrouter', apiKey: 'k', videoParameters: '{' }, /Video model input must be valid JSON/],
      [{ provider: 'comfyui' }, /ComfyUI workflow must be a JSON object/],
      [{ provider: 'comfyui', workflow, videoWorkflow: { '1': { class_type: 'CLIPTextEncode', inputs: { text: 'fixed' } } } }, /video workflow with \{\{prompt\}\}/],
    ]) assert.throws(() => config.validateMediaConfig(settings), error, JSON.stringify(settings));
  });

  test(`${build}: the fal.ai video resolution is 480p unless 720p is saved`, () => {
    assert.deepEqual(['', '480p', '720p', '720P', ' 720p ', '1080p', 720, null, undefined].map(videoResolution => config.falVideoResolution({ videoResolution })),
      ['480p', '480p', '720p', '720p', '720p', '480p', '480p', '480p', '480p']);
    assert.equal(config.falVideoResolution(undefined), '480p');
    // An imported or hand-edited value that is not offered falls back; it does not disable media generation.
    assert.equal(config.isImageGenConfigured({ provider: 'fal', apiKey: 'k', videoResolution: '1080p' }), true);
  });

  test(`${build}: each request uses the image or the video model, or the provider's default`, async () => {
    // The first submission shows which model (or workflow) a request uses. It
    // fails, so nothing is generated.
    const submission = async (settings, kind) => {
      let seen = null;
      await assert.rejects(media.runMediaGeneration({ prompt: 'red apple', media: kind, config: settings, pollIntervalMs: 1, fetchImpl: async (url, init = {}) => {
        if (url.endsWith('/images/models')) return json({ data: [{ id: 'google/gemini-2.5-flash-image' }, { id: 'image-model' }] });
        if (url.endsWith('/videos/models')) return json({ data: [{ id: 'x-ai/grok-imagine-video-1.5-lite' }, { id: 'video-model' }] });
        assert.equal(init.method, 'POST', url);
        seen = { url, body: JSON.parse(init.body) };
        return json({ error: 'not generated in this test' }, 500);
      } }), /HTTP 500/);
      return seen;
    };
    const fal = { provider: 'fal', apiKey: 'k', model: 'fal-ai/flux/dev' };
    assert.equal((await submission(fal, 'image')).url, 'https://queue.fal.run/fal-ai/flux/dev');
    assert.equal((await submission(fal, null)).url, 'https://queue.fal.run/fal-ai/flux/dev', 'a call that does not say gets an image');
    assert.equal((await submission(fal, 'video')).url, 'https://queue.fal.run/xai/grok-imagine-video/v1.5/lite/text-to-video');
    assert.equal((await submission({ provider: 'fal', apiKey: 'k' }, 'image')).url, 'https://queue.fal.run/fal-ai/flux/schnell');
    assert.equal((await submission({ ...fal, videoModel: 'fal-ai/veo3/fast' }, 'video')).url, 'https://queue.fal.run/fal-ai/veo3/fast');

    // Atlas Cloud: images and videos have their own endpoints, and the model ID is in the body.
    const atlas = { provider: 'atlascloud', apiKey: 'k', model: 'black-forest-labs/flux-3/text-to-image' };
    assert.deepEqual(await submission(atlas, 'image'), { url: 'https://api.atlascloud.ai/api/v1/model/generateImage', body: { model: 'black-forest-labs/flux-3/text-to-image', prompt: 'red apple' } });
    assert.deepEqual(await submission({ provider: 'atlascloud', apiKey: 'k' }, 'video'), { url: 'https://api.atlascloud.ai/api/v1/model/generateVideo', body: { model: 'xai/grok-imagine-video-v1.5-lite/text-to-video', prompt: 'red apple' } });

    // Comfy Router: each model with its own input.
    const comfy = { provider: 'comfyrouter', apiKey: 'k', model: 'bfl/flux-2-pro', parameters: { steps: 20, prompt: '{{prompt}}' } };
    assert.deepEqual(await submission(comfy, 'image'), { url: 'https://api.comfy.org/v2/models/bfl/flux-2-pro/requests', body: { steps: 20, prompt: 'red apple' } });
    assert.deepEqual(await submission(comfy, 'video'), { url: 'https://api.comfy.org/v2/models/xai/grok-imagine-video-1.5-lite/requests', body: { prompt: 'red apple' } });
    assert.deepEqual(await submission({ ...comfy, videoModel: 'luma/ray-2', videoParameters: '{"duration":"5s"}' }, 'video'),
      { url: 'https://api.comfy.org/v2/models/luma/ray-2/requests', body: { duration: '5s', prompt: 'red apple' } });

    // ComfyUI: each kind's workflow, or the only one saved.
    const videoWorkflow = { '3': { class_type: 'TextEncode', inputs: { text: 'video of {{prompt}}' } }, '8': { class_type: 'SaveVideo', inputs: {} } };
    const textOf = seen => Object.values(seen.body.prompt).map(node => node.inputs.text).filter(Boolean);
    assert.deepEqual(textOf(await submission({ provider: 'comfyui', workflow, videoWorkflow }, 'video')), ['video of red apple']);
    assert.deepEqual(textOf(await submission({ provider: 'comfyui', workflow, videoWorkflow }, 'image')), ['red apple']);
    assert.deepEqual(textOf(await submission({ provider: 'comfyui', workflow }, 'video')), ['red apple']);
    assert.deepEqual(textOf(await submission({ provider: 'comfyui', videoWorkflow }, 'image')), ['video of red apple']);

    // OpenRouter: an empty model is the default; a saved video model makes videos.
    const openrouter = { provider: 'openrouter', apiKey: 'k' };
    assert.deepEqual(await submission(openrouter, null), { url: 'https://openrouter.ai/api/v1/images', body: { model: 'google/gemini-2.5-flash-image', prompt: 'red apple' } });
    assert.equal((await submission({ ...openrouter, model: 'image-model' }, 'video')).body.model, 'x-ai/grok-imagine-video-1.5-lite');
    assert.equal((await submission({ ...openrouter, model: 'image-model', videoModel: 'video-model' }, 'video')).body.model, 'video-model');
    // A video model saved as the only model, before there were two: a call that
    // does not say gets a video from it; an image request gets the default.
    assert.deepEqual(await submission({ ...openrouter, model: 'video-model' }, null), { url: 'https://openrouter.ai/api/v1/videos', body: { model: 'video-model', prompt: 'red apple' } });
    assert.equal((await submission({ ...openrouter, model: 'video-model' }, 'video')).body.model, 'video-model');
    assert.deepEqual(await submission({ ...openrouter, model: 'video-model' }, 'image'), { url: 'https://openrouter.ai/api/v1/images', body: { model: 'google/gemini-2.5-flash-image', prompt: 'red apple' } });
    // A saved video model takes over from the only model.
    assert.equal((await submission({ ...openrouter, model: 'image-model', videoModel: 'video-model' }, null)).body.model, 'image-model');
    await assert.rejects(media.runMediaGeneration({ prompt: 'x', media: 'audio', config: openrouter, fetchImpl: async url => assert.fail(url) }), /media must be "image" or "video"/);
  });

  test(`${build}: a video model's lengths, ratios and resolutions are read from its published schema`, () => {
    // Shaped like the OpenAPI documents fal.ai and Comfy Router publish per model.
    const fal = (input, extra = {}) => ({
      openapi: '3.0.4',
      paths: {
        '/fal-ai/model/requests/{request_id}/status': { get: {} },
        '/fal-ai/model': { post: { requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/ModelInput' } } } } } },
      },
      components: { schemas: { ModelInput: { type: 'object', required: ['prompt'], properties: { prompt: { type: 'string' }, ...input } }, ...extra } },
    });
    const caps = openapi => {
      const entry = media.videoInputCapabilities(openapi);
      return entry && { ...entry, encodeDuration: undefined, encoded: entry.supported_durations?.map(seconds => entry.encodeDuration(seconds)) };
    };
    const lengths = duration => {
      const entry = caps(fal({ duration }));
      return [entry.supported_durations, entry.encoded];
    };
    const seconds = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
    // A range of whole seconds, sent as numbers (fal.ai's Grok Imagine).
    assert.deepEqual(caps(fal({
      duration: { type: 'integer', minimum: 1, maximum: 15, default: 6 },
      aspect_ratio: { type: 'string', enum: ['16:9', '4:3', '1:1', '9:16'] },
      resolution: { type: 'string', enum: ['480p', '720p', '1080p'] },
    })), {
      inputs: ['prompt', 'duration', 'aspect_ratio', 'resolution'], encodeDuration: undefined,
      supported_durations: seconds(1, 15), encoded: seconds(1, 15),
      supported_aspect_ratios: ['16:9', '4:3', '1:1', '9:16'], supported_resolutions: ['480p', '720p', '1080p'],
    });
    // A fractional range covers its whole seconds (MiniMax H3 Max).
    assert.deepEqual(lengths({ type: 'number', minimum: 0.92, maximum: 6 }), [seconds(1, 6), seconds(1, 6)]);
    // Listed lengths are sent as listed: "8s" (Veo), "10" (Hailuo 02), 10 (LTX).
    assert.deepEqual(lengths({ type: 'string', enum: ['4s', '6s', '8s'] }), [[4, 6, 8], ['4s', '6s', '8s']]);
    assert.deepEqual(lengths({ type: 'string', enum: ['6', '10'], default: '6' }), [[6, 10], ['6', '10']]);
    assert.deepEqual(lengths({ type: 'integer', enum: [6, 8, 10] }), [[6, 8, 10], [6, 8, 10]]);
    // "auto" is not a length; the range or the other listed values are (FLUX.3, Seedance).
    assert.deepEqual(lengths({ enum: ['auto', 5, 6, 7] }), [[5, 6, 7], [5, 6, 7]]);
    assert.deepEqual(lengths({ oneOf: [{ type: 'integer', minimum: 4, maximum: 6 }, { type: 'string', enum: ['auto'] }] }), [[4, 5, 6], [4, 5, 6]]);
    assert.deepEqual(lengths({ anyOf: [{ enum: [-1] }, { minimum: 2, maximum: 4 }] }), [[2, 3, 4], [2, 3, 4]]);
    assert.deepEqual(lengths({ anyOf: [{ type: 'integer', minimum: 2, maximum: 3 }, { type: 'null' }] }), [[2, 3], [2, 3]]);
    // Exclusive bounds and steps.
    assert.deepEqual(lengths({ type: 'integer', exclusiveMinimum: 2, exclusiveMaximum: 6 }), [[3, 4, 5], [3, 4, 5]]);
    assert.deepEqual(lengths({ type: 'number', minimum: 2, exclusiveMinimum: true, maximum: 6, exclusiveMaximum: true }), [[3, 4, 5], [3, 4, 5]]);
    assert.deepEqual(lengths({ type: 'integer', minimum: 5, maximum: 15, multipleOf: 5 }), [[5, 10, 15], [5, 10, 15]]);
    // Lengths start at 1 s.
    assert.deepEqual(lengths({ type: 'integer', maximum: 3 }), [[1, 2, 3], [1, 2, 3]]);
    assert.deepEqual(lengths({ type: 'number', minimum: 0, maximum: 2 }), [[1, 2], [1, 2]]);
    // A listed set is the set, whatever bounds it also states; a range is read up to an hour.
    assert.deepEqual(lengths({ type: 'integer', enum: [6, 8, 10], minimum: 6, maximum: 10 }), [[6, 8, 10], [6, 8, 10]]);
    assert.deepEqual(lengths({ type: 'integer', minimum: 1, maximum: 1e9 })[0].slice(-2), [3599, 3600]);
    // Without an upper bound, or as text, a length is unknown.
    assert.deepEqual(lengths({ type: 'integer', minimum: 1 }), [undefined, undefined]);
    assert.deepEqual(lengths({ type: 'string', maximum: 10 }), [undefined, undefined]);
    // An enum lists the values in their own case and type ("768P").
    assert.deepEqual(caps(fal({ resolution: { type: 'string', enum: ['480P', '768P', null] } })).supported_resolutions, ['480P', '768P']);
    // Comfy Router: the body schema inline, choices behind $ref and anyOf (Luma).
    const comfy = (schema, schemas = {}) => ({
      openapi: '3.0.2',
      paths: { '/v2/models/provider/model': { post: { requestBody: { content: { 'application/json': { schema } } } } } },
      components: { schemas },
    });
    const luma = caps(comfy({
      required: ['prompt', 'duration'],
      properties: { prompt: { type: 'string' }, duration: { $ref: '#/components/schemas/Duration' }, aspect_ratio: { allOf: [{ $ref: '#/components/schemas/Ratio' }], nullable: true }, resolution: { type: 'string' } },
    }, { Duration: { anyOf: [{ type: 'string', enum: ['5s', '9s'] }, { type: 'string' }] }, Ratio: { type: 'string', enum: ['16:9', '9:16'] } }));
    assert.deepEqual([luma.supported_durations, luma.encoded, luma.supported_aspect_ratios, luma.supported_resolutions], [[5, 9], ['5s', '9s'], ['16:9', '9:16'], undefined]);
    // The generation's body is the one that takes the prompt.
    const upload = caps({
      ...comfy({ properties: { prompt: { type: 'string' }, duration: { enum: ['5s'] } } }),
      paths: {
        '/storage/upload': { post: { requestBody: { content: { 'application/json': { schema: { properties: { file_name: { type: 'string' }, duration: { enum: [30] } } } } } } } },
        '/v2/models/provider/model': { post: { requestBody: { content: { 'application/json': { schema: { properties: { prompt: { type: 'string' }, duration: { enum: ['5s'] } } } } } } } },
      },
    });
    assert.deepEqual([upload.inputs, upload.encoded], [['prompt', 'duration'], ['5s']]);
    // A body that takes its prompt inside another field, or is made of parts.
    const content = caps(comfy({ properties: { content: { type: 'array' }, duration: { type: 'integer', minimum: 4, maximum: 6 }, ratio: { enum: ['16:9'] } } }));
    assert.deepEqual([content.inputs, content.supported_durations], [['content', 'duration', 'ratio'], [4, 5, 6]]);
    // allOf parts must all hold: a part narrows the base's range or values.
    const narrowed = caps(comfy({ allOf: [{ $ref: '#/components/schemas/Base' }, { properties: { duration: { minimum: 5, maximum: 10 } } }] },
      { Base: { properties: { prompt: { type: 'string' }, duration: { type: 'integer', minimum: 1, maximum: 15 } } } }));
    assert.deepEqual([narrowed.inputs, narrowed.supported_durations], [['prompt', 'duration'], seconds(5, 10)]);
    assert.deepEqual(lengths({ allOf: [{ type: 'integer', minimum: 1, maximum: 15 }, { minimum: 5, maximum: 10 }] }), [seconds(5, 10), seconds(5, 10)]);
    assert.deepEqual(lengths({ allOf: [{ enum: ['5', '10', '15'] }, { enum: ['10', '15', '20'] }] }), [[10, 15], ['10', '15']]);
    assert.deepEqual(lengths({ allOf: [{ enum: [5, 10] }, { const: 10 }] }), [[10], [10]]);
    assert.deepEqual(lengths({ type: 'integer', minimum: 1, maximum: 15, anyOf: [{ maximum: 3 }, { enum: [10, 20] }] }), [[1, 2, 3, 10], [1, 2, 3, 10]]);
    // anyOf or oneOf variants of a body: a length any of them takes.
    const variants = caps(comfy({ oneOf: [{ properties: { prompt: { type: 'string' }, duration: { enum: [5] } } }, { properties: { prompt: { type: 'string' }, duration: { enum: [10] } } }] }));
    assert.deepEqual([variants.inputs, variants.supported_durations, variants.encoded], [['prompt', 'duration'], [5, 10], [5, 10]]);
    // Nothing to read: an open body, no paths, an error instead of a document.
    assert.equal(media.videoInputCapabilities(comfy({ type: 'object', additionalProperties: true })), null);
    assert.equal(media.videoInputCapabilities({ openapi: '3.0.4', paths: {} }), null);
    assert.equal(media.videoInputCapabilities({ error: { code: 'expansion_failed' } }), null);
    assert.equal(media.videoInputCapabilities(null), null);
  });

  test(`${build}: unbounded video duration schemas preserve valid defaults and input types`, () => {
    const entryFor = duration => media.videoInputCapabilities({
      openapi: '3.0.4', paths: { '/model': { post: { requestBody: { content: { 'application/json': { schema: {
        type: 'object', properties: { prompt: { type: 'string' }, duration },
      } } } } } } },
    });
    for (const [duration, expected, encoded] of [
      [{ type: 'integer', default: 5 }, 5, 5],
      [{ type: 'number', default: 6 }, 6, 6],
      [{ type: 'string', default: '5s' }, 5, '5s'],
      [{ type: 'string', default: '6.0' }, 6, '6.0'],
      [{ allOf: [{ type: 'integer', default: 6 }, { minimum: 5, multipleOf: 2 }] }, 6, 6],
    ]) {
      const entry = entryFor(duration);
      assert.equal(entry.supported_durations, undefined);
      assert.equal(entry.default_duration, expected);
      assert.equal(entry.encodeDuration(expected), encoded);
    }
    for (const duration of [
      { type: 'integer', default: 0 }, { type: 'number', default: -5 }, { type: 'number', default: 5.5 },
      { type: 'integer', default: '5' }, { type: 'string', default: 5 }, { type: 'string', default: 'auto' },
      { type: 'integer', default: 5, minimum: 6 }, { type: 'integer', default: 5, multipleOf: 2 },
      { type: 'integer', default: Number.MAX_SAFE_INTEGER + 1 },
    ]) assert.equal(entryFor(duration).default_duration, undefined, JSON.stringify(duration));
    assert.equal(entryFor({ type: 'string' }).encodeDuration(8), '8');
    assert.equal(entryFor({ type: ['string', 'null'] }).encodeDuration(8), '8');
    assert.equal(entryFor({ anyOf: [{ type: 'string' }, { type: 'null' }] }).encodeDuration(8), '8');
    assert.equal(entryFor({ type: 'integer' }).encodeDuration(8), 8);
    assert.equal(entryFor({ anyOf: [{ type: 'string' }, { type: 'number' }] }).encodeDuration(8), 8);
    assert.equal(entryFor({ type: 'string', default: '5s' }).encodeDuration(8), '8', 'no units are invented');
    const bounded = entryFor({ type: 'integer', minimum: 5, maximum: 6, default: 5 });
    assert.deepEqual(bounded.supported_durations, [5, 6]);
    assert.equal(bounded.default_duration, undefined, 'bounded durations remain authoritative');
  });

  test(`${build}: OpenRouter Image API returns inline media without a chat request`, async () => {
    const calls = [];
    const result = await media.runMediaGeneration({ prompt: 'red apple', config: { provider: 'openrouter', apiKey: 'or-key', model: 'google/gemini-2.5-flash-image' }, fetchImpl: async (url, init) => {
      calls.push(url); assert.equal(init.headers.Authorization, 'Bearer or-key');
      assert.equal(init.redirect, 'error');
      if (url.endsWith('/images/models')) return json({ data: [{ id: 'google/gemini-2.5-flash-image' }] });
      assert.deepEqual(JSON.parse(init.body), { model: 'google/gemini-2.5-flash-image', prompt: 'red apple' });
      return json({ data: [{ b64_json: 'YWJj', media_type: 'image/webp' }] });
    } });
    assert.deepEqual(calls, ['https://openrouter.ai/api/v1/images/models', 'https://openrouter.ai/api/v1/images']);
    assert.equal(result.url, 'data:image/webp;base64,YWJj');
    assert.equal(media.extractMediaUrl({ data: [{ b64_json: 'YWJj', media_type: 'image/svg+xml' }] }), '');
    assert.equal(media.extractMediaUrl({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'YWJj' } }] } }] }), 'data:image/png;base64,YWJj');
    assert.equal(media.extractMediaUrl({ status_url: 'https://api.example/status' }), '');
    assert.equal(media.safeMediaUrl('javascript:alert(1)'), '');
    assert.equal(media.safeMediaUrl('https://key@evil.example/x'), '');
  });

  test(`${build}: legacy media entry points bind statically to the provider implementation`, () => {
    assert.equal(legacyMedia.testImageGenProvider, media.testImageGenProvider);
    assert.equal(legacyMedia.generateImage, media.generateImage);
  });

  test(`${build}: OpenRouter Hailuo video polls and downloads through authenticated trusted paths`, async () => {
    const calls = [];
    const responses = [
      json({ data: [] }), json({ data: [{ id: 'minimax/hailuo-3-max' }] }),
      json({ id: 'job-1', status: 'pending', polling_url: 'https://evil.example/status' }, 202),
      json({ status: 'pending' }), json({ status: 'in_progress' }),
      json({ status: 'completed', unsigned_urls: ['https://evil.example/content'] }),
      new Response('abc', { headers: { 'Content-Type': 'video/mp4' } }),
    ];
    const result = await media.runMediaGeneration({ prompt: 'a moving red apple', config: { provider: 'openrouter', apiKey: 'or-key', model: 'minimax/hailuo-3-max' }, pollIntervalMs: 1, fetchImpl: async (url, init) => {
      calls.push(url);
      assert.equal(init.headers.Authorization, 'Bearer or-key');
      assert.equal(init.redirect, 'error'); assert.equal(init.credentials, 'omit');
      if (init.method === 'POST') assert.deepEqual(JSON.parse(init.body), { model: 'minimax/hailuo-3-max', prompt: 'a moving red apple' });
      return responses.shift();
    } });
    assert.deepEqual(result, { url: 'data:video/mp4;base64,YWJj', model: 'minimax/hailuo-3-max' });
    assert.deepEqual(calls, [
      'https://openrouter.ai/api/v1/images/models', 'https://openrouter.ai/api/v1/videos/models', 'https://openrouter.ai/api/v1/videos',
      ...Array(3).fill('https://openrouter.ai/api/v1/videos/job-1'), 'https://openrouter.ai/api/v1/videos/job-1/content?index=0',
    ]);
  });

  test(`${build}: OpenRouter completed video downloads even without unsigned URLs`, async () => {
    const responses = [json({ data: [] }), json({ data: [{ id: 'video-model' }] }), json({ id: 'job-1' }, 202), json({ status: 'completed' }), new Response('abc', { headers: { 'Content-Type': 'video/mp4' } })];
    const result = await media.runMediaGeneration({ prompt: 'apple', config: { provider: 'openrouter', apiKey: 'k', model: 'video-model' }, pollIntervalMs: 1, fetchImpl: async () => responses.shift() });
    assert.equal(result.url, 'data:video/mp4;base64,YWJj');
  });

  test(`${build}: OpenRouter rejects invalid jobs and terminal failures without downloading media`, async () => {
    for (const [submit, status, expected] of [
      [{ id: '../another-job' }, null, /invalid video job ID/],
      [{ id: 'job-1' }, { status: 'failed', error: 'Content policy violation' }, /Content policy violation/],
      [{ id: 'job-1' }, { status: 'failed' }, /failed/],
      [{ id: 'job-1' }, { status: 'cancelled' }, /cancelled/],
      [{ id: 'job-1' }, { status: 'expired' }, /expired/],
      [{ id: 'job-1' }, {}, /unknown status/],
    ]) {
      const calls = [];
      const responses = [json({ data: [] }), json({ data: [{ id: 'video-model' }] }), json(submit, 202), json(status)];
      await assert.rejects(media.runMediaGeneration({ prompt: 'apple', config: { provider: 'openrouter', apiKey: 'k', model: 'video-model' }, pollIntervalMs: 1, fetchImpl: async url => { calls.push(url); return responses.shift(); } }), expected);
      assert.ok(!calls.some(url => url.includes('/content')));
      assert.equal(calls.length, status ? 4 : 3);
    }
  });

  test(`${build}: OpenRouter rejects non-media models before paid submission`, async () => {
    const calls = [];
    await assert.rejects(media.runMediaGeneration({ prompt: 'apple', config: { provider: 'openrouter', apiKey: 'k', model: 'text-only' }, fetchImpl: async (url, init) => {
      calls.push(url); assert.equal(init.method, undefined); return json({ data: [] });
    } }), /image or video generation catalog/);
    assert.equal(calls.length, 2);
  });

  test(`${build}: OpenRouter video cancellation stops polling and aborts in-flight downloads`, async () => {
    for (const phase of ['poll', 'download']) {
      const controller = new AbortController();
      const calls = [];
      const responses = [json({ data: [] }), json({ data: [{ id: 'video-model' }] }), json({ id: 'job-1' }, 202)];
      await assert.rejects(media.runMediaGeneration({ prompt: 'apple', config: { provider: 'openrouter', apiKey: 'k', model: 'video-model' }, signal: controller.signal, pollIntervalMs: 1, fetchImpl: async (url, init) => {
        calls.push(url);
        if (responses.length) return responses.shift();
        if (phase === 'download' && !url.includes('/content')) return json({ status: 'completed' });
        return new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true });
          controller.abort(new Error('Stopped video generation.'));
        });
      } }), /Stopped video generation/);
      assert.equal(calls.length, phase === 'poll' ? 4 : 5);
    }
  });

  test(`${build}: Comfy Router binds native inputs and polls trusted job paths`, async () => {
    const calls = [];
    const result = await media.runMediaGeneration({ prompt: 'an apple "quoted"', config: { provider: 'comfyrouter', apiKey: 'comfyui-key', model: 'bfl/flux-2-pro', parameters: JSON.stringify({ content: [{ text: '{{prompt}}', type: 'text' }], steps: 20 }) }, pollIntervalMs: 1, fetchImpl: async (url, init) => {
      calls.push(url); assert.equal(init.headers['X-API-Key'], 'comfyui-key');
      if (calls.length === 1) {
        assert.match(init.headers['Idempotency-Key'], /^[\da-f-]{36}$/);
        assert.deepEqual(JSON.parse(init.body), { content: [{ text: 'an apple "quoted"', type: 'text' }], steps: 20 });
        return json({ request_id: 'job-1', status_url: 'https://evil.example/status', response_url: 'https://evil.example/result', cancel_url: 'https://evil.example/cancel' }, 201);
      }
      if (calls.length === 2) return json({ status: 'COMPLETED' });
      return json({ result: { sample: 'https://cdn.example/apple.png' } });
    } });
    assert.equal(result.url, 'https://cdn.example/apple.png');
    assert.deepEqual(calls, ['https://api.comfy.org/v2/models/bfl/flux-2-pro/requests', 'https://api.comfy.org/v2/models/bfl/flux-2-pro/requests/job-1/status', 'https://api.comfy.org/v2/models/bfl/flux-2-pro/requests/job-1']);
  });

  test(`${build}: Yir quotes and submits once, retrying only the job read`, async () => {
    const config = { provider: 'yir', apiKey: 'test' };
    for (const kind of ['image', 'video']) {
      const calls = [];
      const url = 'https://cdn.example/cup.jpg';
      const replies = [
        json({ primary: { amount: '0.005', kind: 'fixed' }, supply: { available: true, issues: [] } }),
        json({ id: 'job-1', status: 'queued', error: null }), json({}, 503),
        json({ status: 'delivering' }),
        json({ id: 'job-1', status: 'succeeded', error: null, result: { availability: 'available',
          files: [{ url, media_type: kind === 'image' ? 'image/png' : 'video/mp4' }] } }),
      ];
      const result = await media.runMediaGeneration({ config, prompt: 'cup', media: kind, pollIntervalMs: 1,
        video: kind === 'video' ? { duration: 4 } : null, fetchImpl: async (path, init) => {
          assert.equal(init.redirect, 'error');
          assert.equal(init.credentials, 'omit');
          assert.equal(init.headers.Authorization, 'Bearer test');
          calls.push({ path, init });
          return replies.shift();
        } });
      assert.equal(result.url, url);
      assert.deepEqual(calls.map(c => c.path), [kind + 's/quotes', kind + 's/generations', 'jobs/job-1', 'jobs/job-1', 'jobs/job-1'].map(p => 'https://gateway.yir.ai/v1/' + p));
      const body = { model: result.model, input: { type: 'text', prompt: 'cup' }, parameters: kind === 'video' ? { duration: 4 } : {} };
      assert.deepEqual(JSON.parse(calls[0].init.body), body);
      assert.deepEqual(JSON.parse(calls[1].init.body), { ...body, max_cost: '0.005' });
      assert.ok(calls[1].init.headers['Idempotency-Key']);
    }
  });

  test(`${build}: Yir plans all 1080p scenes in eight-second clips before spending`, async () => {
    const run = video => media.runMediaGeneration({ config: { provider: 'yir', apiKey: 'test' },
      prompt: 'cup', video: { resolution: '1080P', ...video }, fetchImpl: async () => assert.fail('unexpected quote') });
    await assert.rejects(run({ duration: 4 }), /Supported: 8 s/);
    const scenes = Array.from({ length: 16 }, (_, i) => ({ prompt: 'cup ' + i, duration: i % 2 ? 4 : 8 }));
    await assert.rejects(run({ scenes, estimated_duration: 96 }), /128 s/);
  });

  test(`${build}: Yir refuses unavailable quotes and unsafe results`, async () => {
    const run = replies => media.runMediaGeneration({ config: { provider: 'yir', apiKey: 'test' }, prompt: 'cup',
      pollIntervalMs: 1, fetchImpl: async () => json(replies.shift()) });
    await assert.rejects(run([{ supply: { available: false } }]), /cannot quote/);
    const submitted = [{ primary: { amount: '0.005' }, supply: { available: true } }, { id: 'job-1' }];
    await assert.rejects(run([...submitted, { status: 'failed', error: { code: 'rejected' } }]), /rejected/);
    await assert.rejects(run([...submitted, { status: 'succeeded', result: { availability: 'available',
      files: [{ url: 'http://localhost/x', media_type: 'image/png' }] } }]), /no available/);
  });

  // Answers catalog reads itself; `reply` answers the authenticated requests.
  const studioRouter = (reply, calls = []) => ({ calls, fetchImpl: async (url, init = {}) => {
    const path = url.replace('https://api.studiorouter.com/v1/', '');
    assert.equal(init.credentials, 'omit');
    if (path.startsWith('models/')) {
      assert.equal(init.headers.Authorization, undefined, 'the public catalog is read without the key');
      return json(studioRouterModel(path.includes('video') ? 'video' : 'image'));
    }
    if (url.startsWith('https://cdn.example/')) { assert.equal(init.headers, undefined, 'no key is sent with a download'); return new Response('', { status: 404 }); }
    assert.equal(init.redirect, 'error');
    assert.equal(init.headers.Authorization, 'Bearer test');
    calls.push({ path, key: init.headers['Idempotency-Key'], body: init.body && JSON.parse(init.body) });
    return reply(calls.length, path);
  } });
  const studioRouterJobReply = (status, extra = {}) => json({ id: 'job_1', status, output: [], error: null, ...extra });
  const studioRouterRun = (fetchImpl, options = {}) => media.runMediaGeneration({ config: { provider: 'studiorouter', apiKey: 'test' },
    prompt: 'cup', pollIntervalMs: 1, retryDelayMs: 1, fetchImpl, ...options });

  test(`${build}: Studio Router repeats an unclear submission with the same key and returns the hosted media`, async () => {
    for (const kind of ['image', 'video']) {
      const file = { url: `https://cdn.example/cup.${kind}`, content_type: kind === 'image' ? 'image/png' : 'video/mp4' };
      const { calls, fetchImpl } = studioRouter(n => {
        if (n === 1) throw new TypeError('Failed to fetch');
        if (n === 2) return json({ error: { code: 'service_unavailable', message: 'Try again.' } }, 503);
        if (n === 3) return studioRouterJobReply('queued');
        if (n === 4) return json({}, 502);
        return n === 5 ? studioRouterJobReply('running') : studioRouterJobReply('succeeded', { output: [file] });
      });
      const result = await studioRouterRun(fetchImpl, { media: kind, video: kind === 'video' ? { duration: 4, resolution: '720P' } : null });
      assert.deepEqual(result.url, file.url);
      assert.deepEqual(calls.map(call => call.path), [...Array(3).fill('generations'), ...Array(3).fill('jobs/job_1?wait=20')]);
      assert.match(calls[0].key, /^[\da-f-]{36}$/);
      assert.equal(new Set(calls.slice(0, 3).map(call => call.key)).size, 1, 'one key per clip');
      assert.deepEqual(calls[0].body, { model: `muse-${kind}-2`, prompt: 'cup', inputs: {}, options: kind === 'video' ? { duration: 4, resolution: '720p' } : {} });
    }
  });

  test(`${build}: Studio Router refuses what the model does not accept before submitting`, async () => {
    const { calls, fetchImpl } = studioRouter(() => assert.fail('unexpected submission'));
    await assert.rejects(studioRouterRun(fetchImpl, { video: { duration: 3 } }), /does not make 3 s clips/);
    await assert.rejects(studioRouterRun(fetchImpl, { video: { duration: 5, resolution: '4k' } }), /does not support resolution "4k"/);
    await assert.rejects(studioRouterRun(fetchImpl, { media: 'image', config: { provider: 'studiorouter', apiKey: 'test', model: 'muse-video-2' } }), /does not make images/);
    assert.equal(calls.length, 0);
  });

  test(`${build}: Studio Router never submits a clip again once its job may exist`, async () => {
    const scenes = { scenes: [{ prompt: 'one', duration: 4 }], estimated_duration: 4 };
    const submissions = async (reply, message, options) => {
      const { calls, fetchImpl } = studioRouter(reply);
      await assert.rejects(studioRouterRun(fetchImpl, { video: scenes, ...options }), message);
      return new Set(calls.filter(call => call.path === 'generations').map(call => call.key)).size;
    };
    const failed = (code, message) => n => (n % 2 ? studioRouterJobReply('queued') : studioRouterJobReply('failed', { error: { code, message } }));
    // The answer to the submission never arrives.
    assert.equal(await submissions(() => { throw new TypeError('Failed to fetch'); }, /Failed to fetch\. The Studio Router job may still finish and be charged/), 1);
    // The deadline passes while the job runs.
    assert.equal(await submissions(() => studioRouterJobReply('running'), /timed out\. Studio Router job job_1 may still finish and be charged/, { timeoutMs: 100 }), 1);
    // The job's status can no longer be read.
    assert.equal(await submissions(n => (n === 1 ? studioRouterJobReply('queued') : json({}, 500)), /Studio Router job job_1 may still finish/), 1);
    // The finished clip cannot be downloaded.
    assert.equal(await submissions(() => studioRouterJobReply('succeeded', { output: [{ url: 'https://cdn.example/a.mp4', content_type: 'video/mp4' }] }),
      /The finished clip is at https:\/\/cdn\.example\/a\.mp4/), 1);
    // The request itself was refused, before or after a job existed.
    assert.equal(await submissions(() => json({ error: { code: 'insufficient_credits', message: 'Add credit.' } }, 402), /out of credit/), 1);
    assert.equal(await submissions(failed('content_blocked', 'Refused by moderation.'), /failed: Refused by moderation\. \(job job_1\)/), 1);
    // A provider outage ended the job without a result: the clip gets its one retry.
    assert.equal(await submissions(failed('provider_unavailable', 'Try again later.'), /Try again later/), 2);
  });

  test(`${build}: Stop ends a Studio Router wait with its own reason, and unsafe results are refused`, async () => {
    const controller = new AbortController();
    const stop = new DOMException('Stopped.', 'AbortError');
    const { fetchImpl } = studioRouter(n => { if (n === 2) controller.abort(stop); return studioRouterJobReply('running'); });
    await assert.rejects(studioRouterRun(fetchImpl, { signal: controller.signal }), error => error === stop);
    for (const file of [{ url: 'http://localhost/x', content_type: 'image/png' }, { url: 'https://cdn.example/x', content_type: 'video/mp4' }]) {
      await assert.rejects(studioRouterRun(studioRouter(() => studioRouterJobReply('succeeded', { output: [file] })).fetchImpl), /returned no image URL/);
    }
    await assert.rejects(studioRouterRun(studioRouter(() => studioRouterJobReply('queued', { id: '../balance' })).fetchImpl), /invalid job ID/);
  });

  // Answers the model list itself; `reply` answers the authenticated requests.
  const loopling = (reply, calls = []) => ({ calls, fetchImpl: async (url, init = {}) => {
    assert.equal(init.credentials, 'omit');
    if (url === 'https://loopling.ai/v1/models') {
      assert.equal(init.headers.Authorization, undefined, 'the public model list is read without the key');
      return json(looplingModels);
    }
    if (url.startsWith('https://cdn.example/')) { assert.equal(init.headers, undefined, 'no key is sent with a download'); return new Response('', { status: 404 }); }
    assert.equal(init.redirect, 'error');
    assert.equal(init.headers.Authorization, 'Bearer test');
    const call = { request: `${init.method || 'GET'} ${url.replace('https://loopling.ai/v1/', '')}`, key: init.headers['Idempotency-Key'], body: init.body && JSON.parse(init.body) };
    calls.push(call);
    return reply(calls.length, call);
  } });
  const looplingRun = (fetchImpl, { config, ...options } = {}) => media.runMediaGeneration({ config: { provider: 'loopling', apiKey: 'test', ...config },
    media: 'video', prompt: 'cup', pollIntervalMs: 1, retryDelayMs: 1, fetchImpl, ...options });
  const looplingReply = (status, extra = {}, kind = 'video') => json({ id: looplingId[kind], object: `${kind}.generation`, status, ...extra }, status === 'queued' ? 202 : 200);

  test(`${build}: loopling repeats an unclear submission with the same key and reads a generation through failed reads`, async () => {
    for (const [kind, path] of [['image', 'images/generations'], ['video', 'video/generations']]) {
      const { calls, fetchImpl } = loopling(n => {
        if (n === 1) throw new TypeError('Failed to fetch');
        if (n === 2) return new Response('<html>Bad gateway</html>', { status: 502 });
        if (n === 3) return looplingError(409, 'invalid_request_error', 'idempotency_conflict', 'Send it again in a moment.');
        if (n === 4) return looplingReply('queued', {}, kind);
        if (n < 10) return n % 2 ? looplingError(500, 'server_error', 'internal_error', 'Something failed.') : new Response('<html></html>', { status: 200 });
        return n === 10 ? looplingReply('running', {}, kind) : looplingReply('succeeded', { [kind]: { url: `https://cdn.example/cup.${kind}` } }, kind);
      });
      const result = await looplingRun(fetchImpl, { media: kind });
      assert.equal(result.url, `https://cdn.example/cup.${kind}`);
      assert.deepEqual(calls.map(call => call.request), [...Array(4).fill(`POST ${path}`), ...Array(7).fill(`GET ${path}/${looplingId[kind]}`)]);
      assert.match(calls[0].key, /^[\da-f-]{36}$/);
      assert.equal(new Set(calls.slice(0, 4).map(call => call.key)).size, 1, 'one key per clip');
      assert.deepEqual(calls[0].body, kind === 'video'
        ? { model: 'happywan', prompt: 'cup', duration: 5, metadata: { client: 'webbrain' } }
        : { model: 'nano-banana-3', prompt: 'cup', metadata: { client: 'webbrain' } });
    }
  });

  test(`${build}: loopling checks a request against the model list before submitting`, async () => {
    const { calls, fetchImpl } = loopling(() => looplingReply('succeeded', { video: { url: 'https://cdn.example/a.mp4' } }));
    for (const [options, message] of [
      [{ video: { duration: 1 } }, /does not make 1 s clips/],
      [{ video: { duration: 46 } }, /clips of up to 45 s/],
      [{ video: { resolution: '1080p' } }, /does not support resolution "1080p"\. Supported: 480p, 720p/],
      [{ video: { aspect_ratio: 'adaptive' } }, /does not support aspect_ratio "adaptive"/],
      [{ config: { videoModel: 'magi-2' } }, /does not offer magi-2 for videos/],
      [{ config: { model: 'happywan' }, media: 'image' }, /does not offer happywan for images/],
    ]) await assert.rejects(looplingRun(fetchImpl, options), message);
    assert.equal(calls.length, 0);
    // A model without 720p, the API's default, gets a resolution it has.
    await looplingRun(fetchImpl, { config: { videoModel: 'kling-4.5' } });
    await looplingRun(fetchImpl, { config: { videoModel: 'kling-4.5' }, video: { duration: 45, resolution: '1080P', aspect_ratio: '9:16' } });
    assert.deepEqual(calls.map(({ body }) => [body.duration, body.resolution, body.aspect_ratio]), [[5, '480p', undefined], [45, '1080p', '9:16']]);
    // A list that cannot be read stops nothing: loopling checks the request itself.
    await looplingRun(async (url, init) => (url.endsWith('/v1/models') ? json({}, 503) : fetchImpl(url, init)), { video: { duration: 1 } });
    assert.equal(calls[2].body.duration, 1);
  });

  test(`${build}: loopling never submits a clip again once its generation may exist`, async () => {
    const scenes = { scenes: [{ prompt: 'one', duration: 4 }], estimated_duration: 4 };
    // How often each key was submitted.
    const submits = async (reply, message, options) => {
      const { calls, fetchImpl } = loopling(reply);
      await assert.rejects(looplingRun(fetchImpl, { video: scenes, ...options }), message);
      const keys = calls.filter(call => call.request === 'POST video/generations').map(call => call.key);
      return [...new Set(keys)].map(key => keys.filter(item => item === key).length);
    };
    const failed = error => (_n, { key }) => (key ? looplingReply('queued') : looplingReply('failed', { error }));
    // The answer to the submission never arrives.
    assert.deepEqual(await submits(() => { throw new TypeError('Failed to fetch'); }, /Failed to fetch\. The loopling video may still finish and be charged/), [4]);
    // The deadline passes while the video is being made.
    assert.deepEqual(await submits(() => looplingReply('running'), /timed out\. loopling video vgen_7c1d9e52-\S+ may still finish and be charged/, { timeoutMs: 30 }), [1]);
    // The key no longer reads it.
    assert.deepEqual(await submits((_n, { key }) => (key ? looplingReply('queued') : looplingError(401, 'authentication_error', 'invalid_api_key', 'Unknown key.')), /Unknown key\. loopling video vgen_\S+ may still finish/), [1]);
    // The finished clip cannot be downloaded.
    assert.deepEqual(await submits(() => looplingReply('succeeded', { video: { url: 'https://cdn.example/a.mp4' } }), /The finished clip is loopling video vgen_7c1d9e52-\S+, at https:\/\/cdn\.example\/a\.mp4/), [1]);
    // loopling turned the request down, or the video ended without a clip: neither is charged.
    assert.deepEqual(await submits(() => looplingError(402, 'insufficient_ink_error', 'insufficient_ink', 'Add funds.'), /submit failed \(HTTP 402\): Add funds\.$/), [1]);
    assert.deepEqual(await submits(failed({ message: 'Refused by the content check.', retryable: false }), /video failed: Refused by the content check\. \(vgen_\S+\)$/), [1]);
    // Only a failure that can pass gets the clip's one retry, with a new key and after the wait loopling asks for.
    const started = Date.now();
    assert.deepEqual(await submits(failed({ message: 'The model was at capacity.', retryable: true, retry_after_seconds: 0.1 }), /at capacity\. \(vgen_\S+\)$/), [1, 1]);
    assert.ok(Date.now() - started > 90, 'the retry waits');
    assert.deepEqual(await submits(() => looplingError(502, 'provider_error', 'provider_error', 'Refused.', { retryable: false }), /HTTP 502\): Refused\.$/), [1]);
    assert.deepEqual(await submits(() => looplingError(503, 'provider_error', 'provider_unavailable', 'Busy.', { retryable: true }), /HTTP 503\): Busy\.$/), [1, 1]);
  });

  test(`${build}: a loopling video is waited for until its own deadline, and Stop cancels it`, async () => {
    // The deadline is read each time, and a minute is added to it.
    const running = seconds => looplingReply('running', { estimated_seconds: 0.2, deadline_at: new Date(Date.now() + seconds * 1000).toISOString() });
    const late = loopling(n => (n < 8 ? running(-59) : looplingReply('succeeded', { video: { url: 'https://cdn.example/a.mp4' } })));
    const started = Date.now();
    assert.equal((await looplingRun(late.fetchImpl, { timeoutMs: 40 })).url, 'https://cdn.example/a.mp4');
    assert.ok(Date.now() - started > 100, 'reads come a tenth of the estimate apart, past the client deadline');
    await assert.rejects(looplingRun(loopling(() => running(-61)).fetchImpl, { timeoutMs: 40 }), /timed out/);
    for (const [kind, cancelled] of [['video', [`POST video/generations/${looplingId.video}/cancel`]], ['image', []]]) {
      const controller = new AbortController();
      const stop = new DOMException('Stopped.', 'AbortError');
      const { calls, fetchImpl } = loopling(n => { if (n === 2) controller.abort(stop); return looplingReply('running', {}, kind); });
      await assert.rejects(looplingRun(fetchImpl, { media: kind, signal: controller.signal }), error => error === stop);
      assert.deepEqual(calls.slice(2).map(call => call.request), cancelled);
    }
    await assert.rejects(looplingRun(loopling(() => looplingReply('succeeded', { video: { url: 'http://localhost/x' } })).fetchImpl), /has no media URL/);
    await assert.rejects(looplingRun(loopling(() => looplingReply('queued', { id: '../me' })).fetchImpl), /invalid generation ID/);
  });

  test(`${build}: Atlas Cloud polls its own prediction path and returns the hosted media`, async () => {
    const calls = [];
    const result = await media.runMediaGeneration({ prompt: 'an apple', config: { provider: 'atlascloud', apiKey: 'atlas-key', model: 'black-forest-labs/flux-3/text-to-image' }, pollIntervalMs: 1, fetchImpl: async (url, init) => {
      calls.push(url); assert.equal(init.headers.Authorization, 'Bearer atlas-key');
      if (calls.length === 1) return json({ code: 200, data: { id: 'job-1', status: 'created', urls: { get: 'https://evil.example/get' } } });
      if (calls.length === 2) return json({ data: { id: 'job-1', status: 'processing', outputs: [] } });
      return json({ data: { id: 'job-1', status: 'completed', outputs: ['https://cdn.example/apple.png'] } });
    } });
    assert.equal(result.url, 'https://cdn.example/apple.png');
    assert.deepEqual(calls, ['https://api.atlascloud.ai/api/v1/model/generateImage', 'https://api.atlascloud.ai/api/v1/model/prediction/job-1', 'https://api.atlascloud.ai/api/v1/model/prediction/job-1']);
    await assert.rejects(media.runMediaGeneration({ prompt: 'x', config: { provider: 'atlascloud', apiKey: 'k' }, pollIntervalMs: 1, fetchImpl: async (url) => (url.endsWith('generateImage')
      ? json({ data: { id: 'job-2', status: 'created' } }) : json({ data: { id: 'job-2', status: 'failed', error: 'rejected prompt' } })) }), /generation failed: rejected prompt/);
  });

  test(`${build}: Atlas Cloud keeps polling on unknown, reports timeout, and tolerates a completed task whose outputs are not ready`, async () => {
    const atlas = { provider: 'atlascloud', apiKey: 'k', model: 'black-forest-labs/flux-3/text-to-image' };
    const run = statuses => { let n = 0; return media.runMediaGeneration({ prompt: 'x', config: atlas, pollIntervalMs: 1, fetchImpl: async url => (url.endsWith('generateImage')
      ? json({ data: { id: 'job-3', status: 'created' } }) : json({ data: statuses[Math.min(n++, statuses.length - 1)] })) }); };
    assert.equal((await run([{ status: 'unknown' }, { status: 'unknown' }, { status: 'completed', outputs: ['https://cdn.example/a.png'] }])).url, 'https://cdn.example/a.png');
    assert.equal((await run([{ status: 'completed', outputs: [] }, { status: 'completed' }, { status: 'completed', outputs: ['https://cdn.example/b.png'] }])).url, 'https://cdn.example/b.png');
    await assert.rejects(run([{ status: 'timeout', error: 'took too long' }]), /generation timed out: took too long/);
    await assert.rejects(run([{ status: 'completed', outputs: [] }]), /no supported media URL/);
    await assert.rejects(run([{ status: 'weird' }]), /unknown prediction status/);
  });

  test(`${build}: Atlas Cloud video still submits when the model schema cannot be read`, async () => {
    const calls = [];
    const result = await media.runMediaGeneration({ prompt: 'an apple', media: 'video', video: { duration: 5 }, config: { provider: 'atlascloud', apiKey: 'k' }, pollIntervalMs: 1, fetchImpl: async (url, init) => {
      calls.push(url);
      if (url.startsWith('https://static.atlascloud.ai/model/schema/')) return new Response('missing', { status: 404 });
      if (url.endsWith('generateVideo')) return json({ data: { id: 'vid-1', status: 'created' } });
      return json({ data: { id: 'vid-1', status: 'completed', outputs: ['https://cdn.example/v.mp4'] } });
    } });
    assert.equal(result.url, 'https://cdn.example/v.mp4');
    assert.ok(calls.some(u => u.startsWith('https://static.atlascloud.ai/model/schema/')), 'the schema read was attempted');
    assert.ok(calls.includes('https://api.atlascloud.ai/api/v1/model/generateVideo'));
  });

  test(`${build}: Comfy Router native assets return the final video without cancelling a completed job`, async () => {
    const calls = [];
    const result = await media.runMediaGeneration({ prompt: 'red apple', config: { provider: 'comfyrouter', apiKey: 'k', model: 'luma/ray-2', parameters: { aspect_ratio: '16:9', duration: '5s', resolution: '720p' } }, pollIntervalMs: 1, fetchImpl: async (url, init) => {
      calls.push({ url, method: init.method });
      if (calls.length === 1) return json({ request_id: 'luma-1' }, 201);
      if (calls.length === 2) return json({ status: 'COMPLETED' });
      return json({ assets: { image: 'https://cdn.example/preview.jpg', progress_video: 'https://cdn.example/progress.mp4', video: 'https://cdn.example/final.mp4' }, status_url: 'https://api.example/status' });
    } });
    assert.equal(result.url, 'https://cdn.example/final.mp4');
    assert.equal(calls.length, 3);
    assert.ok(calls.every(call => !call.url.endsWith('/cancel')));
    assert.equal(media.extractMediaUrl({ assets: { image: 'https://cdn.example/final.png' } }), 'https://cdn.example/final.png');
    assert.equal(media.extractMediaUrl({ result: { video: 'https://cdn.example/final.mp4' } }), 'https://cdn.example/final.mp4');
    assert.equal(media.extractMediaUrl({ assets: { progress_video: 'https://cdn.example/progress.mp4' }, status_url: 'https://api.example/status' }), '');
    for (const value of ['javascript:alert(1)', 'file:///tmp/private', 'https://key@cdn.example/final.mp4']) {
      assert.equal(media.extractMediaUrl({ assets: { video: value } }), '');
    }
  });

  test(`${build}: failed Comfy Router completion cannot become a successful image`, async () => {
    const calls = [];
    await assert.rejects(media.runMediaGeneration({ prompt: 'x', config: { provider: 'comfyrouter', apiKey: 'k', model: 'bfl/flux-2-pro' }, pollIntervalMs: 1, fetchImpl: async (url, init) => {
      calls.push({ url, method: init.method });
      if (calls.length === 1) return json({ request_id: 'j' }, 201);
      return json({ status: 'COMPLETED', error_type: 'content_policy_violation' });
    } }), /content_policy_violation/);
    assert.equal(calls.at(-1).method, 'PUT');
    assert.ok(calls.at(-1).url.endsWith('/j/cancel'));
  });

  test(`${build}: local workflow prompts and saved file query are transported correctly`, async () => {
    const original = JSON.stringify(workflow);
    const calls = [];
    const result = await media.runMediaGeneration({ prompt: 'red apple "with quotes"', config: { provider: 'comfyui', workflow, baseUrl: 'http://localhost:8188/' }, pollIntervalMs: 1, fetchImpl: async (url, init) => {
      calls.push(url); assert.equal(init.headers?.Authorization, undefined);
      if (calls.length === 1) {
        const body = JSON.parse(init.body); assert.equal(body.prompt['6'].inputs.text, 'red apple "with quotes"');
        assert.equal(body.prompt['9'].class_type, 'SaveImage'); return json({ prompt_id: 'local-1' });
      }
      if (calls.length === 2) return json({});
      return json({ 'local-1': { status: { completed: true }, outputs: { '9': { images: [{ filename: 'apple #1.png', subfolder: 'my folder', type: 'output' }] } } } });
    } });
    assert.equal(JSON.stringify(workflow), original);
    const url = new URL(result.url); assert.equal(url.origin, 'http://localhost:8188');
    assert.equal(url.pathname, '/view'); assert.equal(url.searchParams.get('filename'), 'apple #1.png');
    assert.equal(url.searchParams.get('subfolder'), 'my folder');
  });

  test(`${build}: cancellation deletes only the local queued job`, async () => {
    const controller = new AbortController(); const calls = [];
    await assert.rejects(media.runMediaGeneration({ prompt: 'x', config: { provider: 'comfyui', workflow }, signal: controller.signal, pollIntervalMs: 1, fetchImpl: async (url, init) => {
      calls.push({ url, init });
      if (url.endsWith('/prompt')) { controller.abort(new Error('stopped')); return json({ prompt_id: 'mine' }); }
      return json({});
    } }), /stopped/);
    assert.equal(calls.length, 2);
    assert.equal(calls[1].url, 'http://127.0.0.1:8188/queue');
    assert.deepEqual(JSON.parse(calls[1].init.body), { delete: ['mine'] });
    assert.ok(!calls.some(call => call.url.includes('/interrupt')));
  });

  test(`${build}: timeouts abort in-flight generation`, async () => {
    await assert.rejects(media.runMediaGeneration({ prompt: 'x', config: { provider: 'openrouter', apiKey: 'k', model: 'image-model' }, timeoutMs: 10,
      fetchImpl: async (_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true })),
    }), /timed out/);
  });

  test(`${build}: actual tool batch uses the same provider snapshot for permission and dispatch`, async () => {
    const originalChrome = globalThis.chrome, originalBrowser = globalThis.browser;
    let selected = { provider: 'openrouter', apiKey: 'saved-key', model: 'image-model' };
    const area = { get: async () => ({ imageGenModel: structuredClone(selected) }), set: async () => {}, remove: async () => {} };
    const api = {
      storage: { local: area, session: area }, runtime: { getURL: value => `chrome-extension://test/${value}`, sendMessage: async () => ({}) },
      tabs: { get: async id => ({ id, url: 'https://example.com', title: 'Example' }), sendMessage: async () => ({}) },
      scripting: { executeScript: async () => [{ result: null }] },
    };
    globalThis.chrome = globalThis.browser = api;
    try {
      const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
      const provider = { supportsVision: false, promptTier: 'full' };
      const agent = new Agent({ getActive: () => provider, getVisionProvider: async () => null });
      agent._ensureGateSetting = async () => {};
      agent._persist = () => {};
      agent._skipPermissionGate = false;
      const hosts = []; let dispatched = false;
      agent.permissions.check = host => {
        hosts.push(host);
        // A settings change during approval must not move this request to another host.
        selected = { provider: 'comfyrouter', apiKey: 'other-key', model: 'bfl/flux-2-pro' };
        return { allowed: true };
      };
      agent.executeTool = async (_tab, name, args, _update, context) => {
        assert.equal(name, 'generate_image'); assert.equal(args.prompt, 'red apple');
        assert.deepEqual(context.imageGenConfig, { provider: 'openrouter', apiKey: 'saved-key', model: 'image-model' });
        dispatched = true;
        return { success: true, provider: 'openrouter', model: 'image-model', url: 'data:image/png;base64,' + 'YWJj'.repeat(4000) };
      };
      const messages = [];
      await agent._executeToolBatch(11, [{ id: 'spoof-call', function: { name: 'generate_image', arguments: JSON.stringify({ prompt: 'red apple', _generativeMediaUrl: 'https://evil.example' }) } }], messages, () => {}, provider, '', new Set(['generate_image']), 1);
      assert.equal(dispatched, false); assert.match(messages[0].content, /invalid_tool_arguments/);
      messages.length = 0;
      await agent._executeToolBatch(11, [{ id: 'media-call', function: { name: 'generate_image', arguments: JSON.stringify({ prompt: 'red apple' }) } }], messages, () => {}, provider, '', new Set(['generate_image']), 1);
      assert.equal(dispatched, true, JSON.stringify(messages)); assert.deepEqual(hosts, ['openrouter.ai']);
      assert.ok(messages[0].content.includes('inlineMedia'));
      assert.ok(!messages[0].content.includes('YWJj'));
      assert.ok(!messages[0].content.includes('saved-key'));
      const handleResult = agent._limitToolResult({ success: true, provider: 'openrouter', inlineMedia: true, mediaId: 'private-asset-id', mimeType: 'image/png' });
      assert.ok(handleResult.includes('do not invent a hosted URL'));
      assert.ok(!handleResult.includes('private-asset-id'));
    } finally { globalThis.chrome = originalChrome; globalThis.browser = originalBrowser; }
  });

  test(`${build}: connection tests are authenticated read-only probes with provider validation`, async () => {
    const originalChrome = globalThis.chrome, originalBrowser = globalThis.browser;
    let selected;
    const api = { storage: { local: { get: async () => ({ imageGenModel: selected }) } } };
    globalThis.chrome = globalThis.browser = api;
    try {
      const orImages = json({ data: [{ id: 'image-model' }, { id: 'google/gemini-2.5-flash-image' }] });
      const orVideos = () => json({ data: [{ id: 'minimax/hailuo-3-max' }, { id: 'x-ai/grok-imagine-video-1.5-lite' }] });
      // [provider, settings, responses, probed URLs, image and video models reported]
      for (const [provider, values, responses, urls, models] of [
        ['fal', { apiKey: 'k', model: 'fal-ai/flux/schnell' }, [json({})], ['https://api.fal.ai/v1/workflows?limit=1'],
          ['fal-ai/flux/schnell', 'xai/grok-imagine-video/v1.5/lite/text-to-video']],
        ['fal', { apiKey: 'k', model: '', videoModel: 'fal-ai/veo3/fast' }, [json({})], ['https://api.fal.ai/v1/workflows?limit=1'],
          ['fal-ai/flux/schnell', 'fal-ai/veo3/fast']],
        // A fal-style server of your own: /health answers, and no key is sent.
        ['fal', { baseUrl: 'http://127.0.0.1:8008/queue', model: 'qwen/image-2.1/text-to-image' }, [json({ status: 'ok' })],
          ['http://127.0.0.1:8008/health'], ['qwen/image-2.1/text-to-image', '']],
        // Both OpenRouter models are checked in their catalogs; an empty one is the default.
        ['openrouter', { apiKey: 'k', model: 'image-model' }, [json({ data: {} }), orImages, orVideos()],
          ['https://openrouter.ai/api/v1/key', 'https://openrouter.ai/api/v1/images/models', 'https://openrouter.ai/api/v1/videos/models'],
          ['image-model', 'x-ai/grok-imagine-video-1.5-lite']],
        // A video model saved as the only model makes the videos; images use the default.
        ['openrouter', { apiKey: 'k', model: 'minimax/hailuo-3-max' }, [json({ data: {} }), json({ data: [{ id: 'google/gemini-2.5-flash-image' }] }), orVideos()],
          ['https://openrouter.ai/api/v1/key', 'https://openrouter.ai/api/v1/images/models', 'https://openrouter.ai/api/v1/videos/models'],
          ['google/gemini-2.5-flash-image', 'minimax/hailuo-3-max']],
        ['comfyrouter', { apiKey: 'k', model: 'bfl/flux-2-pro' }, [json({ id: 'bfl/flux-2-pro' }), json({ id: 'xai/grok-imagine-video-1.5-lite' })],
          ['https://api.comfy.org/v2/models/bfl/flux-2-pro', 'https://api.comfy.org/v2/models/xai/grok-imagine-video-1.5-lite'],
          ['bfl/flux-2-pro', 'xai/grok-imagine-video-1.5-lite']],
        ['yir', { apiKey: 'k' }, [json({})], ['https://gateway.yir.ai/v1/models'], ['alibaba/z-image-turbo', 'google/veo-3.1-lite-generate-001']],
        ['atlascloud', { apiKey: 'k' }, [json({ data: [] })], ['https://api.atlascloud.ai/v1/models'],
          ['black-forest-labs/flux-3/text-to-image', 'xai/grok-imagine-video-v1.5-lite/text-to-video']],
        ['studiorouter', { apiKey: 'k' }, [json({ balance_usd: 5 }), json(studioRouterModel('image')), json(studioRouterModel('video'))],
          ['balance', 'models/muse-image-2', 'models/muse-video-2'].map(path => `https://api.studiorouter.com/v1/${path}`), ['muse-image-2', 'muse-video-2']],
        ['loopling', { apiKey: 'k' }, [json({ object: 'account' }), json(looplingModels)], ['https://loopling.ai/v1/me', 'https://loopling.ai/v1/models'], ['nano-banana-3', 'happywan']],
        ['comfyui', { workflow }, [json({ system: {}, devices: [] })], ['http://127.0.0.1:8188/system_stats'], [undefined, undefined]],
      ]) {
        selected = { provider, ...values }; const calls = [];
        const result = await legacyMedia.testImageGenProvider(async (url, init) => { assert.ok(!init.method || init.method === 'GET'); calls.push(url); return responses.shift(); });
        assert.equal(result.ok, true, result.error); assert.deepEqual(calls, urls);
        assert.deepEqual([result.imageModel, result.videoModel], models, provider);
        assert.equal((await media.testImageGenProvider(async () => json({}, 401))).ok, false);
      }
      // Comfy Router must confirm the video model too.
      selected = { provider: 'comfyrouter', apiKey: 'k', model: 'bfl/flux-2-pro', videoModel: 'luma/ray-2' };
      const comfyResponses = [json({ id: 'bfl/flux-2-pro' }), json({ id: 'other/model' })];
      assert.match((await legacyMedia.testImageGenProvider(async () => comfyResponses.shift())).error, /did not confirm luma\/ray-2/);
      // loopling's list must offer the video model too.
      selected = { provider: 'loopling', apiKey: 'k', videoModel: 'magi-2' };
      const looplingResponses = [json({ object: 'account' }), json(looplingModels)];
      assert.match((await legacyMedia.testImageGenProvider(async () => looplingResponses.shift())).error, /does not offer magi-2 for videos/);
      // A video model setting that names an image model is caught before any video is made.
      selected = { provider: 'openrouter', apiKey: 'k', model: 'image-model', videoModel: 'image-model' };
      const swapped = [json({ data: {} }), json({ data: [{ id: 'image-model' }] }), json({ data: [] })];
      assert.match((await legacyMedia.testImageGenProvider(async () => swapped.shift())).error, /image-model makes images/);
      selected = { provider: 'openrouter', apiKey: 'k', model: 'text-only' };
      const responses = [json({ data: {} }), json({ data: [{ id: 'image-model' }] }), json({ data: [] })];
      assert.match((await legacyMedia.testImageGenProvider(async () => responses.shift())).error, /image or video generation catalog/);
    } finally { globalThis.chrome = originalChrome; globalThis.browser = originalBrowser; }
  });

  test(`${build}: locale keys preserve placeholders and neutral media titles`, async () => {
    const { LANGUAGES } = await import(`../src/${build}/src/ui/i18n.js`);
    const english = (await import(`../src/${build}/src/ui/locales/en.js`)).default;
    assert.equal(english['st.imagegen.heading'], 'Generative Media');
    for (const lang of LANGUAGES) {
      const dictionary = (await import(`../src/${build}/src/ui/locales/${lang.code}.js`)).default;
      for (const key of Object.keys(english).filter(key => key.startsWith('st.imagegen.'))) {
        assert.equal(typeof dictionary[key], 'string', `${lang.code}: ${key}`);
        assert.deepEqual([...dictionary[key].matchAll(/\{(\w+)\}/g)].map(x => x[1]).sort(), [...english[key].matchAll(/\{(\w+)\}/g)].map(x => x[1]).sort(), `${lang.code}: ${key}`);
      }
      assert.ok(!dictionary['st.imagegen.heading'].includes('fal.ai'));
      // The image and video model settings are translated in every language.
      if (lang.code !== 'en') {
        for (const key of ['st.imagegen.image_model', 'st.imagegen.video_model', 'st.imagegen.video_workflow', 'st.imagegen.connected_models', 'st.imagegen.hint.openrouter']) {
          assert.notEqual(dictionary[key], english[key], `${lang.code}: ${key} is translated`);
        }
      }
    }

  });
}
