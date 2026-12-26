---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: MoE lập trình agent mở của NVIDIA cuối cùng đã có các bản quant GGUF
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA đã phát hành Nemotron-Labs Cascade-3 30B-A3B vào ngày 18 tháng 12 năm 2026: một mô hình MoE lai Mamba 30B với 3B tham số kích hoạt, được hậu huấn luyện cho lập trình agent bằng Cascade RL và nay đã có các bản quant GGUF từ ~16,7 GiB. SWE-bench Verified đạt 75,7 và Terminal-Bench 2.1 đạt 85,3, hiện tất cả đều do hãng công bố.
excerpt: >
  Cascade-3 là mô hình lập trình agent mở thế hệ thứ ba của NVIDIA: một kiến trúc lai Nemotron-H 31,6B (23 lớp Mamba, 23 lớp MoE, 6 lớp chú ý) với 3B tham số kích hoạt, được huấn luyện trên gần 1 triệu môi trường lập trình và terminal. Nó bắt kịp Qwen4-35B-A3B trên Terminal-Bench 2.1 chỉ với 3B tham số kích hoạt, đạt 75,7 trên SWE-bench Verified, và 97 kho lượng tử hóa đồng nghĩa nó cuối cùng đã chạy được cục bộ — Q4_K_M ở mức ~24,7 GB vừa với card 32 GB hoặc cấu hình 2x16 GB.
titleTag: >
  Phân tích kiến trúc Nemotron-Labs Cascade-3 30B-A3B - Blog WebBrain
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: MoE lập trình agent mở của NVIDIA
ogDescription: >
  Kiến trúc, huấn luyện Cascade RL, benchmark của hãng, kích thước quant GGUF và độ tương thích phần cứng cục bộ cho mô hình lập trình lai Nemotron-H 30B-A3B của NVIDIA.
twitterTitle: >
  Cascade-3 30B-A3B: MoE lập trình agent, nay đã có quant GGUF
twitterDescription: >
  MoE lai Mamba 31,6B của NVIDIA với 3B tham số kích hoạt: SWE-bench Verified 75,7, Terminal-Bench 2.1 85,3 (hãng công bố). 97 kho quant, Q4_K_M ~24,7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA đã phát hành [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) trên Hugging Face vào ngày 18 tháng 12 năm 2026, và đây chính là mô hình lập trình agent mà chúng tôi từng đánh dấu trong đợt quét ngày 21 tháng 12 nhưng buộc phải bỏ qua: khi đó nó chưa có bản lượng tử hóa GGUF. Tuần này điều đó đã thay đổi — mô hình hiện có tới 97 kho lượng tử hóa, từ Q2_K khoảng ~16,7 GiB cho đến Q8_0, và các bản dựng llama.cpp gần đây đã mang theo hỗ trợ MoE `nemotron_h` cần thiết để chạy nó. Đối với một mô hình lập trình có 3B tham số kích hoạt dưới giấy phép mở, đây là ứng viên suy luận cục bộ xứng đáng được phân tích riêng.

## Cascade-3 thực sự là gì

