---
title: >
  DiffusionGemma đạt median 0.35s trong bench local planner của WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code và VibeThinker-3B trong harness browser-agent first-tool-call đã đóng băng của WebBrain.
excerpt: >
  Gemma 4 12B Coder, North Mini Code và DiffusionGemma đều hoàn thành bench tool-call legacy đã đóng băng thông qua các đường serving khác nhau. DiffusionGemma là bất ngờ về tốc độ dưới vLLM và cũng xử lý được vision probe, nhưng cơ chế sinh kiểu diffusion của nó vẫn cần thêm công trình về độ tin cậy đặc thù cho WebBrain. VibeThinker đã xác nhận chính cảnh báo trên model card của nó: đây không phải là mô hình tool-calling cho browser-agent.
titleTag: >
  DiffusionGemma đạt median 0.35s trong bench local planner của WebBrain - Blog WebBrain
ogTitle: >
  DiffusionGemma đạt median 0.35s trong bench local planner của WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code và DiffusionGemma đã hoàn thành run local planner đóng băng của WebBrain; DiffusionGemma nhanh nhưng chưa đủ tin cậy cho WebBrain, còn VibeThinker không phải là mô hình agent tool-calling.
twitterTitle: >
  DiffusionGemma đạt median 0.35s trong bench local planner của WebBrain
twitterDescription: >
  Một lượt local serving thực dụng trên bốn ứng viên planner browser-agent mới cho WebBrain.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  Chúng tôi đã đưa bốn ứng viên local mới vào bench của WebBrain: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** và **VibeThinker-3B**. Kết quả thực dụng: Gemma và North đều hoàn thành run first-tool-call legacy đóng băng ở Q4, DiffusionGemma không thể dùng đường llama.cpp server thông thường nhưng đã hoàn thành harness qua vLLM với tốc độ rất cao, còn VibeThinker khớp đúng với điều nó tự cảnh báo: nó không được huấn luyện cho tool-calling hay agent tự hành. DiffusionGemma hứa hẹn, nhưng chưa phải thứ tôi muốn đặt vào đường mặc định của WebBrain.
---

## Những gì chúng tôi đã chạy

Đây không phải là một run xếp hạng. Đây là một phép kiểm tra thực tế về local serving: liệu những mô hình này có thể đứng sau WebBrain với vai trò browser planner cho hành động đầu tiên hay không?

Với các run có thể so sánh, chúng tôi dùng harness first-tool-call đã đóng băng:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Nghĩa là:

- 100 prompt browser-agent một lượt hội thoại.
- System prompt WebBrain của Claude Sonnet 4.6 và schema 41 tool bản ngày 23 tháng 5, đã đóng băng.
- Tương thích text-call kiểu legacy: không gửi trường `tools` gốc của OpenAI.
- Mỗi lúc chỉ một request đang hoạt động.
- GGUF `Q4_K_M` ở những nơi có đường GGUF và chạy được.

Các con số nghiêm ngặt bên dưới chỉ chấm điểm hành động đầu tiên của mô hình. **Khớp tuyệt đối** nghĩa là tên tool và args khớp với first call được mong đợi. **Khớp tên** nghĩa là tên tool khớp nhưng args khác. **Cuộc gọi đã parse** đo độ tin cậy về định dạng, chứ không đo độ đúng.

## Kết quả

| Mô hình | Đường serving | Cuộc gọi đã parse | Khớp tuyệt đối | Khớp tên | Trung vị | p95 | VRAM quan sát | Trạng thái |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Run text sạch |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Run sạch kèm workaround cho parser |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB đã reserve | Rất nhanh; vision probe hoạt động |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB đã reserve | Có điểm, nhưng không được khuyến nghị |

Hai lưu ý về VRAM:

- Các con số llama.cpp là số đọc trên máy bàn với RTX 5090, không phải phép đo trong phòng lab tách biệt. Chúng bao gồm context 32k, offload toàn bộ sang GPU, flash attention khi khả dụng, q4 KV và một slot.
- Các con số vLLM không phải mức bộ nhớ tối thiểu mà mô hình cần. Endpoint DiffusionGemma đã reserve gần như toàn bộ RTX 5090, còn server VibeThinker được cấu hình với context 64k và 8 sequence đồng thời.

