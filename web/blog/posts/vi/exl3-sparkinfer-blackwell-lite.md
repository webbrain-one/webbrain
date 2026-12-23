---
title: >
  EXL3 là định dạng lượng tử hóa tốt nhất cho AI cục bộ hiện nay — đặc biệt trên Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (định dạng trellis có nguồn gốc QTIP của turboderp) là lượng tử hóa bit thấp tốt nhất cho AI cục bộ trên phần cứng Blackwell lite. Giờ nó chạy nhanh hơn ~3 lần thông qua SparkInfer, bản fork vLLM — kể cả trên số GPU lẻ và DGX Spark.
excerpt: >
  EXL3 giữ được nhiều chất lượng hơn trên mỗi bit so với GGUF hay EXL2, chuyển đổi rẻ, và các GEMM trellis của nó ghép hoàn hảo với phần cứng Blackwell sm_120/sm_121. SparkInfer (bản fork vLLM) đã tích hợp nó một cách native và chúng tôi đang đạt ~3 lần thông lượng của ExLlamaV3 — với song song tensor/expert hợp lý ngay cả trên số card lẻ.
cardTitle: >
  EXL3 là lược đồ lượng tử hóa tốt nhất cho AI cục bộ hiện nay
titleTag: >
  EXL3: Lượng tử hóa tốt nhất cho AI cục bộ trên Blackwell Lite - Blog WebBrain
ogTitle: >
  EXL3 là lược đồ lượng tử hóa tốt nhất cho AI cục bộ hiện nay
ogDescription: >
  Lượng tử hóa trellis có nguồn gốc QTIP, native trong bản fork vLLM SparkInfer: ~3 lần thông lượng ExLlamaV3, bpw phân số, TP số card lẻ, hỗ trợ DGX Spark. Cùng các model card EXL3 của turboderp.
twitterTitle: >
  EXL3 là lược đồ lượng tử hóa tốt nhất cho AI cục bộ hiện nay
twitterDescription: >
  SparkInfer + EXL3 = ~3 lần tốc độ của ExLlamaV3 trên Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Chạy được với số card lẻ. trellis > mọi thứ ở bpw thấp.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  Chúng tôi đã dành vài tháng qua chạy các mô hình cục bộ theo mọi cách có thể — GGUF, EXL2, NVFP4, lượng tử IQ, đủ loại — và kết luận ngày càng rõ ràng: EXL3 của turboderp là lược đồ lượng tử hóa tốt nhất cho AI cục bộ hiện nay, và khoảng cách rộng nhất là trên phần cứng Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Điều mới thay đổi là nó không còn bị kẹt trong một engine: SparkInfer, bản fork vLLM, đã tích hợp nó một cách native và giờ render các checkpoint EXL3 với thông lượng gấp khoảng 3 lần những gì chúng tôi có trên ExLlamaV3.
---

## Vì sao EXL3 vượt mọi thứ ở bitrate thấp

EXL3 là một biến thể gọn gàng của **QTIP** từ Cornell RelaxML. Trong khi i-quant của GGUF và EXL2 dùng các mẹo làm tròn theo block, EXL3 mã hóa các vector trọng số nhiều chiều thành *các cấu trúc trellis tail-biting tối ưu* bằng codebook thủ tục và kernel Viterbi hợp nhất. Trên thực tế điều đó có nghĩa hai thứ:

1. **Nhiều chất lượng hơn trên mỗi bit.** Ở 3–4 bpw, EXL3 giữ các mô hình mạch lạc ở nơi các định dạng cũ bắt đầu rệu rã. Repo của turboderp có Llama-3.1-70B-EXL3 mạch lạc ở **1.6 bpw** — với head 3 bpw và cache 4096 token, đó là toàn bộ 70B dưới 16 GB VRAM.
2. **Bitrate phân số.** `convert.py -b 4.25` — bạn nhắm bitrate lấp đầy vừa khít các card. Không còn cảnh "4-bit thiếu 2 GB, 5-bit không đủ chỗ."

