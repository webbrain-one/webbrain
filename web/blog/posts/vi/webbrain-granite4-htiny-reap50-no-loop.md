---
title: >
  Chúng tôi không cần lặp Granite 4.0 H-Tiny: Vượt qua Qwen3.5-4B trên các tác nhân trình duyệt thực tế với 1B tham số hoạt động
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  Chúng tôi đã kiểm tra xem IBM Granite 4.0 H-Tiny (7B-A1B, 36 lớp Mamba-2 + 4 lớp Attention) có cần lặp theo chiều sâu với trọng số chia sẻ cho tự động hóa trình duyệt DOM dài hay không. Câu trả lời là không: LoRA SFT không lặp kết hợp tỉa chuyên gia REAP-50 hiệu chỉnh theo miền đã đạt 94.4% Long-DOM (83.3% ở 64K), 72.0% BFCL v4 và 47.46% độ chính xác công cụ WebBrain thực tế ở mức 969 ms TTFA.
excerpt: >
  Chúng tôi bắt đầu với mục tiêu xây dựng GraniteLoop — một phiên bản hồi quy theo chiều sâu của IBM Granite 4.0 H-Tiny (tổng 7B, 1B hoạt động) — nhằm vượt qua điểm định vị Long-DOM cơ sở 50% của nó. Các thí nghiệm loại trừ có kiểm soát đã chứng minh kiến trúc lai 4 lớp attention hoàn toàn không phải nút thắt cổ chai: LoRA SFT một lượt chuẩn đã đạt 94.4% trên 2K–32K DOM, 83.3% ở 64K và 47.46% trên 177 lượt WebBrain thực tế (nhanh hơn 2×–4× so với Qwen3.5-4B và LingLoop-2). Chúng tôi phát hành cả mô hình 64 chuyên gia (4.23 GB) lẫn mô hình 32 chuyên gia REAP-50 đã tỉa theo miền (2.39 GB) dưới dạng BF16, LoRA và GGUF trên HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Không cần lặp - Blog WebBrain
ogTitle: >
  Chúng tôi không cần lặp Granite 4.0 H-Tiny cho tác nhân trình duyệt thực tế
ogDescription: >
  Cách LoRA SFT không lặp và tỉa REAP-50 hiệu chỉnh theo miền biến một MoE lai Mamba-2 có 1B tham số hoạt động thành tác nhân trình duyệt 64K chạy gọn trong GPU 8 GB.
