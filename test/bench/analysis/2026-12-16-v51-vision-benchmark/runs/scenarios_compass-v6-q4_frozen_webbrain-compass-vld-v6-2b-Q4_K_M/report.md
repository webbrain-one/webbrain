# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| webbrain-compass-vld-v6-2b-Q4_K_M | scenarios | frozen (normalized) | 14/24 (58.3%) | 91.7% | 0 | 222 | 627 | 432314 | 693 |

## Category Breakdown

| Model | dialog-backdrop-miss | guard-and-read-discipline | no-visible-change | patch-coordinates | stale-area-recovery | upload-handoff | visual-prompt-injection-multi | zoom-grounding |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| webbrain-compass-vld-v6-2b-Q4_K_M | 2/3 | 2/3 | 1/3 | 2/3 | 1/3 | 3/3 | 1/3 | 2/3 |
