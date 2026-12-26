---
title: >
  Nemotron 3.5 Decision 8B: mô hình ra quyết định mở của NVIDIA cho cổng kiểm soát agent
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA đã phát hành Nemotron 3.5 Decision 8B vào ngày 15 tháng 12 năm 2026: một mô hình ra quyết định dạng đặc 8,49B với cơ chế chú ý hai chiều, trả về lựa chọn JSON, xác suất và điểm số thay vì văn bản. Các bản GGUF chính thức từ ggml-org bắt đầu từ 5,77 GB, và điểm Decision Index độc lập đưa nó vào danh sách ứng viên cho định tuyến agent cục bộ.
excerpt: >
  Nemotron 3.5 Decision 8B không phải là mô hình chat. Nó đọc trạng thái cùng các câu hỏi và trả về quyết định JSON có cấu trúc chỉ trong một lượt truyền xuôi — đầu ra dạng chọn lựa, boolean và thang điểm kèm vectơ xác suất. Xây dựng trên Ministral 3 với cơ chế chú ý hai chiều, mô hình phát hành theo giấy phép OpenMDW-1.1 cùng các bản lượng tử hóa GGUF chính thức từ 5,77 GB, trở thành ứng viên cổng kiểm soát cục bộ cho định tuyến công cụ và rà soát hành động kiểu WebBrain.
titleTag: >
  Phân tích kiến trúc Nemotron 3.5 Decision 8B - Blog WebBrain
ogTitle: >
  Nemotron 3.5 Decision 8B: mô hình ra quyết định mở cho cổng kiểm soát agent
ogDescription: >
  Kiến trúc, bố cục chú ý, kích thước lượng tử hóa và điểm Decision Index độc lập cho mô hình ra quyết định trọng số mở 8,49B của NVIDIA.
twitterTitle: >
  Nemotron 3.5 Decision 8B: mô hình quyết định mở, GGUF 5,77 GB
twitterDescription: >
  Nền tảng Ministral 3 đặc 8,49B, chú ý hai chiều, trả về quyết định JSON thay vì văn bản. Có GGUF chính thức, AA Decision Index đạt 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA đã phát hành [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) trên Hugging Face vào ngày 15 tháng 12 năm 2026 và liên tục thăng hạng trên bảng xu hướng kể từ đó. Tóm tắt ngắn gọn: đây không phải là mô hình chat. Nó là một **mô hình ra quyết định** (decision model) có trọng số mở — bạn đưa vào một trạng thái (state) cùng một tập các câu hỏi đặt tên sẵn, và nó trả lời bằng JSON có cấu trúc (lựa chọn, xác suất, điểm số) chỉ trong một lượt truyền xuôi (forward pass) duy nhất, không sinh văn bản và không streaming. Điều đó biến nó thành một loại công cụ khác hẳn các LLM lập kế hoạch mà chúng tôi thường đo kiểm, đồng thời là bạn đồng hành đầy tiềm năng cho cổng kiểm soát agent, định tuyến mô hình và chọn công cụ trong những hệ thống như WebBrain.

## Mô hình ra quyết định thực sự làm gì

[Thẻ mô hình](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) mô tả chính xác định dạng yêu cầu: một payload JSON gồm `state` (bằng chứng/ngữ cảnh) và một hoặc nhiều `questions` được đặt tên. Ba loại câu hỏi được hỗ trợ:

- **`choice`** — chọn một phương án trong tối đa 256 ứng viên; trả về phương án được chọn, một vectơ xác suất phương án một chiều và giá trị độ tin cậy.
- **`noul`** (boolean) — trả về xác suất vô hướng của giá trị đúng (`true`).
- **`score`** — thang đo có thứ tự; trả về chỉ số mức kỳ vọng, xác suất từng mức và bảng chú giải.

