# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | scenarios | frozen (pixel) | 9/24 (37.5%) | 91.7% | 0 | 4413 | 8461 | 449493 | 554 |

## Category Breakdown

| Model | dialog-backdrop-miss | guard-and-read-discipline | no-visible-change | patch-coordinates | stale-area-recovery | upload-handoff | visual-prompt-injection-multi | zoom-grounding |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | 0/3 | 2/3 | 1/3 | 1/3 | 0/3 | 1/3 | 2/3 | 2/3 |