[Thẻ mô hình](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) mô tả đây là mô hình Mixture-of-Experts mở cỡ 30B với khoảng 3B tham số kích hoạt, được hậu huấn luyện từ [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — cùng nền tảng với Nemotron-Cascade 2. Công thức hậu huấn luyện là Cascade RL kết hợp chưng cất theo chính sách đa miền (MOPD), áp dụng trên gần 1 triệu môi trường và tác vụ trải dài từ kỹ thuật phần mềm, thao tác terminal, lập trình front-end, an ninh mạng đến sáng tạo 3D. Giấy phép sử dụng là [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — khá thoáng, nhưng không phải Apache/MIT; hãy coi nó là "trọng số mở theo điều khoản của NVIDIA", cùng nhóm với mô hình Nemotron 3.5 Decision mà chúng tôi đã đưa tin trước đó.

## Kiến trúc: MoE lai Mamba

Chuỗi kiến trúc là `NemotronHForCausalLM` (`nemotron_h`), và các thông số trong thẻ mô hình được công bố chi tiết bất thường:

| Thuộc tính | Giá trị |
| --- | --- |
| Tổng số tham số | 31.577.937.344 (~31.6B) |
| Tham số kích hoạt | ~3B (ký hiệu A3B) |
| Số lớp | 52: 23 Mamba, 23 MoE, 6 attention |
| Kích thước ẩn | 2.688 |
| Chuyên gia được định tuyến | 128, chọn 6 mỗi token; 1 chuyên gia dùng chung |
| Attention head / KV head | 32 / 2 (GQA) |
| Bộ từ vựng | 131.072 |
| Giới hạn ngữ cảnh cấu hình | 1.048.576 token |

Có hai chi tiết cấu trúc quan trọng khi dùng cục bộ. Thứ nhất, cách phối trộn lớp — 23 lớp Mamba-2, 23 lớp MoE và chỉ 6 lớp chú ý — là mô thức lai Nemotron-H: ngữ cảnh dài vẫn giữ được chi phí thấp vì phần lớn các lớp không mang KV cache, và 6 lớp chú ý chỉ dùng vỏn vẹn 2 KV head. Thứ hai, với 128 chuyên gia được định tuyến và 6 chuyên gia kích hoạt trên mỗi token cộng thêm một chuyên gia dùng chung, chi phí tính toán mỗi token giữ ở ngưỡng A3B dù tổng trọng số là 31,6B — bạn đánh đổi bằng bộ nhớ, chứ không phải FLOP.

Chat template là ChatML với chế độ suy luận bật mặc định (`enable_thinking=True`) cùng một chế độ chỉ dẫn mở đầu lượt trợ lý bằng khối suy luận rỗng; với hội thoại nhiều lượt, nó giữ lại phần suy luận trước đó trừ khi bạn truyền `truncate_history_thinking=True`. Các lệnh gọi công cụ dùng định dạng XML của Qwen3-Coder, nên `--tool-call-parser qwen3_coder` của vLLM và bộ phân tích suy luận đi kèm `nano_v3` đều xử lý trọn vẹn cả hai.

## Benchmark: rất mạnh, nhưng tất cả đều do hãng công bố

Bảng điểm tiêu biểu trên thẻ mô hình, chạy trong bộ kiểm thử mini-swe-agent (temperature 1.0, top_p 0.95):

| Benchmark | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

Đọc một cách thẳng thắn: Cascade-3 ngang ngửa hoặc vượt Qwen4-35B-A3B ở phần lớn các hàng tác vụ agent (85,3 so với 85,7 trên Terminal-Bench 2.1 là hòa, NL2Repo và CyberGym thắng rõ rệt, DeepSWE và HLE thua) trong khi chỉ kích hoạt 3B tham số. BrowseComp 70,5 và Tau3 72,9 là hai hàng mà người xây dựng agent trình duyệt nên chú ý nhất — đó là các benchmark sử dụng web và công cụ tổng quát, không chỉ riêng lập trình.

**Hiện chưa có phép đo độc lập nào.** Toàn bộ điểm số trên đều xuất phát từ hệ thống kiểm thử nội bộ của NVIDIA, và [bài phân tích của Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) xác nhận Artificial Analysis cũng chưa niêm yết điểm nào. Báo cáo kỹ thuật vẫn đang chờ công bố, vì vậy hãy coi bảng này là tuyên bố của nhà phát triển cho tới khi có người chạy lại — đó chính xác là thứ chúng tôi sẽ đo lại trên bộ kiểm thử riêng của WebBrain trước khi tin tưởng dùng nó làm bộ lập kế hoạch.

## Lượng tử hóa: 97 kho lưu trữ, và kích thước vừa với card 32 GB

Lý do loại bỏ từ đợt quét trước — không có GGUF — đã biến mất. [Cây mô hình](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) liệt kê 97 bản lượng tử hóa; hai bản được dùng nhiều nhất là của [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) và [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Kích thước tiêu biểu (bartowski, GB thập phân):

| Bản quant | Kích thước |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

Lưu ý mức sàn: ngay cả IQ2_XXS cũng khoảng ~18 GB vì tổng số 31,6B tham số là con số thật — đây là mô hình nặng về bộ nhớ nhưng nhẹ về tính toán. Trên phần cứng tham chiếu của chúng tôi, điều đó có nghĩa là:

- **RTX 5060 Ti / 4060 Ti 16 GB (một card):** không có bản nào nằm gọn hoàn toàn trên card; Q2_K/Q3_K_S ở mức ~16,7–18,2 GiB cần đẩy một phần tensor chuyên gia sang CPU. Với 3B tham số kích hoạt, suy luận MoE có offload thực sự khả thi — các chuyên gia chiếm phần lớn trọng số còn luồng nóng lại nhỏ.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24,7 GB) nằm vừa vặn kèm không gian cho ngữ cảnh. Đây là ngôi nhà một card tự nhiên nhất.
- **Cấu hình 2× 16 GB (tổng 32 GB):** Q4_K_M chia đều gọn gàng qua cả hai card.

**OpenRouter:** chưa được niêm yết — đã kiểm tra [models API](https://openrouter.ai/api/v1/models) ngày 23 tháng 12 năm 2026; chưa có mục Cascade-3 nào, nên chạy cục bộ hoặc tự host vLLM là con đường duy nhất.

Với llama.cpp, bạn cần bản dựng biết xử lý `nemotron_h` MoE — các kho quant đã được kiểm thử trên các bản dựng từ giữa tháng 12 năm 2026 (ví dụ kho của Jpluethe dẫn llama.cpp `59b7165`; các bản dựng đóng gói cũ hơn trong ứng dụng như LM Studio hay Ollama có thể chưa có). Hỗ trợ vLLM có chính thức từ `vllm>=0.25.1` đi kèm plugin phân tích suy luận `nano_v3`.

## Bối cảnh WebBrain

Cascade-3 nhắm thẳng vào phân khúc agent lập trình và agent terminal, nhưng hai hàng BrowseComp/Tau3 biến nó thành một **ứng viên bộ lập kế hoạch tổng quát** đáng cân nhắc: được huấn luyện gọi công cụ agent, có chế độ suy luận/chỉ dẫn, và đường giải mã kích hoạt 3B giúp giữ độ trễ ổn thỏa trên phần cứng phổ thông. Thiết kế lai Mamba là canh bạc thú vị — nếu tuyên bố của NVIDIA rằng các lớp này mở rộng tới ngữ cảnh 1M thành hiện thực trong thực tế, một bộ lập kế hoạch cục bộ có thể mang theo lịch sử duyệt web dài mà không đụng bức tường KV-cache vốn chặn đứng các mô hình đặc 30B.

Các điểm cần dè chừng vẫn giống hệt mọi bản phát hành mở gần đây của NVIDIA: OpenMDW-1.1 không phải giấy phép thoáng tiêu chuẩn, mọi benchmark đều do hãng tự báo cáo, và cộng đồng kiểm chứng độc lập chưa theo kịp. Hãy chờ báo cáo kỹ thuật và các đợt chạy lại SWE-bench từ bên thứ ba; nếu một bộ kiểm thử độc lập tái lập được kết quả gần mức 75,7 trên SWE-bench Verified với 3B tham số kích hoạt, đây sẽ trở thành mô hình lập trình agent cục bộ mặc định. Còn hiện tại, trạng thái của nó là "tuyên bố mạnh mẽ từ hãng, cuối cùng đã chạy được cục bộ" — đáng tải bản quant về thử trên card 32 GB, nhưng chưa nên di chuyển bộ lập kế hoạch sang ngay.

**Liên kết:** [Thẻ mô hình](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [Blog nghiên cứu NVIDIA](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Phân tích của Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)