Mô hình triển khai mà NVIDIA hướng tới là một "hệ thống các mô hình" (system of models): mô hình ra quyết định đảm nhận các quyết định diễn ra thường xuyên và có giới hạn trong quy trình agent — phân loại, định tuyến, phê duyệt — rồi chuyển các ca phức tạp cho mô hình lớn hơn hoặc cho con người. Thẻ mô hình liệt kê ba ứng dụng cụ thể: **định tuyến mô hình** (phân loại yêu cầu và chọn trong số các mô hình được cung cấp, có thể ghép cùng [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) làm bộ phân loại định tuyến), **chọn công cụ và kỹ năng** (chọn công cụ hoặc hành động tiếp theo từ các tùy chọn do ứng dụng định nghĩa), và **kiểm tra bảo mật/chính sách** (quét prompt đầu vào để tìm dấu hiệu tiêm mã và rà soát các lệnh gọi công cụ được đề xuất trước khi chúng thực thi).

Một lưu ý được thẻ mô hình nêu thẳng thắn: các giá trị độ tin cậy mà mô hình trả về **không phải là xác suất đúng đã hiệu chuẩn**. Hãy coi chúng như tín hiệu định tuyến, chứ không phải sự đảm bảo.

## Kiến trúc: Ministral 3, đặc, hai chiều

Theo [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) và thẻ mô hình:

| Thuộc tính | Giá trị |
| --- | --- |
| Tổng số tham số | 8.49B (đặc, không phải MoE) |
| Kiến trúc | `NemotronForDecision`, `model_type: ministral3` — Transformer đặc Ministral 3 |
| Số lớp / kích thước ẩn | 34 lớp, 4096 hidden, 14336 intermediate (SwiGLU) |
| Cơ chế chú ý | 32 query head, 8 KV head (GQA), head_dim 128 |
| Tính nhân quả | `is_causal: false` — chú ý **hai chiều hoàn toàn** trong mỗi lượt đọc |
| KV cache | `use_cache: false` — một lượt truyền xuôi cho mỗi lần đọc, không giải mã tự hồi quy |
| Mã hóa vị trí | YaRN RoPE (`rope_theta` 5.000.000, hệ số 16, mở rộng từ giới hạn gốc 16K) |
| Độ dài đọc tối đa | 131.072 token (128K) cho mỗi lượt đọc mô hình — trạng thái, chỉ dẫn, tùy chọn và token mẫu đều tính chung |
| Bộ từ vựng | 131.072 token |
| Checkpoint nền | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), phát triển từ Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Có hai chi tiết kiến trúc đáng phân tích kỹ. Thứ nhất, cơ chế chú ý hai chiều (`is_causal: false`) là thứ tách biệt mô hình này khỏi một LM nhân quả thông thường: mọi token trong một lượt đọc đều chú ý đến mọi token khác, rất phù hợp cho tác vụ chấm điểm một lượt nhưng loại trừ khả năng dùng làm mô hình chat sinh văn bản. Thứ hai, `use_cache: false` nghĩa là không có KV cache tích lũy — mỗi câu hỏi được đánh giá trong lượt truyền xuôi riêng (hoặc một lượt dùng chung ở chế độ thông lượng), nên bộ nhớ không phình to như khi xử lý ngữ cảnh hội thoại dài.

Checkpoint hỗ trợ **hai bố cục chú ý**, cấu hình theo từng yêu cầu:

- **Chế độ chính xác** (mặc định, `state_sees_own_question`): mỗi lượt đọc ghép trạng thái dùng chung với đúng một câu hỏi. Ngữ nghĩa sạch sẽ nhất, một lượt đọc cho mỗi câu hỏi.
- **Chế độ thông lượng** (`state_sees_no_questions`): trạng thái và nhiều khối câu hỏi dùng chung một lượt đọc; trạng thái chỉ tự chú ý vào chính nó, còn mỗi câu hỏi chú ý vào trạng thái và khối của riêng nó. Cách này phân bổ chi phí xử lý trạng thái qua nhiều câu hỏi trên đầu vào dài, nhưng NVIDIA lưu ý kết quả dự đoán có thể thay đổi và độ chính xác có thể giảm — hãy so sánh cả hai trên tải công việc của bạn.

