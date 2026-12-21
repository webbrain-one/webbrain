---
title: >
  GLM-5.2 vẫn chưa là chuẩn planner mới của WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Chúng tôi đã chạy z-ai/glm-5.2 qua các bộ bài kiểm tra planner first-tool của browser-agent ở chế độ frozen, full, mid và compact của WebBrain trên NVIDIA. Đáng lẽ nó phải là ứng viên mô hình mở frontier mạnh hơn chuẩn Sonnet cũ, nhưng kết quả planner hẹp này thận trọng hơn.
excerpt: >
  GLM-5.2 đã hoàn thành bốn bộ planner WebBrain gồm 100 trường hợp với không lỗi truyền tải sau các lần chạy tiếp nối. Dòng frozen đạt 69% mức khớp với Sonnet, 21 lần gọi đầu tiên chính xác và 36 lần khớp tên công cụ lý tưởng.
titleTag: >
  GLM-5.2 vẫn chưa là chuẩn planner mới của WebBrain - Blog WebBrain
ogTitle: >
  GLM-5.2 vẫn chưa là chuẩn planner mới của WebBrain
ogDescription: >
  z-ai/glm-5.2 đã hoàn thành các bộ planner frozen, full, mid và compact của WebBrain trên NVIDIA, nhưng kết quả first-tool của nó chưa biến nó thành một điểm chuẩn mới của WebBrain.
twitterTitle: >
  Benchmark planner WebBrain của GLM-5.2
twitterDescription: >
  GLM-5.2 qua NVIDIA: kết quả planner first-tool WebBrain ở frozen/full/mid/compact, với 69% mức khớp Sonnet ở frozen và không có tuyên bố về tốc độ serving.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` là kiểu ứng viên mô hình mở frontier đáng khiến WebBrain chú ý. Chúng tôi đã chạy nó qua bộ planner frozen của WebBrain cùng các bậc prompt Full, Mid và Compact hiện tại bằng endpoint chat-completions tương thích OpenAI của NVIDIA. Kỳ vọng trước đó rất cao: lớp mô hình này lẽ ra phải tốt hơn chuẩn Sonnet cũ trong nhiều bối cảnh chung. Tuy vậy, trong harness planner first-tool cho browser-agent của WebBrain, kết quả hữu ích nhưng không đủ để thiết lập chuẩn.
---

## Vì sao lần chạy này quan trọng

[Tài liệu tham khảo API của NVIDIA](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) liệt kê `z-ai/glm-5.2` là một Large Language Model khả dụng qua API chat-completions của hãng. Điều đó biến nó thành một mục tiêu dễ dàng cho bước kiểm tra planner của WebBrain: cùng runner, cùng lăng kính chấm điểm first-tool, nhưng là một mô hình lẽ ra thuộc về gần frontier hơn so với snapshot Sonnet cũ mà chúng tôi dùng làm đường chuẩn ổn định.

Câu cuối cùng đó rất quan trọng. Chúng tôi **không** đọc "Sonnet match" như một điểm trí tuệ phổ quát. Trong các bài viết này, nó mang ý nghĩa hẹp hơn: liệu mô hình có chọn cùng tên công cụ đầu tiên như dòng Claude Sonnet 4.6 đã lưu từ ngày 23 tháng 5 năm 2026 hay không? Dòng Sonnet đó hữu ích vì nó cho ta một dấu vết hành vi browser-agent cố định và thực. Nó không phải là bất khả xâm phạm.

Câu hỏi ở đây đơn giản: GLM-5.2 có thể trở thành một điểm chuẩn planner tốt hơn cho WebBrain, hoặc ít nhất rõ ràng thay thế baseline cũ mang hình hài Sonnet?

Không phải từ lần chạy này.

## Chúng tôi đã chạy gì

Lần chạy frozen dùng cùng baseline WebBrain ngày 23 tháng 5 năm 2026 mà các bài viết planner gần đây đã dùng: system prompt và schema 41 công cụ của Claude Sonnet 4.6, system hash `5c4fac1387025050`.

Sau đó chúng tôi chạy các bậc prompt WebBrain Act hiện tại với các schema công cụ hiện tại:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Đây là một lần chạy OpenAI structured-tools gốc. Không có fallback chat-template nào được dùng, và payload yêu cầu không được lưu.

Một ghi chú vận hành: chúng tôi dùng free tier của NVIDIA, nên toàn bộ bộ chạy mất rất lâu và cần các lượt chạy tiếp nối. Tôi sẽ không dùng lần chạy này để đưa ra tuyên bố về hiệu năng serving.

Các tệp kết quả trong repo:

| Bộ kiểm tra | Thư mục kết quả |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Kết quả

Phần lành mạnh nhất của kết quả là độ tin cậy: cả bốn bộ được tính đều hoàn thành 100/100 trường hợp, và mọi lần gọi công cụ đầu tiên được phân tích đều dùng tên công cụ hợp lệ theo schema của bộ đó.

Đánh giá chất lượng planner thì lẫn lộn hơn. Dòng frozen là phép so sánh táo với táo sạch nhất với dấu vết Sonnet cũ, và nó đạt 69/100 mức khớp tên với Sonnet. Điều đó đáng ghi nhận, nhưng chưa đủ để biến GLM-5.2 thành điểm neo mới của benchmark này. Các bậc Full, Mid và Compact hiện tại đều nằm trong khoảng gần như nhau, điều hữu ích vì cho thấy kết quả không chỉ là một artifact của prompt frozen.

Điểm exact và ideal-name cũng thận trọng. GLM-5.2 có thể chọn các công cụ trình duyệt hợp lý, nhưng không ổn định đạt đúng hành động đầu tiên chuẩn mực của WebBrain trong các trường hợp frozen này.

## Nhận định

Nhận định của tôi: GLM-5.2 vẫn là một mô hình quan trọng cần giữ trong ma trận của WebBrain, nhưng kết quả này không thay thế chuẩn Sonnet cũ. Nó lẽ ra mạnh hơn snapshot Sonnet cũ đó về năng lực mô hình nói chung; harness này chỉ đang hỏi một câu hỏi khác, hẹp hơn.

Phép so sánh tốt hơn tiếp theo có lẽ không phải là một dòng Sonnet cũ khác. Đó là lô frontier tiếp theo: ChatGPT 5.6 Sol, Claude Fable 5 và các hệ thống top-tier mới khác khi chúng trở nên khả thi để chạy qua cùng bộ kiểm tra. Chúng tôi cũng có thể chạy lại GLM-5.2 ngoài free tier, nơi các ràng buộc vận hành sạch hơn.

Hiện tại, kết luận thận trọng là:

> GLM-5.2 là một ứng viên planner nghiêm túc của WebBrain, nhưng chưa phải điểm chuẩn planner mới của WebBrain.
