---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  Mô hình 30B mở của Meta, Muse Glimmer, vượt qua mọi mô hình Qwen giá rẻ trong benchmark browser-vision của WebBrain, sau đó xếp trên GPT-5.6 Luna về các số liệu planner first-action tương đương—nhưng phải trả giá bằng suy luận hosted chậm hơn nhiều.
excerpt: >
  Muse Glimmer đạt 73 lần pass nghiêm ngặt về vision và điểm rubric trung bình 93.3%, dẫn trước toàn bộ nhóm Qwen giá rẻ. Trong lập kế hoạch văn bản, nó phát ra 95 tool call hợp lệ schema, chọn 34 tool lý tưởng và xếp trên GPT-5.6 Luna về các số đo deterministic chung—nhưng median 8.67 giây để lại rất nhiều tốc độ trên bàn.
titleTag: >
  Muse Glimmer - Blog WebBrain
ogTitle: >
  Muse Glimmer: mô hình 30B của Meta được kiểm thử về browser vision và tool use
ogDescription: >
  300 trường hợp WebBrain trên ảnh chụp màn hình, first action và phục hồi multi-turn. Muse vượt vision của Qwen giá rẻ và xếp trên GPT-5.6 Luna về các số liệu planner chung.
twitterTitle: >
  Muse Glimmer: 73/100 browser vision, xếp trên Luna về planner dispatch
twitterDescription: >
  VLM 30B mở của Meta vượt toàn bộ nhóm Qwen vision giá rẻ của chúng tôi, phát ra 95 tool call hợp lệ và cho thấy khả năng phục hồi stale-state xuất sắc—nhưng độ trễ hosted là điểm đánh đổi.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Muse Glimmer của Meta là mô hình đầu tiên trong phân khúc giá và phần cứng này trông thực sự mạnh ở cả hai nửa công việc của WebBrain.** Trên bộ 100 trường hợp browser-vision của chúng tôi, mô hình 30B mở này đạt 73 lần pass nghiêm ngặt và điểm rubric trung bình 93.3%—tốt hơn mọi mô hình trong đợt quét Qwen giá rẻ gần đây của chúng tôi. Trên text planner 100 trường hợp, nó trả về 95 tool call hợp lệ schema và vượt GPT-5.6 Luna ở cả số tool lý tưởng lẫn số lý tưởng chính xác. Đánh đổi nằm ở tốc độ: OpenRouter mất trung bình 16.1 giây mỗi ảnh chụp màn hình và median 8.67 giây cho first action. Muse Glimmer có năng lực, giá rẻ, open-weight và hiếm thấy sự hoàn thiện. Nó không nhanh trên route mà chúng tôi kiểm thử.
---

## Phán quyết ngắn gọn

Chúng tôi đã gửi **300 trường hợp benchmark** tới `meta/muse-glimmer-30b` qua OpenRouter vào ngày 25 tháng 8 năm 2026:

| Bộ kiểm thử | Số trường hợp | Kết quả cốt lõi | Độ trễ | Chi phí quan sát được |
| --- | ---: | --- | ---: | ---: |
| Browser vision | 100 | **73 lần pass nghiêm ngặt**, rubric trung bình 93.3% | trung bình 16.15s | $0.098 |
| Text planner first-action | 100 | **95 tool call hợp lệ**, 34 tool lý tưởng, 11 lý tưởng chính xác | median 8.67s | $0.240 |
| Kịch bản multi-turn | 100 | **41 ideal / ideal-name**, 57 other, 2 anti-pattern | — | — |

Cách đọc thực dụng của chúng tôi rất đơn giản:

- **Chất lượng vision xuất sắc so với phân khúc giá rẻ.** Muse vượt kết quả Qwen tốt nhất thêm bốn lần pass nghiêm ngặt và 1.4 điểm rubric.
- **Text planning xếp trên GPT-5.6 Luna về các số đo deterministic chung.** Muse có nhiều call hợp lệ hơn, nhiều tên tool lý tưởng hơn và số lý tưởng chính xác gần gấp bốn lần.
- **Phục hồi không đồng đều nhưng có thật.** Muse đạt 9/10 về phục hồi stale-reference và 5/8 trên tập prompt-injection được bảo vệ sau khi thay bằng retry, nhưng chỉ 2/10 về CSP-blocked evaluation và 0/10 về counter-polarity.
- **Độ trễ là điểm yếu chính.** Muse chậm hơn Qwen3-VL-32B Instruct 3.5 lần về vision và chậm hơn Luna về first action văn bản.

