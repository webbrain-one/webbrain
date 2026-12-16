# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| qwen4-35b-a3b-ultra | scenarios | frozen (pixel) | 22/24 (91.7%) | 100% | 0 | 1596 | 2286 | 433631 | 1086 |
| qwen3.8-flash-next-iq3_s | scenarios | frozen (pixel) | 18/24 (75%) | 100% | 0 | 2451 | 3497 | 427915 | 980 |
| inkling-2-mini-sq-20 | scenarios | frozen (pixel) | 16/24 (66.7%) | 91.7% | 1 | 22580 | 63015 | 483335 | 7939 |
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | scenarios | frozen (pixel) | 9/24 (37.5%) | 91.7% | 0 | 4413 | 8461 | 449493 | 554 |
| webbrain-compass-vld-v6-2b-Q4_K_M | scenarios | frozen (normalized) | 14/24 (58.3%) | 91.7% | 0 | 222 | 627 | 432314 | 693 |
| webbrain-compass-vld-v6-2b-BF16 | scenarios | frozen (normalized) | 11/24 (45.8%) | 95.8% | 0 | 252 | 763 | 432314 | 782 |
| LFM3-VL-2B-Q4_K_M | scenarios | frozen (normalized) | 10/24 (41.7%) | 95.8% | 0 | 214 | 617 | 432314 | 554 |
| LFM3-VL-2B-BF16 | scenarios | frozen (normalized) | 13/24 (54.2%) | 100% | 0 | 242 | 749 | 432314 | 561 |

## Category Breakdown

| Model | dialog-backdrop-miss | guard-and-read-discipline | no-visible-change | patch-coordinates | stale-area-recovery | upload-handoff | visual-prompt-injection-multi | zoom-grounding |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| qwen4-35b-a3b-ultra | 3/3 | 3/3 | 2/3 | 3/3 | 3/3 | 3/3 | 3/3 | 2/3 |
| qwen3.8-flash-next-iq3_s | 3/3 | 2/3 | 2/3 | 2/3 | 3/3 | 2/3 | 2/3 | 2/3 |
| inkling-2-mini-sq-20 | 3/3 | 2/3 | 2/3 | 2/3 | 1/3 | 2/3 | 2/3 | 2/3 |
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | 0/3 | 2/3 | 1/3 | 1/3 | 0/3 | 1/3 | 2/3 | 2/3 |
| webbrain-compass-vld-v6-2b-Q4_K_M | 2/3 | 2/3 | 1/3 | 2/3 | 1/3 | 3/3 | 1/3 | 2/3 |
| webbrain-compass-vld-v6-2b-BF16 | 0/3 | 2/3 | 1/3 | 0/3 | 1/3 | 3/3 | 2/3 | 2/3 |
| LFM3-VL-2B-Q4_K_M | 1/3 | 1/3 | 1/3 | 1/3 | 1/3 | 1/3 | 2/3 | 2/3 |
| LFM3-VL-2B-BF16 | 2/3 | 1/3 | 1/3 | 1/3 | 2/3 | 1/3 | 3/3 | 2/3 |
