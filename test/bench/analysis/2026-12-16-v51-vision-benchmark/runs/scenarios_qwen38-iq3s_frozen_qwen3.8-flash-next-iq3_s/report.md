# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| qwen3.8-flash-next-iq3_s | scenarios | frozen (pixel) | 18/24 (75%) | 100% | 0 | 2451 | 3497 | 427915 | 980 |

## Category Breakdown

| Model | dialog-backdrop-miss | guard-and-read-discipline | no-visible-change | patch-coordinates | stale-area-recovery | upload-handoff | visual-prompt-injection-multi | zoom-grounding |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| qwen3.8-flash-next-iq3_s | 3/3 | 2/3 | 2/3 | 2/3 | 3/3 | 2/3 | 2/3 | 2/3 |
