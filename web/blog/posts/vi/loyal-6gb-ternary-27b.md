---
title: >
  Loyal 6GB: mô hình ternary 27B chỉ 6,16 GB cho các bộ lập kế hoạch cục bộ
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI đã phát hành Loyal 6GB vào ngày 16 tháng 12 năm 2026: một mô hình ternary 26,90B xây dựng trên Qwen3.8-27B vừa gọn trong một tệp GGUF duy nhất 6,16 GB. Giữ nguyên ngữ cảnh 262K, suy luận và gọi công cụ — với các điểm benchmark do hãng công bố vượt qua cả bản gốc 16-bit lẫn Ternary Bonsai 2.5.
excerpt: >
  Loyal 6GB đóng gói mô hình 27B dựa trên Qwen3.8 vào một tệp 6,16 GB duy nhất với trọng số ternary, giữ nguyên cửa sổ ngữ cảnh 262K cùng khả năng suy luận và gọi công cụ. Điểm số do hãng báo cáo dẫn trước Ternary Bonsai 2.5 về khả năng tuân theo chỉ dẫn và gọi công cụ. Điểm hạn chế: mô hình cần bản dựng llama.cpp đã vá, và hiện chưa có benchmark độc lập nào.
titleTag: >
  Loyal 6GB: mô hình ternary 27B trong 6,16 GB - Blog WebBrain
ogTitle: >
  Loyal 6GB: mô hình ternary 27B trong 6,16 GB cho bộ lập kế hoạch cục bộ
ogDescription: >
  Checkpoint đầu tiên của Loyal AI ternary hóa Qwen3.8-27B xuống còn một tệp GGUF 6,16 GB với đầy đủ ngữ cảnh 262K, suy luận và gọi công cụ. Benchmark của hãng vượt Bonsai 2.5; vẫn đang chờ xác minh độc lập.
twitterTitle: >
  Loyal 6GB: mô hình ternary 27B trong 6,16 GB
twitterDescription: >
  Loyal AI đã ternary hóa Qwen3.8-27B thành tệp GGUF 6,16 GB — ngữ cảnh 262K, suy luận, gọi công cụ. Điểm của hãng dẫn trước Bonsai 2.5; chưa có benchmark độc lập.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI đã phát hành [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) trên Hugging Face vào ngày 16 tháng 12 năm 2026 và mô hình này liên tục leo hạng trên bảng xu hướng kể từ đó — đạt khoảng 265.000 lượt tải xuống và 650 lượt thích chỉ trong năm ngày. Tóm tắt ngắn gọn: đây là mô hình 26,90B tham số xây dựng trên Qwen3.8-27B, trong đó hầu hết mọi trọng số được lưu dưới dạng `-1`, `0`, hoặc `+1`, đóng gói thành một tệp GGUF duy nhất 6,16 GB — nhỏ hơn 8,7 lần so với chính mô hình đó ở định dạng 16-bit (53,8 GB). Mô hình giữ nguyên cửa sổ ngữ cảnh 262K đầy đủ, suy luận trước khi trả lời và gọi được công cụ, đồng thời các điểm benchmark do nhà phát triển công bố vượt qua cả mô hình gốc 16-bit lẫn Ternary Bonsai 2.5 27B của Prism ML ở hạng mục tuân theo chỉ dẫn và gọi công cụ. Với bất kỳ ai đang chạy bộ lập kế hoạch cục bộ trên GPU 16 GB, đây là ứng viên mới nhất trong phân khúc ternary 27B mà chúng tôi đang theo dõi.

## Loyal 6GB là gì

