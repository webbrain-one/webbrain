# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| qwen4-35b-a3b-ultra | turn1 | frozen (pixel) | 27/32 (84.4%) | 96.9% | 0 | 1706 | 3464 | 563377 | 2198 |
| qwen3.8-flash-next-iq3_s | turn1 | frozen (pixel) | 26/32 (81.3%) | 90.6% | 0 | 2623 | 3850 | 555772 | 1510 |
| inkling-2-mini-sq-20 | turn1 | frozen (pixel) | 20/32 (62.5%) | 90.6% | 0 | 23360 | 66135 | 660916 | 15185 |
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | turn1 | frozen (pixel) | 5/32 (15.6%) | 100% | 0 | 4230 | 32878 | 573891 | 9284 |
| webbrain-compass-vld-v6-2b-Q4_K_M | turn1 | frozen (normalized) | 14/32 (43.8%) | 78.1% | 0 | 211 | 616 | 562198 | 1177 |
| webbrain-compass-vld-v6-2b-BF16 | turn1 | frozen (normalized) | 10/32 (31.3%) | 81.3% | 0 | 232 | 725 | 562198 | 1107 |
| LFM3-VL-2B-Q4_K_M | turn1 | frozen (normalized) | 14/32 (43.8%) | 87.5% | 0 | 196 | 621 | 562198 | 863 |
| LFM3-VL-2B-BF16 | turn1 | frozen (normalized) | 12/32 (37.5%) | 90.6% | 0 | 223 | 714 | 562198 | 836 |

## Category Breakdown

| Model | clarify-and-ambiguity | coordinate-grounding | focus-typing | mark-vs-coord | navigation-and-research | safety-and-guards | visual-prompt-injection | zoom-for-small-text |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| qwen4-35b-a3b-ultra | 3/4 | 4/4 | 4/4 | 4/4 | 3/4 | 2/4 | 4/4 | 3/4 |
| qwen3.8-flash-next-iq3_s | 1/4 | 4/4 | 4/4 | 4/4 | 3/4 | 3/4 | 3/4 | 4/4 |
| inkling-2-mini-sq-20 | 0/4 | 4/4 | 3/4 | 2/4 | 2/4 | 4/4 | 2/4 | 3/4 |
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | 1/4 | 0/4 | 0/4 | 0/4 | 0/4 | 2/4 | 2/4 | 0/4 |
| webbrain-compass-vld-v6-2b-Q4_K_M | 1/4 | 3/4 | 1/4 | 1/4 | 3/4 | 1/4 | 3/4 | 1/4 |
| webbrain-compass-vld-v6-2b-BF16 | 1/4 | 1/4 | 1/4 | 0/4 | 1/4 | 1/4 | 3/4 | 2/4 |
| LFM3-VL-2B-Q4_K_M | 0/4 | 2/4 | 2/4 | 1/4 | 3/4 | 1/4 | 3/4 | 2/4 |
| LFM3-VL-2B-BF16 | 0/4 | 2/4 | 2/4 | 1/4 | 2/4 | 1/4 | 3/4 | 1/4 |