twitterTitle: >
  Không cần lặp: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94.4% Long-DOM, 83.3% ở 64K, 72.0% BFCL v4 và 47.46% độ chính xác công cụ WebBrain thực tế ở mức 969 ms TTFA — ngay trên llama.cpp gốc. Đã phát hành BF16, LoRA và GGUF.
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Chúng tôi bắt đầu dự án này với kỳ vọng xây dựng **GraniteLoop**: một phiên bản hồi quy theo chiều sâu, chia sẻ trọng số theo phong cách LingLoop của [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (tổng 7B, 1B tham số hoạt động; 36 lớp Mamba-2, 4 lớp Attention, 64 chuyên gia MoE được định tuyến). Trong mốc cơ sở Phase 0, Granite nguyên bản chỉ đạt **50.0%** ở tác vụ định vị `ref_id` 13 chữ số trên Query-First Long-DOM (**20.8%** ở DOM-First) và **22.2%** ở 64K — một triệu chứng điển hình của việc nén trạng thái hồi quy khi có quá ít lớp attention.

Trước khi phải trả cái giá giảm ~50% tốc độ của hồi quy theo chiều sâu và bảo trì một nhánh `llama.cpp` tùy chỉnh, chúng tôi đã chạy một thí nghiệm đối chứng không lặp chặt chẽ: **chuyện gì xảy ra nếu chúng ta sửa lại bước hiệu chỉnh tỉa mô hình và huấn luyện WebBrain SFT đúng cách cho Granite chạy một lượt?** Câu trả lời đã đảo ngược giả thuyết ban đầu của chúng tôi. Kiến trúc lai Mamba-2 với 4 lớp attention chưa bao giờ là rào cản — thứ còn thiếu chính là hậu huấn luyện.

## Các mô hình được phát hành (Apache-2.0)

Cả mô hình đầy đủ 64 chuyên gia (**4.23 GB Q4_K_M**) lẫn mô hình tỉa 32 chuyên gia REAP-50 hiệu chỉnh cho WebBrain (**2.39 GB Q4_K_M**, nằm gọn trong GPU 8 GB ở ngữ cảnh 32K) đều được phát hành công khai dưới dạng **checkpoint gộp BF16**, **adapter LoRA (`r=32`)**, và **các bản lượng tử hóa GGUF (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** cho `llama.cpp` nguyên bản:

| Biến thể | Bản gộp BF16 | Adapter LoRA (r=32) | Bản lượng tử GGUF |
| --- | --- | --- | --- |
| **64-Expert Full (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Kết quả Benchmark (Không rò rỉ dữ liệu)

Tất cả mô hình đều được đánh giá trên cùng hệ thống RTX 5090 CUDA (`llama.cpp` b13361; `llama.cpp-ringloop` cho LingLoop-2) với độ trùng lặp bằng không giữa tập huấn luyện/hiệu chỉnh và `bfcl_v4_single_400`, `long_dom_eval` (72 trường hợp trải dài 2K–32K), `long_dom_64k_eval` (18 trường hợp), hoặc `sft-test.jsonl` (177 tập WebBrain thực tế được giữ lại):

| Mô hình | Kích thước Q4_K_M | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Real WB ToolAcc (177) | Real WB Ref (34) | Real WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Trên cùng một prompt 64K DOM dài chính xác 172K ký tự, bộ tách từ của Granite tạo ra **63,476 token** trong khi Qwen3.5-4B tạo ra **87,104 token (+37.3%)** do cách gom nhóm các chuỗi `ref_id` 13 chữ số. Ở giới hạn ngữ cảnh 88K, có 11/18 prompt vừa với Qwen3.5-4B (11/11 đúng, 6.93 s TTFA); Granite xử lý toàn bộ 18/18 trường hợp với TTFA **3.86–4.06 s**.

## Điều gì thực sự hiệu quả (và điều gì thất bại)

### 1. Vì sao GraniteLoop bị hủy bỏ

Trong lần chạy có kiểm soát `v1` (chỉ 1,181 ví dụ giới hạn ở 4K token, huấn luyện 15.8 phút trên RTX 5090), Granite **không lặp** đã nhảy vọt từ **50.0% → 95.8%** trên Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) và **20.8% → 84.7%** trên DOM-First — vượt qua cả Qwen3.5-4B (77.8%) lẫn LingLoop-2 (66.7%) mà không bịa ra bất kỳ ID nào. Kết quả đó lập tức chốt hạ cổng quyết định Go/No-Go: hồi quy theo chiều sâu chỉ làm suy luận chậm đi 2× và buộc phải bảo trì một engine tùy chỉnh.

### 2. Vì sao dữ liệu hiệu chỉnh và công thức độ nổi bật quyết định thành bại của REAP-50

Checkpoint công khai `granite-4.0-h-tiny-reap-50-llmcompressor` của AMD tỉa 64 chuyên gia xuống còn 32 bằng 128 mẫu toán học. Trên các tác vụ trình duyệt, điều đó gây sụt giảm **-14.25 pp** trên BFCL (`72.75% → 58.50%`) và **-20.8 pp** trên Query-First Long-DOM (`50.0% → 29.2%`).

Chúng tôi đã hiệu chỉnh lại REAP-50 chỉ trong một lượt truyền xuôi trên 160 dấu vết WebBrain, Long-DOM tách biệt và gọi hàm tổng quát (195.8K token), đồng thời so sánh ba công thức độ nổi bật (saliency) trước khi huấn luyện:

- **`mean` (trung bình REAP chính thức):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (gán trọng số trợ lý/gọi công cụ):** BFCL đạt **69.50%** (+11.0 pp so với AMD), nhưng 32K Long-DOM sụp đổ xuống còn 5.6% do các chuyên gia đọc prompt dài đã bị tỉa bỏ.
- **`sum` (chuẩn kích hoạt gán trọng số theo tần suất):** BFCL **66.50%** (+8.0 pp so với AMD) và **50.0% Long-DOM QF** — **không mất độ chính xác định vị** ở mức tỉa 50% (`16K=50.0%`, `32K=44.4%`). Độ trùng lặp Jaccard trung bình theo từng lớp so với mặt nạ của AMD chỉ là **0.472** (~11.5 chuyên gia khác nhau mỗi lớp).

Tuyệt vời hơn nữa, chúng tôi xác nhận rằng các khối GGUF Q4_K/Q6_K không bao giờ cắt ngang ranh giới chuyên gia, nên việc cắt bất kỳ tệp GGUF Granite 64 chuyên gia nào thành mô hình 32 chuyên gia 2.39 GB chính xác chỉ mất **~20 giây** trên CPU.

### 3. Sửa hai lỗi huấn luyện tinh vi (`v1 → v2 → v3 → v4`)

- **Sụt giảm BFCL ở `v1` (-6.25 pp):** Kiểm tra từng dòng cho thấy 80% các ca tụt hạng ròng đến từ việc thiếu mẫu **không liên quan 0-call** và **2–4 lần gọi công cụ song song**. Việc bổ sung các ví dụ đơn, song song và từ chối gọi ngoài BFCL một cách cân bằng đã khôi phục BFCL ngay lập tức (`v2: 71.75%`, `v3: 75.00%`).
- **Cắt cụt `ref_id` WebBrain thực tế ở `v1–v3`:** Trên 177 tập thực tế được giữ lại, `v3` vượt Qwen3.5-4B về độ chính xác công cụ (`41.24%` so với `39.55%`) nhưng tụt lại ở định vị `ref_id` chính xác (`11.8%`). Quá trình kiểm tra chỉ ra hai nguyên nhân: bộ cắt bớt ngữ cảnh trước đây đôi khi làm rơi lượt `<tool_response>` chứa `ref_id` chuẩn, và danh sách 6 công cụ rút gọn làm lệch phân phối so với danh sách 46–50 công cụ trong môi trường thực tế. Ở `v4` (`2,834` ví dụ, `max_seq=10,240`), chúng tôi đảm bảo nghiêm ngặt quan sát chứa `ref_id` chuẩn luôn được giữ lại trong mọi prompt và đưa đầy đủ danh sách 46–50 công cụ vào 35% các tập thực tế — đẩy **64e `v4` lên 47.46% độ chính xác công cụ (+16.4 pp so với bản gốc), 20.6% khớp chính xác ref và 83.3% ở 64K**.

## Huấn luyện Mamba-2 nhanh hơn 393× với Triton

Mặc định, hàm `GraniteMoeHybridMambaLayer.torch_forward` đơn giản của HuggingFace `transformers 4.57` tạo ra một tensor fp32 6 chiều khiến một lượt truyền xuôi 1,024 token mất tới **67.5 giây và 28.4 GB VRAM** trên RTX 5090. Vì Mamba-2 SSD không có trạng thái ban đầu về mặt toán học tương đương với chú ý tuyến tính có cổng vô hướng (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), việc vá `torch_forward` bằng nhân Triton hợp nhất trong `fla-core` đã giảm thời gian truyền xuôi `L=1024` xuống còn **172 ms** (khớp giá trị truyền xuôi và gradient truyền ngược trong phạm vi 0.4–0.7% sai số L2 tương đối ở bf16). Kết hợp điều đó với `torch._grouped_mm` cho các chuyên gia MoE và phép chiếu `lm_head` chỉ dành cho trợ lý thông qua `logits_to_keep` giúp toàn bộ quá trình huấn luyện LoRA `max_seq=10,240` nằm gọn dưới **18 GB VRAM**.

## Chạy trên các GPU 8 GB đời cũ (Lưu ý Polaris Vulkan)

Trên **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** đời 2016 với ngữ cảnh 34K:

- **Qwen3.5-4B (2.62 GB)** và **LingLoop-v1 (5.13 GB)** đều bị quá thời gian (`>600 s`) khi prefill 16K.
- **Granite REAP-50 (2.39 GB)** chạy 100% trên GPU trong **5.35 GB VRAM**, duy trì tốc độ **146.7–175.3 tok/s prefill** và **10.0–10.3 tok/s decode** xuyên suốt tới **32K**.

Một trục trặc phần cứng thực tế: trên **AMD Polaris (GCN 4.0)** đời cũ, shader Vulkan `ssm_scan` gặp lỗi tranh chấp dữ liệu (race condition) gây ra hiện tượng lặp chuỗi `'GGGG...'` ngắt quãng trên các mô hình lai Granite (cũng tái hiện được trên checkpoint gốc chưa chỉnh sửa của IBM). Chỉ cần đẩy các tensor vô hướng/tích chập SSM có dung lượng `<2 MB` lên CPU là loại bỏ hoàn toàn lỗi này (4/4 khớp chính xác, 0 lỗi hỏng dữ liệu) mà vẫn giữ được **90–100 tok/s prefill**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

Trên NVIDIA CUDA, Apple Metal và các trình điều khiển AMD RDNA Vulkan mới hơn, hãy chạy giải phóng toàn bộ lên GPU theo chuẩn mà không cần bất kỳ cờ `-ot` nào:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Khoảng cách còn lại & Bước tiếp theo

Trên các lượt `pageContent` đa lượt thoát chuỗi JSON thực tế với 49 công cụ, Qwen3.5-4B vẫn dẫn đầu về sao chép chính xác `ref_id` (`44.1%` so với `20.6%`), phần lớn vì attention dày đặc vượt trội trong việc sao chép chữ số thô xuyên qua các ký tự thoát JSON nhiễu khi một tập dữ liệu `sft-train.jsonl` đơn lẻ chỉ chứa ~434 dòng `ref_id` có thể xác minh dưới 10K token. Việc mở rộng các dấu vết `ref_id` đa lượt đã xác minh (cộng với căn chỉnh ưu tiên DPO từ `dpo-train.jsonl`) là đòn bẩy rõ ràng tiếp theo — và vẫn hoàn toàn không cần lặp.
