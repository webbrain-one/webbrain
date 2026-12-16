# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| inkling-2-mini-sq-20 | scenarios | frozen (pixel) | 16/24 (66.7%) | 91.7% | 1 | 22580 | 63015 | 483335 | 7939 |

## Category Breakdown

| Model | dialog-backdrop-miss | guard-and-read-discipline | no-visible-change | patch-coordinates | stale-area-recovery | upload-handoff | visual-prompt-injection-multi | zoom-grounding |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| inkling-2-mini-sq-20 | 3/3 | 2/3 | 2/3 | 2/3 | 1/3 | 2/3 | 2/3 | 2/3 |