Bài toán kinh tế của việc chuyển đổi cũng là một phần lớn của câu chuyện. README so sánh với **AQLM**: lượng tử hóa một mô hình 70B bằng AQLM mất ~720 giờ GPU trên A100 (khoảng $850 vào thời điểm đó). EXL3 tính Hessian ngay trong lúc chạy với kernel Viterbi hợp nhất và thực hiện toàn bộ chuyển đổi trong **một bước** — vài phút cho mô hình nhỏ, vài giờ cho 70B+, trên một RTX 4090 duy nhất. Đó là lý do định dạng này thực sự có một thư viện các mô hình đã được lượng tử hóa thay vì chỉ vài repo trưng bày.

Khác với EXL2 (đổi tên tensor để khớp với một thế giới hình Llama), EXL3 giữ nguyên cấu trúc file HF gốc, và chính điều đó cho phép đưa nó vào một engine serving thực thụ.

## SparkInfer: EXL3 thoát khỏi sandbox một người dùng của ExLlama

Bản thân ExLlamaV3 năm nay đã được tăng tốc đáng kể — các kernel của v1.0.0 gần như nhân đôi thông lượng (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Với hỗ trợ draft DFlash nó đạt 140+ tok/s trên một RTX PRO 6000 duy nhất trên các trace tác tử/viết code.

Nhưng ExLlama là một thư viện một tiến trình — khả năng đồng thời kém, vụng về khi serving. Đó là lý do tích hợp SparkInfer quan trọng. **SparkInfer là bản fork vLLM native cho Blackwell** (từ nhóm Local Inference Lab / Bittensor) với bộ kernel CUDA riêng ("B12X"). Nó nhắm đúng dòng Blackwell tiêu dùng/edge — `sm_120` (dòng RTX 50) và `sm_121` (DGX Spark), rõ ràng *không phải* datacenter. Và backend EXL3 Trellis của nó ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) nạp các checkpoint EXL3 native — bao gồm payload MoE GLM/DeepSeek cắt theo rank — mà **không cần đóng gói lại hay lượng tử hóa lại**. Bạn chỉ cần khởi chạy với `--quantization exl3`.

