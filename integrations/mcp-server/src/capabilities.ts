import { z } from 'zod';

// browser_capabilities_v1. Keep this wire projection identical on both
// transports. Only identifiers, boolean flags and counts can cross it.
const id = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/);
const ids = z.array(id).max(512);
const mode = z.enum(['ask', 'act', 'dev']);
const flags = z.record(id, z.boolean()).refine(value => Object.keys(value).length <= 128);
const snapshot = z.object({
  modes: z.array(mode).max(3),
  current_mode: mode.nullable(),
  tools: z.partialRecord(mode, ids),
  skills: z.partialRecord(mode, z.object({ built_in: ids, custom_count: z.number().int().min(0).max(100) })),
  features: flags,
  permissions: flags,
  platforms: z.record(id, ids).refine(value => Object.keys(value).length <= 512),
});

export function capabilityReport(connected: boolean, advertised: unknown[], raw: unknown, names: string[]) {
  const capabilities = connected ? advertised.filter(item => id.safeParse(item).success).slice(0, 128) : [];
  const supported = capabilities.includes('browser_capabilities_v1');
  const result = snapshot.safeParse(supported ? raw : null);
  return {
    version: 1, connected, capabilities, mcp_tools: names,
    discovery: !connected ? 'disconnected' : !supported ? 'legacy' : result.success ? 'live' : 'unavailable',
    ...(result.success ? result.data : {
      modes: [], current_mode: null, tools: {}, skills: {}, features: {}, permissions: {}, platforms: {},
    }),
  };
}