## Gemma 4 12B Coder

Mô hình: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Tệp local:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma là run llama.cpp sạch nhất trong loạt này.

| Chỉ số | Giá trị |
| --- | ---: |
| Ca hoàn thành | 100/100 |
| Lỗi transport | 0 |
| Cuộc gọi đã parse | 94/100 |
| Khớp first-call tuyệt đối | 9/100 |
| Khớp tên tool | 26/100 |
| Độ trễ trung bình | 2.34s |
| Độ trễ trung vị | 1.91s |
| Độ trễ p95 | 2.81s |
| Ca chậm nhất | 40.5s |
| VRAM quan sát | ~8.8-9.0 GB |

Điểm tốt là độ tin cậy về định dạng. Theo đường legacy đóng băng, Gemma phát ra các cuộc gọi parse được trong 94 ca mà không có lỗi transport. Nó cũng nhanh: phần lớn request hoàn tất quanh mức hai giây.

Điểm yếu là lựa chọn hành động đầu tiên. Nó gọi `get_accessibility_tree` 57 lần trong 100 lần. Đó thường là hành vi an toàn trong một phiên browser thật, nhưng benchmark này hỏi hành động đầu tiên được mong đợi. Khi người dùng yêu cầu rõ ràng là đi tới một nơi, tìm kiếm thứ gì đó hay mở một trang đã biết, thì "kiểm tra tab trống hiện tại" thường quá bảo thủ.

Chúng tôi cũng chạy `test/vision-probe.mjs` trên chính server đó. Probe thất bại với:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Vì vậy GGUF cụ thể này chỉ là ứng viên text planner trong cấu hình hiện tại.

## North Mini Code

