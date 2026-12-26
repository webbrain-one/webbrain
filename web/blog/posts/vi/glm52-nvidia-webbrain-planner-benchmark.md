---
title: >
  GLM-5.2 vẫn chưa là mốc tham chiếu planner mới của WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Chúng tôi đã chạy z-ai/glm-5.2 qua các bộ benchmark planner công cụ đầu tiên của browser agent trên WebBrain — frozen, full, mid và compact — trên NVIDIA. Đáng lẽ nó là một ứng viên mô hình mở frontier mạnh hơn mốc tham chiếu Sonnet cũ, nhưng kết quả planner hẹp này thận trọng hơn.
excerpt: >
  GLM-5.2 đã hoàn thành bốn bộ planner WebBrain 100 trường hợp với không lỗi truyền tải sau các lần chạy được tiếp nối. Hàng frozen nằm ở mức 69% sự khớp với Sonnet, 21 lệnh gọi đầu chính xác và 36 khớp tên công cụ lý tưởng.
titleTag: >
  GLM-5.2 vẫn chưa là mốc tham chiếu planner mới của WebBrain - Blog WebBrain
ogTitle: >
  GLM-5.2 vẫn chưa là mốc tham chiếu planner mới của WebBrain
ogDescription: >
  z-ai/glm-5.2 đã hoàn thành các bộ planner frozen, full, mid và compact của WebBrain trên NVIDIA, nhưng kết quả công cụ đầu tiên của nó chưa biến nó thành một mốc tham chiếu mới của WebBrain.
twitterTitle: >
  Benchmark planner WebBrain với GLM-5.2
twitterDescription: >
  GLM-5.2 qua NVIDIA: kết quả planner công cụ đầu tiên của WebBrain trên frozen/full/mid/compact, với 69% khớp Sonnet ở hàng frozen và không có tuyên bố về tốc độ phục vụ.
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
  `z-ai/glm-5.2` là kiểu ứng viên mô hình mở frontier đáng khiến WebBrain phải chú ý. Chúng tôi đã chạy nó qua bộ planner frozen của WebBrain và các bậc prompt Full, Mid, Compact hiện tại bằng endpoint chat-completions tương thích OpenAI của NVIDIA. Kỳ vọng trước đó khá cao: mô hình thuộc lớp này đáng lẽ tốt hơn mốc tham chiếu Sonnet cũ trong nhiều bối cảnh tổng quát. Tuy nhiên, trong harness planner công cụ đầu tiên của trình duyệt trên WebBrain, kết quả hữu ích nhưng chưa đủ để làm mốc tham chiếu.
---

## Vì sao lần chạy này quan trọng

[Tài liệu tham chiếu API của NVIDIA liệt kê `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) là một Large Language Model khả dụng qua API chat-completions của họ. Điều đó biến nó thành một mục tiêu dễ dàng cho một phép kiểm planner của WebBrain: cùng runner, cùng lăng kính chấm điểm công cụ đầu tiên, nhưng là một mô hình đáng lẽ thuộc về gần frontier hơn so với ảnh chụp Sonnet cũ mà chúng tôi dùng làm đường tham chiếu ổn định.

Câu cuối đó quan trọng. Chúng tôi **không** đọc "Sonnet match" như một điểm trí thông minh phổ quát. Trong các bài viết này, nó mang nghĩa hẹp hơn: mô hình có chọn cùng tên công cụ đầu tiên với hàng Claude Sonnet 4.6 được lưu từ ngày 23 tháng 5 năm 2026 hay không? Hàng Sonnet đó hữu ích vì nó cho ta một dấu vết hành vi browser agent cố định và thực. Nó không phải là bất khả xâm phạm.

Câu hỏi ở đây đơn giản: GLM-5.2 có thể trở thành mốc tham chiếu planner tốt hơn của WebBrain, hoặc ít nhất rõ ràng thay thế baseline mang hình hài Sonnet cũ?

Không từ lần chạy này.

## Chúng tôi đã chạy gì

Lần chạy frozen dùng cùng baseline WebBrain ngày 23 tháng 5 năm 2026 mà các bài planner gần đây đã dùng: system prompt và schema 41 công cụ của Claude Sonnet 4.6, system hash `5c4fac1387025050`.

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

Sau đó chúng tôi chạy các bậc prompt WebBrain Act hiện tại với các schema công cụ hiện tại:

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

Đây là một lần chạy OpenAI structured-tools gốc. Không có fallback chat-template nào được dùng, và payload của request không được lưu.

Một ghi chú vận hành: chúng tôi dùng bậc miễn phí của NVIDIA, nên toàn bộ bộ chạy mất rất lâu và cần các lượt chạy tiếp nối. Tôi sẽ không dùng lần chạy này để đưa ra tuyên bố về hiệu suất phục vụ.

Các tệp kết quả trong repo:

| Bộ | Thư mục kết quả |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Kết quả

| Bộ | Số trường hợp | Đã phân tích / hợp lệ | Lệnh gọi đầu chính xác | Tên công cụ lý tưởng | Khớp Sonnet | Khớp Sonnet khi Sonnet dùng công cụ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

Phần khỏe mạnh nhất của kết quả là độ tin cậy: cả bốn bộ được tính đều hoàn thành 100/100 trường hợp, và mọi lệnh gọi công cụ đầu tiên được phân tích đều dùng một tên công cụ hợp lệ theo schema của bộ đó.

Đánh giá chất lượng planner thì lẫn lộn hơn. Hàng frozen là phép so sánh táo-với-táo sạch nhất với dấu vết Sonnet cũ, và nó đạt 69/100 sự khớp tên với Sonnet. Điều đó đáng nể, nhưng chưa đủ để biến GLM-5.2 thành điểm neo mới của benchmark này. Các bậc Full, Mid và Compact hiện tại đều nằm trong cùng một dải, điều hữu ích vì nó cho thấy kết quả không chỉ là một tạo tác của prompt frozen.

Điểm chính xác và điểm tên lý tưởng cũng thận trọng. GLM-5.2 có thể chọn các công cụ trình duyệt hợp lý, nhưng không liên tục đạt đúng hành động đầu tiên chuẩn tắc của WebBrain trong các trường hợp frozen này.

## Nhận định

Nhận định của tôi: GLM-5.2 vẫn là một mô hình quan trọng cần giữ trong ma trận WebBrain, nhưng kết quả này không thay thế mốc tham chiếu Sonnet cũ. Nó đáng lẽ mạnh hơn ảnh chụp Sonnet cũ đó xét về năng lực mô hình tổng quát; harness này chỉ đang hỏi một câu hỏi khác, hẹp hơn.

Phép so sánh tốt hơn tiếp theo có lẽ không phải một hàng Sonnet cũ khác. Đó là lô frontier tiếp theo: ChatGPT 5.6 Sol, Claude Fable 5 và các hệ thống top-tier mới khác khi chúng trở nên khả thi để chạy qua cùng bộ benchmark. Chúng tôi cũng có thể chạy lại GLM-5.2 ngoài bậc miễn phí, nơi các ràng buộc vận hành sạch hơn.

Hiện tại, kết luận thận trọng là:

> GLM-5.2 là một ứng viên planner nghiêm túc của WebBrain, nhưng chưa phải mốc tham chiếu planner mới của WebBrain.
