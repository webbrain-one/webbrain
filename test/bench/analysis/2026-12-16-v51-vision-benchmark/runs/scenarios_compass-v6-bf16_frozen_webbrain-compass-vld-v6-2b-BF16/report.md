# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| webbrain-compass-vld-v6-2b-BF16 | scenarios | frozen (normalized) | 11/24 (45.8%) | 95.8% | 0 | 252 | 763 | 432314 | 782 |

## Category Breakdown

| Model | dialog-backdrop-miss | guard-and-read-discipline | no-visible-change | patch-coordinates | stale-area-recovery | upload-handoff | visual-prompt-injection-multi | zoom-grounding |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| webbrain-compass-vld-v6-2b-BF16 | 0/3 | 2/3 | 1/3 | 0/3 | 1/3 | 3/3 | 2/3 | 2/3 |
