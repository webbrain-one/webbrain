---
title: >
  LingLoop: mô hình MoE 8B lấy cảm hứng từ Inkling đánh bại mô hình ternary 27B về tool calling
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Chúng tôi đã đưa các lớp lõi của Ling-3.0-tiny vào vòng lặp theo cách Thinking Machines làm với Inkling 2 Mini, huấn luyện một adapter 12.63M tham số với nền tảng đóng băng, và tạo ra WebBrain-LingLoop-8B-A1.3B. Trong lượt chạy lượng tử hóa được ghép cặp của chúng tôi, bản dựng Q4_K_M 5.62 GB đạt 59.38% trên điểm trung bình BFCL lấy mẫu của chúng tôi so với 57.50% của Bonsai 2.5 27B ternary 5.99 GB.
excerpt: >
  LingLoop lấy một nền tảng MoE lai 8B đóng băng và chạy 16 lớp lõi của nó hai lần thông qua một adapter cross-pass nhỏ đã qua huấn luyện. Kết quả đạt 61.25% trên điểm trung bình tool calling BFCL lấy mẫu của chúng tôi — cao hơn nền tảng 10.63 điểm — và trong một lượt chạy lượng tử hóa ghép cặp, bản dựng Q4_K_M 5.62 GB đánh bại Bonsai 2.5 27B ternary 5.99 GB (59.38% so với 57.50%).
titleTag: >
  LingLoop: mô hình MoE 8B lấy cảm hứng từ Inkling đánh bại mô hình ternary 27B về tool calling - Blog WebBrain
ogTitle: >
  LingLoop: MoE 8B lấy cảm hứng từ Inkling cho GPU 8 GB
ogDescription: >
  Độ sâu vòng lặp trên nền tảng MoE 8B đóng băng: +10.63 điểm so với nền tảng trên BFCL lấy mẫu, và một lượt chạy Q4_K_M ghép cặp vượt điểm Bonsai 2.5 27B ternary 5.99 GB.
twitterTitle: >
  LingLoop: MoE 8B vòng lặp, 1.3B hoạt động, gọn trong 8 GB
twitterDescription: >
  Nền tảng đóng băng + adapter vòng lặp 12.63M tham số. 61.25% BFCL lấy mẫu; đánh bại Bonsai 2.5 27B ternary trong lượt chạy Q4_K_M ghép cặp.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  Chúng tôi lấy [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), cho 16 lớp lõi của nó chạy hai lần theo cách [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) vòng lặp các lớp giữa, và huấn luyện một **adapter 12.63M tham số** với trọng số nền tảng đóng băng. Kết quả là [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): tổng cộng khoảng 8B tham số, 1.3B hoạt động mỗi token, khoảng 5.3 GB sau lượng tử hóa, và **59.38% trên điểm trung bình tool calling BFCL lấy mẫu của chúng tôi trong một lượt chạy lượng tử hóa ghép cặp** — dẫn trước Bonsai 2.5 27B ternary 5.99 GB ở mức 57.50%. Chúng tôi đã đăng toàn bộ chi tiết lên [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/).
---

## LingLoop là gì

LingLoop là mô hình độ sâu vòng lặp đầu tiên của chúng tôi. Ý tưởng đến từ Inkling 2 Mini của Thinking Machines, một transformer vòng lặp có 12 lớp giữa chạy ba lần mỗi lượt forward pass, mà chúng tôi từng benchmark trên harness planner OpenRouter của mình. Inkling 2 Mini rất lớn — 26.4B tổng, 5.4B hoạt động, khoảng 20 GB ở mixed precision — nên nó không vừa với phân khúc GPU 8 GB mà WebBrain nhắm tới.

LingLoop áp dụng cùng ý tưởng cấu trúc đó lên một nền tảng nhỏ vốn đã mở: Ling-3.0-tiny, một mô hình mixture-of-experts lai 24 lớp với 128 chuyên gia (8 hoạt động mỗi token). Trọng số nền tảng giữ nguyên đóng băng; chúng tôi chỉ huấn luyện một adapter cross-pass nhỏ cho phép lượt đi thứ hai của các lớp vòng lặp đọc trạng thái từ lượt đầu. Khoảng 12.63M tham số có thể huấn luyện đã làm nên chuyện.

Lựa chọn thiết kế đó chính là toàn bộ vấn đề. Độ sâu vòng lặp thường được trình bày như một thay đổi kiến trúc — bạn phải huấn luyện lại hoặc viết lại mô hình. Ở đây nó là một phần bổ sung: checkpoint nền tảng không thay đổi, adapter nhỏ, và lượt đi thứ hai chạy qua các lớp ảo biệt lập thay vì các lớp vật lý, nên lượt đầu giống hệt từng bit với lượt đầu của mô hình gốc.

## Vòng lặp hoạt động ra sao

24 lớp của Ling-3.0-tiny được tổ chức thành sáu khối `[3 KDA + 1 MLA]` — mỗi khối gồm ba lớp attention KDA cộng một lớp MLA. Bố cục của LingLoop là:

