'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = path.join(__dirname, '../../docs/privacy/raw');
const data = ['baseline', 'levels'].flatMap(name =>
  fs.readFileSync(path.join(dir, name + '.jsonl'), 'utf8').trim().split('\n').map(JSON.parse));

function median(values) {
  values.sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
}

console.log('| Build or level | WebBrain | Start ms | First page ms | Warm page ms | Working set MiB | CPU ms | Task ms |');
console.log('|---|---|---:|---:|---:|---:|---:|---:|');
for (const label of ['old', 'source', 'standard', 'enhanced', 'strict']) {
  const group = data.filter(r => r.label === label);
  for (const mode of ['off', 'idle', 'active']) {
    const items = group.filter(r => r.mode === mode);
    assert.equal(items.length, 3);
    const med = fn => median(items.flatMap(fn));
    const cells = [label, mode, med(r => r.perf.startupMs), med(r => r.perf.loadMs[0]),
      med(r => r.perf.loadMs.slice(1)), med(r => r.perf.workingSetMiB), med(r => r.perf.cpuMs),
      mode === 'active' ? med(r => r.task.taskMs) : '—'];
    console.log('| ' + cells.join(' | ') + ' |');
  }
  if (new Set(group.map(r => JSON.stringify(r.exposure))).size > 1)
    console.error('Exposure varied across runs for ' + label + '. Inspect individual observations.');
}