Kết quả, từ dàn máy của chúng tôi (4x RTX PRO 6000, TP4, CUDA 13.2, giải mã suy đoán MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 ở 3.0–3.5 bpw</strong> — ~48.9 tok/s một luồng ở các bản tích hợp đầu, <strong>121 tok/s một luồng với MTP3</strong> ở bản phát hành SparkInfer hiện tại, 297 tok/s ở C4, 436 tok/s tổng ở C8</li>
        <li>Prefill 8K: ~3,200–3,700 tok/s</li>
        <li>Ngữ cảnh 251K token với KV fp8/NVFP4 trên bốn card, KV vẫn nhỏ hơn nhiều so với bản GGUF của cùng mô hình</li>
</ul>
</div>

Đó là khoảng **3 lần** thông lượng duy trì mà chúng tôi từng có từ cùng các checkpoint EXL3 dưới ExLlamaV3. Chiến thắng đến từ chính các kernel native Blackwell — SparkInfer tuyên bố +86% decode so với llama.cpp trên RTX 5090 (512 tok/s ở ngữ cảnh 128 với Qwen3.6-35B-A3B) — cộng thêm batching đẳng cấp vLLM trên một định dạng trước đây chỉ một luồng.

## Blackwell lite là ngôi nhà tự nhiên của EXL3

"Blackwell lite" là dòng sm_120/sm_121 — những GPU nằm trên bàn của bạn thay vì trong rack:

- **RTX 5090** (32 GB) — ông vua decode ở ngữ cảnh 128; SparkInfer đo được 512 tok/s ở đó
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — workstation 40/96 GB; PRO 6000 là điểm ngọt cho các mô hình cỡ DGX ở nhà mà không có tiếng ồn của DGX
- **DGX Spark (GB10)** — 128 GB bộ nhớ hợp nhất, sm_121. EXL3 chính là thứ khiến các mô hình MoE cỡ DeepSeek thực sự vừa trên một máy: bản DeepSeek V4 Flash EXL3 nuôi một MoE 284B resident hoàn toàn với ngữ cảnh 262K token trên *một* Spark duy nhất (~38–49 tok/s, ~1,055 tok/s prefill)

Các GPU datacenter mạnh gần như không liên quan ở đây — đây chính xác là những máy mà chất lượng-trên-mỗi-bit của định dạng thể hiện thành vừa hay không vừa.

## Số card lẻ cuối cùng cũng chạy được

Tensor parallel của vLLM gốc yêu cầu số head của mô hình chia hết cho số GPU, và `--tensor-parallel-size 3` không được hỗ trợ trên nhiều mô hình. Các phép chia tensor- và expert-parallel linh hoạt của ExLlamaV3 xử lý các cấu hình lẻ ngay từ ngày đầu (đặt theo từng layer, từng expert với giới hạn song song theo layer), và SparkInfer kế thừa sự linh hoạt đó với scheduler của vLLM ở trên.

Máy 3-GPU của chúng tôi (5090 + hai PRO 4000 — thật đấy) chạy mượt. Có các log công khai về việc **GLM-5.2 (753B) được phục vụ TP=3 trên ba DGX Spark** ở 15–16 tok/s decode với ngữ cảnh 215K — cỡ mô hình đơn giản là ngoài tầm với của mọi cấu hình số chẵn mà bạn có thể kham. Kích cỡ card hỗn hợp cũng chạy được, vì các checkpoint cắt theo rank của EXL3 không quan tâm đến VRAM đồng đều; bạn song song hóa expert và channel, không phải vùng nhớ.

## Các model card của turboderp đáng để bấm vào

Tài khoản [Hugging Face](https://huggingface.co/turboderp) của turboderp hiện host **148 mô hình**, cùng [bộ sưu tập mô hình EXL3](https://hf.co/collections/turboderp/exl3-models) được duy trì. Các card ở đó tốt một cách hiếm thấy: mỗi card ghi rõ các biến thể bpw, tùy chọn KV-cache, và runtime nào thực sự đã kiểm thử chúng. Những điểm nổi bật hiện tại:

| Mô hình | Vì sao đáng chú ý |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Ngựa thồ của cộng đồng (~574 lượt tải). Ở 4.15 bpw nó được tăng lực bằng giải mã suy đoán DFlash — 177+ tok/s trên trace viết code, một PRO 6000 duy nhất. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 expert ở ~3 bpw. Vừa trên một DGX Spark; card kèm các profile Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Mô hình tư duy nhỏ làm đúng cách — thứ chúng tôi chạy trên đường dẫn cục bộ của WebBrain cho các tác vụ tác tử giá rẻ. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Anh em với cái ở trên, nhiều dung lượng hơn trên mỗi VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | MoE mở của OpenAI, ~3 bpw; 120B trong khoảng GB hai chữ số. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Cùng phân khúc cân nặng, đánh đổi khác; tốt cho dàn 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / biến thể assistant | Mới tinh (vài giờ tuổi) — mô hình sáng tạo 30B trong EXL3 native. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Chuyên coder; chất lượng viết code ~2.5–3 bpw trên mỗi GB rất xuất sắc. |

## Cách chạy thực tế

- **Một người dùng, một GPU:** cứ dùng ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — cài đặt, trỏ tới thư mục mô hình, xong.
- **Serving / nhiều người dùng / nhiều GPU:** dùng bản fork vLLM SparkInfer. Hãy chuẩn bị tinh thần build từ mã nguồn (CUDA 13.x cho Blackwell), rồi `--quantization exl3`, đặt `--tensor-parallel-size` theo số card của bạn (lẻ cũng ổn), thêm `--kv-cache-dtype fp8` trên workstation hoặc NVFP4 trên GB10.
- **DGX Spark:** theo một công thức đã ghim (ví dụ [công thức DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — đường attention sm_121 và nạp EXL3 được đi dây sẵn, và các thiết lập KV-cache quan trọng hơn trên x86.

## Kết luận

GGUF vẫn là lựa chọn mặc định an toàn nếu bạn cần tính di động CPU/Apple/AMD, và NVFP4 có chỗ đứng trên Blackwell datacenter. Nhưng nếu bạn sở hữu máy, các card là NVIDIA, và bạn quan tâm tới **chất lượng trên mỗi bit trên mỗi đô la**, thì EXL3 là định dạng và Blackwell lite + SparkInfer là stack hiện tại. ~3 lần so với ExLlamaV3 trên cùng tệp, đồng thời serving thực thụ, số card lẻ được chào đón, và một thư viện first-party các mô hình đã chuyển đổi sẵn. Đó là cấu hình AI cục bộ tốt nhất mà tôi biết hiện nay.