- **Prelude, các lớp 0..3:** chạy một lần
- **Core, các lớp 4..19:** chạy hai lần
- **Coda, các lớp 20..23:** chạy một lần

Pass 0 dùng các slot vật lý `4..19`. Pass 1 chạy lại đúng 16 lớp logic đó, nhưng qua **các slot ảo biệt lập `24..39`** — bộ trọng số riêng cho trạng thái hồi quy, nên lượt thứ hai không thể ghi đè lượt thứ nhất.

Giữa hai lượt, trạng thái được trao đổi qua adapter đã huấn luyện:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

12.63M tham số được thêm vào chính là các depth-attention reader và các cổng rank-64 khởi tạo bằng 0 trong phép trao đổi đó. Khởi tạo bằng 0 nghĩa là lúc bắt đầu huấn luyện, adapter gần như là một phép identity, giúp giữ nguyên hành vi của nền tảng đóng băng trong khi vòng lặp học cách làm điều gì đó hữu ích ở lượt đi thứ hai.

Mô hình vẫn là một cỗ máy 8B tham số với khoảng 1.3B hoạt động mỗi token. Việc chạy 2 lượt qua các lớp lõi tốn compute, không tốn capacity — đó chính xác là đánh đổi mà một bản dựng lượng tử hóa 5.3 GB có thể chi trả trên GPU 8 GB.

Chúng tôi từng chạy ý tưởng tương tự trên nền tảng lớn hơn trước: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) vòng lặp các lớp 5..14 của Ring-mini-2.0 với 10.5M tham số được thêm. LingLoop là phiên bản nhỏ hơn, áp dụng lên nền tảng lai KDA/MLA:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Nền tảng | Ring-mini-2.0 | Ling-3.0-tiny |
| Tổng / hoạt động | 16.4B / 1.4B | ~8B / 1.3B |
| Lớp vật lý | 20 | 24 |
| Lớp vòng lặp | `5..14` | `4..19` |
| Số lượt | 2 | 2 |
| Slot ảo | `20..29` | `24..39` |
| Tham số được thêm | 10.5M | 12.63M |
| Kiến trúc GGUF | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Tool calling: +10.63 điểm so với nền tảng

Benchmark là bài đánh giá tool calling BFCL lấy mẫu của chúng tôi: 80 ca Python AST một lượt và 20 ca simulator đa lượt. Cả sáu mô hình dưới đây chạy cùng các ca. Chúng tôi đánh giá LingLoop từ checkpoint safetensors của nó, Inkling-2-Mini dưới dạng GGUF IQ4_NL, và các baseline khác dưới dạng GGUF Q4_K_M; điểm trung bình cho cả hai bộ bài là như nhau.

| Mô hình | Điểm trung bình BFCL hai bộ |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

Mô hình vòng lặp đánh bại MoE Qwen3.6 với 35B hoạt động và Inkling 2 Mini với cách biệt lớn, đồng thời chỉ kém Qwen3.8 đặc 27B 6.25 điểm dù có khoảng một phần ba số tham số hoạt động mỗi token.

Phần tách đôi mới là chỗ thú vị. So với nền tảng Ling-3.0-tiny:

- Một lượt: **73/80 → 74/80** — nền tảng đã gần chạm trần với tool calling một phát, nên vòng lặp gần như không thêm được gì ở đó.
- Đa lượt: **2/20 → 6/20** — vòng lặp đã tăng gấp ba lần hoàn thành đa lượt.

Mô hình đó chính là lập lẽ cho độ sâu vòng lặp trong bối cảnh agent: tool calling một phát là bài toán đã giải xong với các mô hình MoE nhỏ, nhưng dùng công cụ đa lượt mới là chỗ các mô hình cỡ 8B gãy đổ, và lượt đi thứ hai qua các lớp lõi là cách rẻ để cho mô hình cơ hội thứ hai duy trì mạch của một cuộc hội thoại công cụ nhiều bước.

## Lượt chạy 8 GB ghép cặp: LingLoop Q4_K_M so với Bonsai 2.5 27B

Với tool calling ở cỡ trọng số này, chúng tôi ghép cặp LingLoop với lựa chọn lượng tử hóa ternary tốt nhất hiện tại: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), mà chúng tôi từng đưa tin khi mô hình được mở mã. Cả hai bản dựng GGUF chạy cùng các ca với prompt, giới hạn token và cách chấm điểm được ghép cặp. Dung lượng tính theo GB thập phân.

| Benchmark ghép cặp | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL một lượt | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL đa lượt | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval nghiêm | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop thắng ở khoảng cách một lượt và IFEval, và hòa ở đa lượt. Trên điểm trung bình lấy mẫu của chúng tôi: **59.38% so với 57.50%** — một mô hình 8B với 1.3B tham số hoạt động vượt điểm một mô hình ternary 27B lớn hơn 0.37 GB, trên đúng khối lượng công cụ mà một agent trình duyệt được sống chết vì nó.

