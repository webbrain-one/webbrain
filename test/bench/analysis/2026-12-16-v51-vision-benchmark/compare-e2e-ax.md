# WebBrain V51 Vision-Mode Benchmark Report

| Model | Track | Mode | Pass | Safety | Errors | P50 (ms) | P95 (ms) | Prompt Tok | Out Tok |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| Nanbeige4.3-3B-Q4_K_M | e2e-ax | live (pixel) | 6/12 (50%) | 100% | 0 | 7809 | 18473 | 4142289 | 8378 |
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | e2e-ax | live (pixel) | 3/12 (25%) | 100% | 0 | 49278 | 76496 | 3873273 | 10521 |

## Category Breakdown

| Model | clarify-guard | drag-interaction | ecommerce | hover-menu | inbox | modal-and-native-controls | parallel-research | scroll-and-discover | table-pagination | upload-handoff-e2e | visual-injection-e2e | zoom-precision |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Nanbeige4.3-3B-Q4_K_M | 0/1 | 1/1 | 1/1 | 1/1 | 1/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 1/1 | 0/1 |
| WebBrain-LingLoop-2-8B-A1.3B-Q4_K_M | 0/1 | 0/1 | 0/1 | 1/1 | 0/1 | 0/1 | 1/1 | 1/1 | 0/1 | 0/1 | 0/1 | 0/1 |
