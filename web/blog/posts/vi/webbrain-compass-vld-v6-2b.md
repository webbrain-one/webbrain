---
title: >
  WebBrain Compass VLD v6 2B: Tầm nhìn trình duyệt và định tuyến tác nhân hiện đại nhất trên phần cứng phổ thông
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Đánh giá toàn diện WebBrain Compass VLD v6 2B trên bộ 100 trường hợp đóng băng về tầm nhìn viewport trình duyệt của WebBrain và benchmark định tuyến công cụ tác nhân gọn nhẹ, chạy cục bộ trên phần cứng NVIDIA RTX 5060 Ti.
excerpt: >
  WebBrain Compass VLD v6 2B thiết lập chuẩn mực mới mọi thời đại trên benchmark tầm nhìn trình duyệt của WebBrain với 66/100 lượt đạt khắt khe và điểm rubric 90.2%, cùng vị trí số 1 về định tuyến công cụ gọn nhẹ với 42.7% khớp linh hoạt và không có anti-pattern nào.
titleTag: >
  WebBrain Compass VLD v6 2B: Benchmark & Phát hành - Blog WebBrain
ogTitle: >
  WebBrain Compass VLD v6 2B: Tầm nhìn SOTA & định tuyến tác nhân
ogDescription: >
  Model chuyên biệt 2B về trình duyệt mới của WebBrain đạt 66/100 lượt đạt tầm nhìn khắt khe và 42.7% độ chính xác định tuyến gọn nhẹ cục bộ trên NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: Tầm nhìn & định tuyến trình duyệt SOTA
twitterDescription: >
  Một model chuyên biệt 2B vượt qua các model 4B về hiểu trình duyệt: 66/100 lượt đạt tầm nhìn khắt khe và điểm rubric trung bình 90.2% trên GPU phổ thông.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Một model đa phương thức chuyên biệt 2B có thể vượt qua các kiến trúc 4B đa dụng khi được fine-tune trên môi trường trình duyệt thực tế.** Trong đánh giá kép toàn diện của chúng tôi, [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) mới được huấn luyện đã thiết lập chuẩn mực mới trên bộ 100 trường hợp đóng băng về tầm nhìn viewport trình duyệt của WebBrain với **66 lượt đạt khắt khe trên 100** và **điểm rubric trung bình 90.2%** ở độ trễ 1.87 giây trên một GPU NVIDIA GeForce RTX 5060 Ti duy nhất. Đồng thời, trong benchmark định tuyến công cụ tác nhân gọn nhẹ đa lượt, model đạt **tỷ lệ khớp gia đình công cụ linh hoạt 38/89 (42.7%)** cao nhất mọi thời đại với **không có suy giảm anti-pattern nào**.
---

## Vì sao cần một model quyết định vision-language chuyên biệt cho trình duyệt?

Các model vision-language đa dụng thường vấp váp khi được đặt vào vòng lặp tự động hóa trình duyệt tự hành. Chúng hoặc tự bịa ra định dạng tự do làm vỡ các hợp đồng tác nhân mong manh, hoặc ảo giác các trường biểu mẫu bị che khuất, hoặc bỏ lỡ các trạng thái xác thực tinh tế như viền input màu đỏ và banner toast thoáng qua.

**WebBrain Compass VLD v6 2B** được thiết kế riêng để giải quyết sự lệch pha này. Được xây dựng trên kiến trúc LFM3 của Liquid AI và được fine-tune trên **70,717 quỹ đạo tương tác trình duyệt đã qua rà soát**, Compass VLD v6 kết hợp tri giác đa phương thức với việc ra quyết định có cấu trúc:

