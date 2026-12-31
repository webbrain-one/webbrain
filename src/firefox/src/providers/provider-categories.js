/**
 * Shared provider category classification for runtime topology and UI filters.
 *
 * `providerCategory` returns the primary topology ('local' | 'cloud' | 'router')
 * used by prompt tiers, lean mode, and remote-provider checks.
 * `providerCategories` returns all categories a provider belongs to, adding
 * trait categories ('private' | 'uncensored') alongside the primary topology.
 */

export const CORE_ROUTER_PROVIDER_IDS = Object.freeze([
  'openrouter',
  'cloudflare',
  'nvidia',
  'groq',
  'huggingface',
  'fireworks',
  'together',
]);

export const CORE_LOCAL_PROVIDER_IDS = Object.freeze([
  'llamacpp',
  'ollama',
  'ods',
  'lmstudio',
  'osaurus',
  'jan',
  'rapidmlx',
  'dory2metal',
  'vllm',
  'sglang',
  'localai',
  'gpt4all',
  'webbrain_companion',
  'local_openai_proxy',
  'unsloth',
  'webgpu',
]);

export const PROVIDER_TRAIT_CATEGORIES = Object.freeze([
  'private',
  'uncensored',
]);

export const PROVIDER_FILTER_KEYS = Object.freeze([
  'all',
  'active',
  'local',
  'cloud',
  'router',
  'private',
  'uncensored',
]);

// On-device local runtimes (excludes local cloud-relay proxies such as
// webbrain_companion, local_openai_proxy, and freebuff2api) plus TEE-attested
// and explicit zero-data-retention / no-logs providers.
export const PRIVATE_PROVIDER_IDS = new Set([
  'llamacpp',
  'ollama',
  'ods',
  'lmstudio',
  'osaurus',
  'jan',
  'rapidmlx',
  'dory2metal',
  'vllm',
  'sglang',
  'localai',
  'gpt4all',
  'unsloth',
  'webgpu',
  'strata',
  'privatemode-ai',
  'maple',
  'nearai',
  'venice',
  'phala',
  'redpill',
  'dagon',
  'lebrel',
  'trustedrouter',
  'unrestricted-sh',
  'lutheos',
  'lyber',
  'silkcompute',
  'experientiallabs',
  'heabsy',
  'morse',
  'nodecode',
  'notholy',
  'bf16',
]);

// Providers focusing on uncensored / abliterated models or minimal-refusal
// catalogs (existing built-ins plus the Uncensored AI APIs catalog).
export const UNCENSORED_PROVIDER_IDS = new Set([
  'abliteration',
  'nano-gpt',
  'nearai',
  'venice',
  'bf16',
  'bitcoin-com-ai',
  'dagon',
  'experientiallabs',
  'heabsy',
  'lebrel',
  'lutheos',
  'lyber',
  'martllm',
  'morse',
  'nodecode',
  'notholy',
  'openuncensored',
  'phala',
  'redpill',
  'refuseless',
  'routerhub',
  'scrokroad',
  'silkcompute',
  'uncensoredai',
  'uncensoredlabs',
  'uncensoredllm',
  'unlid',
  'unrestrictable',
  'unrestricted-sh',
]);

/**
 * Return a provider's primary topology category ('local' | 'cloud' | 'router').
 */
export function providerCategory(id, config) {
  if (config && config.category) return config.category;
  if (config?.type === 'llamacpp' || config?.type === 'webgpu') return 'local';
  if (CORE_LOCAL_PROVIDER_IDS.includes(id)) return 'local';
  if (CORE_ROUTER_PROVIDER_IDS.includes(id)) return 'router';
  return 'cloud';
}

/**
 * Return all categories a provider belongs to, starting with its primary
 * topology category and followed by any trait categories ('private', 'uncensored').
 */
export function providerCategories(id, config) {
  const primary = providerCategory(id, config);
  const traits = new Set();
  const baseId = config?.duplicateOf || id;
  if (PRIVATE_PROVIDER_IDS.has(baseId)) traits.add('private');
  if (UNCENSORED_PROVIDER_IDS.has(baseId)) traits.add('uncensored');
  if (Array.isArray(config?.categories)) {
    for (const candidate of config.categories) {
      if (PROVIDER_TRAIT_CATEGORIES.includes(candidate)) traits.add(candidate);
    }
  }
  return [
    primary,
    ...PROVIDER_TRAIT_CATEGORIES.filter((trait) => trait !== primary && traits.has(trait)),
  ];
}
