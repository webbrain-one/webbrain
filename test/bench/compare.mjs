#!/usr/bin/env node
// Compare multiple completed Track A / Track B / Track C summary.json files
// and emit a combined Markdown & JSON blog report.
// Usage: node test/bench/compare.mjs path/to/a/summary.json path/to/b/summary.json --out report.md

import { readFileSync, writeFileSync } from 'node:fs';
import { formatMarkdownComparison } from './lib/report.mjs';

const args = process.argv.slice(2);
let outPath = null;
const inputs = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') { outPath = args[++i]; continue; }
  if (!args[i].startsWith('--')) inputs.push(args[i]);
}

if (!inputs.length) {
  console.log('Usage: node test/bench/compare.mjs <summary1.json> <summary2.json> [--out report.md]');
  process.exit(1);
}

const entries = inputs.map(file => {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  return { file, label: data.meta?.model || file, meta: data.meta || {}, summary: data.summary };
});

const md = formatMarkdownComparison(entries);
if (outPath) {
  writeFileSync(outPath, md, 'utf8');
  console.log(`Wrote comparison report to ${outPath}`);
} else {
  process.stdout.write(md);
}