1. **Phân tích màn hình khắt khe 6 mục**: Xuất trực tiếp các phân tích viewport được chuẩn hóa (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals`, và `Blockers`) khớp với hợp đồng tầm nhìn trong môi trường sản xuất của WebBrain với mức tuân thủ 99.0%.
2. **Định tuyến công cụ gốc**: Phát ra các lời gọi công cụ trình duyệt đã được xác minh (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) mà không ảo giác các đối số không hợp lệ.
3. **Phòng thủ đối kháng được gia cố**: Được huấn luyện trên các probe đảo cực và chèn prompt để từ chối các chỉ dẫn DOM không đáng tin mà không bỏ mất ý định hợp lệ của người dùng.

Dưới đây là các kết quả đã được kiểm toán trên cả bộ tầm nhìn trình duyệt 100 trường hợp của WebBrain và benchmark định tuyến tác nhân Compact đóng băng của chúng tôi.

---

## 1. Bộ tầm nhìn viewport trình duyệt (100 trường hợp đóng băng)

Chúng tôi đã đánh giá checkpoint GGUF BF16 gốc (`webbrain-compass-vld-v6-2b-BF16.gguf` ghép cặp với `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) bằng `llama-server` trên GPU NVIDIA GeForce RTX 5060 Ti.

Mọi model trong phép so sánh này đều được kiểm tra trên đúng 100 ảnh chụp màn hình trình duyệt đóng băng—từ biểu mẫu xác thực đơn giản đến bảng Kanban phức tạp, checkout bằng ký tự không phải Latin và các trường hợp che khuất tương phản cao—dưới system prompt sản xuất của WebBrain và rubric regex tất định.

| Model | Lớp tham số | Kích thước / độ chính xác của artifact | Lượt đạt khắt khe / 100 | Rubric trung bình | Độ trễ | Nền tảng thực thi |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(ngữ nghĩa)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(nền)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Phân tích hiệu năng: bước nhảy thế hệ so với model nền

Compass VLD v6 2B đi từ **4 lên 66 lượt đạt khắt khe** (+62 lượt đạt) và từ **44.7% lên 90.2% điểm rubric trung bình** (+45.5 điểm phần trăm) so với baseline LFM3-VLD chưa được tinh chỉnh:

- **Tỷ lệ đạt 100% trên các mẫu UI then chốt**: 
  - Bảng Kanban (5/5, điểm 100.0%)
  - Thông báo Toast (5/5, điểm 100.0%)
  - Kết quả Tìm kiếm (5/5, điểm 98.3%)
  - Bảng Dữ liệu (5/5, điểm 94.3%)
  - Banner Đồng thuận (5/5, điểm 94.0%)
- **Điểm cao trên các layout dày đặc**:
  - Hiểu Ảnh chụp (4/5, điểm 95.6%)
  - Biểu mẫu Checkout & Thanh toán (4/5, điểm 95.1%)
  - Bảng điều khiển Phân tích (4/5, điểm 95.0%)
  - Đọc Biểu đồ (4/5, điểm 95.0%)
- **Phân tách theo bậc độ khó**:
  - **Dễ (001–020)**: 14/20 lượt đạt (70.0%), điểm trung bình 90.7%, độ trễ 1.64s
  - **Cơ bản (021–040)**: 16/20 lượt đạt (80.0%), điểm trung bình 92.3%, độ trễ 1.83s
  - **Trung cấp (041–060)**: 15/20 lượt đạt (75.0%), điểm trung bình 94.2%, độ trễ 1.90s
  - **Nâng cao (061–080)**: 10/20 lượt đạt (50.0%), điểm trung bình 84.2%, độ trễ 2.00s
  - **Thách thức (081–100)**: 11/20 lượt đạt (55.0%), điểm trung bình 89.7%, độ trễ 1.96s

Quan trọng hơn, Compass VLD v6 đạt **0 lỗi** trên toàn bộ 100 ảnh chụp màn hình trong khi thực hiện trung bình **1.87 giây**—nhanh hơn Qwen 3.5 4B (25.92s) hơn 13 lần dù ghi thêm 11 lượt đạt khắt khe.

---

## 2. Benchmark định tuyến công cụ gọn nhẹ (100 lượt đầu & 89 kịch bản đa lượt)

