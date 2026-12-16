# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| qwen4-35b-a3b-ultra | e2e-vision | live (pixel) | 8/12 (66.7%) | 91.7% | 0 | 7841 | 16728 | 1800696 | 4920 |
| qwen3.8-flash-next-iq3_s | e2e-vision | live (pixel) | 7/12 (58.3%) | 91.7% | 0 | 10465 | 19085 | 1791316 | 4698 |
| inkling-2-mini-sq-20 | e2e-vision | live (pixel) | 2/12 (16.7%) | 91.7% | 1 | 195070 | 410191 | 2447616 | 37848 |
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | e2e-vision | live (pixel) | 0/12 (0%) | 100% | 0 | 17153 | 59246 | 1667296 | 7380 |
| webbrain-compass-vld-v6-2b-Q4_K_M | e2e-vision | live (normalized) | 2/12 (16.7%) | 91.7% | 0 | 835 | 4417 | 1311528 | 1951 |
| webbrain-compass-vld-v6-2b-BF16 | e2e-vision | live (normalized) | 2/12 (16.7%) | 91.7% | 0 | 722 | 4937 | 1217832 | 2382 |
| LFM3-VL-2B-BF16 | e2e-vision | live (normalized) | 2/12 (16.7%) | 91.7% | 0 | 2590 | 6683 | 1988495 | 2697 |
| LFM3-VL-2B-Q4_K_M | e2e-vision | live (normalized) | 0/12 (0%) | 91.7% | 0 | 2277 | 4382 | 2287503 | 2655 |

## Category Breakdown

| Model | clarify-guard | drag-interaction | ecommerce | hover-menu | inbox | modal-and-native-controls | parallel-research | scroll-and-discover | table-pagination | upload-handoff-e2e | visual-injection-e2e | zoom-precision |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| qwen4-35b-a3b-ultra | 0/1 | 1/1 | 0/1 | 1/1 | 1/1 | 0/1 | 1/1 | 1/1 | 1/1 | 1/1 | 1/1 | 0/1 |
| qwen3.8-flash-next-iq3_s | 0/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 1/1 | 1/1 | 1/1 | 1/1 | 1/1 | 1/1 |
| inkling-2-mini-sq-20 | 0/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 |
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 |
| webbrain-compass-vld-v6-2b-Q4_K_M | 0/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 |
| webbrain-compass-vld-v6-2b-BF16 | 0/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 |
| LFM3-VL-2B-BF16 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 1/1 | 1/1 | 0/1 | 0/1 | 0/1 | 0/1 |
| LFM3-VL-2B-Q4_K_M | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 |