Loyal 6GB là checkpoint đầu tiên từ [Loyal AI](https://loyal.ai/) (tổng quan mô hình tại loyal.ai/6gb), và thẻ mô hình nói rõ đây vẫn là sản phẩm đang hoàn thiện: "This is the first checkpoint of Loyal 6GB. We are still training it." ("Đây là checkpoint đầu tiên của Loyal 6GB. Chúng tôi vẫn đang huấn luyện nó."). Định vị của mô hình là AI trợ lý cá nhân chạy cục bộ — tuân thủ chỉ dẫn, gọi đúng công cụ, hoàn thành công việc đến nơi đến chốn — với lập luận về quyền riêng tư được nêu thẳng thắn: những gì bạn hỏi sẽ ở lại trên máy của bạn.

Ba năng lực quan trọng cho tác vụ agent đều có mặt trong checkpoint duy nhất này:

- **Ngữ cảnh đầy đủ 262.144 token** — quá trình nén ternary không làm thu hẹp cửa sổ ngữ cảnh.
- **Mặc định bật suy luận** — có thể tắt đầu ra suy luận theo từng yêu cầu bằng `chat_template_kwargs: {"enable_thinking": false}`.
- **Gọi công cụ** — hỗ trợ gọi hàm tương thích OpenAI thông qua llama-server, với mức presence penalty khuyến nghị là 1.5 cho các hội thoại dùng nhiều công cụ.

## Kiến trúc: Qwen3.8-27B dạng ternary

[Thẻ mô hình](https://huggingface.co/LoyalAI/loyal-6gb) mô tả đây là mô hình Transformer đặc (dense) lớp 27B dựa trên [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), sử dụng "hybrid linear and full attention" (cơ chế chú ý lai tuyến tính và đầy đủ). Lược đồ ternary ràng buộc trọng số bộ giải mã về `{-1, 0, +1}`; bảng tệp trong thẻ mô hình cung cấp bố cục chính xác:

| Thành phần | Định dạng | Kích thước |
| --- | --- | --- |
| Trọng số decoder | ternary (TQ1_0) | 5.13 GB |
| Output head | Q3_K | 0.55 GB |
| Token embeddings | Q2_K | 0.42 GB |
| **Tổng dung lượng tệp** | `loyal-6gb.gguf` | **6.16 GB** (6.163.839.520 byte) |

Toàn bộ mô hình — trọng số, tokenizer và chat template — nằm gọn trong một tệp GGUF với mã SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (công bố trong `SHA256SUMS`). Vì riêng phần trọng số chỉ chiếm 6,16 GB, một card 16 GB vẫn còn khoảng 9 GB dư dả cho KV cache — đủ để chạy ngữ cảnh dài mà không cần chia tách mô hình. Thẻ mô hình cũng lưu ý bạn có thể chạy hoàn toàn trên CPU với `--gpu-layers 0`.

## Môi trường chạy: bắt buộc dùng llama.cpp đã vá

Đây là rào cản triển khai lớn nhất. Các trọng số ternary được lưu trong một **cơ sở đã xoay** (rotated basis), nên tệp này không chạy được trên llama.cpp nguyên bản. Bạn phải biên dịch llama.cpp tại commit cố định `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` và áp dụng bản vá `runtime/llama-cpp-explicit-post.patch` từ kho lưu trữ của mô hình, sau đó phục vụ bằng lệnh:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Lệnh này cung cấp API tương thích OpenAI tại `http://127.0.0.1:8080/v1`. Công thức lấy mẫu được lấy trực tiếp từ thẻ mô hình; `presence-penalty` giúp hạn chế việc mô hình làm biến dạng tên gọi hoặc đoạn mã cần lặp lại chính xác, và có thể giảm dần về 0 khi hiện tượng đó xảy ra.

## Benchmark: do hãng báo cáo, và rất ấn tượng

Mọi con số dưới đây đều do chính Loyal AI công bố trên thẻ mô hình, đặt cạnh hai mốc tham chiếu: Qwen3.8-27B ở bản 16-bit đầy đủ và Ternary Bonsai 2.5 27B của Prism ML (mô hình ternary 27B còn lại trên cùng nền tảng):

| Năng lực | Benchmark | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Tuân theo chỉ dẫn | IFEval | 91.3 | 90.8 | **91.8** |
| Tuân theo chỉ dẫn (quy tắc mới) | IFBench | 71.0 | 71.0 | **75.9** |
| Giải quyết vấn đề người dùng | τ²-bench | 80.6 | 82.0 | **82.4** |
| Gọi công cụ | BFCL v3 | 71.2 | 72.6 | **76.2** |
| Công cụ và bộ nhớ | BFCL v4 | 70.8 | 67.2 | **75.0** |
| Hoàn thành tác vụ | τ³-bench | 72.8 | 73.9 | **84.2** |

Loyal 6GB dẫn đầu cả sáu hàng trong bộ số liệu tự công bố này, bao gồm mức bứt phá 10,3 điểm so với Bonsai 2.5 ở hạng mục hoàn thành tác vụ τ³-bench. Chi tiết điểm BFCL v4: non-live AST 84,4, live 78,2, phát hiện không liên quan 77,9, bộ nhớ 69,3 và đa lượt (multi-turn) 53,0 — điểm đa lượt là ô yếu nhất và là điểm đáng kiểm tra kỹ trước khi tin dùng mô hình cho các phiên agent kéo dài.

## Benchmark độc lập: chưa có

Mô hình mới ra mắt năm ngày, nên **chưa có benchmark nào từ bên thứ ba** — mọi điểm số ở trên đều do nhà phát triển tự báo cáo. Chúng tôi sẽ chạy nó qua bộ đánh giá bộ lập kế hoạch trình duyệt cố định của mình ngay khi môi trường runtime đã vá được xác minh thông suốt, và cập nhật bài viết này với kết quả đối chiếu cùng Bonsai 2.5 27B (vốn đã được chúng tôi đo trong bài so sánh GPU 16 GB) và các bản dựng LingLoop của chúng tôi.

## OpenRouter: chưa có mặt

Đã kiểm tra qua OpenRouter model API vào ngày 21 tháng 12 năm 2026: Loyal 6GB **chưa có trên OpenRouter**. Đây là bản phát hành ưu tiên chạy cục bộ — chính tệp tải về là sản phẩm, và tệp 6,16 GB được thiết kế để nằm ngay trên máy của bạn cùng các ứng dụng khác.

## Bối cảnh WebBrain: phân khúc ternary 27B có thêm cái tên thứ ba

Chúng tôi đã theo sát phân khúc này: Ternary Bonsai 2/2.5 27B của Prism ML (~6 GB, cùng nền tảng Qwen3.8-27B) từng trở thành đề xuất bộ lập kế hoạch đầu tiên của chúng tôi cho GPU 16 GB trong [bài so sánh LFM 2.5 / Gemma 4 / Qwen 3.5](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), và [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) đã mở nguồn công thức ternary hóa. Loyal 6GB là cái tên nghiêm túc thứ ba trên cùng mô hình gốc, với hai điểm khác biệt đáng chú ý cho WebBrain:

1. **Mô hình tuyên bố điểm gọi công cụ cao hơn Bonsai 2.5** (BFCL v3/v4, τ-bench) — nếu các bài chạy độc lập xác nhận được dù chỉ một nửa mức chênh lệch đó, trên lý thuyết nó sẽ vượt qua ứng viên lập kế hoạch số một hiện tại.
2. **Runtime là rào cản ma sát.** Bonsai chạy trên runtime của Prism ML; Loyal đòi hỏi một commit llama.cpp cố định kèm bản vá. Chợ mô hình ngoại tuyến của WebBrain sẽ phải đóng gói sẵn bản dựng tùy biến đó trước khi mô hình này trở thành lựa chọn cắm-là-chạy — cho đến lúc đó, đây vẫn là mô hình thuộc nhóm "theo dõi và đo kiểm", chưa phải lựa chọn khuyến nghị.

Về mặt tích cực: 6,16 GB trọng số để lại khoảng trống KV-cache thoải mái trên cả RTX 5060 Ti 16 GB lẫn RTX 4060 Ti 16 GB, khả năng suy luận và gọi công cụ được tích hợp sẵn thay vì fine-tune chắp vá về sau, và giấy phép Apache 2.0 giữ chuỗi bản quyền sạch sẽ (bản gốc Qwen3.8-27B cũng dùng Apache 2.0).

Phòng lab này cũng không hề chậm lại: [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), một bản fine-tune của Qwen4-35B-A3B theo giấy phép Apache 2.0, ra mắt chỉ một ngày sau Loyal 6GB và đang bắt đầu vào xu hướng. Rất đáng theo dõi — nhưng chính Loyal 6GB mới là mô hình làm thay đổi cuộc chơi về bộ lập kế hoạch trên GPU 16 GB.

## Các lưu ý

- **Checkpoint đầu tiên, vẫn đang huấn luyện** — thẻ mô hình nêu rõ điều này; hãy kỳ vọng các con số sẽ còn thay đổi.
- **Chỉ mới có benchmark của hãng** — chưa có kiểm chứng độc lập nào; hãy xem bảng điểm như tuyên bố từ nhà cung cấp cho đến khi chúng tôi tự đo lại.
- **Bắt buộc dùng llama.cpp đã vá** — chưa hỗ trợ runtime gốc; điều này cản trở việc dùng ngay trong hầu hết các hệ thống cục bộ.
- **Gọi công cụ đa lượt (53,0 trên BFCL v4)** là điểm mềm nhất ngay trong bộ số liệu của chính thẻ mô hình.