---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Một mô hình 27B cho thị giác cục bộ, gọi công cụ và quyết định có kiểu
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  Chúng tôi phát hành Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): một mô hình 27B hợp nhất kết hợp thị giác đa phương thức, gọi công cụ, quyết định có kiểu pplx-decider, MTP và abliteration Heretic ARA cho suy luận cục bộ trên một GPU.
excerpt: >
  Thay vì phải xoay xở với các mô hình thị giác, mô hình quyết định và mô hình không kiểm duyệt riêng biệt trên phần cứng cục bộ, Qwen3.8-27B-Perplexing-Pegasus-Heretic gói cả ba vào một checkpoint 27B vừa vặn trên GPU 16GB hoặc 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Mô hình agent cục bộ hợp nhất - Blog WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Mô hình agent cục bộ hợp nhất về thị giác + quyết định
ogDescription: >
  Bản phát hành Apache-2.0 trên GGUF, AutoRound INT4, NVFP4/FP8 và BF16. Thị giác đa phương thức, gọi công cụ, đọc kết quả pplx-decider, MTP và 0/8 phép thử từ chối với 100% đồng thuận quyết định có kiểu.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: Một mô hình 27B cho agent trình duyệt cục bộ
twitterDescription: >
  Thị giác đa phương thức, suy nghĩ, gọi công cụ, quyết định có kiểu pplx-decider, MTP và abliteration Heretic ARA trong một checkpoint 27B dành cho GPU 16GB–24GB, Intel Arc XPU và Blackwell.
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Việc chạy các agent trình duyệt tự động trên máy cục bộ giờ đã đơn giản hơn rất nhiều.

Khi chúng tôi xây dựng và kiểm thử WebBrain trên các LLM cục bộ, hiệu suất agent tốt nhất thường đến từ việc ghép hai hoặc ba mô hình riêng biệt chạy song song:

- Một **LLM có khả năng thị giác** để nhìn và suy luận về UI và trạng thái trình duyệt.
- Một **mô hình quyết định có kiểu / kiểu Jev tốc độ cao** để định tuyến và chấm điểm có cấu trúc.
- **Alignment không kiểm duyệt (abliterated)** để các quy trình agent thực tế không bị khựng vì những lời từ chối dương tính giả.

Trên phần cứng cục bộ, việc xoay xở với nhiều mô hình 20B+ cùng lúc rất nặng nề về VRAM và độ trễ.

Vì vậy chúng tôi đã xây dựng và phát hành một bộ mô hình hợp nhất thay thế cho stack đa mô hình trên một GPU phổ thông: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## Những gì được gói trong một checkpoint 27B

- **Thị giác đa phương thức + Chat + Suy nghĩ (`<think>`) + Gọi công cụ:** Được xây dựng trên **Qwen3.8-27B**, hỗ trợ hiểu ảnh chụp màn hình, vết suy luận và các lệnh gọi công cụ gốc trong cùng một mô hình.
- **Đọc quyết định có kiểu `pplx-decider` của Perplexity:** Giữ nguyên head `decision/` bên cạnh `lm_head` còn nguyên vẹn để định tuyến và chấm điểm có cấu trúc.
- **Abliteration Heretic ARA:** Đạt **0/8 phép thử từ chối trong benchmark** trong khi vẫn giữ **100% (30/30) đồng thuận quyết định có kiểu** so với mô hình Pegasus gốc.
- **Multi-Token Prediction (MTP):** Toàn bộ 15 tensor `mtp.*` được giữ nguyên, với `blk.64` được giữ ở `Q8_0` trong các GGUF IQ/3-bit.
- **Vừa khớp trên một GPU cục bộ:** Chạy với **VRAM 16GB** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) hoặc **VRAM 24GB** (`Q4_K_M` + `mmproj`).

## Bốn kho Hugging Face sẵn sàng cho phần cứng (Apache-2.0)

Chúng tôi đã công bố bản phát hành mã nguồn mở đầy đủ theo **Apache-2.0** trên bốn kho Hugging Face thuộc WebBrain:

| Định dạng / Mục tiêu | Runtime và phần cứng | Kho lưu trữ |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPU 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` có MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **Trọng số BF16 gốc** | Tham chiếu độ chính xác đầy đủ và lượng hóa phía sau | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## Lời cảm ơn

Lời cảm ơn lớn tới **đội ngũ Alibaba Qwen**, **Perplexity** và **AveLabs (AvecdrA)** trên Hugging Face vì các mô hình nền tảng mà bản này kế thừa.

Nếu bạn đang xây dựng các quy trình WebBrain hay bất kỳ stack agent thị giác + quyết định cục bộ nào, hãy dùng thử và cho chúng tôi biết bạn đang chạy trên phần cứng nào.

Thẻ: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
