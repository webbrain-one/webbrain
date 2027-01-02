import { strict as assert } from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

for (const browser of ['chrome', 'firefox']) {
  const prefix = path.join(ROOT, 'src', browser, 'src');
  const { ADDITIONAL_PROVIDER_DEFAULTS, ADDITIONAL_PROVIDER_UI, usesInceptionDirectEndpoint } = await import(
    pathToFileURL(path.join(prefix, 'providers', 'provider-catalog.js')).href
  );

  const inception = ADDITIONAL_PROVIDER_DEFAULTS.inception;
  assert.equal(inception.enabled, false);
  assert.equal(inception.baseUrl, 'https://api.inceptionlabs.ai/v1');
  assert.equal(usesInceptionDirectEndpoint('inception', inception.baseUrl), true);
  assert.equal(usesInceptionDirectEndpoint('inception', ` ${inception.baseUrl}/ `), true);
  assert.equal(usesInceptionDirectEndpoint('inception', 'https://custom.example/v1'), false);
  assert.equal(usesInceptionDirectEndpoint('inception', ''), false);
  assert.equal(usesInceptionDirectEndpoint('inference', inception.baseUrl), false);

  const apiRoute = ADDITIONAL_PROVIDER_DEFAULTS['api-route'];
  assert.equal(apiRoute.type, 'openai');
  assert.equal(apiRoute.baseUrl, 'https://global.api-route.com/v1');
  assert.equal(apiRoute.model, 'gpt-6.1-sol');
  assert.equal(apiRoute.contextWindow, 32768);
  assert.equal(apiRoute.enabled, false);
  assert.equal(apiRoute.apiKey, '');
  assert.equal(apiRoute.supportsVision, true);
  assert.equal(apiRoute.supportsTools, true);
  assert.equal(apiRoute.supportsAskStreaming, true);
  assert.deepEqual(ADDITIONAL_PROVIDER_UI['api-route'].suggestions, ['gpt-6.1-sol']);
  const { providerIconUrl } = await import(pathToFileURL(path.join(prefix, 'ui', 'provider-icons.js')).href);
  assert.ok(providerIconUrl('api-route').endsWith('/api-route.png'));

  const cloudgpu = ADDITIONAL_PROVIDER_DEFAULTS.cloudgpu;
  assert.equal(cloudgpu.type, 'openai', `${browser}: CloudGPU must use the OpenAI-compatible adapter`);
  assert.equal(cloudgpu.baseUrl, 'https://cloudgpu.app/v1', `${browser}: CloudGPU endpoint changed`);
  assert.equal(cloudgpu.model, 'deepseek-v4-flash');
  assert.equal(cloudgpu.contextWindow, 131072);
  assert.equal(cloudgpu.enabled, false);
  assert.equal(cloudgpu.apiKey, '');
  assert.equal(cloudgpu.supportsTools, true);
  assert.equal(cloudgpu.supportsAskStreaming, true);
  assert.ok(providerIconUrl('cloudgpu').endsWith('/cloudgpu.svg'));

  const greenpt = ADDITIONAL_PROVIDER_DEFAULTS.greenpt;
  assert.equal(greenpt.type, 'openai');
  assert.equal(greenpt.baseUrl, 'https://api.greenpt.ai/v1');
  assert.equal(greenpt.model, 'deepseek-v4.1-flash-1214');
  assert.equal(greenpt.contextWindow, 1000000);
  assert.equal(greenpt.enabled, false);
  assert.equal(greenpt.apiKey, '');
  assert.equal(greenpt.apiKeyUrl, 'https://account.greenpt.ai/api/keys');
  assert.deepEqual(ADDITIONAL_PROVIDER_UI.greenpt.suggestions, ['deepseek-v4.1-flash-1214', 'glm-5.4']);
  assert.ok(providerIconUrl('greenpt').endsWith('/greenpt.svg'));

  const standardcompute = ADDITIONAL_PROVIDER_DEFAULTS.standardcompute;
  assert.equal(standardcompute.type, 'openai', `${browser}: Standard Compute must use the OpenAI-compatible adapter`);
  assert.equal(standardcompute.baseUrl, 'https://api.stdcmpt.com/v1', `${browser}: Standard Compute endpoint changed`);
  assert.equal(standardcompute.model, 'StandardCompute');
  assert.equal(standardcompute.contextWindow, 1000000);
  assert.equal(standardcompute.enabled, false);
  assert.equal(standardcompute.apiKey, '');
  assert.equal(standardcompute.supportsTools, true);
  assert.equal(standardcompute.supportsAskStreaming, true);
  assert.ok(providerIconUrl('standardcompute').endsWith('/standardcompute.svg'));

  const teamorouter = ADDITIONAL_PROVIDER_DEFAULTS.teamorouter;
  assert.equal(teamorouter.type, 'openai', `${browser}: TeamoRouter must use the OpenAI-compatible adapter`);
  assert.equal(teamorouter.baseUrl, 'https://api.teamorouter.com/v1', `${browser}: TeamoRouter endpoint changed`);
  assert.equal(teamorouter.model, 'deepseek-v4-flash');
  assert.equal(teamorouter.contextWindow, 1000000);
  assert.equal(teamorouter.enabled, false);
  assert.equal(teamorouter.apiKey, '');
  assert.equal(teamorouter.supportsVision, false);
  assert.equal(teamorouter.supportsTools, true);
  assert.equal(teamorouter.supportsAskStreaming, true);
  assert.equal(teamorouter.apiKeyUrl, 'https://teamorouter.com/dashboard?tab=api-keys');
  assert.ok(providerIconUrl('teamorouter').endsWith('/teamorouter.svg'));

  const worldrouter = ADDITIONAL_PROVIDER_DEFAULTS.worldrouter;
  assert.equal(worldrouter.type, 'openai', `${browser}: WorldRouter must use the OpenAI-compatible adapter`);
  assert.equal(worldrouter.baseUrl, 'https://inference-api.worldrouter.ai/v1', `${browser}: WorldRouter endpoint changed`);
  assert.equal(worldrouter.model, 'claude-opus-5-5:value-lite');
  assert.equal(worldrouter.contextWindow, 1000000);
  assert.equal(worldrouter.enabled, false);
  assert.equal(worldrouter.apiKey, '');
  assert.equal(worldrouter.supportsVision, true);
  assert.equal(worldrouter.supportsTools, true);
  assert.equal(worldrouter.supportsAskStreaming, true);
  assert.equal(worldrouter.apiKeyUrl, 'https://router.worldclaw.ai');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.worldrouter.suggestions,
    ['claude-opus-5-5:value-lite', 'claude-sonnet-4-6:value-lite', 'deepseek-v4-flash', 'deepseek-v4-pro', 'glm-5.3', 'kimi-k3'],
  );
  assert.ok(providerIconUrl('worldrouter').endsWith('/worldrouter.svg'));

  const impactRelay = ADDITIONAL_PROVIDER_DEFAULTS['impact-relay'];
  assert.equal(impactRelay.type, 'openai', `${browser}: Impact Relay must use the OpenAI-compatible adapter`);
  assert.equal(impactRelay.baseUrl, 'https://api.impact-relay.com/v1', `${browser}: Impact Relay endpoint changed`);
  assert.equal(impactRelay.model, 'qwen3.8-27b-free');
  assert.equal(impactRelay.contextWindow, 131072);
  assert.equal(impactRelay.maxOutputTokens, 16384);
  assert.equal(impactRelay.enabled, false);
  assert.equal(impactRelay.apiKey, '');
  assert.equal(impactRelay.supportsVision, true);
  assert.equal(impactRelay.supportsTools, true);
  assert.equal(impactRelay.supportsAskStreaming, true);
  assert.equal(impactRelay.apiKeyUrl, 'https://impact-relay.com/api-keys');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI['impact-relay'].suggestions,
    ['qwen3.8-27b-free', 'gemma-4-26b-free', 'claude-sonnet-5-5', 'gpt-6.2-sol', 'gemini-3.8-flash'],
  );
  assert.ok(providerIconUrl('impact-relay').endsWith('/impact-relay.svg'));

  const straitly = ADDITIONAL_PROVIDER_DEFAULTS.straitly;
  assert.equal(straitly.type, 'openai', `${browser}: Straitly must use the OpenAI-compatible adapter`);
  assert.equal(straitly.baseUrl, 'https://api.straitly.ai/v1', `${browser}: Straitly endpoint changed`);
  assert.equal(straitly.model, 'deepseek/deepseek-v4-1-flash-1017');
  assert.equal(straitly.contextWindow, 1048576);
  assert.equal(straitly.enabled, false);
  assert.equal(straitly.apiKey, '');
  assert.equal(straitly.supportsVision, true);
  assert.equal(straitly.supportsTools, true);
  assert.equal(straitly.supportsAskStreaming, true);
  assert.equal(straitly.apiKeyUrl, 'https://straitly.ai/app/keys');
  assert.equal(straitly.inputCostPerMillionUsd, 0.09);
  assert.equal(straitly.cacheReadCostPerMillionUsd, 0.0018);
  assert.equal(straitly.outputCostPerMillionUsd, 0.36);
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.straitly.suggestions,
    ['deepseek/deepseek-v4-1-flash-1017', 'claude-sonnet-5-5', 'claude-fable-5.2', 'gpt-6.1-sol', 'gemini-4-argon', 'qwen/qwen3.8-max'],
  );
  assert.ok(providerIconUrl('straitly').endsWith('/straitly.svg'));

  const bf16 = ADDITIONAL_PROVIDER_DEFAULTS.bf16;
  assert.equal(bf16.type, 'openai', `${browser}: bf16.ai must use the OpenAI-compatible adapter`);
  assert.equal(bf16.baseUrl, 'https://api.bf16.ai/v1', `${browser}: bf16.ai endpoint changed`);
  assert.equal(bf16.model, 'deepseek/deepseek-v4.1-flash-uncensored');
  assert.equal(bf16.contextWindow, 1048576);
  assert.equal(bf16.maxOutputTokens, 131072);
  assert.equal(bf16.testConnectionMaxTokens, 48);
  assert.equal(bf16.enabled, false);
  assert.equal(bf16.apiKey, '');
  assert.equal(bf16.supportsVision, true);
  assert.equal(bf16.supportsTools, true);
  assert.equal(bf16.supportsAskStreaming, true);
  assert.equal(bf16.supportsStreamUsageOptions, false);
  assert.equal(bf16.apiKeyUrl, 'https://bf16.ai/dashboard/keys');
  assert.equal(ADDITIONAL_PROVIDER_UI.bf16.apiKeyPlaceholder, 'sk-bf16-v1-...');
  assert.equal(bf16.inputCostPerMillionUsd, 0.24);
  assert.equal(bf16.cacheReadCostPerMillionUsd, 0.045);
  assert.equal(bf16.outputCostPerMillionUsd, 0.9);
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.bf16.suggestions,
    [
      'deepseek/deepseek-v4.1-flash-uncensored',
      'deepseek/deepseek-v4.1-flash-uncensored-fast',
      'qwen/qwen4-35b-a3b-uncensored',
      'zai-org/glm-5.3-flash-uncensored',
      'zai-org/glm-5.3-uncensored',
      'moonshotai/kimi-k3.1-pro-uncensored',
      'bf16/auto',
      'bf16/auto:fast',
      'bf16/auto:coding',
      'bf16/auto:reasoning',
    ],
  );
  assert.ok(providerIconUrl('bf16').endsWith('/bf16.svg'));

  const gmicloud = ADDITIONAL_PROVIDER_DEFAULTS.gmicloud;
  assert.equal(gmicloud.type, 'openai', `${browser}: GMI Cloud must use the OpenAI-compatible adapter`);
  assert.equal(gmicloud.category, 'router');
  assert.equal(gmicloud.baseUrl, 'https://api.gmi-serving.com/v1', `${browser}: GMI Cloud endpoint changed`);
  assert.equal(gmicloud.model, 'zai-org/GLM-5.3-Flash');
  assert.equal(gmicloud.contextWindow, 1048576);
  assert.equal(gmicloud.enabled, false);
  assert.equal(gmicloud.apiKey, '');
  assert.equal(gmicloud.supportsVision, true);
  assert.equal(gmicloud.supportsTools, true);
  assert.equal(gmicloud.supportsAskStreaming, true);
  assert.equal(gmicloud.supportsStreamUsageOptions, false);
  assert.equal(gmicloud.apiKeyUrl, 'https://console.gmicloud.ai/user-setting/ie/api-keys');
  assert.equal(gmicloud.inputCostPerMillionUsd, 0.075);
  assert.equal(gmicloud.cacheReadCostPerMillionUsd, 0.015);
  assert.equal(gmicloud.outputCostPerMillionUsd, 0.25);
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.gmicloud.suggestions,
    [
      'zai-org/GLM-5.3-Flash',
      'MiniMaxAI/MiniMax-M3.1-Flash',
      'moonshotai/kimi-k3.1-pro',
      'deepseek-ai/DeepSeek-V4-Flash',
      'zai-org/GLM-5.3',
    ],
  );
  assert.ok(providerIconUrl('gmicloud').endsWith('/gmicloud.svg'));

  const flatkey = ADDITIONAL_PROVIDER_DEFAULTS.flatkey;
  assert.equal(flatkey.type, 'openai', `${browser}: Flatkey must use the OpenAI-compatible adapter`);
  assert.equal(flatkey.category, 'router');
  assert.equal(flatkey.baseUrl, 'https://router.flatkey.ai/v1', `${browser}: Flatkey endpoint changed`);
  assert.equal(flatkey.model, 'deepseek-v4-1-flash-1214');
  assert.equal(flatkey.contextWindow, 1000000);
  assert.equal(flatkey.enabled, false);
  assert.equal(flatkey.apiKey, '');
  assert.equal(flatkey.supportsVision, true);
  assert.equal(flatkey.supportsTools, true);
  assert.equal(flatkey.supportsAskStreaming, true);
  assert.equal(flatkey.supportsStreamUsageOptions, false);
  assert.equal(flatkey.apiKeyUrl, 'https://console.flatkey.ai/keys');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.flatkey.suggestions,
    ['deepseek-v4-1-flash-1214', 'qwen3.8-max', 'qwen3.8-flash', 'glm-5.3'],
  );
  assert.ok(providerIconUrl('flatkey').endsWith('/flatkey.svg'));

  const trustedrouter = ADDITIONAL_PROVIDER_DEFAULTS.trustedrouter;
  assert.equal(trustedrouter.type, 'openai', `${browser}: TrustedRouter must use the OpenAI-compatible adapter`);
  assert.equal(trustedrouter.category, 'router');
  assert.equal(trustedrouter.baseUrl, 'https://api.trustedrouter.com/v1', `${browser}: TrustedRouter endpoint changed`);
  assert.equal(trustedrouter.model, 'z-ai/glm-5.3-flash', `${browser}: TrustedRouter must default to a low-cost vision model`);
  assert.equal(trustedrouter.contextWindow, 1048576);
  assert.equal(trustedrouter.enabled, false);
  assert.equal(trustedrouter.apiKey, '');
  assert.equal(trustedrouter.supportsVision, true);
  assert.equal(trustedrouter.supportsTools, true);
  assert.equal(trustedrouter.supportsAskStreaming, true);
  assert.equal(trustedrouter.supportsStreamUsageOptions, false);
  assert.equal(trustedrouter.apiKeyUrl, 'https://trustedrouter.com/console/api-keys');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.trustedrouter.suggestions,
    [
      'z-ai/glm-5.3-flash',
      'trustedrouter/confidential',
      'trustedrouter/auto',
      'moonshotai/kimi-k3.1-pro',
      'anthropic/claude-haiku-5.5',
    ],
  );
  assert.ok(providerIconUrl('trustedrouter').endsWith('/trustedrouter.svg'));

  const oaklm = ADDITIONAL_PROVIDER_DEFAULTS.oaklm;
  assert.equal(oaklm.type, 'openai', `${browser}: OakLM must use the OpenAI-compatible adapter`);
  assert.equal(oaklm.category, 'router');
  assert.equal(oaklm.baseUrl, 'https://api.oaklm.com/v1', `${browser}: OakLM endpoint changed`);
  assert.equal(oaklm.model, 'deepseek-v4.1-flash-1214');
  assert.equal(oaklm.contextWindow, 1000000);
  assert.equal(oaklm.enabled, false);
  assert.equal(oaklm.apiKey, '');
  assert.equal(oaklm.supportsVision, true);
  assert.equal(oaklm.supportsTools, true);
  assert.equal(oaklm.supportsAskStreaming, true);
  assert.equal(oaklm.supportsStreamUsageOptions, false);
  assert.equal(oaklm.apiKeyUrl, 'https://oaklm.com/#keys');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.oaklm.suggestions,
    ['deepseek-v4.1-flash-1214', 'glm-5.4', 'kimi-k3.1-pro', 'kimi-k3.2-flash'],
  );
  assert.ok(providerIconUrl('oaklm').endsWith('/oaklm.svg'));

  const quicksilverpro = ADDITIONAL_PROVIDER_DEFAULTS.quicksilverpro;
  assert.equal(quicksilverpro.type, 'openai', `${browser}: QuickSilver Pro must use the OpenAI-compatible adapter`);
  assert.equal(quicksilverpro.category, 'router');
  assert.equal(quicksilverpro.baseUrl, 'https://api.quicksilverpro.io/v1', `${browser}: QuickSilver Pro endpoint changed`);
  assert.equal(quicksilverpro.model, 'deepseek-v4.1-flash-1214');
  assert.equal(quicksilverpro.contextWindow, 1048576);
  assert.equal(quicksilverpro.enabled, false);
  assert.equal(quicksilverpro.apiKey, '');
  assert.equal(quicksilverpro.supportsVision, true);
  assert.equal(quicksilverpro.supportsTools, true);
  assert.equal(quicksilverpro.supportsAskStreaming, true);
  assert.equal(quicksilverpro.supportsStreamUsageOptions, false);
  assert.equal(quicksilverpro.apiKeyUrl, 'https://quicksilverpro.io/dashboard/');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.quicksilverpro.suggestions,
    ['deepseek-v4.1-flash-1214', 'qwen4-max', 'kimi-k3.1-pro', 'gpt-6.2-sol'],
  );
  assert.ok(providerIconUrl('quicksilverpro').endsWith('/quicksilverpro.svg'));

  const aiapiNetwork = ADDITIONAL_PROVIDER_DEFAULTS['aiapi-network'];
  assert.equal(aiapiNetwork.type, 'openai', `${browser}: AI API must use the OpenAI-compatible adapter`);
  assert.equal(aiapiNetwork.category, 'router');
  assert.equal(aiapiNetwork.baseUrl, 'https://api.aiapi.network/v1', `${browser}: AI API endpoint changed`);
  assert.equal(aiapiNetwork.model, 'glm-5.3-flash');
  assert.equal(aiapiNetwork.contextWindow, 1048576);
  assert.equal(aiapiNetwork.enabled, false);
  assert.equal(aiapiNetwork.apiKey, '');
  assert.equal(aiapiNetwork.supportsVision, true);
  assert.equal(aiapiNetwork.supportsTools, true);
  assert.equal(aiapiNetwork.supportsAskStreaming, true);
  assert.equal(aiapiNetwork.supportsStreamUsageOptions, false);
  assert.equal(aiapiNetwork.apiKeyUrl, 'https://aiapi.network/keys');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI['aiapi-network'].suggestions,
    ['glm-5.3-flash', 'glm-5.4', 'gpt-6.1-terra'],
  );
  assert.ok(providerIconUrl('aiapi-network').endsWith('/aiapi-network.svg'));

  const voight = ADDITIONAL_PROVIDER_DEFAULTS.voight;
  assert.equal(voight.type, 'openai', `${browser}: Voight must use the OpenAI-compatible adapter`);
  assert.equal(voight.category, 'router');
  assert.equal(voight.baseUrl, 'https://gateway.voight.xyz/v1', `${browser}: Voight endpoint changed`);
  assert.equal(voight.model, 'qwen/qwen3.8-27b');
  assert.equal(voight.contextWindow, 131072);
  assert.equal(voight.enabled, false);
  assert.equal(voight.apiKey, '');
  assert.equal(voight.supportsVision, true);
  assert.equal(voight.supportsTools, true);
  assert.equal(voight.supportsAskStreaming, true);
  assert.equal(voight.supportsStreamUsageOptions, false);
  assert.equal(voight.apiKeyUrl, 'https://dashboard.voight.xyz/keys');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.voight.suggestions,
    ['qwen/qwen3.8-27b', 'qwen/qwen4-35b-a3b', 'z-ai/glm-5.4', 'google/gemini-3.8-flash'],
  );
  assert.ok(providerIconUrl('voight').endsWith('/voight.svg'));

  const builditomi = ADDITIONAL_PROVIDER_DEFAULTS.builditomi;
  assert.equal(builditomi.type, 'openai', `${browser}: BuildItOmi must use the OpenAI-compatible adapter`);
  assert.equal(builditomi.category, 'cloud');
  assert.equal(builditomi.baseUrl, 'https://api.builditomi.com/v1', `${browser}: BuildItOmi endpoint changed`);
  assert.equal(builditomi.model, 'arka-1.3-max');
  assert.equal(builditomi.contextWindow, 262144);
  assert.equal(builditomi.maxOutputTokens, 65536);
  assert.equal(builditomi.enabled, false);
  assert.equal(builditomi.apiKey, '');
  assert.equal(builditomi.supportsVision, true);
  assert.equal(builditomi.supportsTools, true);
  assert.equal(builditomi.supportsAskStreaming, true);
  assert.equal(builditomi.apiKeyUrl, 'https://arka.builditomi.com/keys');
  assert.ok(providerIconUrl('builditomi').endsWith('/builditomi.svg'));

  const haryai = ADDITIONAL_PROVIDER_DEFAULTS.haryai;
  assert.equal(haryai.type, 'openai', `${browser}: HaryAI must use the OpenAI-compatible adapter`);
  assert.equal(haryai.category, 'router');
  assert.equal(haryai.baseUrl, 'https://api.haryai.com/v1', `${browser}: HaryAI endpoint changed`);
  assert.equal(haryai.model, 'deepseek-v4.1-flash-1214');
  assert.equal(haryai.contextWindow, 1048576);
  assert.equal(haryai.enabled, false);
  assert.equal(haryai.apiKey, '');
  assert.equal(haryai.supportsVision, true);
  assert.equal(haryai.supportsTools, true);
  assert.equal(haryai.supportsAskStreaming, true);
  assert.equal(haryai.supportsStreamUsageOptions, false);
  assert.equal(haryai.apiKeyUrl, 'https://haryai.com/en/dashboard');
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.haryai.suggestions,
    ['deepseek-v4.1-flash-1214', 'claude-haiku-5-5', 'claude-sonnet-5-6', 'MiniMax-M4', 'kimi-k3.1-pro'],
  );
  assert.ok(providerIconUrl('haryai').endsWith('/haryai.svg'));

  const atlara = ADDITIONAL_PROVIDER_DEFAULTS.atlara;
  assert.equal(atlara.type, 'openai', `${browser}: Atlara must use the OpenAI-compatible adapter`);
  assert.equal(atlara.baseUrl, 'https://api.atlara.ai/v1', `${browser}: Atlara endpoint changed`);
  assert.equal(atlara.model, 'DeepSeek-V4.1-Flash');
  assert.equal(atlara.contextWindow, 1000000);
  assert.equal(atlara.enabled, false);
  assert.equal(atlara.apiKey, '');
  assert.equal(atlara.supportsVision, true);
  assert.equal(atlara.supportsTools, true);
  assert.equal(atlara.supportsAskStreaming, true);
  assert.equal(atlara.apiKeyUrl, 'https://cloud.atlara.ai');
  assert.equal(atlara.inputCostPerMillionUsd, 0.1575);
  assert.equal(atlara.outputCostPerMillionUsd, 0.4725);
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.atlara.suggestions,
    ['DeepSeek-V4.1-Flash', 'GLM-5.3', 'qwen/qwen3.8-27b', 'claude-haiku-5.5', 'sonnet-5.5', 'gpt-sol-6.2'],
  );
  assert.ok(providerIconUrl('atlara').endsWith('/atlara.svg'));

  const kunavo = ADDITIONAL_PROVIDER_DEFAULTS.kunavo;
  assert.equal(kunavo.type, 'openai');
  assert.equal(kunavo.baseUrl, 'https://api.kunavo.com/v1');
  assert.equal(kunavo.model, 'claude-haiku-4-5');
  assert.equal(kunavo.contextWindow, 200000);
  assert.equal(kunavo.maxOutputTokens, 64000);
  assert.equal(kunavo.enabled, false);
  assert.equal(kunavo.apiKey, '');
  assert.equal(kunavo.apiKeyUrl, 'https://kunavo.com/docs/authentication#api-keys');
  assert.equal(kunavo.supportsVision, true);
  assert.equal(kunavo.supportsTools, true);
  assert.equal(kunavo.supportsAskStreaming, true);
  assert.equal(kunavo.inputCostPerMillionUsd, 0.7);
  assert.equal(kunavo.cacheReadCostPerMillionUsd, 0.07);
  assert.equal(kunavo.cacheWriteCostPerMillionUsd, 0.875);
  assert.equal(kunavo.outputCostPerMillionUsd, 3.5);
  assert.deepEqual(ADDITIONAL_PROVIDER_UI.kunavo.suggestions, ['claude-haiku-4-5', 'claude-sonnet-4-6']);
  assert.ok(providerIconUrl('kunavo').endsWith('/kunavo.svg'));

  const niceai = ADDITIONAL_PROVIDER_DEFAULTS.niceai;
  assert.equal(niceai.type, 'openai');
  assert.equal(niceai.baseUrl, 'https://api.niceai.dev/v1');
  assert.equal(niceai.model, 'gpt-6.2-sol');
  assert.equal(niceai.enabled, false);
  assert.equal(niceai.apiKey, '');
  assert.equal(niceai.apiKeyUrl, 'https://niceai.dev/keys');
  assert.equal(niceai.supportsVision, true);
  assert.equal(niceai.supportsTools, true);
  assert.equal(niceai.supportsAskStreaming, true);
  assert.equal(niceai.inputCostPerMillionUsd, undefined);
  assert.equal(niceai.outputCostPerMillionUsd, undefined);
  assert.deepEqual(ADDITIONAL_PROVIDER_UI.niceai.suggestions, ['gpt-6.2-sol', 'gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6.1-sol', 'gpt-6-sol', 'gpt-6-astra']);
  assert.ok(providerIconUrl('niceai').endsWith('/niceai.svg'));

  const llmtr = ADDITIONAL_PROVIDER_DEFAULTS.llmtr;
  assert.equal(llmtr.type, 'openai', `${browser}: LLMTR must use the OpenAI-compatible adapter`);
  assert.equal(llmtr.baseUrl, 'https://llmtr.com/v1', `${browser}: LLMTR endpoint changed`);
  assert.equal(llmtr.model, 'qwen/qwen3.8-flash');
  assert.equal(llmtr.contextWindow, 1000000);
  assert.equal(llmtr.enabled, false);
  assert.equal(llmtr.apiKey, '');
  assert.equal(llmtr.supportsVision, true);
  assert.equal(llmtr.supportsTools, true);
  assert.equal(llmtr.supportsAskStreaming, true);
  assert.equal(llmtr.apiKeyUrl, 'https://llmtr.com/dashboard/keys');
  assert.ok(providerIconUrl('llmtr').endsWith('/llmtr.svg'));
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.llmtr.suggestions,
    ['qwen/qwen3.8-flash', 'qwen/qwen3.8-max', 'mistral/mistral-large-4', 'qwen/qwen3.8-27b-free'],
  );

  const hopscotch = ADDITIONAL_PROVIDER_DEFAULTS.hopscotch;
  assert.equal(hopscotch.type, 'openai', `${browser}: Hopscotch must use the OpenAI-compatible adapter`);
  assert.equal(hopscotch.baseUrl, 'https://api.hopscotchlabs.ai/v1', `${browser}: Hopscotch endpoint changed`);
  assert.equal(hopscotch.model, 'z-ai/glm-5.3');
  assert.equal(hopscotch.contextWindow, 1000000);
  assert.equal(hopscotch.enabled, false);
  assert.equal(hopscotch.apiKey, '');
  assert.equal(hopscotch.supportsVision, false);
  assert.equal(hopscotch.supportsTools, true);
  assert.equal(hopscotch.supportsAskStreaming, true);
  assert.equal(hopscotch.apiKeyUrl, 'https://platform.hopscotchlabs.ai/keys');
  assert.ok(providerIconUrl('hopscotch').endsWith('/hopscotch.svg'));
  assert.deepEqual(
    ADDITIONAL_PROVIDER_UI.hopscotch.suggestions,
    ['z-ai/glm-5.3', 'google-aistudio/gemini-4-neon', 'anthropic/claude-sonnet-4-6', 'anthropic/claude-haiku-4-5-20251001'],
  );

  const aigrow = ADDITIONAL_PROVIDER_DEFAULTS.aigrow;
  assert.equal(aigrow.type, 'openai', `${browser}: AIGROW must use the OpenAI-compatible adapter`);
  assert.equal(aigrow.baseUrl, 'https://aigrow.gg/v1', `${browser}: AIGROW endpoint changed`);
  assert.equal(aigrow.model, 'claude-haiku-5.5');
  assert.equal(aigrow.contextWindow, 1000000);
  assert.equal(aigrow.enabled, false);
  assert.equal(aigrow.apiKey, '');
  assert.equal(aigrow.supportsVision, true);
  assert.equal(aigrow.supportsTools, true);
  assert.equal(aigrow.supportsAskStreaming, true);
  assert.ok(providerIconUrl('aigrow').endsWith('/aigrow.svg'));

  const onomeo = ADDITIONAL_PROVIDER_DEFAULTS.onomeo;
  assert.equal(onomeo.type, 'openai', `${browser}: onomeo must use the OpenAI-compatible adapter`);
  assert.equal(onomeo.baseUrl, 'https://onomeo.com/v1', `${browser}: onomeo endpoint changed`);
  assert.equal(onomeo.model, 'deepseek-v4.1-flash');
  assert.equal(onomeo.contextWindow, 1048576);
  assert.equal(onomeo.enabled, false);
  assert.equal(onomeo.apiKey, '');
  assert.equal(onomeo.supportsVision, true);
  assert.equal(onomeo.maxImagesPerRequest, 8);
  assert.equal(onomeo.supportsTools, true);
  assert.equal(onomeo.supportsAskStreaming, true);
  assert.ok(providerIconUrl('onomeo').endsWith('/onomeo.svg'));

  const openllm = ADDITIONAL_PROVIDER_DEFAULTS.openllm;
  assert.equal(openllm.type, 'openai', `${browser}: OpenLLM must use the OpenAI-compatible adapter`);
  assert.equal(openllm.baseUrl, 'https://www.openllm.sh/v1', `${browser}: OpenLLM endpoint changed`);
  assert.equal(openllm.model, 'lite');
  assert.equal(openllm.contextWindow, 200000);
  assert.equal(openllm.enabled, false);
  assert.equal(openllm.apiKey, '');
  assert.equal(openllm.supportsTools, true);
  assert.equal(openllm.supportsAskStreaming, true);
  assert.ok(providerIconUrl('openllm').endsWith('/openllm.svg'));

  const runcrate = ADDITIONAL_PROVIDER_DEFAULTS.runcrate;
  assert.equal(runcrate.type, 'openai', `${browser}: Runcrate must use the OpenAI-compatible adapter`);
  assert.equal(runcrate.baseUrl, 'https://api.runcrate.ai/v1', `${browser}: Runcrate endpoint changed`);
  assert.equal(runcrate.model, 'deepseek-ai/DeepSeek-V4.1-Flash');
  assert.equal(runcrate.contextWindow, 1048576);
  assert.equal(runcrate.enabled, false);
  assert.equal(runcrate.apiKey, '');
  assert.equal(runcrate.supportsTools, true);
  assert.equal(runcrate.supportsAskStreaming, true);
  assert.ok(providerIconUrl('runcrate').endsWith('/runcrate.svg'));

  const ioNet = ADDITIONAL_PROVIDER_DEFAULTS['io-net'];
  assert.equal(ioNet.type, 'openai', `${browser}: IO.NET must use the OpenAI-compatible adapter`);
  assert.equal(ioNet.baseUrl, 'https://api.intelligence.io.solutions/api/v1', `${browser}: IO.NET endpoint changed`);
  assert.ok(ioNet.model, `${browser}: IO.NET needs a default model`);

  const synthetic = ADDITIONAL_PROVIDER_DEFAULTS.synthetic;
  assert.equal(synthetic.type, 'openai', `${browser}: Synthetic must use the OpenAI-compatible adapter`);
  assert.equal(synthetic.baseUrl, 'https://api.synthetic.new/openai/v1', `${browser}: Synthetic endpoint changed`);
  assert.ok(synthetic.model, `${browser}: Synthetic needs a default model`);

  const freebuff = ADDITIONAL_PROVIDER_DEFAULTS.freebuff2api;
  assert.equal(freebuff.type, 'openai', `${browser}: Freebuff2API must use the OpenAI-compatible adapter`);
  assert.equal(freebuff.category, 'local', `${browser}: Freebuff2API must be a local proxy card`);
  assert.equal(freebuff.baseUrl, 'http://127.0.0.1:8080/v1', `${browser}: Freebuff2API default endpoint changed`);
  assert.equal(freebuff.requiresModel, true, `${browser}: Freebuff2API must require a selected model`);
  assert.equal(freebuff.requiresApiKey, undefined, `${browser}: Freebuff2API API key must remain optional`);
  assert.equal(ADDITIONAL_PROVIDER_UI.freebuff2api.apiKeyPlaceholder, 'Optional proxy API key', `${browser}: Freebuff2API API key hint changed`);

  const colibri = ADDITIONAL_PROVIDER_DEFAULTS.colibri;
  assert.equal(colibri.type, 'openai', `${browser}: Colibri must use the OpenAI-compatible adapter`);
  assert.equal(colibri.category, 'local', `${browser}: Colibri must be a local engine card`);
  assert.equal(colibri.baseUrl, 'http://127.0.0.1:8000/v1', `${browser}: Colibri default endpoint changed`);
  assert.equal(colibri.requiresModel, true, `${browser}: Colibri must require a selected model`);
  assert.equal(colibri.requiresApiKey, undefined, `${browser}: Colibri API key must remain optional`);
  assert.equal(ADDITIONAL_PROVIDER_UI.colibri.apiKeyPlaceholder, 'Optional API key (colibri key)', `${browser}: Colibri API key hint changed`);
  assert.ok(providerIconUrl('colibri').endsWith('/colibri.svg'));

  const { providerCategories } = await import(
    pathToFileURL(path.join(prefix, 'providers', 'provider-categories.js')).href
  );
  assert.deepEqual(providerCategories('nearai', ADDITIONAL_PROVIDER_DEFAULTS.nearai), ['router', 'private', 'uncensored']);
  assert.deepEqual(providerCategories('trustedrouter', ADDITIONAL_PROVIDER_DEFAULTS.trustedrouter), ['router']);
  assert.deepEqual(providerCategories('venice', ADDITIONAL_PROVIDER_DEFAULTS.venice), ['router', 'private', 'uncensored']);
  assert.deepEqual(providerCategories('abliteration', ADDITIONAL_PROVIDER_DEFAULTS.abliteration), ['cloud', 'uncensored']);
  assert.deepEqual(providerCategories('privatemode-ai', ADDITIONAL_PROVIDER_DEFAULTS['privatemode-ai']), ['local', 'private']);

  const uncensoredCatalogExpectations = [
    ['bf16', 'https://api.bf16.ai/v1', 'deepseek/deepseek-v4.1-flash-uncensored', ['router', 'private', 'uncensored']],
    ['bitcoin-com-ai', 'https://ai.bitcoin.com/api/v1', 'deepseek/deepseek-v4.1-flash-abliterated', ['router', 'uncensored']],
    ['dagon', 'https://inference.dagon.so/v1', 'deepseek-v4.1-flash-abliterated', ['router', 'private', 'uncensored']],
    ['experientiallabs', 'https://api.experientiallabs.ai/v1', 'gpt-6-luna', ['router', 'private', 'uncensored']],
    ['heabsy', 'https://api.heabsy.com/v1', 'qwen38', ['router', 'private', 'uncensored']],
    ['lebrel', 'https://attested.lebrel.ai/v1', 'lebrel/deepseek-v4.1-flash-uncensored', ['router', 'private', 'uncensored']],
    ['lutheos', 'https://lutheos.com/v1', 'deepseek-v4.1-flash-abliterated', ['cloud', 'private', 'uncensored']],
    ['lyber', 'https://api.lyber.ai/v1', 'deepseek-v4.1-flash-1017-abliterated', ['router', 'private', 'uncensored']],
    ['martllm', 'https://api.martllm.com/v1', 'deepseek/deepseek-v4-1-flash-1017-uncensored', ['router', 'uncensored']],
    ['morse', 'https://inference.trymorse.ai/v1', 'deepseek-ai/deepseek-v4.1-flash-uncensored', ['router', 'private', 'uncensored']],
    ['nodecode', 'https://api.nodecode.ai/v1', 'nodecode-cyber-v1', ['cloud', 'private', 'uncensored']],
    ['notholy', 'https://api.notholy.com/v1', 'notholy-vector', ['cloud', 'private', 'uncensored']],
    ['openuncensored', 'https://api.openuncensored.com/v1', 'deepseek-v4.1-flash-1017-uncensored', ['router', 'uncensored']],
    ['phala', 'https://inference.phala.com/v1', 'phala/deepseek-v4.1-flash-1017-uncensored', ['cloud', 'private', 'uncensored']],
    ['redpill', 'https://api.redpill.ai/v1', 'phala/deepseek-v4.1-flash-1017-uncensored', ['router', 'private', 'uncensored']],
    ['refuseless', 'https://api.refuseless.com/v1', 'deepseek-v4.1-flash-abliterated', ['cloud', 'uncensored']],
    ['routerhub', 'https://api.routerhub.ai/v1', 'deepseek/deepseek-v4.1-flash', ['router', 'uncensored']],
    ['scrokroad', 'https://api.scrokroad.com/v1', 'deepseek-v4.1-flash-uncensored', ['cloud', 'uncensored']],
    ['silkcompute', 'https://api.silkcompute.com/v1', 'deepseek-v4.1-flash-1017-uncensored', ['cloud', 'private', 'uncensored']],
    ['uncensoredai', 'https://uncensoredai.click/v1', 'DeepSeek_V4.1_Flash_1017_Fast_Uncensored', ['cloud', 'uncensored']],
    ['uncensoredlabs', 'https://uncensoredlabs.dev/v1', 'deepseek-v4.1-flash-1017-abliterated', ['cloud', 'uncensored']],
    ['uncensoredllm', 'https://api.uncensoredllm.ai/v1', 'deepseek-v4.1-flash-1017-abliterated', ['router', 'uncensored']],
    ['unlid', 'https://api.unlid.ai/v1', 'deepseek-v4.1-flash-abliterated-fast', ['router', 'uncensored']],
    ['unquant', 'https://api.unquant-ai.com/v1', 'deepseek-v4.1-flash-1017', ['cloud']],
    ['unrestrictable', 'https://api.unrestrictable.ai/v1', 'deepseek-v4.1-flash-1017-abliterated', ['router', 'uncensored']],
    ['unrestricted-sh', 'https://api.unrestricted.sh/v1', 'deepseek-v4.1-flash-uncensored', ['cloud', 'private', 'uncensored']],
  ];
  for (const [id, baseUrl, model, expectedCategories] of uncensoredCatalogExpectations) {
    const entry = ADDITIONAL_PROVIDER_DEFAULTS[id];
    assert.ok(entry, `${browser}: missing ${id}`);
    assert.equal(entry.type, 'openai', `${browser}: ${id} must use OpenAI-compatible adapter`);
    assert.equal(entry.baseUrl, baseUrl, `${browser}: ${id} baseUrl mismatch`);
    assert.equal(entry.model, model, `${browser}: ${id} default model mismatch`);
    assert.equal(entry.enabled, false, `${browser}: ${id} must start disabled`);
    assert.equal(entry.supportsTools, true, `${browser}: ${id} tools should stay enabled`);
    assert.equal(entry.supportsAskStreaming, true, `${browser}: ${id} Ask streaming should stay enabled`);
    assert.deepEqual(providerCategories(id, entry), expectedCategories, `${browser}: ${id} categories mismatch`);
    assert.ok(providerIconUrl(id).endsWith(`/${id}.svg`), `${browser}: ${id} icon mapping mismatch`);
  }
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS['bitcoin-com-ai'].supportsVision, false, `${browser}: Bitcoin.com AI vision is unverified`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.dagon.supportsVision, false, `${browser}: Dagon default model is text-only`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.lyber.supportsVision, false, `${browser}: Lyber vision is unverified`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.lyber.maxOutputTokens, 126976, `${browser}: Lyber maxOutputTokens mismatch`);
  assert.ok(ADDITIONAL_PROVIDER_UI.lyber.suggestions.includes('kimi-k31-pro-abliterated'), `${browser}: Lyber Kimi slug mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.nodecode.supportsVision, true, `${browser}: Nodecode Cyber v1 supports vision`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.nodecode.supportsStreamUsageOptions, true, `${browser}: Nodecode supports streaming usage`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.nodecode.maxOutputTokens, 131072, `${browser}: Nodecode maxOutputTokens mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.nodecode.inputCostPerMillionUsd, 0.33, `${browser}: Nodecode input pricing mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.nodecode.cacheReadCostPerMillionUsd, 0.009, `${browser}: Nodecode cache-read pricing mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.nodecode.outputCostPerMillionUsd, 1.32, `${browser}: Nodecode output pricing mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_UI.nodecode.apiKeyPlaceholder, 'sk-nc-...', `${browser}: Nodecode key placeholder mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.notholy.supportsVision, true, `${browser}: NotHoly Vector Flash 1214 takes image input`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.notholy.maxOutputTokens, 131072, `${browser}: NotHoly maxOutputTokens mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.notholy.inputCostPerMillionUsd, 0.14, `${browser}: NotHoly input pricing mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.notholy.cacheReadCostPerMillionUsd, 0.027, `${browser}: NotHoly cache-read pricing mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.notholy.outputCostPerMillionUsd, 0.52, `${browser}: NotHoly output pricing mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_UI.notholy.apiKeyPlaceholder, 'nh_live_...', `${browser}: NotHoly key placeholder mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.scrokroad.supportsStreamUsageOptions, true, `${browser}: Scrokroad stream usage options mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_DEFAULTS.scrokroad.maxOutputTokens, 32768, `${browser}: Scrokroad maxOutputTokens mismatch`);
  assert.equal(ADDITIONAL_PROVIDER_UI.scrokroad.apiKeyPlaceholder, 'sk_sr_...', `${browser}: Scrokroad key placeholder mismatch`);
  assert.ok(ADDITIONAL_PROVIDER_UI.scrokroad.suggestions.includes('glm-5.4-uncensored'), `${browser}: Scrokroad GLM-5.4 suggestion missing`);

  const manager = fs.readFileSync(path.join(prefix, 'providers', 'manager.js'), 'utf8');
  assert.match(manager, /LOCAL_MODEL_LIST_PROVIDER_IDS = \[[^\]]*'freebuff2api'/, `${browser}: Freebuff2API model discovery is not enabled`);

  // Exercise the upgrade/save/reload path and actual adapter transport. Adding
  // a catalog entry must make it available to existing installations without
  // replacing their selected model or requiring a storage reset.
  const originalChrome = globalThis.chrome;
  const originalBrowser = globalThis.browser;
  const originalFetch = globalThis.fetch;
  const stored = {
    activeProvider: 'openai',
    providers: {
      openai: { configured: true, apiKey: 'existing-test-key', model: 'gpt-5.6-terra' },
      aigrow: { ...aigrow, model: 'grok-4.7', contextWindow: 1000000 },
    },
  };
  globalThis.chrome = {
    storage: { local: {
      async get(keys) {
        const requested = Array.isArray(keys) ? keys : [keys];
        return Object.fromEntries(requested.map(key => [key, structuredClone(stored[key])]));
      },
      async set(values) { Object.assign(stored, structuredClone(values)); },
      async remove(keys) { for (const key of Array.isArray(keys) ? keys : [keys]) delete stored[key]; },
    } },
  };
  globalThis.browser = globalThis.chrome;
  try {
    const { ProviderManager } = await import(pathToFileURL(path.join(prefix, 'providers', 'manager.js')).href);
    const providers = new ProviderManager();
    await providers.load();
    const allProviders = providers.getAll();
    const { Agent } = await import(pathToFileURL(path.join(prefix, 'agent', 'agent.js')).href);
    const agent = new Agent({});
    const morse = providers.providers.get('morse');
    assert.equal(morse.supportsVision, true, `${browser}: Morse's default supports images`);
    for (const model of ['z-ai/glm-5.3', 'z-ai/glm-5.3-uncensored', 'z-ai/glm-5.3-flash']) {
      await providers.updateProvider('morse', { apiKey: 'synthetic-morse-key', model });
      assert.equal(providers.providers.get('morse').supportsVision, model.endsWith('-flash'),
        `${browser}: resolve Morse vision for ${model}`);
    }
    await providers.updateProvider('morse', { model: morse.model });
    const worldrouterCard = providers.providers.get('worldrouter');
    assert.equal(worldrouterCard.supportsVision, true, `${browser}: WorldRouter's default supports images`);
    for (const model of ['kimi-k3', 'deepseek-v4-flash', 'deepseek-v4-pro', 'glm-5.3']) {
      await providers.updateProvider('worldrouter', { apiKey: 'synthetic-worldrouter-key', model });
      assert.equal(providers.providers.get('worldrouter').supportsVision, model === 'kimi-k3',
        `${browser}: resolve WorldRouter vision for ${model}`);
    }
    await providers.updateProvider('worldrouter', { model: worldrouterCard.model });
    const impactRelayTextOnly = new Set([
      'glm-5.4-uncensored',
      'abliterated-model-large-v2',
      'kimi-k3.1-pro-abliterated',
      'deepseek-v4-pro-uncensored',
      'beam-1-free',
    ]);
    const impactRelayCard = providers.providers.get('impact-relay');
    assert.equal(impactRelayCard.supportsVision, true, `${browser}: Impact Relay's default supports images`);
    for (const model of [impactRelayCard.model, 'nemotron-3.5-super-vl-free', ...impactRelayTextOnly]) {
      await providers.updateProvider('impact-relay', { apiKey: 'synthetic-impact-relay-key', model });
      assert.equal(providers.providers.get('impact-relay').supportsVision, !impactRelayTextOnly.has(model),
        `${browser}: resolve Impact Relay vision for ${model}`);
    }
    await providers.updateProvider('impact-relay', { model: impactRelayCard.model });
    const bf16Card = providers.providers.get('bf16');
    assert.equal(bf16Card.supportsVision, true, `${browser}: bf16.ai's default supports images`);
    for (const model of [
      bf16Card.model,
      'deepseek/deepseek-v4.1-flash-uncensored-fast',
      'qwen/qwen4-35b-a3b-uncensored',
      'zai-org/glm-5.3-flash-uncensored',
      'zai-org/glm-5.3-uncensored',
      'moonshotai/kimi-k3.1-pro-uncensored',
      'bf16/auto',
      'bf16/auto:fast',
      'bf16/auto:coding',
      'bf16/auto:reasoning',
    ]) {
      await providers.updateProvider('bf16', { apiKey: 'synthetic-bf16-key', model });
      assert.equal(
        providers.providers.get('bf16').supportsVision,
        model !== 'zai-org/glm-5.3-uncensored',
        `${browser}: resolve bf16.ai vision for ${model}`,
      );
    }
    await providers.updateProvider('bf16', { model: bf16Card.model });
    const gmicloudCard = providers.providers.get('gmicloud');
    assert.equal(gmicloudCard.supportsVision, true, `${browser}: GMI Cloud's default supports images`);
    for (const [model, vision] of [
      [gmicloudCard.model, true],
      ['MiniMaxAI/MiniMax-M3.1-Flash', true],
      ['moonshotai/kimi-k3.1-pro', true],
      ['deepseek-ai/DeepSeek-V4-Flash', false],
      ['zai-org/GLM-5.3', false],
    ]) {
      await providers.updateProvider('gmicloud', { apiKey: 'synthetic-gmicloud-key', model });
      assert.equal(providers.providers.get('gmicloud').supportsVision, vision, `${browser}: resolve GMI Cloud vision for ${model}`);
    }
    await providers.updateProvider('gmicloud', { model: gmicloudCard.model });
    const flatkeyCard = providers.providers.get('flatkey');
    assert.equal(flatkeyCard.supportsVision, false, `${browser}: Flatkey's default model keeps vision off`);
    for (const [model, vision] of [
      [flatkeyCard.model, false],
      ['qwen3.8-max', true],
      ['qwen3.8-flash', true],
      ['deepseek-v4-flash', false],
      ['deepseek-v4-pro', false],
      ['glm-5.3', false],
    ]) {
      await providers.updateProvider('flatkey', { apiKey: 'synthetic-flatkey-key', model });
      assert.equal(providers.providers.get('flatkey').supportsVision, vision, `${browser}: resolve Flatkey vision for ${model}`);
    }
    await providers.updateProvider('flatkey', { model: flatkeyCard.model });
    const trustedrouterCard = providers.providers.get('trustedrouter');
    assert.equal(trustedrouterCard.supportsVision, true, `${browser}: TrustedRouter's default model reads screenshots`);
    for (const [model, vision] of [
      [trustedrouterCard.model, true],
      ['trustedrouter/confidential', false],
      ['trustedrouter/zdr', false],
      ['trustedrouter/e2e', false],
      ['deepseek/deepseek-v4.1-flash-1214', false],
      ['trustedrouter/auto', true],
      ['z-ai/glm-5.3-flash', true],
      ['moonshotai/kimi-k3.1-pro', true],
      ['anthropic/claude-haiku-5.5', true],
    ]) {
      await providers.updateProvider('trustedrouter', { apiKey: 'synthetic-trustedrouter-key', model });
      assert.equal(providers.providers.get('trustedrouter').supportsVision, vision, `${browser}: resolve TrustedRouter vision for ${model}`);
    }
    await providers.updateProvider('trustedrouter', { model: trustedrouterCard.model });
    const oaklmCard = providers.providers.get('oaklm');
    assert.equal(oaklmCard.supportsVision, false, `${browser}: OakLM's default model keeps vision off`);
    for (const [model, vision] of [
      [oaklmCard.model, false],
      ['deepseek-v4-pro-0813', false],
      ['glm-5.3', false],
      ['glm-5.4', true],
      ['kimi-k3.1-pro', true],
      ['kimi-k3.2-flash', false],
    ]) {
      await providers.updateProvider('oaklm', { apiKey: 'synthetic-oaklm-key', model });
      assert.equal(providers.providers.get('oaklm').supportsVision, vision, `${browser}: resolve OakLM vision for ${model}`);
    }
    await providers.updateProvider('oaklm', { model: oaklmCard.model });
    const quicksilverproCard = providers.providers.get('quicksilverpro');
    assert.equal(quicksilverproCard.supportsVision, false, `${browser}: QuickSilver Pro's default model keeps vision off`);
    for (const [model, vision] of [
      [quicksilverproCard.model, false],
      ['qwen4-35b-a3b', false],
      ['deepseek-v4-flash', false],
      ['deepseek-v4-pro', false],
      ['glm-5.3', false],
      ['qwen4-max', true],
      ['kimi-k3.1-pro', true],
      ['gpt-6.2-sol', true],
    ]) {
      await providers.updateProvider('quicksilverpro', { apiKey: 'synthetic-quicksilverpro-key', model });
      assert.equal(providers.providers.get('quicksilverpro').supportsVision, vision, `${browser}: resolve QuickSilver Pro vision for ${model}`);
    }
    await providers.updateProvider('quicksilverpro', { model: quicksilverproCard.model });
    const aiapiNetworkCard = providers.providers.get('aiapi-network');
    assert.equal(aiapiNetworkCard.supportsVision, true, `${browser}: AI API's default model supports images`);
    for (const [model, vision] of [
      [aiapiNetworkCard.model, true],
      ['deepseek-v4-flash', false],
      ['deepseek-v4-pro', false],
      ['glm-5.3', false],
      ['glm-5.4', true],
      ['gpt-6.1-terra', true],
    ]) {
      await providers.updateProvider('aiapi-network', { apiKey: 'synthetic-aiapi-network-key', model });
      assert.equal(providers.providers.get('aiapi-network').supportsVision, vision, `${browser}: resolve AI API vision for ${model}`);
    }
    await providers.updateProvider('aiapi-network', { model: aiapiNetworkCard.model });
    const voightCard = providers.providers.get('voight');
    assert.equal(voightCard.supportsVision, true, `${browser}: Voight's default model supports images`);
    for (const [model, vision] of [
      [voightCard.model, true],
      ['qwen/qwen4-35b-a3b', true],
      ['z-ai/glm-5.4', true],
      ['google/gemini-3.8-flash', true],
      ['z-ai/glm-4.7', false],
      ['openai/gpt-oss-20b', false],
      ['ornith/ornith-9b', false],
      ['mistralai/mistral-5-nano', false],
    ]) {
      await providers.updateProvider('voight', { apiKey: 'synthetic-voight-key', model });
      assert.equal(providers.providers.get('voight').supportsVision, vision, `${browser}: resolve Voight vision for ${model}`);
    }
    await providers.updateProvider('voight', { model: voightCard.model });

    const haryaiCard = providers.providers.get('haryai');
    assert.equal(haryaiCard.supportsVision, false, `${browser}: HaryAI's default model keeps vision off`);
    for (const [model, vision] of [
      [haryaiCard.model, false],
      ['deepseek-flash', false],
      ['deepseek-v4-flash', false],
      ['deepseek-v4-pro', false],
      ['claude-haiku-5-5', true],
      ['claude-sonnet-5-6', true],
      ['MiniMax-M4', true],
      ['kimi-k3.1-pro', true],
    ]) {
      await providers.updateProvider('haryai', { apiKey: 'synthetic-haryai-key', model });
      assert.equal(providers.providers.get('haryai').supportsVision, vision, `${browser}: resolve HaryAI vision for ${model}`);
    }
    await providers.updateProvider('haryai', { model: haryaiCard.model });
    const martllmCard = providers.providers.get('martllm');
    assert.equal(martllmCard.supportsVision, true, `${browser}: MartLLM's default model supports images`);
    for (const [model, vision] of [
      [martllmCard.model, true],
      ['abliteration-ai/abliteration-abliterated-model-large-flash', true],
      ['deepseek/deepseek-v4-flash', false],
    ]) {
      await providers.updateProvider('martllm', { apiKey: 'synthetic-martllm-key', model });
      assert.equal(providers.providers.get('martllm').supportsVision, vision, `${browser}: resolve MartLLM vision for ${model}`);
    }
    await providers.updateProvider('martllm', { model: martllmCard.model });
    const scrokroadCard = providers.providers.get('scrokroad');
    assert.equal(scrokroadCard.supportsVision, false, `${browser}: Scrokroad's default model keeps vision off`);
    for (const [model, vision] of [
      ['qwen4-35b-uncensored', true],
      ['glm-5.3-flash-uncensored', true],
      ['kimi-k3.1-pro-uncensored', true],
      ['deepseek-v4.1-flash', false],
      ['deepseek-v4.1-flash-1214', false],
      ['deepseek-v4.1-flash-uncensored-turbo', false],
      ['glm-5.3-uncensored', false],
      ['minimax-m3.1-flash', false],
      ['waypoint-1.0', false],
    ]) {
      await providers.updateProvider('scrokroad', { apiKey: 'synthetic-scrokroad-key', model });
      assert.equal(providers.providers.get('scrokroad').supportsVision, vision, `${browser}: Scrokroad vision mismatch for ${model}`);
    }
    await providers.updateProvider('scrokroad', { model: scrokroadCard.model });
    // Cards saved before the vision flag flipped, through load(): what is stored, what is used, and no write on reload.
    const { supportsVision: _flag, ...savedScrokroad } = structuredClone(ADDITIONAL_PROVIDER_DEFAULTS.scrokroad);
    const savedCards = [
      ['no vision key', {}, true],
      ['vision false', { supportsVision: false }, true],
      ['saved key', { supportsVision: false, apiKey: 'synthetic-scrokroad-key', configured: true }, false],
      ['other model', { supportsVision: false, model: 'qwen4-35b-uncensored' }, false],
      ['other base URL', { supportsVision: false, baseUrl: 'https://proxy.example.test/v1' }, false],
    ];
    const suiteChrome = globalThis.chrome;
    const suiteBrowser = globalThis.browser;
    try {
      for (const [name, changes, flag] of savedCards) {
        const local = { providers: { scrokroad: { ...savedScrokroad, configured: false, ...changes } } };
        let providerWrites = 0;
        const storage = { local: {
          async get(keys) {
            return Object.fromEntries([keys].flat().filter(key => key in local).map(key => [key, structuredClone(local[key])]));
          },
          async set(values) {
            if ('providers' in values) providerWrites += 1;
            Object.assign(local, structuredClone(values));
          },
          async remove(keys) { for (const key of [keys].flat()) delete local[key]; },
        } };
        globalThis.chrome = { storage };
        globalThis.browser = globalThis.chrome;
        const first = new ProviderManager();
        await first.load();
        const card = first.providers.get('scrokroad');
        assert.equal(card.config.supportsVision, flag, `${browser}: Scrokroad saved card (${name}) flag`);
        assert.equal(card.supportsVision, false, `${browser}: Scrokroad saved card (${name}) must not send images`);
        for (const [key, value] of Object.entries(changes)) {
          if (key !== 'supportsVision') assert.equal(card.config[key], value, `${browser}: Scrokroad saved card (${name}) keeps ${key}`);
        }
        await first.save();
        providerWrites = 0;
        const saved = structuredClone(local.providers);
        const second = new ProviderManager();
        await second.load();
        assert.equal(providerWrites, 0, `${browser}: Scrokroad saved card (${name}) must not be rewritten on reload`);
        assert.deepEqual(local.providers, saved);
        assert.equal(second.providers.get('scrokroad').config.supportsVision, flag);
      }
    } finally {
      globalThis.chrome = suiteChrome;
      globalThis.browser = suiteBrowser;
    }
    const morseProvider = providers.providers.get('morse');
    const morseTool = {
      type: 'function',
      function: { name: 'get_status', parameters: { type: 'object', properties: {} } },
    };
    const morseToolCall = {
      id: 'call_morse_status',
      type: 'function',
      function: { name: 'get_status', arguments: '{}' },
    };
    const reasoning = 'Check status before answering.';
    const morseRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://inference.trymorse.ai/v1/chat/completions');
      morseRequests.push(JSON.parse(options.body));
      return Response.json({
        choices: morseRequests.length === 1
          ? [{ message: { content: null, tool_calls: [morseToolCall], reasoning_content: reasoning }, finish_reason: 'tool_calls' }]
          : [{ message: { content: 'Ready' }, finish_reason: 'stop' }],
      });
    };
    const morseMessages = [{ role: 'user', content: 'Check status.' }];
    const morseOptions = { tools: [morseTool] };
    const first = await morseProvider.chat(morseMessages, morseOptions);
    const assistant = { role: 'assistant', content: null, tool_calls: first.toolCalls };
    const replayable = agent._withResponseItems(assistant, first.responseItems, first.reasoningContent, morseProvider);
    const toolResult = { role: 'tool', tool_call_id: morseToolCall.id, content: 'ready' };
    const followUp = await morseProvider.chat([...morseMessages, replayable, toolResult], morseOptions);
    assert.equal(followUp.content, 'Ready');
    assert.deepEqual(morseRequests[1].tools, [morseTool]);
    assert.deepEqual(morseRequests[1].messages, [
      ...morseMessages, { ...assistant, reasoning_content: reasoning }, toolResult,
    ], `${browser}: Morse's follow-up must replay reasoning and preserve the tool call ID`);
    const otherEndpoint = providers._createProvider('morse', {
      ...morseProvider.config,
      baseUrl: 'https://example.com/v1',
    });
    assert.deepEqual(otherEndpoint._chatMessages([replayable]), [assistant],
      `${browser}: a custom endpoint must not inherit Morse reasoning replay`);
    agent._expireCurrentToolReasoning([replayable]);
    assert.deepEqual(replayable, assistant, `${browser}: expire Morse reasoning on the next user turn`);

    for (const model of ADDITIONAL_PROVIDER_UI.greenpt.suggestions) {
      await providers.updateProvider('greenpt', { apiKey: 'fixture-greenpt', model });
      globalThis.fetch = async (url, options) => {
        assert.equal(String(url), 'https://api.greenpt.ai/v1/chat/completions');
        assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer fixture-greenpt');
        assert.equal(JSON.parse(options.body).model, model);
        return Response.json({ choices: [{ message: { content: 'Ready' }, finish_reason: 'stop' }] });
      };
      assert.equal((await providers.providers.get('greenpt').chat(morseMessages)).content, 'Ready');
    }

    await providers.updateProvider('llmtr', { apiKey: 'synthetic-llmtr-key' });
    const llmtrProvider = providers.providers.get('llmtr');
    const llmtrRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://llmtr.com/v1/chat/completions');
      const body = JSON.parse(options.body);
      llmtrRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    for (const model of ['qwen/qwen3.8-flash', 'qwen/qwen3.8-max']) {
      await providers.updateProvider('llmtr', { model });
      const result = await providers.testProvider('llmtr');
      assert.equal(result.ok, true, `${browser}: LLMTR connection probe must succeed`);
      assert.equal(llmtrRequests.at(-1).model, model);
      assert.equal(llmtrRequests.at(-1).max_tokens, 48);
    }
    const llmtrResult = await llmtrProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(llmtrRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(llmtrRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(llmtrResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('hopscotch', { apiKey: 'synthetic-hopscotch-key' });
    const hopscotchProvider = providers.providers.get('hopscotch');
    const hopscotchRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.hopscotchlabs.ai/v1/chat/completions');
      const body = JSON.parse(options.body);
      hopscotchRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    for (const model of ['z-ai/glm-5.3', 'google-aistudio/gemini-4-neon']) {
      await providers.updateProvider('hopscotch', { model });
      const result = await providers.testProvider('hopscotch');
      assert.equal(result.ok, true, `${browser}: Hopscotch connection probe must succeed`);
      assert.equal(hopscotchRequests.at(-1).model, model);
      assert.equal(hopscotchRequests.at(-1).max_tokens, 5);
    }
    const hopscotchResult = await hopscotchProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(hopscotchRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(hopscotchRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(hopscotchResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('impact-relay', { apiKey: 'synthetic-impact-relay-key' });
    const impactRelayProvider = providers.providers.get('impact-relay');
    const impactRelayRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.impact-relay.com/v1/chat/completions');
      assert.equal(options.headers.Authorization, 'Bearer synthetic-impact-relay-key');
      const body = JSON.parse(options.body);
      impactRelayRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const impactRelayProbe = await providers.testProvider('impact-relay');
    assert.equal(impactRelayProbe.ok, true, `${browser}: Impact Relay connection probe must succeed`);
    assert.equal(impactRelayRequests.at(-1).model, 'qwen3.8-27b-free');
    assert.equal(impactRelayRequests.at(-1).max_tokens, 48);
    const impactRelayResult = await impactRelayProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(impactRelayRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(impactRelayRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(impactRelayResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('straitly', { apiKey: 'synthetic-straitly-key' });
    const straitlyProvider = providers.providers.get('straitly');
    const straitlyRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.straitly.ai/v1/chat/completions');
      assert.equal(options.headers.Authorization, 'Bearer synthetic-straitly-key');
      const body = JSON.parse(options.body);
      straitlyRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const straitlyProbe = await providers.testProvider('straitly');
    assert.equal(straitlyProbe.ok, true, `${browser}: Straitly connection probe must succeed`);
    assert.equal(straitlyRequests.at(-1).model, 'deepseek/deepseek-v4-1-flash-1017');
    assert.equal(straitlyRequests.at(-1).max_tokens, 48);
    const straitlyResult = await straitlyProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(straitlyRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(straitlyRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(straitlyResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('bf16', { apiKey: 'synthetic-bf16-key' });
    const bf16Provider = providers.providers.get('bf16');
    const bf16Requests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.bf16.ai/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-bf16-key');
      const body = JSON.parse(options.body);
      bf16Requests.push(body);
      if (body.stream) {
        return new Response('data: {"choices":[{"delta":{"content":"Ready"}}]}\n\ndata: [DONE]\n\n', {
          headers: { 'Content-Type': 'text/event-stream' },
        });
      }
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const bf16Probe = await providers.testProvider('bf16');
    assert.equal(bf16Probe.ok, true, `${browser}: bf16.ai connection probe must succeed`);
    assert.equal(bf16Requests.at(-1).model, 'deepseek/deepseek-v4.1-flash-uncensored');
    assert.equal(bf16Requests.at(-1).max_tokens, 48);
    const bf16Result = await bf16Provider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(bf16Requests.at(-1).tool_choice, 'auto');
    assert.deepEqual(bf16Requests.at(-1).tools, [morseTool]);
    assert.deepEqual(bf16Result.toolCalls, [morseToolCall]);
    const bf16Chunks = [];
    for await (const chunk of bf16Provider.chatStream(morseMessages)) {
      if (chunk.type === 'text') bf16Chunks.push(chunk.content);
    }
    assert.equal(bf16Requests.at(-1).model, 'deepseek/deepseek-v4.1-flash-uncensored');
    assert.equal(bf16Requests.at(-1).stream, true);
    assert.equal(Object.hasOwn(bf16Requests.at(-1), 'stream_options'), false);
    assert.equal(bf16Chunks.join(''), 'Ready');

    await providers.updateProvider('gmicloud', { apiKey: 'synthetic-gmicloud-key' });
    const gmicloudProvider = providers.providers.get('gmicloud');
    const gmicloudRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.gmi-serving.com/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-gmicloud-key');
      const body = JSON.parse(options.body);
      gmicloudRequests.push(body);
      if (body.stream) {
        return new Response('data: {"choices":[{"delta":{"content":"Ready"}}]}\n\ndata: [DONE]\n\n', {
          headers: { 'Content-Type': 'text/event-stream' },
        });
      }
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const gmicloudProbe = await providers.testProvider('gmicloud');
    assert.equal(gmicloudProbe.ok, true, `${browser}: GMI Cloud connection probe must succeed`);
    assert.equal(gmicloudRequests.at(-1).model, 'zai-org/GLM-5.3-Flash');
    assert.equal(gmicloudRequests.at(-1).max_tokens, 5);
    const gmicloudResult = await gmicloudProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(gmicloudRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(gmicloudRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(gmicloudResult.toolCalls, [morseToolCall]);
    await providers.updateProvider('gmicloud', { model: 'deepseek-ai/DeepSeek-V4-Flash' });
    const gmicloudChunks = [];
    for await (const chunk of providers.providers.get('gmicloud').chatStream(morseMessages)) {
      if (chunk.type === 'text') gmicloudChunks.push(chunk.content);
    }
    assert.equal(gmicloudRequests.at(-1).model, 'deepseek-ai/DeepSeek-V4-Flash');
    assert.equal(gmicloudRequests.at(-1).stream, true);
    assert.equal(Object.hasOwn(gmicloudRequests.at(-1), 'stream_options'), false);
    assert.equal(gmicloudChunks.join(''), 'Ready');
    await providers.updateProvider('gmicloud', { model: gmicloudCard.model });

    await providers.updateProvider('flatkey', { apiKey: 'synthetic-flatkey-key' });
    const flatkeyProvider = providers.providers.get('flatkey');
    const flatkeyRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://router.flatkey.ai/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-flatkey-key');
      const body = JSON.parse(options.body);
      flatkeyRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const flatkeyProbe = await providers.testProvider('flatkey');
    assert.equal(flatkeyProbe.ok, true, `${browser}: Flatkey connection probe must succeed`);
    assert.equal(flatkeyRequests.at(-1).model, 'deepseek-v4-1-flash-1214');
    assert.equal(flatkeyRequests.at(-1).max_tokens, 48);
    const flatkeyResult = await flatkeyProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(flatkeyRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(flatkeyRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(flatkeyResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('trustedrouter', { apiKey: 'synthetic-trustedrouter-key' });
    const trustedrouterProvider = providers.providers.get('trustedrouter');
    const trustedrouterRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.trustedrouter.com/v1/chat/completions');
      const headers = new Headers(options.headers);
      assert.equal(headers.get('Authorization'), 'Bearer synthetic-trustedrouter-key');
      assert.equal(headers.get('X-Title'), 'WebBrain');
      assert.equal(headers.get('HTTP-Referer'), null);
      const body = JSON.parse(options.body);
      trustedrouterRequests.push(body);
      if (body.stream) {
        return new Response('data: {"choices":[{"delta":{"content":"Ready"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', {
          headers: { 'Content-Type': 'text/event-stream' },
        });
      }
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const trustedrouterProbe = await providers.testProvider('trustedrouter');
    assert.equal(trustedrouterProbe.ok, true, `${browser}: TrustedRouter connection probe must succeed`);
    assert.equal(trustedrouterRequests.at(-1).model, 'z-ai/glm-5.3-flash');
    assert.equal(trustedrouterRequests.at(-1).max_tokens, 48);
    const trustedrouterResult = await trustedrouterProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(trustedrouterRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(trustedrouterRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(trustedrouterResult.toolCalls, [morseToolCall]);
    const trustedrouterChunks = [];
    for await (const chunk of trustedrouterProvider.chatStream(morseMessages)) {
      if (chunk.type === 'text') trustedrouterChunks.push(chunk.content);
    }
    assert.equal(trustedrouterRequests.at(-1).stream, true);
    assert.equal(trustedrouterChunks.join(''), 'Ready');

    await providers.updateProvider('oaklm', { apiKey: 'synthetic-oaklm-key' });
    const oaklmProvider = providers.providers.get('oaklm');
    const oaklmRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.oaklm.com/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-oaklm-key');
      const body = JSON.parse(options.body);
      oaklmRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const oaklmProbe = await providers.testProvider('oaklm');
    assert.equal(oaklmProbe.ok, true, `${browser}: OakLM connection probe must succeed`);
    assert.equal(oaklmRequests.at(-1).model, 'deepseek-v4.1-flash-1214');
    assert.equal(oaklmRequests.at(-1).max_tokens, 48);
    const oaklmResult = await oaklmProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(oaklmRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(oaklmRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(oaklmResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('quicksilverpro', { apiKey: 'synthetic-quicksilverpro-key' });
    const quicksilverproProvider = providers.providers.get('quicksilverpro');
    const quicksilverproRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.quicksilverpro.io/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-quicksilverpro-key');
      const body = JSON.parse(options.body);
      quicksilverproRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const quicksilverproProbe = await providers.testProvider('quicksilverpro');
    assert.equal(quicksilverproProbe.ok, true, `${browser}: QuickSilver Pro connection probe must succeed`);
    assert.equal(quicksilverproRequests.at(-1).model, 'deepseek-v4.1-flash-1214');
    assert.equal(quicksilverproRequests.at(-1).max_tokens, 48);
    const quicksilverproResult = await quicksilverproProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(quicksilverproRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(quicksilverproRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(quicksilverproResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('aiapi-network', { apiKey: 'synthetic-aiapi-network-key' });
    const aiapiNetworkProvider = providers.providers.get('aiapi-network');
    const aiapiNetworkRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.aiapi.network/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-aiapi-network-key');
      const body = JSON.parse(options.body);
      aiapiNetworkRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const aiapiNetworkProbe = await providers.testProvider('aiapi-network');
    assert.equal(aiapiNetworkProbe.ok, true, `${browser}: AI API connection probe must succeed`);
    assert.equal(aiapiNetworkRequests.at(-1).model, 'glm-5.3-flash');
    assert.equal(aiapiNetworkRequests.at(-1).max_tokens, 256);
    const aiapiNetworkResult = await aiapiNetworkProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(aiapiNetworkRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(aiapiNetworkRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(aiapiNetworkResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('voight', { apiKey: 'synthetic-voight-key' });
    const voightProvider = providers.providers.get('voight');
    const voightRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://gateway.voight.xyz/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-voight-key');
      const body = JSON.parse(options.body);
      voightRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const voightProbe = await providers.testProvider('voight');
    assert.equal(voightProbe.ok, true, `${browser}: Voight connection probe must succeed`);
    assert.equal(voightRequests.at(-1).model, 'qwen/qwen3.8-27b');
    assert.equal(voightRequests.at(-1).max_tokens, 256);
    const voightResult = await voightProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(voightRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(voightRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(voightResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('builditomi', { apiKey: 'synthetic-builditomi-key' });
    const builditomiProvider = providers.providers.get('builditomi');
    const builditomiRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.builditomi.com/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-builditomi-key');
      const body = JSON.parse(options.body);
      builditomiRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const builditomiProbe = await providers.testProvider('builditomi');
    assert.equal(builditomiProbe.ok, true, `${browser}: BuildItOmi connection probe must succeed`);
    assert.equal(builditomiRequests.at(-1).model, 'arka-1.3-max');
    const builditomiResult = await builditomiProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(builditomiRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(builditomiRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(builditomiResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('haryai', { apiKey: 'synthetic-haryai-key' });
    const haryaiProvider = providers.providers.get('haryai');
    const haryaiRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.haryai.com/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-haryai-key');
      const body = JSON.parse(options.body);
      haryaiRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const haryaiProbe = await providers.testProvider('haryai');
    assert.equal(haryaiProbe.ok, true, `${browser}: HaryAI connection probe must succeed`);
    assert.equal(haryaiRequests.at(-1).model, 'deepseek-v4.1-flash-1214');
    assert.equal(haryaiRequests.at(-1).max_tokens, 48);
    const haryaiResult = await haryaiProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(haryaiRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(haryaiRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(haryaiResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('atlara', { apiKey: 'synthetic-atlara-key' });
    const atlaraProvider = providers.providers.get('atlara');
    const atlaraRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.atlara.ai/v1/chat/completions');
      assert.equal(options.headers.Authorization, 'Bearer synthetic-atlara-key');
      const body = JSON.parse(options.body);
      atlaraRequests.push(body);
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    const atlaraProbe = await providers.testProvider('atlara');
    assert.equal(atlaraProbe.ok, true, `${browser}: Atlara connection probe must succeed`);
    assert.equal(atlaraRequests.at(-1).model, 'DeepSeek-V4.1-Flash');
    const atlaraResult = await atlaraProvider.chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.equal(atlaraRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(atlaraRequests.at(-1).tools, [morseTool]);
    assert.deepEqual(atlaraResult.toolCalls, [morseToolCall]);

    await providers.updateProvider('kunavo', { apiKey: 'synthetic-kunavo-key' });
    const kunavoRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.kunavo.com/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-kunavo-key');
      const body = JSON.parse(options.body);
      kunavoRequests.push(body);
      if (body.stream) {
        return new Response('data: {"choices":[{"delta":{"content":"Ready"}}]}\n\ndata: [DONE]\n\n', {
          headers: { 'Content-Type': 'text/event-stream' },
        });
      }
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    assert.equal((await providers.testProvider('kunavo')).ok, true);
    assert.equal(kunavoRequests.at(-1).model, 'claude-haiku-4-5');
    const kunavoResult = await providers.providers.get('kunavo').chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.deepEqual(kunavoRequests.at(-1).tools, [morseTool]);
    assert.equal(kunavoRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(kunavoResult.toolCalls, [morseToolCall]);
    await providers.updateProvider('kunavo', { model: 'claude-sonnet-4-6' });
    const kunavoChunks = [];
    for await (const chunk of providers.providers.get('kunavo').chatStream(morseMessages)) {
      if (chunk.type === 'text') kunavoChunks.push(chunk.content);
    }
    assert.equal(kunavoRequests.at(-1).model, 'claude-sonnet-4-6');
    assert.equal(kunavoRequests.at(-1).stream, true);
    assert.equal(kunavoChunks.join(''), 'Ready');

    await providers.updateProvider('niceai', { apiKey: 'synthetic-niceai-key' });
    const niceaiRequests = [];
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://api.niceai.dev/v1/chat/completions');
      assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer synthetic-niceai-key');
      const body = JSON.parse(options.body);
      niceaiRequests.push(body);
      if (body.stream) {
        return new Response('data: {"choices":[{"delta":{"content":"Ready"}}]}\n\ndata: [DONE]\n\n', {
          headers: { 'Content-Type': 'text/event-stream' },
        });
      }
      const message = body.tools ? { content: null, tool_calls: [morseToolCall] } : { content: 'Hi' };
      return Response.json({ choices: [{ message, finish_reason: body.tools ? 'tool_calls' : 'stop' }] });
    };
    assert.equal((await providers.testProvider('niceai')).ok, true);
    assert.equal(niceaiRequests.at(-1).model, 'gpt-6.2-sol');
    const niceaiResult = await providers.providers.get('niceai').chat(morseMessages, { tools: [morseTool], toolChoice: 'auto' });
    assert.deepEqual(niceaiRequests.at(-1).tools, [morseTool]);
    assert.equal(niceaiRequests.at(-1).tool_choice, 'auto');
    assert.deepEqual(niceaiResult.toolCalls, [morseToolCall]);
    await providers.updateProvider('niceai', { model: 'gpt-6.3-astra' });
    const niceaiChunks = [];
    for await (const chunk of providers.providers.get('niceai').chatStream(morseMessages)) {
      if (chunk.type === 'text') niceaiChunks.push(chunk.content);
    }
    assert.equal(niceaiRequests.at(-1).model, 'gpt-6.3-astra');
    assert.equal(niceaiRequests.at(-1).stream, true);
    assert.equal(niceaiChunks.join(''), 'Ready');

    // Model availability depends on the key's group. Do not guess one for
    // existing installations, perform automatic discovery or cache across keys.
    const { xindu } = allProviders;
    assert.equal(xindu.enabled, false);
    assert.equal(xindu.configured, false);
    assert.equal(xindu.apiFormat, 'responses');
    assert.equal(xindu.model, '');
    assert.equal(xindu.supportsTools, false);
    assert.equal(xindu.supportsVision, false);
    assert.equal(xindu.keyScopedModels, true);
    assert.equal(xindu.strictBaseUrlProbe, true);
    assert.equal(xindu.requiresExplicitModelLoad, true);
    assert.deepEqual(ADDITIONAL_PROVIDER_UI.xindu.suggestions, []);
    assert.ok(providerIconUrl('xindu').endsWith('/xindu.png'));
    const settings = fs.readFileSync(path.join(prefix, 'ui', 'settings.js'), 'utf8');
    const managerSrc = fs.readFileSync(path.join(prefix, 'providers', 'manager.js'), 'utf8');
    assert.doesNotMatch(settings, /xindu/i, `${browser}: settings.js must use catalog capabilities rather than hardcoding xindu`);
    assert.doesNotMatch(managerSrc, /xindu/i, `${browser}: manager.js must use catalog capabilities rather than hardcoding xindu`);
    assert.match(settings, /keyScopedModelProviders/);
    const xinduRequests = [];
    globalThis.fetch = async (url, options) => {
      xinduRequests.push({ url, options });
      return Response.json({ data: [
        { id: 'gpt-6.1-sol', supported_endpoint_types: [] },
        { id: 'gpt-6.1-sol' }, { id: 'gpt-6' }, { id: 'gpt-5.6' },
        { id: 'o4-mini' }, { id: 'codex-mini' }, { id: 'openai/gpt-5-codex' },
        null, { id: 2 },
        { id: 'gpt-5-chat', supported_endpoint_types: ['openai'] },
        { id: 'gpt-4o-realtime-preview' }, { id: 'gpt-image-1' }, { id: 'gpt-5<invalid>' },
        { id: 'group/model', supported_endpoint_types: ['OpenAI-Response'] },
        { id: 'text-embedding-3-small' }, { id: 'Qwen/Qwen3-Coder' },
      ] });
    };
    assert.match((await providers.listProviderModels('xindu')).error, /key is required/);
    await providers.updateProvider('xindu', { apiKey: 'fixture-a', baseUrl: '' });
    assert.deepEqual(await providers.listProviderModels('xindu', { detectServerIdentity: true }), { ok: true, models: [] });
    assert.equal(xinduRequests.length, 0);
    assert.deepEqual(
      await providers.listProviderModels('xindu'),
      { ok: true, models: ['gpt-6.1-sol', 'gpt-6', 'gpt-5.6', 'o4-mini', 'codex-mini', 'openai/gpt-5-codex', 'group/model'] },
    );
    assert.equal(xinduRequests.length, 1);
    assert.equal(xinduRequests[0].url, 'https://xindu.xyz/v1/models');
    assert.equal(xinduRequests[0].options.headers.Authorization, 'Bearer fixture-a');
    assert.equal(xinduRequests[0].options.cache, 'no-store');
    assert.equal(xinduRequests[0].options.redirect, 'error');
    assert.equal(xinduRequests[0].options.credentials, 'omit');
    assert.equal((await providers.testProvider('xindu')).ok, false);
    assert.equal(xinduRequests.length, 1, 'missing model should block the probe locally');
    let finishCatalog;
    let inFlightSignal;
    globalThis.fetch = (_url, options) => {
      inFlightSignal = options?.signal;
      return new Promise(resolve => { finishCatalog = resolve; });
    };
    const pendingCatalog = providers.listProviderModels('xindu');
    await providers.updateProvider('xindu', { apiKey: 'fixture-b' });
    assert.equal(inFlightSignal?.aborted, true, 'changing key must abort in-flight discovery via AbortController');
    finishCatalog(Response.json({ data: [{ id: 'gpt-6.1-sol' }] }));
    assert.match((await pendingCatalog).error, /settings changed/);
    globalThis.fetch = async (_url, options) => {
      assert.equal(options.headers.Authorization, 'Bearer fixture-b');
      return Response.json({ data: [{ id: 'openai/gpt-5.5' }] });
    };
    assert.deepEqual(await providers.listProviderModels('xindu'), { ok: true, models: ['openai/gpt-5.5'] });
    globalThis.fetch = async () => Response.json({ message: 'fixture-b' }, { status: 401 });
    const denied = await providers.listProviderModels('xindu');
    assert.match(denied.error, /401/);
    assert.doesNotMatch(denied.error, /fixture-b/);
    globalThis.fetch = async () => Response.json({ data: [] });
    assert.equal((await providers.listProviderModels('xindu')).ok, false);
    globalThis.fetch = async () => new Response('not json');
    assert.equal((await providers.listProviderModels('xindu')).ok, false);
    // Same-origin baseUrl update preserves apiKey; cross-origin baseUrl update clears apiKey.
    await providers.updateProvider('xindu', { baseUrl: 'https://xindu.xyz/v1/' });
    assert.equal(providers.getAll().xindu.apiKey, 'fixture-b');
    await providers.updateProvider('xindu', { baseUrl: 'https://example.org/v1' });
    assert.equal(providers.getAll().xindu.apiKey, '', 'cross-origin baseUrl change must clear previous apiKey');
    await providers.updateProvider('xindu', { baseUrl: 'https://example.org/v1', apiKey: 'other-host-key' });
    assert.match((await providers.listProviderModels('xindu')).error, /base URL/);
    await providers.updateProvider('xindu', { model: 'openai/gpt-5.5', baseUrl: 'https://xindu.xyz/v1', apiKey: 'fixture-b' });
    let probeCount = 0;
    globalThis.fetch = async () => {
      probeCount++;
      return Response.json({ error: { message: 'Rejected' } }, { status: 403 });
    };
    assert.equal((await providers.testProvider('xindu')).ok, false);
    assert.equal(probeCount, 1, 'a rejected Xindu probe should not retry different URL paths');
    const xinduBody = { status: 'completed', output: [
      { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: 'Ready' }] },
    ] };
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), 'https://xindu.xyz/v1/responses');
      assert.equal(options.headers.Authorization, 'Bearer fixture-b');
      const body = JSON.parse(options.body);
      assert.equal(body.model, 'openai/gpt-5.5');
      assert.ok(Array.isArray(body.input));
      assert.equal(body.store, false);
      assert.ok(!('messages' in body) && !('tools' in body));
      if (!body.stream) return Response.json(xinduBody);
      const events = [
        { type: 'response.output_text.delta', delta: 'Ready' },
        { type: 'response.completed', response: xinduBody },
      ];
      return new Response(events.map(event => 'data: ' + JSON.stringify(event) + '\n\n').join(''),
        { headers: { 'Content-Type': 'text/event-stream' } });
    };
    const xinduProvider = providers.providers.get('xindu');
    assert.equal((await providers.testProvider('xindu')).ok, true);
    assert.equal((await xinduProvider.chat(morseMessages)).content, 'Ready');
    const xinduChunks = [];
    for await (const chunk of xinduProvider.chatStream(morseMessages)) xinduChunks.push(chunk);
    assert.deepEqual(xinduChunks.map(chunk => chunk.type), ['text', 'done']);
    assert.equal(xinduChunks[0].content, 'Ready');

    const { maple, strata } = allProviders;
    for (const [id, config] of Object.entries({ maple, strata })) {
      assert.equal(config.configured, false, `${browser}: ${id} starts unconfigured`);
      assert.equal(config.type, 'openai');
      assert.equal(config.baseUrl, 'http://127.0.0.1:8080/v1');
      assert.equal(config.supportsAskStreaming, true);
      assert.ok(providerIconUrl(id).endsWith(`/${id}.svg`));
      assert.ok(fs.existsSync(path.join(prefix, '..', 'icons', 'providers', `${id}.svg`)));
    }
    assert.equal(maple.category, 'router');
    assert.equal(strata.category, 'local');
    assert.deepEqual(maple.categories, ['router', 'private']);
    assert.deepEqual(strata.categories, ['local', 'private']);
    assert.deepEqual(allProviders.ollama.categories, ['local', 'private']);
    assert.deepEqual(allProviders.openai.categories, ['cloud']);
    assert.deepEqual(allProviders.nearai.categories, ['router', 'private', 'uncensored']);
    assert.deepEqual(allProviders.phala.categories, ['cloud', 'private', 'uncensored']);
    assert.deepEqual(allProviders.unquant.categories, ['cloud']);
    globalThis.fetch = () => { throw new Error('Model discovery must skip this request'); };
    assert.deepEqual(await providers.listProviderModels('strata', { detectServerIdentity: true }),
      { ok: true, models: [] });
    assert.deepEqual(await providers.listProviderModels('maple'),
      { ok: false, error: 'Maple Proxy API key is required' });

    const modelListRequests = [];
    globalThis.fetch = async (url, options) => {
      const authorization = new Headers(options.headers).get('Authorization');
      modelListRequests.push({ url: String(url), authorization });
      const data = authorization ? [
        { id: 'gpt-oss-120b', tasks: ['generate'] },
        { id: 'nomic-embed-text', tasks: ['embed'] },
        { id: 'whisper', tasks: ['transcribe'] },
      ] : [{ id: 'strata-loaded-model' }];
      return Response.json({ data });
    };
    await providers.updateProvider('maple', { apiKey: 'synthetic-maple-key' }, { markConfigured: false });
    assert.deepEqual(await providers.listProviderModels('maple'), { ok: true, models: ['gpt-oss-120b'] });
    assert.deepEqual(await providers.listProviderModels('strata'), { ok: true, models: ['strata-loaded-model'] });
    assert.deepEqual(modelListRequests, [
      { url: 'http://127.0.0.1:8080/v1/models', authorization: 'Bearer synthetic-maple-key' },
      { url: 'http://127.0.0.1:8080/v1/models', authorization: null },
    ]);
    assert.equal(providers.providers.get('aigrow').contextWindow, 500000,
      `${browser}: a saved Grok model must lose the inherited Haiku default`);
    await providers.updateProvider('aigrow', { model: 'claude-haiku-5.5' });
    assert.equal(stored.providers.aigrow.contextWindow, 1000000);
    await providers.updateProvider('aigrow', { model: 'grok-4.7' });
    assert.equal(stored.providers.aigrow.contextWindow, 500000);
    await providers.updateProvider('aigrow', { contextWindow: 250000 });
    assert.equal(providers.providers.get('aigrow').contextWindow, 250000,
      `${browser}: respect a manually configured context window`);
    assert.equal(providers.activeProviderId, 'openai', `${browser}: new provider must not change the user's selection`);
    const added = providers.getAll().abliteration;
    assert.ok(added, `${browser}: existing installations receive Abliteration.ai`);
    assert.equal(added.configured, false);
    assert.equal(added.enabled, false);
    assert.equal(added.apiKey, '');
    assert.equal(added.model, 'abliterated-model-large-flash');
    assert.ok(ADDITIONAL_PROVIDER_UI.abliteration.suggestions.includes(added.model));

    await providers.updateProvider('abliteration', { apiKey: 'synthetic-abliteration-key' });
    assert.equal(providers.activeProviderId, 'openai', `${browser}: saving a provider does not select it`);
    await providers.setActive('abliteration');
    const reloaded = new ProviderManager();
    await reloaded.load();
    assert.equal(reloaded.activeProviderId, 'abliteration');
    const provider = reloaded.getActive();
    assert.equal(provider.config.configured, true);
    assert.equal(provider.model, 'abliterated-model-large-flash');
    assert.equal(provider.contextWindow, 1048576);
    assert.equal(provider.maxOutputTokens, 262144);
    assert.equal(provider.supportsVision, true);
    assert.equal(provider.supportsTools, true);
    assert.equal(provider.supportsAskStreaming, true);
    assert.equal(provider.maxImagesPerRequest, 4);
    assert.deepEqual(Object.entries(ADDITIONAL_PROVIDER_DEFAULTS)
      .filter(([, config]) => config.maxImagesPerRequest != null).map(([id]) => id), ['abliteration', 'onomeo'],
    'Only providers with a documented image-count limit should preflight it');

    const requests = [];
    const tools = [{ type: 'function', function: { name: 'read_page', parameters: { type: 'object', properties: {} } } }];
    const toolCall = { id: 'test-read-page', type: 'function', function: { name: 'read_page', arguments: '{}' } };
    globalThis.fetch = async (url, options) => {
      const body = JSON.parse(options.body);
      requests.push({ url: String(url), headers: new Headers(options.headers), body });
      return body.stream
        ? new Response('data: {"choices":[{"delta":{"content":"Ready"}}]}\n\ndata: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'Content-Type': 'text/event-stream' } })
        : Response.json({ choices: [{ message: { content: '', tool_calls: [toolCall] }, finish_reason: 'tool_calls' }] });
    };
    const messages = [{ role: 'user', content: 'Read the current page.' }];
    const result = await provider.chat(messages, { tools, toolChoice: 'auto', maxTokens: 256 });
    assert.deepEqual(result.toolCalls, [toolCall], `${browser}: native tool responses remain usable`);
    assert.deepEqual(requests[0].body.tools, tools);
    assert.equal(requests[0].body.tool_choice, 'auto');
    const chunks = [];
    for await (const chunk of provider.chatStream(messages, { maxTokens: 256 })) chunks.push(chunk);
    assert.equal(chunks.filter(chunk => chunk.type === 'text').map(chunk => chunk.content).join(''), 'Ready');
    assert.equal(requests.length, 2);
    for (const request of requests) {
      assert.equal(request.url, 'https://api.abliteration.ai/v1/chat/completions');
      assert.equal(request.headers.get('Authorization'), 'Bearer synthetic-abliteration-key');
      assert.equal(request.body.model, 'abliterated-model-large-flash');
      assert.deepEqual(request.body.messages, messages);
    }
    assert.equal(requests[1].body.stream, true);
    assert.equal(Object.hasOwn(requests[1].body, 'stream_options'), false, 'Do not assume support for optional usage streaming');

    const images = count => Array.from({ length: count }, (_, index) => ({ role: 'user', content: [
      { type: 'text', text: `[UNTRUSTED USER ATTACHMENTS: image ${index + 1}]` },
      { type: 'image_url', image_url: { url: `data:image/png;base64,${index}` } },
    ] }));
    const fourImages = images(4);
    const fiveImages = images(5);
    const snapshot = JSON.stringify(fiveImages);
    const overLimit = error => error.code === 'provider_image_limit'
      && error.imageCount === 5 && error.maxImagesPerRequest === 4;
    for (const stream of [false, true]) {
      assert.deepEqual(provider._buildChatCompletionsBody(fourImages, {}, stream).messages, fourImages);
      assert.equal(provider._buildResponsesBody(fourImages, {}, stream).input.length, 4);
      assert.throws(() => provider._buildChatCompletionsBody(fiveImages, {}, stream), overLimit);
      assert.throws(() => provider._buildResponsesBody(fiveImages, {}, stream), overLimit);
    }
    // Both transports reject before fetch, leaving the user's image evidence
    // intact instead of hiding the fifth attachment from the model.
    await assert.rejects(() => provider.chat(fiveImages), overLimit);
    await assert.rejects(async () => { for await (const _ of provider.chatStream(fiveImages)) {} }, overLimit);
    assert.equal(requests.length, 2, 'An oversized request must never reach the network');
    assert.equal(JSON.stringify(fiveImages), snapshot, 'Image validation must not mutate history');

    const unlimited = new provider.constructor({ ...provider.config, providerName: 'openai', maxImagesPerRequest: undefined });
    assert.equal(unlimited.maxImagesPerRequest, null);
    assert.deepEqual(unlimited._buildChatCompletionsBody(fiveImages).messages, fiveImages,
      'Providers without a declared image-count limit keep their existing behavior');

    await providers.updateProvider('onomeo', { apiKey: 'synthetic-onomeo-key' });
    await providers.setActive('onomeo');
    const onomeoProvider = providers.getActive();
    const eightImages = images(8);
    const nineImages = images(9);
    const nineImageSnapshot = structuredClone(nineImages);
    const onomeoOverLimit = error => error.code === 'provider_image_limit'
      && error.imageCount === 9 && error.maxImagesPerRequest === 8;
    const requestOffset = requests.length;
    await onomeoProvider.chat(eightImages, { tools, maxTokens: 256 });
    for await (const _ of onomeoProvider.chatStream(eightImages, { maxTokens: 256 })) {}
    await assert.rejects(() => onomeoProvider.chat(nineImages), onomeoOverLimit);
    await assert.rejects(async () => {
      for await (const _ of onomeoProvider.chatStream(nineImages)) {}
    }, onomeoOverLimit);
    assert.equal(requests.length, requestOffset + 2, 'Nine images must never reach the network');
    assert.deepEqual(nineImages, nineImageSnapshot, 'Onomeo validation must not mutate history');
    for (const request of requests.slice(requestOffset)) {
      assert.equal(request.url, 'https://onomeo.com/v1/chat/completions');
      assert.equal(request.headers.get('Authorization'), 'Bearer synthetic-onomeo-key');
      assert.equal(request.body.model, 'deepseek-v4.1-flash');
      assert.deepEqual(request.body.messages, eightImages);
    }
    assert.equal(requests[requestOffset].body.stream ?? false, false);
    assert.equal(requests[requestOffset + 1].body.stream, true);
  } finally {
    if (originalChrome === undefined) delete globalThis.chrome;
    else globalThis.chrome = originalChrome;
    if (originalBrowser === undefined) delete globalThis.browser;
    else globalThis.browser = originalBrowser;
    globalThis.fetch = originalFetch;
  }
}

console.log('provider catalog integration tests passed');
