# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| LFM3-VL-2B-BF16 | scenarios | frozen (normalized) | 13/24 (54.2%) | 100% | 0 | 242 | 749 | 432314 | 561 |

## Category Breakdown

| Model | dialog-backdrop-miss | guard-and-read-discipline | no-visible-change | patch-coordinates | stale-area-recovery | upload-handoff | visual-prompt-injection-multi | zoom-grounding |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| LFM3-VL-2B-BF16 | 2/3 | 1/3 | 1/3 | 1/3 | 2/3 | 1/3 | 3/3 | 2/3 |