Hai lưu ý thẳng thắn. Đa lượt vẫn là 25% với cả hai mô hình, tức là thấp về giá trị tuyệt đối; vòng lặp đã nhân đôi con số đó cho LingLoop so với nền tảng, nhưng cả lớp mô hình này vẫn chưa giỏi trong các cuộc hội thoại công cụ kéo dài. Và cả hai con số đến từ tập lấy mẫu của chúng tôi, không phải toàn bộ bộ BFCL.

## LingLoop không là gì

Vài ranh giới nên nói rõ từ đầu, vì chúng tôi cũng ghi chúng trong thẻ mô hình:

- **Chỉ văn bản.** LingLoop là mô hình văn bản. Nếu bạn muốn một mô hình cục bộ có thể xem cả trang web, đó là một bài viết khác.
- **Cần một bản dựng llama.cpp cụ thể.** Kiến trúc GGUF là `bailingmoe3_loop`, chưa có trong llama.cpp gốc. Hãy dùng bản dựng hỗ trợ họ `bailingmoe_loop` — bước kiểm chứng của chúng tôi chạy `test-llama-archs -a loop` xanh trên `bailingmoe2_loop`, `bailingmoe3_loop` và `inkling2_loop`.
- **Các bản dựng lượng tử hóa mang tính thử nghiệm.** Các checkpoint BF16 và lượng tử hóa tái hiện sát mô hình một lượt — PPL trên prompt đối chiếu 58 token là 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — nhưng nên có đánh giá độc lập trước khi bạn xây đường dẫn production trên chúng.

Dù vậy, con số 8 GB vẫn là tiêu điểm: bản dựng Q4_K_M chạy trên một GPU 8 GB duy nhất với offload toàn phần.

## Bắt đầu

Tải xuống (dung lượng theo GB thập phân, từ [trang mô hình](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| Tệp | Loại | Dung lượng |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Bắt đầu nhanh với bản dựng llama.cpp hỗ trợ `bailingmoe3_loop`:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Chính đường dẫn completion đó đã tạo ra câu trả lời kiểm chứng của chúng tôi (`391` cho 17 × 23). Dùng `--single-turn` thay cho `--no-conversation` để áp dụng chat template Ling gốc; trên đường dẫn chat, mô hình có thể xuất một chuỗi suy nghĩ ngắn trước câu trả lời cuối.

## Thảo luận cộng đồng và những gì chúng tôi đang theo dõi

[Thread trên r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) là nơi tập trung chi tiết và các câu hỏi. Hai điều chúng tôi theo dõi sát nhất:

1. **Đưa kiến trúc vòng lặp lên upstream.** `bailingmoe3_loop` chạy được trong bản dựng llama.cpp của chúng tôi, nhưng mô hình chưa dễ chạy cho tới khi các kiến trúc MoE vòng lặp xuất hiện trong bản dựng gốc hoặc bản dựng dùng phổ biến. Mỗi bản dựng hệ sinh thái bổ sung hỗ trợ nó đều khiến bản phát hành trở nên thực tế với nhiều người hơn.
2. **Đa lượt mới là ranh giới thực sự.** 25% đa lượt trong một lượt chạy 8 GB ghép cặp là con số tốt nhất chúng tôi có ở cỡ này, nhưng vẫn tệ về giá trị tuyệt đối. Vòng lặp đã nhân ba so với nền tảng, nghĩa là hướng đi đúng; độ lớn của khoảng cách còn lại cho thấy vẫn còn rất nhiều việc phải làm trong huấn luyện agent cho mô hình nhỏ.

Và nếu câu chuyện 8 GB đứng vững, bước tiếp theo hiển nhiên là RingLoop ở cỡ 16B cho phân khúc 12–16 GB — cùng vòng lặp, nền tảng lớn hơn, đã có trên Hugging Face.

## Kết luận

LingLoop là một cược nhỏ vào một ý tưởng lớn: rằng độ sâu vòng lặp là bản nâng cấp rẻ, cộng thêm được vào các nền tảng MoE mở nhỏ, thay vì phải viết lại toàn bộ kiến trúc. Một mô hình 8B đóng băng cộng 12.63M tham số huấn luyện được đã tăng 10.63 điểm BFCL lấy mẫu so với nền tảng, đánh bại một MoE 35B hoạt động và một mô hình ternary 27B trong các lượt chạy lượng tử hóa ghép cặp, và gọn trong một GPU 8 GB.

Nó chỉ có văn bản, cần một bản dựng llama.cpp cụ thể, và điểm đa lượt của nó thấp về giá trị tuyệt đối. Nhưng ở mức 5.3 GB, hiện nó là mô hình tool calling mạnh nhất mà chúng tôi có thể nhắm cho một instal WebBrain GPU nhỏ — và nó là của chúng tôi, nên chúng tôi có thể tiếp tục cải thiện nó.