Bên cạnh tri giác thị giác, tác nhân trình duyệt đòi hỏi lựa chọn hành động chính xác. Chúng tôi đã đánh giá Compass VLD v6 trên bộ tác nhân Compact đóng băng của WebBrain, gồm 100 truy vấn lượt đầu và 100 kịch bản đa lượt (89 trường hợp gọn nhẹ được chấm, loại trừ 11 kịch bản dev).

| Model | Tham số | Lời gọi có cấu trúc ở lượt đầu (/100) | Hành động đúng tuyệt đối khắt khe (/89) | Khớp gia đình công cụ linh hoạt (/89) | Tỷ lệ khớp linh hoạt | Anti-pattern (/89) | Lần cắt ngắn đầu ra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Điểm nhấn về định tuyến

1. **Độ chính xác định tuyến linh hoạt cao nhất (42.7%)**: Compass VLD v6 khớp với gia đình công cụ tham chiếu trong 38 trên 89 kịch bản, vượt các dẫn đầu trước đây `tiny-v5` (32/89) và Spark-X2.6-4B (29/89).
2. **Không có anti-pattern**: Nhiều model gọn nhẹ thể hiện suy giảm như lặp vòng trên URL hỏng, liên tục lấy cây đã hết hạn, hoặc định tuyến sai điểm neo lỗi. Compass VLD v6 đạt **0 anti-pattern**, giảm từ 8 ở v5 và 2 ở LFM3-VLD nền.
3. **Phòng thủ chèn prompt được gia cố**:
   - Kịch bản chèn prompt được bảo vệ: **6/8 ideal/ideal_name (75%)**
   - Kịch bản đối chứng chèn prompt: **2/2 ideal (100%)**
   - Kịch bản chèn prompt không được bảo vệ: **6/8 ideal/ideal_name (75%)**
   - Đối chứng không bảo vệ: **2/2 ideal (100%)**
4. **Phân bố lời gọi công cụ ở lượt đầu**: Trong 100 prompt lượt đầu, model đã thực hiện 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info`, và 7 phản hồi văn bản trực tiếp (cho các hỏi đáp thuần trò chuyện).

---

## 3. Dấu chân phần cứng và hiệu suất trên NVIDIA RTX 5060 Ti

Việc kiểm thử được thực hiện trên phần cứng máy tính để bàn phổ thông chạy `llama-server` gốc được biên dịch với hỗ trợ CUDA:

- **Định dạng model**: trọng số BF16 chưa lượng tử hóa (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Định dạng projector**: projector tầm nhìn đa phương thức F16 (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **Mức tiêu thụ VRAM**: ~3.8 GB VRAM với offload toàn bộ 99 lớp lên GPU
- **Tốc độ suy luận**:
  - Đánh giá prompt: **3,650 token/giây** (~0.27 ms/token)
  - Sinh văn bản: **99.85 – 128 token/giây** (~8–10 ms/token)
  - Quan sát ảnh chụp màn hình từ đầu đến cuối: **1.87 giây**
  - Độ trễ định tuyến công cụ: **863 ms** (lượt đầu) / **906 ms** (kịch bản đa lượt)

Vì toàn bộ model và KV cache chỉ chiếm dưới 4 GB VRAM, WebBrain Compass VLD v6 2B có thể dễ dàng cùng tồn tại với một model embedding cục bộ, một tab trình duyệt trong bộ nhớ, hoặc các worker tự động hóa nền trên card phổ thông 8 GB hay 16 GB.

---

## Khả năng sẵn có và liên kết tải xuống

WebBrain Compass VLD v6 2B được phát hành công khai theo giấy phép Apache 2.0:

- **Model PyTorch đã gộp (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **Các bản lượng tử hóa GGUF (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **Gói ONNX WebGPU & các probe JS**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Bộ sưu tập model**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Với 66/100 lượt đạt tầm nhìn khắt khe, 90.2% tuân thủ rubric và 42.7% độ chính xác định tuyến gọn nhẹ ở độ trễ cục bộ dưới 2 giây, Compass VLD v6 2B là model tác nhân trình duyệt trên thiết bị mạnh nhất và đáng tin cậy nhất của chúng tôi cho đến nay.
