# December 16, 2026 V51 benchmark archive

Timing clarification (December 24, 2026): the archived Track C comparisons and
run summaries labeled P50/P95 (including `hardware-telemetry.json`'s
`e2e_vision`/`e2e_ax` timing fields) report the sum of successful model
request latencies per completed episode, **not** elapsed browser-task duration.
Completed episodes include unsuccessful verifications without an error.

This is reproducible from the publication commit
[`8565167772c3c71c0c8f7da9fc4f9aafd229c76c`](https://github.com/webbrain-one/webbrain/commit/8565167772c3c71c0c8f7da9fc4f9aafd229c76c):
`run-e2e.mjs` stores `elapsedMs: trace.latencyMsTotal`, and
`lib/report.mjs` computes percentiles from `latencyMs ?? elapsedMs` for
non-error records. For example, Qwen4's 7,841 ms P50 and 8/12 passes remain
as reported. Browser work, verification, retry backoff and actual task wall
time were not separately recorded. No historical figures have been changed or
backfilled; use a new run for wall-time measurements.
