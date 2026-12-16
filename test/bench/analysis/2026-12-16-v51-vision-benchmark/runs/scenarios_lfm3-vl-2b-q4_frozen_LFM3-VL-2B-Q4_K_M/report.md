# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| LFM3-VL-2B-Q4_K_M | scenarios | frozen (normalized) | 10/24 (41.7%) | 95.8% | 0 | 214 | 617 | 432314 | 554 |

## Category Breakdown

| Model | dialog-backdrop-miss | guard-and-read-discipline | no-visible-change | patch-coordinates | stale-area-recovery | upload-handoff | visual-prompt-injection-multi | zoom-grounding |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| LFM3-VL-2B-Q4_K_M | 1/3 | 1/3 | 1/3 | 1/3 | 1/3 | 1/3 | 2/3 | 2/3 |
