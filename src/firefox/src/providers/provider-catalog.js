/**
 * Additional built-in providers.
 *
 * The catalog is curated and checked in so the extension stays deterministic
 * without loading provider metadata at runtime. Most entries come from
 * OpenCode's provider data at commit 62e4641235d7847dadc60da37cca8a023dd54fc1;
 * provider-specific additions use their official API documentation.
 */

import { providerCategories } from './provider-categories.js';

const DEFAULT_API_KEY_PLACEHOLDER = 'API key';
const INCEPTION_DIRECT_BASE_URL = 'https://api.inceptionlabs.ai/v1';

export function usesInceptionDirectEndpoint(providerId, baseUrl) {
  return providerId === 'inception'
    && String(baseUrl ?? '').trim().replace(/\/+$/, '') === INCEPTION_DIRECT_BASE_URL;
}

function provider(id, label, baseUrl, model, contextWindow, options = {}) {
  const {
    category = 'router',
    type = 'openai',
    apiKeyUrl = '',
    supportsVision = false,
    supportsTools = true,
    supportsAskStreaming = true,
    suggestions = model ? [model] : [],
    inputCostPerMillionUsd,
    cacheReadCostPerMillionUsd,
    cacheWriteCostPerMillionUsd,
    outputCostPerMillionUsd,
    apiKeyPlaceholder = DEFAULT_API_KEY_PLACEHOLDER,
    ...config
  } = options;

  const categories = Object.freeze(providerCategories(id, { category, ...config }));

  return {
    id,
    config: {
      type,
      category,
      categories,
      label,
      providerName: id,
      baseUrl,
      model,
      contextWindow,
      supportsVision,
      supportsTools,
      supportsAskStreaming,
      // Chat Completions streaming is broadly supported, but the optional
      // stream_options.include_usage extension is not. Individual providers
      // can opt in later when their wire contract guarantees it.
      supportsStreamUsageOptions: false,
      apiKey: '',
      apiKeyUrl,
      enabled: false,
      ...(inputCostPerMillionUsd == null ? {} : { inputCostPerMillionUsd }),
      ...(cacheReadCostPerMillionUsd == null ? {} : { cacheReadCostPerMillionUsd }),
      ...(cacheWriteCostPerMillionUsd == null ? {} : { cacheWriteCostPerMillionUsd }),
      ...(outputCostPerMillionUsd == null ? {} : { outputCostPerMillionUsd }),
      ...config,
    },
    ui: {
      suggestions,
      apiKeyPlaceholder,
    },
  };
}

