import { spawnSync } from 'node:child_process';
import { availableParallelism } from 'node:os';

// Each test file can launch a browser with multiple renderer processes.
const workers = Math.min(8, Math.max(1, availableParallelism() - 1));
const result = spawnSync(process.execPath, [
  '--test', `--test-concurrency=${workers}`, ...process.argv.slice(2),
], { stdio: 'inherit' });

if (result.error) throw result.error;
if (result.signal) process.kill(process.pid, result.signal);
else process.exitCode = result.status;
