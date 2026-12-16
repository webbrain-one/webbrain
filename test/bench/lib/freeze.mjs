// Frozen snapshot builder & integrity verifier for reproducible cross-time
// blog benchmarks. Pins exact system prompts (both pixel and normalized 0..1000),
// tool definitions, rendered screenshots (SHA-256), click marks, and cases.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export const FREEZE_SCHEMA = 'webbrain.vision-bench-freeze.v1';

export function sha256(input) {
  return createHash('sha256').update(input).digest('hex');
}

export function loadFreezeSnapshot(path) {
  const raw = readFileSync(path, 'utf8');
  const snap = JSON.parse(raw);
  if (snap?.schema !== FREEZE_SCHEMA) {
    throw new Error(`Invalid freeze schema in ${path}: expected ${FREEZE_SCHEMA}, got ${snap?.schema}`);
  }
  const actualHash = sha256(JSON.stringify({
    prompts: snap.prompts,
    tools: snap.tools,
    turn1Cases: snap.turn1Cases,
    scenarioCases: snap.scenarioCases,
  }));
  if (snap.manifestSha256 !== actualHash) {
    throw new Error(`Freeze integrity check failed in ${path}: expected ${snap.manifestSha256}, got ${actualHash}`);
  }
  return snap;
}

export function writeFreezeSnapshot(path, payload) {
  const body = {
    schema: FREEZE_SCHEMA,
    createdAt: new Date().toISOString(),
    meta: payload.meta || {},
    prompts: payload.prompts,
    tools: payload.tools,
    turn1Cases: payload.turn1Cases,
    scenarioCases: payload.scenarioCases,
  };
  body.manifestSha256 = sha256(JSON.stringify({
    prompts: body.prompts,
    tools: body.tools,
    turn1Cases: body.turn1Cases,
    scenarioCases: body.scenarioCases,
  }));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(body, null, 2) + '\n', 'utf8');
  return body;
}