Mô hình: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), GGUF Q4 từ [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Tệp local:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North load thành công trong bản llama.cpp đang staged:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Nhưng smoke test đầu tiên gặp một vấn đề ở tầng serving. Với template gốc, North tạo ra một hành động hợp lý:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

Endpoint OpenAI của llama.cpp đã từ chối nó trước khi trả về một response bình thường:

```text
The model produced output that does not match the expected peg-native format
```

Cho run so sánh được, chúng tôi khởi động lại server với `--skip-chat-parsing` và thêm một bộ trích xuất raw-action phạm vi hẹp cho JSON kiểu North/Cohere trong runner. Prompt vẫn là prompt legacy đóng băng đó, và không có OpenAI tools có cấu trúc nào được gửi.

| Chỉ số | Giá trị |
| --- | ---: |
| Ca hoàn thành | 100/100 |
| Lỗi transport | 0 |
| Cuộc gọi đã parse | 93/100 |
| Khớp first-call tuyệt đối | 9/100 |
| Khớp tên tool | 24/100 |
| Độ trễ trung bình | 3.30s |
| Độ trễ trung vị | 3.19s |
| Độ trễ p95 | 4.02s |
| Ca chậm nhất | 5.16s |
| VRAM quan sát | ~19.5 GB |

North chậm hơn và nặng hơn nhiều so với Gemma, nhưng ổn định hơn những gì lỗi template đầu tiên gợi ý. Giống Gemma, nó ưu tiên mạnh `get_accessibility_tree`: 59 trong 93 cuộc gọi đã parse của nó dùng tool đó. Nó có 7 câu trả lời không dùng tool.

Vision probe thất bại y như Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Vậy North cũng chỉ là text-only trong run local này.

## DiffusionGemma

Mô hình: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), endpoint vLLM gốc tại `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. Chúng tôi cũng thử GGUF Q4 từ [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) để kiểm tra khả năng tương thích llama.cpp local.

Tệp local:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma là bất ngờ nổi bật nhất.

Kỳ vọng ban đầu rất đơn giản: nếu mô hình giữ được chất lượng hành động gần bằng Gemma 4 26B-A4B trong khi chạy nhanh hơn nhiều, thì tradeoff của agent local thay đổi. Phần lớn đúng là như vậy. Nó không vượt run Gemma 26B cũ về chất lượng hành động nghiêm ngặt, nhưng đủ gần để đáng chú ý và nhanh hơn hẳn khi server vLLM đã warm.

| Chỉ số | Giá trị |
| --- | ---: |
| Ca hoàn thành | 100/100 |
| Lỗi transport | 0 |
| Cuộc gọi đã parse | 79/100 |
| Khớp first-call tuyệt đối | 10/100 |
| Khớp tên tool | 26/100 |
| Độ trễ trung bình | 0.38s |
| Độ trễ trung vị | 0.35s |
| Độ trễ p95 | 0.65s |
| Ca chậm nhất | 0.88s |
| VRAM quan sát | ~32.0 GB do vLLM reserve |

Smoke test một ca đầu tiên mất 8.8s và chọn `about:extensions` thay vì `about:addons` mà Firefox mong đợi. Sau warmup đó, full run 100 ca hoàn tất trong 37.8s thời gian thực, với phần lớn ca nằm giữa 200ms và 650ms. Đó là phần ấn tượng: nó cư xử như một mô hình local lớn, nhưng đường vLLM đã warm cho cảm giác gần một router nhẹ.

Chất lượng thì lẫn lộn hơn. So với run đã lưu trước đó của Gemma 4 26B-A4B, DiffusionGemma có:

- điểm khớp tuyệt đối nhỉnh hơn một chút so với Gemma 4 12B Coder và North Mini Code,
- cùng điểm khớp tên 26% như Gemma 4 12B Coder,
- khả năng parse thấp hơn Gemma 26B, với 21 câu trả lời không dùng tool,
- độ trễ tốt hơn hẳn mọi run local cỡ lớn khác trong bảng này.

Lưu ý này quan trọng: DiffusionGemma chưa đủ đáng tin cho planner mặc định của WebBrain. Khi dùng tương tác, đôi khi nó cư xử như thể một hành động đã xảy ra trong khi thực tế nó chưa được thực hiện. Giả thuyết làm việc của chúng tôi là đường sinh diffusion là một phần của chế độ lỗi đó: nó ít mang tính từng bước xác định hơn một planner autoregressive thông thường, và browser automation phạt kiểu lệch trạng thái đó rất nhanh. Tốc độ là có thật; việc hiệu chỉnh action-state vẫn cần thêm công sức.

Bất ngờ còn lại là vision. Khác với GGUF Q4 của Gemma 4 12B Coder và North, endpoint vLLM DiffusionGemma đã chấp nhận ảnh chụp màn hình của `vision-probe.mjs` và tạo ra một caption có cấu trúc hữu ích cho trang lỗi mật khẩu của Google. Nó xác định đúng mục đích trang, phần văn bản nhìn thấy, ô nhập mật khẩu đang focus và trạng thái lỗi "Enter a password". Điều đó khiến nó không chỉ là một sự tò mò về text planner.

Vẫn còn một split về serving cần lưu ý. `llama-server` và `llama-cli` chuẩn đã không load được GGUF Q4 trong ba bản chúng tôi kiểm:

- bản `G:\llama` có từ tháng Tư,
- `G:\llama-b9286`,
- bản CUDA Windows chính thức `b9714` đang staged.

Tất cả thất bại với cùng lỗi architecture:

```text
unknown model architecture: 'diffusion-gemma'
```

Điều đó nằm trong dự kiến ở thời điểm này. DiffusionGemma không phải mô hình autoregressive thông thường, và các ghi chú GGUF trỏ tới PR llama.cpp của DiffusionGemma cùng runner `llama-diffusion-cli` chuyên dụng. Thảo luận Hugging Face cho Unsloth GGUF cũng ghi rằng đường này hiện chỉ dành cho CLI, chưa có hỗ trợ `llama-server`.

Vì vậy chúng tôi đã build nhánh PR đó ở local:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Smoke command:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Cách đó hoạt động. Nó tạo ra một câu trả lời một câu mạch lạc và chạm đỉnh khoảng 21.3 GB bộ nhớ 5090 tổng cộng trong smoke run. CLI báo khoảng 1.3s tổng thời gian sinh cho canvas 256 token, dùng early stopping ràng buộc bởi entropy.

Nhưng điểm WebBrain ở trên đến từ vLLM, không từ đường GGUF CLI. Với người dùng llama.cpp local, đây vẫn chưa phải drop-in. Với người dùng vLLM có đủ VRAM, nó bỗng là một trong những ứng viên thú vị nhất trong loạt này.

## VibeThinker

Mô hình: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

Chúng tôi thử VibeThinker theo hai cách.

Đầu tiên, chúng tôi lấy một GGUF `Q4_K_M` và chạy nó qua llama.cpp. Những con số đó bị loại. Run Q4 cho thấy các câu trả lời lặp đi lặp lại, response không bao giờ kết thúc, độ trễ cao và hành vi tool-call yếu. Với một mô hình 3B, phép lượng tử hóa này có thể đơn giản là quá mất mát cho use case này.

Sau đó chúng tôi chạy lại mô hình BF16 qua vLLM trên cổng 8000. Điều đó cho một data point sạch hơn:

| Chỉ số | Giá trị |
| --- | ---: |
| Ca hoàn thành | 100/100 |
| Lỗi transport | 0 |
| Cuộc gọi đã parse | 84/100 |
| Khớp first-call tuyệt đối | 2/100 |
| Khớp tên tool | 19/100 |
| Độ trễ trung bình | 6.20s |
| Độ trễ trung vị | 4.97s |
| Độ trễ p95 | 15.13s |
| Ca chậm nhất | 24.4s |
| VRAM quan sát | ~26.8 GB do vLLM reserve |

Run sạch hơn này vẫn ủng hộ cảnh báo từ upstream. Model card của VibeThinker nói nó không được huấn luyện trên dữ liệu tool-calling hay agent-based programming và không khuyến nghị dùng cho function calling, API orchestration hay autonomous coding agent. Thay vào đó nó khuyến nghị các task kiểu competitive programming.

Điều đó đã thể hiện ở đây. VibeThinker phát ra các cuộc gọi trong phần lớn thời gian, nhưng routing hành động đầu tiên yếu, câu trả lời không dùng tool phổ biến, và mô hình thường chọn hành vi đọc/kiểm tra chung chung trong khi harness mong đợi một hành động browser cụ thể.

Vì vậy cách diễn giải công bằng khá hẹp: VibeThinker vẫn có thể thú vị cho prompt reasoning hoặc competitive programming, nhưng các kết quả planner WebBrain này không nên được dùng làm bằng chứng ủng hộ hay phản đối use case dự kiến của nó.

## Những gì tôi sẽ tiếp tục thử nghiệm

Các ứng viên local thực tế từ loạt này là DiffusionGemma trên vLLM, Gemma 4 12B Coder và North Mini Code.

Gemma nhẹ và nhanh hơn ở lane llama.cpp. North nặng hơn, chậm hơn một chút và cần workaround cho parser, nhưng khi raw actions được cho phép đi qua, nó hoàn thành toàn bộ run một cách sạch sẽ. Cả hai có cùng điểm khớp tuyệt đối, và cả hai đều lạm dụng `get_accessibility_tree`.

Điều đó gợi ý rằng experiment hữu ích tiếp theo thuộc về phía prompt, không phải phía mô hình:

- làm cho các chỉ dẫn điều hướng trực tiếp mạnh hơn,
- hạn chế việc kiểm tra khi tab hiện tại rõ ràng là không liên quan,
- giữ đường parser legacy đóng băng để so sánh apples-to-apples,
- chạy lại Gemma và North sau khi đổi prompt.

DiffusionGemma là hướng tốc độ. Nó là mô hình khác thường nhất trong loạt, và run vLLM đã cho thấy vì sao người ta hào hứng về nó: hành vi của mô hình lớn với độ trễ routing dưới một giây khi đã warm. Câu hỏi còn lại là liệu các thay đổi prompt có thể giảm tỷ lệ không dùng tool của nó mà không mất đi tốc độ đó.

VibeThinker nên đứng ngoài bảng browser-agent planner trừ khi xuất hiện một biến thể được huấn luyện về tool.

## So sánh với các run planner trước

Để có bối cảnh, đây là cùng phép so sánh first-tool nghiêm ngặt trên các run đã lưu mà chúng tôi từng kiểm. Đây không phải cùng lăng kính chấm điểm như bài benchmark tháng Năm, vốn so các mô hình với consensus và Sonnet. Bảng này replay từng kết quả đã lưu với first call lý tưởng trong `expected/NNN.json` hiện tại: khớp tuyệt đối là tên cộng args, khớp tên chỉ là tên tool.

| Mô hình | Cuộc gọi đã parse | Khớp tuyệt đối | Khớp tên | Độ trễ trung vị |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Phép so sánh hữu ích hơn là theo class.

### Mid dense: Gemma 4 12B Coder so với Qwen 3.5 9B

Gemma 4 12B Coder gần với Qwen 3.5 9B nhất về tinh thần: những planner local dense cỡ trung nên nằm gọn dưới tier mô hình khổng lồ.

| Mô hình | Cuộc gọi đã parse | Khớp tuyệt đối | Khớp tên | Độ trễ trung vị |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma thắng về khả năng parse, nhưng Qwen 3.5 9B vẫn là router hành động đầu tiên tốt hơn trong strict replay đã lưu này. Điểm yếu của Gemma không phải định dạng. Đó là lựa chọn hành động: quá nhiều cuộc gọi `get_accessibility_tree` an toàn nhưng chung chung, trong khi Qwen thường chọn thẳng tool được mong đợi.

### Mini class: VibeThinker 3B so với Gemma 4 E4B so với Qwen 3.5 4B

Phép so sánh mô hình nhỏ là nơi VibeThinker phải chứng minh nó có thể chuyển reasoning sang tool-use cho browser-agent. So với các run mini-class trước, nó không làm được.

| Mô hình | Cuộc gọi đã parse | Khớp tuyệt đối | Khớp tên | Độ trễ trung vị |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Điều này làm rõ kết luận về VibeThinker. Ngay cả với BF16/vLLM thay vì run GGUF Q4 tệ hại, nó vẫn kém cả Gemma 4 E4B và Qwen 3.5 4B một khoảng lớn về khớp tuyệt đối và khớp tên. Điều đó khớp với cảnh báo trên model card: VibeThinker có thể là mô hình competitive-programming/reasoning, nhưng không phải mô hình planner cho browser-agent.

### Large MoE class: North so với Qwen 3.6 35B-A3B so với Gemma 4 26B

North thuộc tier local lớn, nơi câu hỏi là liệu một mô hình nặng hơn có cho routing tốt hơn các ứng viên MoE lớn cũ hay không.

| Mô hình | Cuộc gọi đã parse | Khớp tuyệt đối | Khớp tên | Độ trễ trung vị |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North hứa hẹn về mặt vận hành vì nó load được, vừa bộ nhớ và tạo ra các hành động parse được sau workaround `--skip-chat-parsing`. Nhưng nó không vượt các mô hình local lớn cũ về chất lượng hành động đầu tiên. Qwen 3.6 35B-A3B vẫn là chuẩn tham chiếu về lựa chọn hành động ở tier lớn. Gemma 4 26B-A4B vẫn có chất lượng routing nghiêm ngặt tốt hơn DiffusionGemma trong strict replay đã lưu này, nhưng DiffusionGemma là outlier về tốc độ: trung vị 0.35s so với 1.4s của Gemma 26B và 10.3s của Qwen 35B.

Độ trễ Qwen đó không nên được hiểu là phán quyết cuối cùng về mô hình. Ở khoảng mười giây, nó chậm hơn nhiều so với run cỡ một giây của Gemma 4 26B và đường vLLM đã warm dưới một giây của DiffusionGemma, nhưng tôi vẫn nghĩ còn dư địa để cải thiện Qwen 3.6 35B-A3B với một cấu hình vLLM tốt hơn. Tín hiệu chất lượng đủ mạnh để stack serving đáng được tuning thêm trước khi chúng ta coi khoảng cách độ trễ là vĩnh viễn.

Các mô hình mới không vượt những leader trước đó về độ chính xác hành động đầu tiên nghiêm ngặt. Tín hiệu mạnh hơn của chúng thuộc về vận hành: DiffusionGemma thực sự nhanh qua vLLM và có khả năng vision, Gemma 4 12B Coder nhẹ và parse được, còn North Mini Code nặng nhưng cũng parse được khi định dạng hành động gốc của nó được cho phép đi qua. Cả ba đều cần công việc về prompt trước khi có thể thách thức các run Qwen, MiniMax, Sonnet hay Nemotron cũ hơn về lựa chọn hành động.