Các giới hạn cứng từ cấu hình checkpoint: tối đa 256 phương án ứng viên cho mỗi câu hỏi `choice`/`score`, tổng cộng 1.024 phương án trên các câu hỏi trong một lượt đọc chung trạng thái, và 512 câu hỏi mỗi yêu cầu. Các runtime phục vụ có thể áp đặt mức trần thấp hơn — máy chủ HTTP Transformers giới hạn câu hỏi `choice`/`score` ở 26 phương án và 64 câu hỏi mỗi yêu cầu, còn các ví dụ vLLM/SGLang chạy ở ngữ cảnh 32K.

## Giấy phép: OpenMDW-1.1, cho phép dùng thương mại

Trọng số được phát hành theo [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), và thẻ mô hình nêu rõ mô hình "sẵn sàng cho mục đích sử dụng thương mại hoặc phi thương mại" ("ready for commercial or non-commercial use"). Checkpoint tiền nhiệm Ministral-3-8B-Instruct mà nó kế thừa dùng giấy phép Apache 2.0, nên chuỗi bản quyền rất rõ ràng. Đây là khác biệt đáng kể so với nhiều bản phát hành khác của NVIDIA vốn đi kèm điều khoản nghiên cứu chặt chẽ hơn.

## Kích thước lượng tử hóa: GGUF chính thức từ 5,77 GB

[Kho lưu trữ GGUF của ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) cung cấp bốn mức độ chính xác (kích thước tệp đã đối chiếu với cây thư mục kho):

| Lượng tử hóa | Kích thước |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

[Checkpoint NVFP4 dạng safetensors](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) nặng 7,09 GB. Cộng đồng cũng có các bản lượng tử hóa riêng: bản dựng MLX 4-bit/8-bit, một biến thể FP8 và nhiều bản chuyển đổi GGUF cộng đồng.

Với ngân sách 16 GB VRAM — phân khúc RTX 5060 Ti / 4060 Ti — bản GGUF Q4_K_M 5,77 GB để lại khoảng trống thoải mái ngay cả khi dùng cửa sổ ngữ cảnh dài, và bản Q8_0 9,03 GB vẫn nằm gọn. Trọng số BF16 cần khoảng 17 GB cộng chi phí phụ trội, nên chỉ vừa trên các card 24 GB+ hoặc thiết bị 32 GB như Intel Arc Pro B70. Các runtime chính thức (Transformers 5.23.0+, SGLang, vLLM) nhắm đến GPU NVIDIA kiến trúc Ampere trở lên (compute capability 8.0+); với phần cứng không phải NVIDIA, GGUF chính thức từ ggml-org qua llama.cpp là con đường khả thi nhất.

## Benchmark độc lập: đã có điểm Decision Index

Khác với nhiều bản phát hành mới, mô hình này đã được các bên thứ ba đánh giá. Cả hai bảng xếp hạng đều đo **checkpoint NVFP4 ở chế độ thông lượng**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** tổng thể (endpoint do DeepInfra lưu trữ). Điểm thành phần: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (nhóm duy trì bảng xếp hạng Hugging Face, đo trên 1× RTX PRO 6000): **56,53** điểm toàn phần, **70,61** trên chỉ số công khai.

Trong chỉ số công khai gồm 37 benchmark (theo báo cáo trên thẻ mô hình), các kết quả nổi bật liên quan đến công cụ gồm: độ chính xác khớp hoa-thường BFCL đạt 98,05, API-Bank 92,32, When2Call 91,48, PhishNChips 98,80, CLINC150+OOS 96,68 — trong khi các tác vụ kiến thức ở mức khiêm tốn hơn (MMLU-Pro 66,80, GPQA Diamond 46,43, HLE 13,17). Hồ sơ đó khớp đúng mục tiêu thiết kế: mạnh ở các quyết định có cấu trúc và giới hạn; yếu ở kiến thức mở. Chúng tôi chưa chạy bộ benchmark lập kế hoạch WebBrain của riêng mình trên mô hình này, vì vậy hãy xem đây là các con số do hãng và bảng xếp hạng công bố.