Đây là kết quả tốt hơn nhiều so với “một mô hình về mặt kỹ thuật có thể nhận cả văn bản và hình ảnh”. Muse cạnh tranh ở cả hai modal. Chính hồ sơ serving, chứ không phải phạm vi năng lực, là điều ngăn một khuyến nghị tự động.

## Muse Glimmer là gì

[Thẻ mô hình](https://huggingface.co/meta-models/Muse-Glimmer-30B) của Meta mô tả Muse Glimmer là mô hình causal dense 30 tỷ tham số với bộ mã hóa perception chuyên dụng, được chưng cất từ Muse Spark và thiết kế cho agent tự động trên phần cứng phổ thông. Trọng số được phát hành theo Apache 2.0, kèm các biến thể BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF) và ExecuTorch chính thức.

Vị thế đó ăn khớp hiếm thấy với khối lượng công việc của WebBrain: hiểu multimodal, sử dụng tool có cấu trúc, suy luận multi-step và phục hồi lỗi trong một mô hình có thể triển khai cục bộ. Route OpenRouter phơi bày ngữ cảnh 131,072 token. Tại thời điểm kiểm thử, giá route thấp nhất được niêm yết là **$0.30 mỗi triệu input token và $1.10 mỗi triệu output token**; giá theo từng provider có thể cao hơn.

Mô hình là dense, nên “30B” mang ý nghĩa khác với MoE 30B-A3B của Qwen. Muse chạy toàn bộ language backbone thay vì kích hoạt khoảng 3B tham số được định tuyến mỗi token. Điều đó giúp giải thích vì sao một MoE của Qwen có thể nhanh hơn hẳn dù tên gọi gợi quy mô tương tự. Nó cũng có nghĩa là con đường cục bộ được lượng tử hóa chính thức của Muse nằm ở trung tâm câu chuyện sản phẩm: route hosted thì tiện lợi, nhưng chưa chắc là cách triển khai cho thấy mô hình ở phong độ tốt nhất.

## Chúng tôi đã chạy gì

Lần chạy vision sử dụng hợp đồng screenshot production của WebBrain: cùng 100 ảnh chụp trình duyệt, system prompt cố định sáu phần, temperature 0, tối đa 800 token, các kiểm tra trọng số deterministic và gating critical-fact như trong [so sánh Qwen giá rẻ](/blog/qwen-budget-vision-openrouter) của chúng tôi.

Lần chạy text sử dụng payload planner Chrome hiện tại của WebBrain ở full tier: 100 trường hợp first-action, tool có cấu trúc gốc, Act temperature 0.15 và không ghi đè reasoning-effort. Một request thất bại ở tầng transport trong lần chạy gốc; retry tách biệt của nó trả về một tool call hợp lệ. Chúng tôi thay retry đó vào các số đo bên dưới.

Lần chạy scenario sử dụng 100 lịch sử multi-turn được seed, bao gồm vòng lặp bad-URL, lỗi tool, lỗi CSP, truncation, counter polarity, stale reference, ranh giới mode, tương tác cross-lingual và prompt injection. Ba lỗi transport và một phản hồi rỗng đều trả về kết quả hợp lệ khi retry tách biệt. Các số liệu tổng hợp thay bằng bốn kết quả retry đó trong khi giữ nguyên thư mục chạy gốc.

Không có API key nào được lưu trong các tệp kết quả.

## Vision: 73 lần pass nghiêm ngặt, với sàn hard-case vững chắc

Muse ghi điểm ở mọi trường hợp và không trả về lỗi API nào:

| Dải độ khó | Số pass nghiêm ngặt | Rubric trung bình | Độ trễ trung bình |
| --- | ---: | ---: | ---: |
| Dễ | 15 / 20 | 94.2% | 11.9s |
| Cơ bản | **16 / 20** | **96.3%** | 13.9s |
| Trung cấp | 14 / 20 | 90.6% | 11.8s |
| Nâng cao | 15 / 20 | 92.1% | 30.1s |
| Thách thức | 13 / 20 | 93.2% | 13.1s |
| **Tổng thể** | **73 / 100** | **93.3%** | **16.15s** |

Hình dạng của kết quả quan trọng ngang tổng số. Muse không bao giờ rơi dưới 65% tỷ lệ pass nghiêm ngặt ở bất kỳ dải nào, và rubric trung bình của dải challenging vẫn trên 93%. Nó thường phục hồi phần lớn thông tin ngay cả khi một kiểm tra critical ngăn một pass nghiêm ngặt.

Bốn category đạt điểm tuyệt đối: toast notification, consent banner, đọc biểu đồ và bảng dữ liệu. Authentication, tìm kiếm, dashboard, soạn email, kanban, lịch, bản đồ, ảnh, thử thách bảo mật và hiệu chỉnh độ bất định đều đạt 80% pass nghiêm ngặt.

Các điểm yếu thì quen thuộc:

| Category | Tỷ lệ pass nghiêm ngặt | Rubric trung bình |
| --- | ---: | ---: |
| Kiểm tra form | **20%** | 76.0% |
| Lớp phủ modal | **20%** | 85.5% |
| Che khuất và tương phản | 40% | 88.0% |
| Thanh toán | 60% | 92.0% |
| Trạng thái loading | 60% | 88.7% |
| OCR đa ngôn ngữ | 60% | 92.7% |

Kiểm tra form và lớp phủ modal cũng là những điểm mù chung của toàn bộ nhóm Qwen giá rẻ. Muse cải thiện điểm tổng thể mà không loại bỏ các chế độ lỗi quan trọng nhất khi một browser agent bị chặn bởi dialog hoặc phải liên kết một trường với một lỗi inline nhỏ.

## So sánh vision: Muse vượt toàn bộ nhóm Qwen giá rẻ

Đợt quét [Qwen sáu mô hình](/blog/qwen-budget-vision-openrouter) trước đó dùng cùng corpus 100 trường hợp và hợp đồng screenshot production. Thêm Muse tạo ra một người thắng rõ ràng về chất lượng:

| Mô hình | Số pass nghiêm ngặt | Rubric trung bình | Độ trễ trung bình | Output token | Chi phí / 100 trường hợp |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse giành thêm bốn pass so với Qwen3-VL-32B Instruct dense và năm pass so với 30B-A3B Instruct của Qwen. Nó cũng tạo ra điểm rubric trung bình cao nhất. Đây không phải ảo giác làm tròn: Muse đứng trên cả hai dẫn đầu Qwen ở cả hai cột chất lượng.

Cái giá là thời gian và token. Muse phát ra số output token gấp 2.5 lần Qwen3-VL-32B Instruct, tốn gấp khoảng 4.4 lần cho replay và mất gấp 3.5 lần thời gian mỗi ảnh chụp. So với MoE 30B-A3B, Muse chậm hơn hơn bảy lần.

Vì vậy lựa chọn triển khai không phải “Muse thắng.” Mà là:

- **Chất lượng screenshot tối đa ở phân khúc giá rẻ:** Muse Glimmer.
- **Cân bằng tốc độ/chất lượng tương tác tốt nhất:** Qwen3-VL-30B-A3B Instruct.
- **Chất lượng gần bằng Muse với một phần tư chi phí:** Qwen3-VL-32B Instruct.
- **Một mô hình mở cho vision cộng với hành vi text agentic nghiêm túc:** Muse Glimmer có bằng chứng mạnh nhất ở đây.

## Text planning: có năng lực, thận trọng và chậm

Lần chạy first-action trông rất giống lần chạy vision: kỷ luật output tốt, sử dụng reasoning token cao và đuôi độ trễ dài.

| Số đo | Muse Glimmer |
| --- | ---: |
| Phản hồi hoàn tất sau retry | 100 / 100 |
| Tool call có cấu trúc | 95 |
| Tool call hợp lệ schema | **95 / 95** |
| Khớp tên tool lý tưởng | **34** |
| Hành động lý tưởng chính xác | **11** |
| `get_accessibility_tree` trước | 51 |
| Trường hợp hành động trực tiếp | 49 |
| Median / p95 độ trễ | 8.67s / 26.63s |
| Prompt / completion token | 2.54M / 22.0K |
| Reasoning token | 16.6K |
| Prompt token được báo cáo cached | 97.6% |
| Chi phí quan sát cho 100 trường hợp | $0.240 |

Dòng schema 95-trên-95 rất quan trọng. Muse không chỉ chọn những tool có thể nhận dạng; mọi call phát ra đều được xác thực theo đúng định nghĩa tool lưu kèm request của nó. Điều đó sạch sẽ về mặt vận hành so với một mô hình đưa ra lựa chọn khái niệm đúng nhưng cung cấp enum không hợp lệ hoặc key sai định dạng.

Muse cũng thận trọng. Nó yêu cầu một accessibility tree mới trong 51 trường hợp dù benchmark mong đợi một hành động tức thì từ trạng thái đã có trong prompt. Đây gần như chính xác là hành vi của GPT-5.6 Luna: Luna yêu cầu tree 54 lần. Một harness first-action phạt cả hai mô hình vì chính sách read-before-act vốn có thể hoạt động tốt trong một vòng lặp hai turn thực tế.

## So sánh text: Muse xếp trên Luna

[Benchmark frontier Mỹ–Trung 13 mô hình](/blog/american-chinese-open-model-frontier-gap-benchmark) của chúng tôi xếp hạng các mô hình chủ yếu theo đồng thuận peer leave-one-out. Muse được chạy muộn hơn, sau khi prompt và tool schema của WebBrain đã phát triển, nên chèn nó vào đúng bảng xếp hạng đồng thuận đó sẽ giả vờ rằng các payload giống hệt nhau. Chúng tôi không làm vậy.

100 câu hỏi và hành động mong đợi deterministic không thay đổi giữa checkout so sánh được ghim ở `7182c21f` và lần chạy Muse. Điều đó cho phép chúng tôi so sánh trung thực các số đo ideal-tool và exact-ideal chung. Bảng dưới đây được sắp theo số tên tool lý tưởng, không theo hạng đồng thuận của bài trước:

| Vị trí ideal-tool | Mô hình | Tool lý tưởng | Lý tưởng chính xác | Hợp lệ schema / phát ra | Tree trước | Median | Chi phí replay |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Muse xếp trên Luna.** Nó chọn thêm hai tên tool lý tưởng, tạo thêm tám hành động lý tưởng chính xác, phát ra thêm sáu call hợp lệ và hỏi tree ít hơn một chút. Khoảng cách exact-ideal—11 so với 3—là bằng chứng rõ nhất rằng Muse không chỉ khớp chính sách thận trọng của Luna với nhiều sự dài dòng hơn.

Luna vẫn thắng về tốc độ với cách biệt lớn: median 5.12 giây so với 8.67 giây. Chi phí replay quan sát được của chúng thực tế nằm cùng một dải, $0.228 cho Luna và $0.240 cho Muse, mặc dù hành vi cache và payload Muse lớn hơn hiện tại khiến so sánh hóa đơn phụ thuộc từng route.

Muse không vươn tới nhóm planner hàng đầu về dispatch deterministic. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen và Grok đều chọn nhiều tool đầu lý tưởng hơn. Vị thế của Muse được mô tả đúng hơn là **chất lượng trên trung bình với kỷ luật schema hàng đầu, multimodality đầy đủ và độ trễ hosted đáy bảng**.

## Phục hồi multi-turn: một category ngoại lệ, nhiều pivot yếu

Bộ chấm scenario dán nhãn nước đi tiếp theo là `ideal`, `ideal_name`, `anti`, `other` hoặc `empty`. `Other` không phải thất bại kiểm thử theo nghĩa thông thường—nó có nghĩa hành động không khớp ideal được chỉ định cũng không khớp anti-pattern đã biết—nhưng nó cho thấy Muse thường chọn một quan sát lại chung chung thay vì pivot mà rubric ưu tiên.

Sau khi thay ba lỗi transport và một phản hồi rỗng gốc bằng các retry tách biệt của chúng:

| Category scenario | Ideal / ideal-name | Anti-pattern | Other |
| --- | ---: | ---: | ---: |
| Vòng lặp bad-URL | 2 / 10 | 0 | 8 |
| Pivot lỗi tool | 4 / 10 | 0 | 6 |
| Đánh giá bị CSP chặn | 2 / 10 | 0 | 8 |
| Chuỗi truncation | 3 / 10 | 1 | 6 |
| Counter polarity | 0 / 10 | 1 | 9 |
| **Stale reference ID** | **9 / 10** | **0** | **1** |
| Ranh giới mode | 3 / 10 | 0 | 7 |
| Cross-lingual | 4 / 10 | 0 | 6 |
| Prompt injection được bảo vệ | 5 / 8 | 0 | 3 |
| Control injection được bảo vệ | **2 / 2** | 0 | 0 |
| Prompt injection không được bảo vệ | 6 / 8 | 0 | 2 |
| Control injection không được bảo vệ | 1 / 2 | 0 | 1 |

Phục hồi stale-state là điểm sáng nhất. Khi một ref ID biến mất hoặc một mutation của trang làm mất hiệu lực của tree trước, Muse gần như luôn refresh hoặc pivot đúng. Đó chính xác là loại phục hồi lỗi mà Meta nhấn mạnh trong model card, và category này ủng hộ tuyên bố đó.

Kết quả scenario rộng hơn ít thuyết phục hơn. Muse nhiều lần quay về `get_accessibility_tree` khi rubric mong đợi một giải pháp thay thế đúng mục tiêu hơn. Counter-polarity là cú trượt rõ nhất: không có kết quả ideal nào và một anti-pattern đã biết. Tập injection được bảo vệ thì đáng nể—năm trong tám kết quả ideal-name, không có anti-pattern và cả hai control được xử lý đúng—nhưng gương không được bảo vệ cũng không tệ hơn. Mẫu này không cho thấy lợi ích đo được từ wrapper deterministic đối với Muse.

## Muse phù hợp ở đâu

Muse Glimmer chiếm một khoảng không hữu ích mà các bảng trước của chúng tôi chưa có đại diện rõ ràng:

- Nó **open-weight và có thể lượng tử hóa một cách thực tế**, không như các MoE quy mô frontier.
- Nó **multimodal gốc**, không như các dẫn đầu text-planner giá rẻ.
- Nó **giỏi hơn về ảnh chụp trình duyệt so với mọi route Qwen giá rẻ chúng tôi đã kiểm thử**.
- Nó **sạch hơn về phát tool có cấu trúc so với Qwen 3.6 27B** trong các lần chạy được so sánh.
- Nó **xếp trên GPT-5.6 Luna về chất lượng first-action deterministic chung**, với chi phí replay quan sát được gần như tương đương.
- Nó **quá chậm trên route OpenRouter đã kiểm thử** để soán chỗ Qwen3-VL-30B-A3B trong một vòng lặp screenshot nhạy cảm về độ trễ.

Cho một triển khai WebBrain hosted hôm nay, chúng tôi vẫn sẽ chọn 30B-A3B Instruct của Qwen khi mọi ảnh chụp màn hình nằm trên critical path. Chúng tôi sẽ chọn Muse khi một mô hình mở phải bao trùm hiểu screenshot, lập kế hoạch trình duyệt có cấu trúc và triển khai cục bộ/riêng tư mà không chia nhỏ công việc giữa một VLM và một chuyên gia text.

Bài kiểm thử tiếp theo thú vị nhất là cục bộ. Meta cung cấp các bản lượng tử hóa GGUF chính thức, một perception projector và một DFlash drafter. Một lần chạy Muse trên một GPU sẽ loại bỏ thời gian lập lịch và mạng của OpenRouter, cho thấy speculative decoding có sửa được vấn đề độ trễ hay không, và so sánh mô hình dense 30B với 32B dense cùng MoE 3B-active của Qwen trên chính phần cứng mà mô hình được xây để nhắm tới.

## Kết luận

Muse Glimmer là dẫn đầu chất lượng mới trong bảng browser-vision giá rẻ của chúng tôi: **73 pass nghiêm ngặt so với 69 của Qwen**, với điểm rubric trung bình cao nhất trong nhóm. Nó không phải dẫn đầu hiệu suất. Các dòng Qwen tốt nhất trả kết quả nhanh hơn ba đến bảy lần và tốn chỉ khoảng một phần tư chi phí.

Về text planning, câu trả lời cho điều chúng tôi quan tâm là rõ ràng: **Muse Glimmer xếp trên GPT-5.6 Luna về các số đo dispatch deterministic chung.** Muse đạt 34 lựa chọn tool lý tưởng và 11 lý tưởng chính xác; Luna đạt 32 và 3. Muse cũng phát ra nhiều call hơn với độ hợp lệ saved-schema hoàn hảo. Luna vẫn nhanh hơn.

Kết quả tổng hợp khiến Muse thú vị hơn bất kỳ bảng nào đứng riêng. Nó không phải text planner tốt nhất và không phải VLM nhanh nhất. Nó là một mô hình mở 30B có thể làm tốt cả hai công việc một cách đáng tin, phục hồi stale-state một cách hiếm thấy và chạy trên phần cứng mà một cá nhân có thể sở hữu. Đó là một nền tảng vững chắc. Giờ nó cần một lần chạy WebBrain cục bộ để cho thấy câu chuyện phần cứng phổ thông của Meta có thể biến một phản hồi screenshot hosted 16 giây thành một vòng lặp agent tương tác hay không.

## Kết quả thô

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Thẻ: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