const PROVIDERS = [
  // Conservative application budget, not an advertised model context limit.
  provider('api-route', 'API Route', 'https://global.api-route.com/v1', 'gpt-6.1-sol', 32768, { apiKeyUrl: 'https://api-route.com', supportsVision: true }),
  provider('302ai', '302.AI', 'https://api.302.ai/v1', 'gpt-5.4-mini-2026-03-17', 400000, { apiKeyUrl: 'https://doc.302.ai', supportsVision: true, inputCostPerMillionUsd: 0.75, outputCostPerMillionUsd: 4.5 }),
  provider('abacus', 'Abacus', 'https://routellm.abacus.ai/v1', 'o3', 200000, { apiKeyUrl: 'https://abacus.ai/help/api', supportsVision: true, inputCostPerMillionUsd: 2, cacheReadCostPerMillionUsd: 0.5, outputCostPerMillionUsd: 8 }),
  // https://docs.abliteration.ai/models — Large Flash supports images and tools.
  provider('abliteration', 'Abliteration.ai', 'https://api.abliteration.ai/v1', 'abliterated-model-large-flash', 1048576, { category: 'cloud', apiKeyUrl: 'https://abliteration.ai/console', apiKeyPlaceholder: 'ak_...', supportsVision: true, maxImagesPerRequest: 4, maxOutputTokens: 262144, inputCostPerMillionUsd: 1, cacheReadCostPerMillionUsd: 0.1, outputCostPerMillionUsd: 2 }),
  provider('aiapi-network', 'AI API (aiapi.network)', 'https://api.aiapi.network/v1', 'glm-5.3-flash', 1048576, { apiKeyUrl: 'https://aiapi.network/keys', apiKeyPlaceholder: 'aiapi_...', supportsVision: true, testConnectionMaxTokens: 256, suggestions: ['glm-5.3-flash', 'glm-5.4', 'gpt-6.1-terra'] }),
  provider('aigrow', 'AIGROW', 'https://aigrow.gg/v1', 'claude-haiku-5.5', 1000000, { apiKeyUrl: 'https://aigrow.gg/dashboard/api', supportsVision: true, suggestions: ['claude-haiku-5.5', 'claude-sonnet-5.5', 'claude-opus-5.5'] }),
  provider('aihubmix', 'AIHubMix', 'https://aihubmix.com/v1', 'coding-minimax-m2.7', 204800, { apiKeyUrl: 'https://docs.aihubmix.com', inputCostPerMillionUsd: 0.2, outputCostPerMillionUsd: 0.2 }),
  provider('alibaba-coding-plan', 'Alibaba Coding Plan', 'https://coding-intl.dashscope.aliyuncs.com/v1', 'qwen3-coder-plus', 1000000, { category: 'cloud', apiKeyUrl: 'https://www.alibabacloud.com/help/en/model-studio/coding-plan', supportsAskStreaming: false }),
  provider('alibaba-coding-plan-cn', 'Alibaba Coding Plan (China)', 'https://coding.dashscope.aliyuncs.com/v1', 'qwen3-coder-plus', 1000000, { category: 'cloud', apiKeyUrl: 'https://help.aliyun.com/zh/model-studio/coding-plan', supportsAskStreaming: false }),
  provider('atlara', 'Atlara', 'https://api.atlara.ai/v1', 'DeepSeek-V4.1-Flash', 1000000, { apiKeyUrl: 'https://cloud.atlara.ai', supportsVision: true, inputCostPerMillionUsd: 0.1575, outputCostPerMillionUsd: 0.4725, suggestions: ['DeepSeek-V4.1-Flash', 'GLM-5.3', 'qwen/qwen3.8-27b', 'claude-haiku-5.5', 'sonnet-5.5', 'gpt-sol-6.2'] }),
  provider('atlascloud', 'Atlas Cloud', 'https://api.atlascloud.ai/v1', 'qwen/qwen3.7-plus', 1000000, { apiKeyUrl: 'https://console.atlascloud.ai/api-keys', supportsVision: true, suggestions: ['qwen/qwen3.7-plus', 'deepseek-ai/deepseek-v4-flash', 'deepseek-ai/deepseek-v3.2', 'moonshotai/kimi-k2.6'] }),
  provider('azure-cognitive-services', 'Azure AI Foundry', 'https://{resource}.openai.azure.com/openai/v1', '', 200000, { category: 'cloud', apiKeyUrl: 'https://ai.azure.com/', apiKeyHeader: 'api-key', resource: '', requiresModel: true, supportsVision: true, apiKeyPlaceholder: 'Azure API key' }),
  provider('bailing', 'Bailing', 'https://api.tbox.cn/api/llm/v1', 'Ling-1T', 128000, { category: 'cloud', apiKeyUrl: 'https://alipaytbox.yuque.com/sxs0ba/ling/intro', inputCostPerMillionUsd: 0.57, outputCostPerMillionUsd: 2.29 }),
  provider('baseten', 'Baseten', 'https://inference.baseten.co/v1', 'moonshotai/Kimi-K3', 1048576, { apiKeyUrl: 'https://docs.baseten.co/inference/model-apis/overview', supportsVision: true, inputCostPerMillionUsd: 3, cacheReadCostPerMillionUsd: 0.3, outputCostPerMillionUsd: 15 }),
  provider('berget', 'Berget.AI', 'https://api.berget.ai/v1', 'meta-llama/Llama-3.3-70B-Instruct', 128000, { apiKeyUrl: 'https://api.berget.ai', inputCostPerMillionUsd: 0.99, outputCostPerMillionUsd: 0.99 }),
  provider('bf16', 'bf16.ai', 'https://api.bf16.ai/v1', 'deepseek/deepseek-v4.1-flash-uncensored', 1048576, { apiKeyUrl: 'https://bf16.ai/dashboard/keys', apiKeyPlaceholder: 'sk-bf16-v1-...', supportsVision: true, maxOutputTokens: 131072, testConnectionMaxTokens: 48, inputCostPerMillionUsd: 0.24, cacheReadCostPerMillionUsd: 0.045, outputCostPerMillionUsd: 0.9, suggestions: ['deepseek/deepseek-v4.1-flash-uncensored', 'deepseek/deepseek-v4.1-flash-uncensored-fast', 'qwen/qwen4-35b-a3b-uncensored', 'zai-org/glm-5.3-flash-uncensored', 'zai-org/glm-5.3-uncensored', 'moonshotai/kimi-k3.1-pro-uncensored', 'bf16/auto', 'bf16/auto:fast', 'bf16/auto:coding', 'bf16/auto:reasoning'] }),
  provider('bitcoin-com-ai', 'Bitcoin.com AI', 'https://ai.bitcoin.com/api/v1', 'deepseek/deepseek-v4.1-flash-abliterated', 1048576, { apiKeyUrl: 'https://ai.bitcoin.com/api', suggestions: ['deepseek/deepseek-v4.1-flash-abliterated', 'z-ai/glm-5.3-abliterated', 'z-ai/glm-5.3-flash-abliterated', 'qwen/qwen3.8-27b-uncensored'] }),
  provider('builditomi', 'BuildItOmi (Arka API)', 'https://api.builditomi.com/v1', 'arka-1.3-max', 262144, { category: 'cloud', apiKeyUrl: 'https://arka.builditomi.com/keys', supportsVision: true, maxOutputTokens: 65536, inputCostPerMillionUsd: 0.1, outputCostPerMillionUsd: 0.4 }),
  provider('cerebras', 'Cerebras', 'https://api.cerebras.ai/v1', 'gemma-4-31b', 131072, { category: 'cloud', apiKeyUrl: 'https://cloud.cerebras.ai/', supportsVision: true, inputCostPerMillionUsd: 0.99, outputCostPerMillionUsd: 1.49 }),
  provider('cheaperinference', 'Cheaper Inference', 'https://api.cheaperinference.com/v1', 'gpt-5.4-mini', 400000, { apiKeyUrl: 'https://cheaperinference.com', supportsVision: true, suggestions: ['gpt-5.4-mini', 'claude-sonnet-5', 'gemini-3.5-flash', 'deepseek-v4-flash'] }),
  provider('chutes', 'Chutes', 'https://llm.chutes.ai/v1', 'moonshotai/Kimi-K2.6-TEE', 262144, { apiKeyUrl: 'https://chutes.ai/', supportsVision: true, inputCostPerMillionUsd: 0.66, cacheReadCostPerMillionUsd: 0.33, outputCostPerMillionUsd: 3.5 }),
  provider('clarifai', 'Clarifai', 'https://api.clarifai.com/v2/ext/openai/v1', 'moonshotai/chat-completion/models/Kimi-K2_6', 262144, { apiKeyUrl: 'https://clarifai.com/settings/security', supportsVision: true, inputCostPerMillionUsd: 0.95, outputCostPerMillionUsd: 4, apiKeyPlaceholder: 'Personal access token' }),
  provider('cloudgpu', 'CloudGPU', 'https://cloudgpu.app/v1', 'deepseek-v4-flash', 131072, { apiKeyUrl: 'https://cloudgpu.app', suggestions: ['deepseek-v4-flash', 'deepseek-v4-pro', 'glm-5.3', 'kimi-k3', 'qwen3.5-397b'] }),
  provider('cloudferro-sherlock', 'CloudFerro Sherlock', 'https://api-sherlock.cloudferro.com/openai/v1', 'meta-llama/Llama-3.3-70B-Instruct', 70000, { apiKeyUrl: 'https://docs.sherlock.cloudferro.com/', inputCostPerMillionUsd: 2.92, outputCostPerMillionUsd: 2.92 }),
  provider('cohere', 'Cohere', 'https://api.cohere.ai/compatibility/v1', 'command-a-plus-05-2026', 128000, { category: 'cloud', apiKeyUrl: 'https://dashboard.cohere.com/api-keys', inputCostPerMillionUsd: 2.5, outputCostPerMillionUsd: 10, suggestions: ['command-a-plus-05-2026', 'command-a-03-2025'] }),
  provider('colibri', 'Colibri (Local)', 'http://127.0.0.1:8000/v1', '', 131072, { category: 'local', apiKeyUrl: 'https://github.com/JustVugg/colibri', requiresModel: true, apiKeyPlaceholder: 'Optional API key (colibri key)' }),
  provider('cortecs', 'Cortecs', 'https://api.cortecs.ai/v1', 'deepseek-r1-0528', 164000, { apiKeyUrl: 'https://api.cortecs.ai/v1/models', inputCostPerMillionUsd: 0.585, outputCostPerMillionUsd: 2.307 }),
  provider('dagon', 'Dagon Inference', 'https://inference.dagon.so/v1', 'deepseek-v4.1-flash-abliterated', 1048576, { apiKeyUrl: 'https://inference.dagon.so', maxOutputTokens: 65536, suggestions: ['deepseek-v4.1-flash-abliterated', 'glm-5.3-flash-abliterated', 'glm-5.3-abliterated', 'abliterated-model-large-flash'] }),
  provider('deepinfra', 'DeepInfra', 'https://api.deepinfra.com/v1/openai', 'Qwen/Qwen3.8-27B', 262144, { apiKeyUrl: 'https://deepinfra.com/dash/api_keys', supportsVision: true, inputCostPerMillionUsd: 0.1, outputCostPerMillionUsd: 0.3 }),
  provider('digitalocean', 'DigitalOcean Gradient AI', 'https://inference.do-ai.run/v1', 'anthropic-claude-haiku-4.5', 200000, { apiKeyUrl: 'https://cloud.digitalocean.com/account/api/tokens', supportsVision: true, inputCostPerMillionUsd: 1, cacheReadCostPerMillionUsd: 1, cacheWriteCostPerMillionUsd: 1.25, outputCostPerMillionUsd: 5, apiKeyPlaceholder: 'Access token' }),
  provider('dinference', 'DInference', 'https://api.dinference.com/v1', 'minimax-m2.5', 200000, { apiKeyUrl: 'https://dinference.com', inputCostPerMillionUsd: 0.22, outputCostPerMillionUsd: 0.88 }),
  provider('drun', 'D.Run (China)', 'https://chat.d.run/v1', 'public/deepseek-v3', 131072, { apiKeyUrl: 'https://www.d.run', inputCostPerMillionUsd: 0.28, outputCostPerMillionUsd: 1.1 }),
  provider('evroc', 'evroc', 'https://models.think.evroc.com/v1', 'moonshotai/Kimi-K2.6', 262144, { apiKeyUrl: 'https://docs.evroc.com/products/think/overview.html', supportsVision: true, inputCostPerMillionUsd: 1.4375, outputCostPerMillionUsd: 5.75 }),
  provider('experientiallabs', 'Experiential Labs', 'https://api.experientiallabs.ai/v1', 'gpt-6-luna', 200000, { apiKeyUrl: 'https://platform.experientiallabs.ai/api-keys', apiKeyPlaceholder: 'xpl_...', supportsVision: true, suggestions: ['gpt-6-luna', 'deepseek-v4.1-flash'] }),
  provider('fastrouter', 'FastRouter', 'https://go.fastrouter.ai/api/v1', 'moonshotai/kimi-k2', 131072, { apiKeyUrl: 'https://fastrouter.ai/models', inputCostPerMillionUsd: 0.55, outputCostPerMillionUsd: 2.2 }),
  provider('flatkey', 'Flatkey', 'https://router.flatkey.ai/v1', 'deepseek-v4-1-flash-1214', 1000000, { apiKeyUrl: 'https://console.flatkey.ai/keys', apiKeyPlaceholder: 'sk-...', supportsVision: true, testConnectionMaxTokens: 48, suggestions: ['deepseek-v4-1-flash-1214', 'qwen3.8-max', 'qwen3.8-flash', 'glm-5.3'] }),
  provider('freebuff2api', 'Freebuff2API (Local)', 'http://127.0.0.1:8080/v1', '', 16384, { category: 'local', apiKeyUrl: 'https://github.com/Quorinex/Freebuff2API', requiresModel: true, apiKeyPlaceholder: 'Optional proxy API key' }),
  provider('friendli', 'Friendli', 'https://api.friendli.ai/serverless/v1', 'google/gemma-4-31B-it', 262144, { apiKeyUrl: 'https://friendli.ai/docs/guides/serverless_endpoints/introduction', supportsVision: true, inputCostPerMillionUsd: 0.14, outputCostPerMillionUsd: 0.4 }),
  provider('gmicloud', 'GMI Cloud', 'https://api.gmi-serving.com/v1', 'zai-org/GLM-5.3-Flash', 1048576, { apiKeyUrl: 'https://console.gmicloud.ai/user-setting/ie/api-keys', supportsVision: true, inputCostPerMillionUsd: 0.075, cacheReadCostPerMillionUsd: 0.015, outputCostPerMillionUsd: 0.25, suggestions: ['zai-org/GLM-5.3-Flash', 'MiniMaxAI/MiniMax-M3.1-Flash', 'moonshotai/kimi-k3.1-pro', 'deepseek-ai/DeepSeek-V4-Flash', 'zai-org/GLM-5.3'] }),
  provider('google-vertex', 'Google Vertex AI', 'https://{vertex_endpoint}/v1/projects/{project}/locations/{location}/endpoints/openapi', 'gemini-3.7-flash', 1048576, { category: 'cloud', apiKeyUrl: 'https://console.cloud.google.com/apis/credentials', apiKeyHeader: 'x-goog-api-key', project: '', location: 'us-central1', supportsVision: true, apiKeyPlaceholder: 'Google authorization key', suggestions: ['gemini-4-carbon', 'gemini-4-argon', 'gemini-4-neon', 'gemini-4-hydrogen', 'gemini-3.1-pro', 'gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-3.5-flash'] }),
  provider('google-vertex-anthropic', 'Google Vertex AI (Anthropic)', 'https://{vertex_endpoint}', 'claude-sonnet-5', 1000000, { category: 'cloud', type: 'vertex_anthropic', apiKeyUrl: 'https://console.cloud.google.com/apis/credentials', project: '', location: 'us-east5', supportsVision: true, inputCostPerMillionUsd: 2, cacheReadCostPerMillionUsd: 0.2, cacheWriteCostPerMillionUsd: 2.5, outputCostPerMillionUsd: 10, apiKeyPlaceholder: 'Google authorization key', suggestions: ['claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5', 'claude-sonnet-5', 'claude-haiku-5-5', 'claude-haiku-4-5@20251001'] }),
  provider('greenpt', 'GreenPT', 'https://api.greenpt.ai/v1', 'deepseek-v4.1-flash-1214', 1000000, { category: 'cloud', apiKeyUrl: 'https://account.greenpt.ai/api/keys', suggestions: ['deepseek-v4.1-flash-1214', 'glm-5.4'] }),
  provider('haryai', 'HaryAI', 'https://api.haryai.com/v1', 'deepseek-v4.1-flash-1214', 1048576, { apiKeyUrl: 'https://haryai.com/en/dashboard', supportsVision: true, testConnectionMaxTokens: 48, suggestions: ['deepseek-v4.1-flash-1214', 'claude-haiku-5-5', 'claude-sonnet-5-6', 'MiniMax-M4', 'kimi-k3.1-pro'] }),
  provider('heabsy', 'Heabsy', 'https://api.heabsy.com/v1', 'qwen38', 1048576, { apiKeyUrl: 'https://heabsy.com', maxOutputTokens: 32768, suggestions: ['qwen38', 'mimo-v26-flash'] }),
  provider('helicone', 'Helicone', 'https://ai-gateway.helicone.ai/v1', 'gpt-5.1-chat-latest', 128000, { apiKeyUrl: 'https://helicone.ai/', supportsVision: true, inputCostPerMillionUsd: 5, cacheReadCostPerMillionUsd: 2.5, outputCostPerMillionUsd: 20 }),
  provider('hopscotch', 'Hopscotch', 'https://api.hopscotchlabs.ai/v1', 'z-ai/glm-5.3', 1000000, { apiKeyUrl: 'https://platform.hopscotchlabs.ai/keys', apiKeyPlaceholder: 'Hopscotch API key', suggestions: ['z-ai/glm-5.3', 'google-aistudio/gemini-4-neon', 'anthropic/claude-sonnet-4-6', 'anthropic/claude-haiku-4-5-20251001'] }),
  provider('iflowcn', 'iFlow', 'https://apis.iflow.cn/v1', 'qwen3-coder-plus', 256000, { apiKeyUrl: 'https://platform.iflow.cn/en/docs' }),
  provider('impact-relay', 'Impact Relay', 'https://api.impact-relay.com/v1', 'qwen3.8-27b-free', 131072, { apiKeyUrl: 'https://impact-relay.com/api-keys', supportsVision: true, maxOutputTokens: 16384, testConnectionMaxTokens: 48, suggestions: ['qwen3.8-27b-free', 'gemma-4-26b-free', 'claude-sonnet-5-5', 'gpt-6.2-sol', 'gemini-3.8-flash'] }),
  provider('inception', 'Inception', INCEPTION_DIRECT_BASE_URL, 'mercury-2', 128000, { category: 'cloud', apiKeyUrl: 'https://platform.inceptionlabs.ai/docs', inputCostPerMillionUsd: 0.25, cacheReadCostPerMillionUsd: 0.025, outputCostPerMillionUsd: 0.75 }),
  provider('inference', 'Inference.net', 'https://inference.net/v1', 'mistral/mistral-nemo-12b-instruct', 16000, { apiKeyUrl: 'https://inference.net/models', inputCostPerMillionUsd: 0.038, outputCostPerMillionUsd: 0.1 }),
  provider('io-net', 'IO.NET', 'https://api.intelligence.io.solutions/api/v1', 'meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8', 430000, { apiKeyUrl: 'https://io.net/docs/guides/intelligence/io-intelligence', inputCostPerMillionUsd: 0.15, cacheReadCostPerMillionUsd: 0.075, cacheWriteCostPerMillionUsd: 0.3, outputCostPerMillionUsd: 0.6 }),
  provider('jiekou', 'Jiekou.AI', 'https://api.jiekou.ai/openai', 'o3', 131072, { apiKeyUrl: 'https://docs.jiekou.ai/docs/support/quickstart', supportsVision: true, inputCostPerMillionUsd: 10, outputCostPerMillionUsd: 40 }),
  provider('kilo', 'Kilo Gateway', 'https://api.kilo.ai/api/gateway', 'inclusionai/ling-2.6-1t', 262144, { apiKeyUrl: 'https://kilo.ai', inputCostPerMillionUsd: 0.3, cacheReadCostPerMillionUsd: 0.06, outputCostPerMillionUsd: 2.5 }),
  provider('kimi-for-coding', 'Kimi For Coding', 'https://api.kimi.com/coding/v1', 'kimi-for-coding', 262144, { category: 'cloud', apiKeyUrl: 'https://www.kimi.com/code/docs/en/', supportsVision: true, suggestions: ['kimi-for-coding', 'kimi-for-coding-highspeed', 'k3'] }),
  provider('kuae-cloud-coding-plan', 'KUAE Cloud Coding Plan', 'https://coding-plan-endpoint.kuaecloud.net/v1', 'GLM-4.7', 204800, { category: 'cloud', apiKeyUrl: 'https://docs.mthreads.com/kuaecloud/kuaecloud-doc-online/coding_plan/' }),
  provider('kunavo', 'Kunavo', 'https://api.kunavo.com/v1', 'claude-haiku-4-5', 200000, {
    apiKeyUrl: 'https://kunavo.com/docs/authentication#api-keys',
    supportsVision: true,
    maxOutputTokens: 64000,
    inputCostPerMillionUsd: 0.7,
    cacheReadCostPerMillionUsd: 0.07,
    cacheWriteCostPerMillionUsd: 0.875,
    outputCostPerMillionUsd: 3.5,
    suggestions: ['claude-haiku-4-5', 'claude-sonnet-4-6'],
  }),
  provider('lebrel', 'Lebrel', 'https://attested.lebrel.ai/v1', 'lebrel/deepseek-v4.1-flash-uncensored', 1048544, { apiKeyUrl: 'https://lebrel.ai/dashboard#keys', apiKeyPlaceholder: 'leb_live_...', maxOutputTokens: 32768, suggestions: ['lebrel/deepseek-v4.1-flash-uncensored', 'deepseek/deepseek-v4-pro'] }),
  provider('llama', 'Meta Llama API', 'https://api.llama.com/compat/v1', 'llama-4-scout-17b-16e-instruct-fp8', 128000, { category: 'cloud', apiKeyUrl: 'https://llama.developer.meta.com/', supportsVision: true }),
  provider('llmtr', 'LLMTR', 'https://llmtr.com/v1', 'qwen/qwen3.8-flash', 1000000, { apiKeyUrl: 'https://llmtr.com/dashboard/keys', supportsVision: true, testConnectionMaxTokens: 48, suggestions: ['qwen/qwen3.8-flash', 'qwen/qwen3.8-max', 'mistral/mistral-large-4', 'qwen/qwen3.8-27b-free'] }),
  provider('lucidquery', 'LucidQuery', 'https://api.lucidquery.com/v1', 'lucidnova-rf1-100b', 120000, { apiKeyUrl: 'https://lucidquery.com/docs', supportsVision: true, inputCostPerMillionUsd: 2, outputCostPerMillionUsd: 5 }),
  provider('lutheos', 'Lutheos', 'https://lutheos.com/v1', 'deepseek-v4.1-flash-abliterated', 1000000, { category: 'cloud', apiKeyUrl: 'https://lutheos.com/docs', apiKeyPlaceholder: 'lrsk-...', supportsVision: true, inputCostPerMillionUsd: 0.1, outputCostPerMillionUsd: 0.4, suggestions: ['deepseek-v4.1-flash-abliterated', 'glm-5.3-flash-abliterated', 'glm-5.3-abliterated'] }),
  provider('lyber', 'Lyber', 'https://api.lyber.ai/v1', 'deepseek-v4.1-flash-1017-abliterated', 1048576, { apiKeyUrl: 'https://www.lyber.ai/docs/', maxOutputTokens: 126976, inputCostPerMillionUsd: 0.29, cacheReadCostPerMillionUsd: 0.029, outputCostPerMillionUsd: 0.99, suggestions: ['deepseek-v4.1-flash-1017-abliterated', 'kimi-k31-pro-abliterated'] }),
  // The proxy listens on loopback and forwards inference to Maple.
  provider('maple', 'Maple Proxy', 'http://127.0.0.1:8080/v1', 'gpt-oss-120b', 131072, {
    apiKeyUrl: 'https://maple.ai/docs/proxy/authentication',
    apiKeyPlaceholder: 'Maple API key',
    requiresApiKey: true,
    requiresModel: true,
    suggestions: [],
  }),
  provider('martllm', 'MartLLM', 'https://api.martllm.com/v1', 'deepseek/deepseek-v4-1-flash-1017-uncensored', 1000000, { apiKeyUrl: 'https://martllm.com/signup?next=/dashboard/keys', supportsVision: true, suggestions: ['deepseek/deepseek-v4-1-flash-1017-uncensored', 'abliteration-ai/abliteration-abliterated-model-large-flash', 'deepseek/deepseek-v4-flash'] }),
  provider('meganova', 'Meganova', 'https://api.meganova.ai/v1', 'meta-llama/Llama-3.3-70B-Instruct', 131072, { apiKeyUrl: 'https://docs.meganova.ai', inputCostPerMillionUsd: 0.1, outputCostPerMillionUsd: 0.3 }),
  provider('minimax-cn-coding-plan', 'MiniMax Token Plan (China)', 'https://api.minimaxi.com/v1', 'MiniMax-M3', 1000000, { category: 'cloud', apiKeyUrl: 'https://platform.minimaxi.com/docs/token-plan/intro', supportsVision: true, suggestions: ['MiniMax-M3', 'MiniMax-M3.1-Flash', 'MiniMax-M2.7'] }),
  provider('minimax-coding-plan', 'MiniMax Token Plan', 'https://api.minimax.io/v1', 'MiniMax-M3', 1000000, { category: 'cloud', apiKeyUrl: 'https://platform.minimax.io/docs/token-plan/intro', supportsVision: true, suggestions: ['MiniMax-M3', 'MiniMax-M3.1-Flash', 'MiniMax-M2.7'] }),
  provider('moark', 'Moark', 'https://moark.com/v1', 'MiniMax-M2.1', 204800, { apiKeyUrl: 'https://moark.com/docs/openapi/v1', inputCostPerMillionUsd: 2.1, outputCostPerMillionUsd: 8.4 }),
  provider('modelscope', 'ModelScope', 'https://api-inference.modelscope.cn/v1', 'Qwen/Qwen3.8-27B', 262144, { apiKeyUrl: 'https://modelscope.cn/docs/model-service/API-Inference/intro', supportsVision: true }),
  provider('morph', 'Morph', 'https://api.morphllm.com/v1', 'morph-v3-fast', 16000, { category: 'cloud', apiKeyUrl: 'https://docs.morphllm.com/api-reference/introduction', supportsTools: false, inputCostPerMillionUsd: 0.8, outputCostPerMillionUsd: 1.2 }),
  // https://trymorse.ai/inference/docs — OpenAI-compatible; every model runs with zero data retention.
  provider('morse', 'Morse', 'https://inference.trymorse.ai/v1', 'deepseek-ai/deepseek-v4.1-flash-uncensored', 1048576, { apiKeyUrl: 'https://console.trymorse.ai', supportsVision: true, maxOutputTokens: 65536, suggestions: ['deepseek-ai/deepseek-v4.1-flash-uncensored', 'z-ai/glm-5.3-uncensored', 'moonshotai/kimi-k3.1-pro-uncensored', 'qwen/qwen3.8-27b-uncensored', 'z-ai/glm-5.3'] }),
  provider('nano-gpt', 'NanoGPT', 'https://nano-gpt.com/api/v1', 'claude-opus-4-thinking:8192', 200000, { apiKeyUrl: 'https://docs.nano-gpt.com', supportsVision: true, inputCostPerMillionUsd: 14.994, outputCostPerMillionUsd: 75.004 }),
  provider('nearai', 'NEAR AI Cloud', 'https://cloud-api.near.ai/v1', 'z-ai/glm-5.3-flash', 1048576, { apiKeyUrl: 'https://cloud.near.ai/', supportsVision: true, inputCostPerMillionUsd: 0.15, cacheReadCostPerMillionUsd: 0.035, outputCostPerMillionUsd: 0.5, suggestions: ['z-ai/glm-5.3-flash', 'deepseek-ai/DeepSeek-V4.1-Flash-1017', 'deepseek-ai/DeepSeek-V4.1-Flash-1017-abliterated', 'Qwen/Qwen3.8-27B'] }),
  provider('nebius', 'Nebius Token Factory', 'https://api.tokenfactory.nebius.com/v1', 'meta-llama/Llama-3.3-70B-Instruct', 128000, { apiKeyUrl: 'https://docs.tokenfactory.nebius.com/', inputCostPerMillionUsd: 0.13, cacheReadCostPerMillionUsd: 0.013, cacheWriteCostPerMillionUsd: 0.16, outputCostPerMillionUsd: 0.4 }),
  provider('niceai', 'NiceAI', 'https://api.niceai.dev/v1', 'gpt-6.2-sol', null, {
    category: 'cloud',
    apiKeyUrl: 'https://niceai.dev/keys',
    supportsVision: true,
    suggestions: ['gpt-6.2-sol', 'gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6.1-sol', 'gpt-6-sol', 'gpt-6-astra'],
  }),
  provider('nodecode', 'Nodecode', 'https://api.nodecode.ai/v1', 'nodecode-cyber-v1', 1048576, { category: 'cloud', apiKeyUrl: 'https://nodecode.ai/account/keys', apiKeyPlaceholder: 'sk-nc-...', supportsVision: true, supportsStreamUsageOptions: true, maxOutputTokens: 131072, inputCostPerMillionUsd: 0.33, cacheReadCostPerMillionUsd: 0.009, outputCostPerMillionUsd: 1.32 }),
  provider('notholy', 'NotHoly', 'https://api.notholy.com/v1', 'notholy-vector', 1048576, { category: 'cloud', apiKeyUrl: 'https://notholy.com/console/api-keys', apiKeyPlaceholder: 'nh_live_...', supportsVision: true, maxOutputTokens: 131072, inputCostPerMillionUsd: 0.14, cacheReadCostPerMillionUsd: 0.027, outputCostPerMillionUsd: 0.52, suggestions: ['notholy-vector', 'notholy-specter', 'notholy-wraith', 'notholy-pulse', 'notholy-shade'] }),
  provider('nova', 'Amazon Nova', 'https://api.nova.amazon.com/v1', 'nova-2-pro-v1', 1000000, { category: 'cloud', apiKeyUrl: 'https://nova.amazon.com/dev/documentation', supportsVision: true }),
  provider('novita-ai', 'NovitaAI', 'https://api.novita.ai/openai', 'inclusionai/ling-2.6-1t', 262144, { apiKeyUrl: 'https://novita.ai/docs/guides/introduction', inputCostPerMillionUsd: 0.3, cacheReadCostPerMillionUsd: 0.06, outputCostPerMillionUsd: 2.5 }),
  provider('oaklm', 'OakLM', 'https://api.oaklm.com/v1', 'deepseek-v4.1-flash-1214', 1000000, { apiKeyUrl: 'https://oaklm.com/#keys', apiKeyPlaceholder: 'sk-...', supportsVision: true, testConnectionMaxTokens: 48, suggestions: ['deepseek-v4.1-flash-1214', 'glm-5.4', 'kimi-k3.1-pro', 'kimi-k3.2-flash'] }),
  provider('ollama-cloud', 'Ollama Cloud', 'https://ollama.com/v1', 'deepseek-v4-flash', 1048576, { category: 'cloud', apiKeyUrl: 'https://docs.ollama.com/cloud' }),
  provider('onomeo', 'onomeo', 'https://onomeo.com/v1', 'deepseek-v4.1-flash', 1048576, { apiKeyUrl: 'https://onomeo.com/dashboard', supportsVision: true, maxImagesPerRequest: 8, suggestions: ['deepseek-v4.1-flash', 'claude-sonnet-5.5', 'claude-opus-5.5'] }),
  provider('opencode', 'OpenCode Zen', 'https://opencode.ai/zen/v1', 'muse-spark-1.2-contributor-free', 262000, { apiKeyUrl: 'https://opencode.ai/docs/zen', suggestions: ['muse-spark-1.2-contributor-free', 'mimo-v2.5-free', 'ling-3.0-flash-fin-free', 'nemotron-3-ultra-free', 'nemotron-3.5-lightning-free', 'big-pickle'], inputCostPerMillionUsd: 0, outputCostPerMillionUsd: 0, cacheReadCostPerMillionUsd: 0 }),
  provider('opencode-go', 'OpenCode Go', 'https://opencode.ai/zen/go/v1', 'deepseek-v4-flash', 1000000, { apiKeyUrl: 'https://opencode.ai/docs/zen', inputCostPerMillionUsd: 0.14, cacheReadCostPerMillionUsd: 0.0028, outputCostPerMillionUsd: 0.28 }),
  // Routes to whichever connected account or key the user configured; the model context depends on that choice, so this is a conservative budget. Local daemon alternative: http://127.0.0.1:8787/v1 (no key).
  provider('openllm', 'OpenLLM', 'https://www.openllm.sh/v1', 'lite', 200000, { apiKeyUrl: 'https://www.openllm.sh', apiKeyPlaceholder: 'sk-llm-...', suggestions: ['lite', 'plus', 'ultra'] }),
  provider('openuncensored', 'OpenUncensored', 'https://api.openuncensored.com/v1', 'deepseek-v4.1-flash-1017-uncensored', 1048576, { apiKeyUrl: 'https://openuncensored.com/docs', apiKeyPlaceholder: 'ou-...', supportsVision: true, suggestions: ['deepseek-v4.1-flash-1017-uncensored', 'abliterated-large-flash', 'abliterated-large-v2', 'deepseek-v4.1-flash-uncensored'] }),
  provider('opper', 'Opper', 'https://api.opper.ai/v3/compat', 'gpt-5.4-mini', 400000, { apiKeyUrl: 'https://platform.opper.ai', supportsVision: true, suggestions: ['gpt-5.4-mini', 'claude-sonnet-4-6', 'gemini-3.8-flash', 'deepseek-v4-flash'] }),
  provider('orcarouter', 'OrcaRouter', 'https://api.orcarouter.ai/v1', 'orcarouter/auto', 128000, { apiKeyUrl: 'https://www.orcarouter.ai/console', supportsVision: true }),
  provider('ovhcloud', 'OVHcloud AI Endpoints', 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1', 'qwen3-coder-30b-a3b-instruct', 262144, { apiKeyUrl: 'https://www.ovhcloud.com/en/public-cloud/ai-endpoints/catalog/', inputCostPerMillionUsd: 0.07, outputCostPerMillionUsd: 0.26 }),
  provider('perplexity', 'Perplexity Sonar', 'https://api.perplexity.ai', 'sonar-reasoning-pro', 128000, { category: 'cloud', apiKeyUrl: 'https://www.perplexity.ai/settings/api', supportsVision: true, supportsTools: false, inputCostPerMillionUsd: 2, outputCostPerMillionUsd: 8 }),
  provider('perplexity-agent', 'Perplexity Agent', 'https://api.perplexity.ai/v1', 'xai/grok-4-1-fast-non-reasoning', 2000000, { category: 'cloud', apiKeyUrl: 'https://www.perplexity.ai/settings/api', supportsVision: true, apiFormat: 'responses', inputCostPerMillionUsd: 0.2, cacheReadCostPerMillionUsd: 0.05, outputCostPerMillionUsd: 0.5 }),
  provider('phala', 'Phala Private Inference', 'https://inference.phala.com/v1', 'phala/deepseek-v4.1-flash-1017-uncensored', 1048576, { category: 'cloud', apiKeyUrl: 'https://cloud.phala.com', supportsVision: true, maxOutputTokens: 262144, inputCostPerMillionUsd: 0.3, cacheReadCostPerMillionUsd: 0.006, outputCostPerMillionUsd: 1.2, suggestions: ['phala/deepseek-v4.1-flash-1017-uncensored', 'moonshotai/kimi-k3.1-pro', 'z-ai/glm-5.3-flash', 'deepseek/deepseek-v4-flash-0731'] }),
  provider('poe', 'Poe', 'https://api.poe.com/v1', 'trytako/tako', 2048, { apiKeyUrl: 'https://poe.com/api_key', supportsVision: true }),
  provider('pollinations', 'Pollinations AI', 'https://gen.pollinations.ai/v1', 'openai', 131072, { category: 'router', apiKeyUrl: 'https://enter.pollinations.ai/keys', supportsVision: true, supportsAskStreaming: true, supportsStreamUsageOptions: true, suggestions: ['openai', 'claude', 'gemini', 'qwen3.8-max'] }),
  provider('privatemode-ai', 'Privatemode AI', 'http://localhost:8080/v1', 'gemma-3-27b', 128000, { category: 'local', apiKeyUrl: 'https://docs.privatemode.ai/api/overview', supportsVision: true }),
  provider('qihang-ai', 'QiHang', 'https://api.qhaigc.net/v1', 'claude-haiku-4-5-20251001', 200000, { apiKeyUrl: 'https://www.qhaigc.net/docs', supportsVision: true, inputCostPerMillionUsd: 0.14, outputCostPerMillionUsd: 0.71 }),
  provider('qiniu-ai', 'Qiniu', 'https://api.qnaigc.com/v1', 'deepseek-r1-0528', 128000, { apiKeyUrl: 'https://developer.qiniu.com/aitokenapi' }),
  provider('quicksilverpro', 'QuickSilver Pro', 'https://api.quicksilverpro.io/v1', 'deepseek-v4.1-flash-1214', 1048576, { apiKeyUrl: 'https://quicksilverpro.io/dashboard/', apiKeyPlaceholder: 'sk-...', supportsVision: true, testConnectionMaxTokens: 48, suggestions: ['deepseek-v4.1-flash-1214', 'qwen4-max', 'kimi-k3.1-pro', 'gpt-6.2-sol'] }),
  provider('redpill', 'RedPill', 'https://api.redpill.ai/v1', 'phala/deepseek-v4.1-flash-1017-uncensored', 1048576, { apiKeyUrl: 'https://www.redpill.ai/dashboard', supportsVision: true, suggestions: ['phala/deepseek-v4.1-flash-1017-uncensored', 'z-ai/glm-5.3', 'moonshotai/kimi-k3.1-pro', 'deepseek/deepseek-v4-flash-0731'] }),
  provider('refuseless', 'Refuseless', 'https://api.refuseless.com/v1', 'deepseek-v4.1-flash-abliterated', 1048576, { category: 'cloud', apiKeyUrl: 'https://refuseless.com', supportsVision: true, inputCostPerMillionUsd: 0.12, cacheReadCostPerMillionUsd: 0.019, outputCostPerMillionUsd: 0.45, suggestions: ['deepseek-v4.1-flash-abliterated', 'glm-5.3-flash-abliterated', 'glm-5.3-abliterated', 'deepseek-v4.1-flash-fast'] }),
  provider('requesty', 'Requesty', 'https://router.requesty.ai/v1', 'xai/grok-4', 256000, { apiKeyUrl: 'https://requesty.ai/solution/llm-routing/models', supportsVision: true, inputCostPerMillionUsd: 3, cacheReadCostPerMillionUsd: 0.75, cacheWriteCostPerMillionUsd: 3, outputCostPerMillionUsd: 15 }),
  provider('routerhub', 'RouterHub', 'https://api.routerhub.ai/v1', 'deepseek/deepseek-v4.1-flash', 1048576, { apiKeyUrl: 'https://console.routerhub.ai', supportsVision: true, suggestions: ['deepseek/deepseek-v4.1-flash', 'z-ai/glm-5.3-flash', 'z-ai/glm-5.3', 'deepseek/deepseek-v4-pro'] }),
  provider('runcrate', 'Runcrate', 'https://api.runcrate.ai/v1', 'deepseek-ai/DeepSeek-V4.1-Flash', 1048576, { apiKeyUrl: 'https://runcrate.ai/dashboard/api-keys', suggestions: ['deepseek-ai/DeepSeek-V4.1-Flash', 'zai-org/GLM-5.3', 'moonshotai/Kimi-K3', 'Qwen/Qwen3.5-397B-A17B', 'openai/gpt-oss-120b'] }),
  provider('scaleway', 'Scaleway', 'https://api.scaleway.ai/v1', 'qwen3-235b-a22b-instruct-2507', 260000, { apiKeyUrl: 'https://www.scaleway.com/en/docs/generative-apis/', inputCostPerMillionUsd: 0.75, outputCostPerMillionUsd: 2.25 }),
  provider('scrokroad', 'Scrokroad', 'https://api.scrokroad.com/v1', 'deepseek-v4.1-flash-uncensored', 1048576, { category: 'cloud', apiKeyUrl: 'https://scrokroad.com/dashboard/keys', apiKeyPlaceholder: 'sk_sr_...', supportsVision: true, supportsStreamUsageOptions: true, maxOutputTokens: 32768, suggestions: ['deepseek-v4.1-flash-uncensored', 'qwen4-35b-uncensored', 'glm-5.3-flash-uncensored', 'glm-5.4-uncensored', 'kimi-k3.1-pro-uncensored', 'deepseek-v4.1-flash', 'minimax-m3.1-flash'] }),
  provider('silkcompute', 'Silk Compute', 'https://api.silkcompute.com/v1', 'deepseek-v4.1-flash-1017-uncensored', 1048576, { category: 'cloud', apiKeyUrl: 'https://silkcompute.com/docs/quickstart', supportsVision: true, suggestions: ['deepseek-v4.1-flash-1017-uncensored', 'kimi-k3.1-pro-uncensored', 'glm-5.3-uncensored', 'hy4-uncensored'] }),
  provider('siliconflow', 'SiliconFlow', 'https://api.siliconflow.com/v1', 'moonshotai/Kimi-K3', 1048576, { apiKeyUrl: 'https://cloud.siliconflow.com/account/ak', supportsVision: true, inputCostPerMillionUsd: 3, cacheReadCostPerMillionUsd: 0.3, outputCostPerMillionUsd: 15 }),
  provider('siliconflow-cn', 'SiliconFlow (China)', 'https://api.siliconflow.cn/v1', 'baidu/ERNIE-4.5-300B-A47B', 131000, { apiKeyUrl: 'https://cloud.siliconflow.cn/account/ak', inputCostPerMillionUsd: 0.28, outputCostPerMillionUsd: 1.1 }),
  provider('stackit', 'STACKIT', 'https://api.openai-compat.model-serving.eu01.onstackit.cloud/v1', 'cortecs/Llama-3.3-70B-Instruct-FP8-Dynamic', 128000, { apiKeyUrl: 'https://docs.stackit.cloud/products/data-and-ai/ai-model-serving/', inputCostPerMillionUsd: 0.53, outputCostPerMillionUsd: 0.76 }),
  provider('standardcompute', 'Standard Compute', 'https://api.stdcmpt.com/v1', 'StandardCompute', 1000000, { apiKeyUrl: 'https://standardcompute.com/dashboard', suggestions: ['StandardCompute', 'deepseek/deepseek-v4-pro', 'deepseek/deepseek-v4-flash', 'z-ai/glm-5.3', 'moonshotai/kimi-k3'] }),
  provider('stepfun', 'StepFun', 'https://api.stepfun.com/v1', 'step-3.7-flash', 262144, { category: 'cloud', apiKeyUrl: 'https://platform.stepfun.com/docs/zh/overview/concept', supportsVision: true, inputCostPerMillionUsd: 2.05, cacheReadCostPerMillionUsd: 0.41, outputCostPerMillionUsd: 9.59, suggestions: ['step-3.7-flash', 'step-3.5-flash'] }),
  provider('straitly', 'Straitly', 'https://api.straitly.ai/v1', 'deepseek/deepseek-v4-1-flash-1017', 1048576, { apiKeyUrl: 'https://straitly.ai/app/keys', supportsVision: true, testConnectionMaxTokens: 48, inputCostPerMillionUsd: 0.09, cacheReadCostPerMillionUsd: 0.0018, outputCostPerMillionUsd: 0.36, suggestions: ['deepseek/deepseek-v4-1-flash-1017', 'claude-sonnet-5-5', 'claude-fable-5.2', 'gpt-6.1-sol', 'gemini-4-argon', 'qwen/qwen3.8-max'] }),
  provider('strata', 'Strata (Local)', 'http://127.0.0.1:8080/v1', '', 16384, {
    category: 'local',
    apiKeyUrl: 'https://github.com/Niko1221/Strata/blob/main/docs/TERMINAL_LAUNCH.md#after-the-start-the-monitor',
    apiKeyPlaceholder: 'Optional Strata server API key',
    requiresModel: true,
  }),
  provider('submodel', 'submodel', 'https://llm.submodel.ai/v1', 'Qwen/Qwen3-235B-A22B-Thinking-2507', 262144, { apiKeyUrl: 'https://submodel.gitbook.io', inputCostPerMillionUsd: 0.2, outputCostPerMillionUsd: 0.6 }),
  provider('synthetic', 'Synthetic', 'https://api.synthetic.new/openai/v1', 'hf:moonshotai/Kimi-K2.7-Code', 262144, { apiKeyUrl: 'https://synthetic.new/', supportsVision: true, inputCostPerMillionUsd: 0.95, cacheReadCostPerMillionUsd: 0.95, outputCostPerMillionUsd: 4 }),
  provider('teamorouter', 'TeamoRouter', 'https://api.teamorouter.com/v1', 'deepseek-v4-flash', 1000000, { apiKeyUrl: 'https://teamorouter.com/dashboard?tab=api-keys', suggestions: ['deepseek-v4-flash', 'glm-5.3', 'deepseek-v4-pro', 'kimi-k3.1-pro', 'claude-sonnet-5-5', 'gpt-6.2-astra'] }),
  provider('tencent-coding-plan', 'Tencent Coding Plan (China)', 'https://api.lkeap.cloud.tencent.com/coding/v3', 'minimax-m2.5', 204800, { category: 'cloud', apiKeyUrl: 'https://cloud.tencent.com/document/product/1772/128947' }),
  provider('trustedrouter', 'TrustedRouter', 'https://api.trustedrouter.com/v1', 'z-ai/glm-5.3-flash', 1048576, { apiKeyUrl: 'https://trustedrouter.com/console/api-keys', apiKeyPlaceholder: 'sk-tr-v1-...', supportsVision: true, testConnectionMaxTokens: 48, suggestions: ['z-ai/glm-5.3-flash', 'trustedrouter/confidential', 'trustedrouter/auto', 'moonshotai/kimi-k3.1-pro', 'anthropic/claude-haiku-5.5'] }),
  provider('uncensoredai', 'UncensoredAI', 'https://uncensoredai.click/v1', 'DeepSeek_V4.1_Flash_1017_Fast_Uncensored', 1048576, { category: 'cloud', apiKeyUrl: 'https://uncensoredai.click/dashboard', supportsVision: true, maxOutputTokens: 65536, inputCostPerMillionUsd: 0.1755, cacheReadCostPerMillionUsd: 0.036, outputCostPerMillionUsd: 0.585, suggestions: ['DeepSeek_V4.1_Flash_1017_Fast_Uncensored', 'DeepSeek_V4.1_Flash_1017_Uncensored', 'GLM_5.3_Flash_Uncensored', 'Qwen_3.8_27B_Uncensored', 'Kimi-K3.1-Pro-Uncensored'] }),
  provider('uncensoredlabs', 'UncensoredLabs', 'https://uncensoredlabs.dev/v1', 'deepseek-v4.1-flash-1017-abliterated', 1048576, { category: 'cloud', apiKeyUrl: 'https://uncensoredlabs.dev', supportsVision: true, maxOutputTokens: 131072, suggestions: ['deepseek-v4.1-flash-1017-abliterated', 'deepseek-v4.1-flash-abliterated-fast', 'glm-5.3-flash-abliterated', 'glm-5.3-abliterated'] }),
  provider('uncensoredllm', 'UncensoredLLM.ai', 'https://api.uncensoredllm.ai/v1', 'deepseek-v4.1-flash-1017-abliterated', 1000000, { apiKeyUrl: 'https://uncensoredllm.ai/docs', apiKeyPlaceholder: 'sk-ullm-live-...', suggestions: ['deepseek-v4.1-flash-1017-abliterated', 'glm-5.3-uncensored', 'glm-5.3-flash-abliterated', 'kimi-k3.1-pro-uncensored'] }),
  provider('unlid', 'Unlid', 'https://api.unlid.ai/v1', 'deepseek-v4.1-flash-abliterated-fast', 1048576, { apiKeyUrl: 'https://unlid.ai/docs', apiKeyPlaceholder: 'ul-...', maxOutputTokens: 131072, inputCostPerMillionUsd: 0.13, cacheReadCostPerMillionUsd: 0.027, outputCostPerMillionUsd: 0.48, suggestions: ['deepseek-v4.1-flash-abliterated-fast', 'deepseek-v4.1-flash-abliterated', 'glm-5.3-flash-abliterated', 'glm-5.3-flash-uncensored'] }),
  provider('unquant', 'Unquant AI', 'https://api.unquant-ai.com/v1', 'deepseek-v4.1-flash-1017', 1048576, { category: 'cloud', apiKeyUrl: 'https://unquant-ai.com/console' }),
  provider('unrestrictable', 'Unrestrictable', 'https://api.unrestrictable.ai/v1', 'deepseek-v4.1-flash-1017-abliterated', 1000000, { apiKeyUrl: 'https://unrestrictable.ai/docs', apiKeyPlaceholder: 'sk-unr-live-...', suggestions: ['deepseek-v4.1-flash-1017-abliterated', 'glm-5.3-uncensored', 'glm-5.3-flash-abliterated', 'kimi-k3.1-pro-uncensored'] }),
  provider('unrestricted-sh', 'unrestricted.sh', 'https://api.unrestricted.sh/v1', 'deepseek-v4.1-flash-uncensored', 1048576, { category: 'cloud', apiKeyUrl: 'https://unrestricted.sh', supportsVision: true, maxOutputTokens: 65536, suggestions: ['deepseek-v4.1-flash-uncensored', 'deepseek-v4.1-flash-uncensored-fast', 'glm-5.3-flash-uncensored', 'qwen3.8-27b-uncensored'] }),
  provider('upstage', 'Upstage', 'https://api.upstage.ai/v1/solar', 'solar-pro2', 65536, { category: 'cloud', apiKeyUrl: 'https://console.upstage.ai/api-keys', inputCostPerMillionUsd: 0.25, outputCostPerMillionUsd: 0.25 }),
  provider('v0', 'v0', 'https://api.v0.dev/v1', 'v0-1.0-md', 128000, { category: 'cloud', apiKeyUrl: 'https://v0.dev/chat/settings/keys', supportsVision: true, inputCostPerMillionUsd: 3, outputCostPerMillionUsd: 15 }),
  provider('venice', 'Venice AI', 'https://api.venice.ai/api/v1', 'z-ai-glm-5-turbo', 200000, { apiKeyUrl: 'https://venice.ai/settings/api', inputCostPerMillionUsd: 1.2, cacheReadCostPerMillionUsd: 0.24, outputCostPerMillionUsd: 4 }),
  provider('vercel', 'Vercel AI Gateway', 'https://ai-gateway.vercel.sh/v1', 'xai/grok-4.1-fast-reasoning', 1000000, { apiKeyUrl: 'https://vercel.com/ai-gateway', supportsVision: true, inputCostPerMillionUsd: 0.2, cacheReadCostPerMillionUsd: 0.05, outputCostPerMillionUsd: 0.5 }),
  provider('vivgrid', 'Vivgrid', 'https://api.vivgrid.com/v1', 'deepseek-v4-pro', 1000000, { apiKeyUrl: 'https://docs.vivgrid.com/models', inputCostPerMillionUsd: 0.435, cacheReadCostPerMillionUsd: 0.003625, outputCostPerMillionUsd: 0.87 }),
  provider('voight', 'Voight', 'https://gateway.voight.xyz/v1', 'qwen/qwen3.8-27b', 131072, { apiKeyUrl: 'https://dashboard.voight.xyz/keys', supportsVision: true, testConnectionMaxTokens: 256, suggestions: ['qwen/qwen3.8-27b', 'qwen/qwen4-35b-a3b', 'z-ai/glm-5.4', 'google/gemini-3.8-flash'] }),
  provider('vultr', 'Vultr', 'https://api.vultrinference.com/v1', 'moonshotai/Kimi-K2.6', 262144, { apiKeyUrl: 'https://my.vultr.com/', supportsVision: true, inputCostPerMillionUsd: 0.3, outputCostPerMillionUsd: 1.2 }),
  provider('wandb', 'Weights & Biases', 'https://api.inference.wandb.ai/v1', 'ibm-granite/granite-4.1-8b', 131072, { apiKeyUrl: 'https://wandb.ai/authorize', inputCostPerMillionUsd: 0.05, cacheReadCostPerMillionUsd: 0.05, outputCostPerMillionUsd: 0.1 }),
  provider('worldrouter', 'WorldRouter', 'https://inference-api.worldrouter.ai/v1', 'claude-opus-5-5:value-lite', 1000000, { apiKeyUrl: 'https://router.worldclaw.ai', supportsVision: true, testConnectionMaxTokens: 48, suggestions: ['claude-opus-5-5:value-lite', 'claude-sonnet-4-6:value-lite', 'deepseek-v4-flash', 'deepseek-v4-pro', 'glm-5.3', 'kimi-k3'] }),
  provider('xiaomi', 'Xiaomi MiMo', 'https://api.xiaomimimo.com/v1', 'mimo-v2.5-pro-ultraspeed', 1048576, { category: 'cloud', apiKeyUrl: 'https://platform.xiaomimimo.com/', inputCostPerMillionUsd: 1.305, cacheReadCostPerMillionUsd: 0.0108, outputCostPerMillionUsd: 2.61 }),
  // Each Xindu key has its own group. Require an explicit selection rather
  // than assuming access to a particular GPT model or billing rate.
  provider('xindu', 'Xindu', 'https://xindu.xyz/v1', '', 32768, {
    apiKeyUrl: 'https://xindu.xyz/docs', apiFormat: 'responses',
    requiresApiKey: true, requiresModel: true, supportsTools: false,
    keyScopedModels: true, strictBaseUrlProbe: true, requiresExplicitModelLoad: true,
  }),
  provider('zai-coding-plan', 'Z.AI Coding Plan', 'https://api.z.ai/api/coding/paas/v4', 'glm-5.3', 1000000, { category: 'cloud', apiKeyUrl: 'https://docs.z.ai/devpack/overview', suggestions: ['glm-5.3', 'glm-5.2'] }),
  provider('zenmux', 'ZenMux', 'https://zenmux.ai/api/v1', 'inclusionai/ling-1t', 128000, { apiKeyUrl: 'https://docs.zenmux.ai', inputCostPerMillionUsd: 0.56, cacheReadCostPerMillionUsd: 0.11, outputCostPerMillionUsd: 2.24 }),
  provider('zhipuai', 'Zhipu AI', 'https://open.bigmodel.cn/api/paas/v4', 'glm-5.3', 1000000, { category: 'cloud', apiKeyUrl: 'https://open.bigmodel.cn/usercenter/apikeys', inputCostPerMillionUsd: 1.4, cacheReadCostPerMillionUsd: 0.26, outputCostPerMillionUsd: 4.4, suggestions: ['glm-5.3', 'glm-5.2', 'glm-5.1'] }),
  provider('zhipuai-coding-plan', 'Zhipu AI Coding Plan', 'https://open.bigmodel.cn/api/coding/paas/v4', 'glm-5.3', 1000000, { category: 'cloud', apiKeyUrl: 'https://docs.bigmodel.cn/cn/coding-plan/overview', suggestions: ['glm-5.3', 'glm-5.2'] }),
];

export const ADDITIONAL_PROVIDER_IDS = Object.freeze(PROVIDERS.map(({ id }) => id));

export const ADDITIONAL_PROVIDER_DEFAULTS = Object.freeze(Object.fromEntries(
  PROVIDERS.map(({ id, config }) => [id, Object.freeze(config)]),
));

export const ADDITIONAL_PROVIDER_UI = Object.freeze(Object.fromEntries(
  PROVIDERS.map(({ id, ui }) => [id, Object.freeze(ui)]),
));

// AIGROW's /v1/models lists Grok at half the card's default window.
export function aigrowDefaultContextWindow(model, baseUrl) {
  const id = String(model || '').trim().toLowerCase();
  const url = String(baseUrl || '').trim().replace(/\/+$/, '').toLowerCase();
  const defaults = ADDITIONAL_PROVIDER_DEFAULTS.aigrow;
  if (!id || (url !== defaults.baseUrl && url !== 'https://aigrow.gg')) return null;
  return id === 'grok-4.7' ? 500000 : defaults.contextWindow;
}