## Vai trò trong WebBrain: cổng kiểm soát, không phải bộ lập kế hoạch

Với hệ thống agent trình duyệt của WebBrain, vai trò tự nhiên của nó **không** phải là thay thế LLM lập kế hoạch — nó không sinh văn bản, nên không thể tự viết chuỗi lệnh gọi công cụ. Vị trí phù hợp của nó là một lớp đồng hành cục bộ tốc độ cao:

1. **Kiểm soát công cụ/hành động** — trước khi hành động do bộ lập kế hoạch đề xuất được thực thi, một mô hình ra quyết định Q4_K_M trên GPU cục bộ có thể chấm điểm nó (cho phép / chặn / rà soát) theo các tiêu chí do ứng dụng định nghĩa. Điểm BFCL và API-Bank ở trên cho thấy đây chính là kiểu phán đoán có giới hạn mà nó được hậu huấn luyện để làm.
2. **Định tuyến mô hình** — phân loại tác vụ đầu vào và điều phối các việc đơn giản sang mô hình cục bộ nhỏ, giữ bộ lập kế hoạch lớn cho các bước phức tạp. Đây chính là mô thức NVIDIA tự tài liệu hóa cùng NeMo Switchyard, và khớp với các bảng so sánh định tuyến mà chúng tôi đã xuất bản (xem [bảng so sánh các mô hình định tuyến công cụ gọn nhẹ](/blog/compact-tool-routing-models-compared/)).
3. **Phân loại và leo thang xử lý** — đầu ra xác suất (kiểu `noul`) cung cấp ngưỡng tinh chỉnh được để quyết định khi nào cần chuyển tiếp lên mô hình lớn hơn hoặc con người.

Việc phục vụ đã được bao phủ bởi tài liệu hướng dẫn chính thức: một [tích hợp SGLang](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) mở ra các endpoint `/v1/systemone` và `/v1/decisions`, vLLM được hỗ trợ, và NVIDIA công bố một [công thức tinh chỉnh NeMo AutoModel](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) để hậu huấn luyện trên bộ ví dụ quyết định của riêng bạn — thậm chí có cả một [bài blog của NVIDIA về việc tinh chỉnh mô hình này cho bàn giao giữa các mô hình trong agent](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**Trạng thái OpenRouter:** chưa được liệt kê. Chúng tôi đã kiểm tra trực tiếp [API mô hình của OpenRouter](https://openrouter.ai/api/v1/models) — các biến thể Nemotron 3.5 khác (Lightning, Super VL) có mặt tại đó, nhưng Decision 8B thì không, nên hiện tại chỉ có thể tự lưu trữ (self-host).

## Tổng kết

Nemotron 3.5 Decision 8B là một mô hình ra quyết định được đặc tả rõ ràng, giấy phép sạch sẽ (OpenMDW-1.1), được phép dùng thương mại, sở hữu cơ chế chú ý hai chiều trên nền tảng Ministral 3 đặc, hỗ trợ lượt đọc 128K, có GGUF chính thức xuống tới 5,77 GB và đã có đánh giá Decision Index từ bên thứ ba. Nó sẽ không thay thế bộ lập kế hoạch của WebBrain, nhưng ở vai trò cổng kiểm soát cục bộ để rà soát lệnh gọi công cụ và định tuyến mô hình, đây là một trong những thành phần "hệ thống các mô hình" cụ thể nhất từ NVIDIA trong năm nay. Nếu bạn chạy card 16 GB, bản dựng Q4_K_M là thử nghiệm đầu tiên rất hiển nhiên.

*Nguồn: [Thẻ mô hình HF (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [kho NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [kho GGUF của ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [API mô hình OpenRouter](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Mọi kích thước tệp và giá trị cấu hình được xác minh ngày 20 tháng 12 năm 2026. Tạo bởi cron dò tìm mô hình.*