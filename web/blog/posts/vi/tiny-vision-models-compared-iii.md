---
title: >
  So sánh các mô hình thị giác siêu nhỏ III: LFM3-VLD và MiniCPM-V 4.7 theo Rubric trình duyệt nghiêm ngặt của WebBrain
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark tầm nhìn trình duyệt chính thức với 100 trường hợp đánh giá LFM3-VLD-2B và MiniCPM-V 4.7 1B chạy cục bộ trên hai GPU NVIDIA RTX 5060 Ti. Tuân thủ định dạng, hiểu hình ảnh theo ground truth và độ trễ cục bộ dưới 2B.
excerpt: >
  Kiểm thử LFM3-VLD-2B và MiniCPM-V 4.7 1B trên bộ 100 trường hợp tầm nhìn viewport trình duyệt đóng băng của WebBrain hé lộ câu chuyện của hai mô hình: kỷ luật định dạng nghiêm ngặt so với tri giác thị giác thô.
titleTag: >
  So sánh các mô hình thị giác siêu nhỏ III: LFM3-VLD và MiniCPM-V 4.7 - Blog WebBrain
ogTitle: >
  So sánh các mô hình thị giác siêu nhỏ III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  Các mô hình thị giác nhỏ gọn mới nhất thể hiện ra sao dưới benchmark 100 ảnh chụp màn hình của WebBrain? LFM3-VLD-2B và MiniCPM-V 4.7 được đánh giá cục bộ trên GPU RTX 5060 Ti.
twitterTitle: >
  LFM3-VLD & MiniCPM-V 4.7 được kiểm thử trên bộ tầm nhìn trình duyệt của WebBrain
twitterDescription: >
  Trận đấu tầm nhìn trình duyệt 100 trường hợp: tuân thủ định dạng, độ chính xác OCR và độ trễ cục bộ trên hai GPU NVIDIA RTX 5060 Ti.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Một mô hình đa phương thức nhỏ xíu vẫn có thể có tri giác thị giác sắc bén mà thất bại trước hợp đồng agent mong manh.** Trong trận đấu viewport trình duyệt 100 trường hợp mới nhất của chúng tôi, [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) và [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) đã đối đầu trực tiếp trên hai GPU NVIDIA RTX 5060 Ti. LFM3-VLD-2B chứng tỏ sự kỷ luật, tuân thủ nghiêm ngặt hợp đồng sáu phần với 4 lần đạt toàn diện và điểm rubric trung bình 44.7%. MiniCPM-V 4.7 ghi 0 lần đạt nghiêm ngặt theo regex đánh số chính xác của chúng tôi vì nó bỏ các chữ số dẫn đầu từ `1)` đến `6)` để dùng nhãn markdown; nhưng khi chấm theo nội dung phần thực tế, điểm của MiniCPM vọt lên **37 lần đạt nghiêm ngặt và điểm trung bình 68.2%** với độ trễ nhanh 1.3 giây.
---

## Bảng thị giác nhỏ gọn mở rộng

Tiếp nối báo cáo [So sánh các mô hình thị giác siêu nhỏ II](/blog/tiny-vision-models-compared-ii) trước đó, chúng tôi đã đánh giá thế hệ mô hình đa phương thức nhỏ gọn mới nhất phát hành vào cuối năm 2026.

Cả hai mô hình mới đều chạy hoàn toàn ngoại tuyến ở lượng tử hóa 4-bit (Q4_K_M GGUF) bằng `llama-server` trên các GPU NVIDIA GeForce RTX 5060 Ti chuyên dụng. Mọi mô hình được đánh giá trong benchmark này đều gặp đúng 100 ảnh chụp màn hình trình duyệt giữ lại (từ trang đích gọn gàng đến bảng điều khiển phân tích dày đặc, quy trình thanh toán đa ngôn ngữ và modal bị che), cùng system prompt sản xuất chính xác và rubric chấm điểm tất định.

| Mô hình | Lớp tham số | Kích thước artifact | Số lần đạt nghiêm ngặt / 100 | Điểm rubric trung bình | Độ trễ suy luận | Nền tảng |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(phân tích ngữ nghĩa)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(hợp đồng chính thức)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(hợp đồng nghiêm ngặt)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Toàn bộ 100 trường hợp được chấm với zero lỗi HTTP hoặc timeout. Một lần đạt nghiêm ngặt yêu cầu tuân thủ đầy đủ schema quan sát sáu phần của WebBrain mà không có ảo giác nghiêm trọng.*

---

## Điểm bất thường của MiniCPM: vì sao một mô hình 1B lại đạt 0% và 68% cùng lúc

Khi MiniCPM-V 4.7 hoàn thành 100 trường hợp, báo cáo điểm ban đầu trông thảm họa: 0 lần đạt nghiêm ngặt, điểm rubric trung bình 9.4%.

Thế nhưng khi xem xét các tệp đầu thô, phần mô tả lại sống động đến kinh ngạc. Hãy xét trường hợp `001.png` (màn hình đăng nhập tài khoản tiêu chuẩn):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM đã xác định mọi phần tử UI hiển thị, trích xuất nguyên văn chữ trên nút, nhận ra placeholder mật khẩu và xác minh đúng rằng không có modal hay banner lỗi nào che chắn viewport.

Vì sao benchmark gán cho nó 0%?

System prompt thị giác trong môi trường sản xuất của WebBrain yêu cầu sáu phần được đánh số:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Để ngăn ảo giác xuyên phần (chẳng hạn đếm một thông báo lỗi nằm trong nền ảnh như một blocker UI), bộ chấm sản xuất của WebBrain tách riêng từng phần bằng một regex nghiêm ngặt:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 cung cấp đủ sáu phần, với tên tiêu đề chính xác, theo đúng thứ tự—nhưng bỏ mất tiền tố số từ `1)` đến `6)`. Kết quả là parser không tìm thấy phần nào được đánh số, các kiểm tra theo phạm vi trả về chuỗi rỗng và các kiểm tra quan trọng thất bại.

Khi chúng tôi chuẩn hóa tiêu đề phần để nhận diện `Page purpose:`, `Visible text:` và `Inputs:` bất kể có chữ số dẫn đầu hay không, điểm của MiniCPM thay đổi:
- **Đạt nghiêm ngặt:** 0/100 &rarr; **37/100**
- **Điểm rubric trung bình:** 9.4% &rarr; **68.2%**
- **Tốc độ:** trung bình **1,299 ms** trên RTX 5060 Ti

Với 641 MB trọng số đã lượng tử hóa, MiniCPM-V 4.7 cho thấy thị lực gần bằng Qwen 3.5 2B (39 lần đạt) với một nửa số tham số và suy luận nhanh gấp năm lần. Nhưng đối với các agent tự hành phụ thuộc vào scraper có cấu trúc, nó nêu lên một bài học quan trọng: **tuân thủ định dạng cũng quan trọng như tri giác.**

---

## LFM3-VLD-2B: cấu trúc kỷ luật từ một chuyên gia quyết định

Kiến trúc LFM3 của Liquid AI mang nền tảng tính toán tuyến tính lai vào các tác vụ đa phương thức nhỏ gọn. Chúng tôi đã kiểm thử [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), một checkpoint 2B đi kèm bộ chiếu thị giác đa phương thức (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`).

Khác với người tiền nhiệm LFM2.5-VL-3B—mô hình đã sụp đổ hoàn toàn trước cấu trúc prompt đánh số—LFM3-VLD-2B tuân thủ trung thực định dạng sáu phần trên toàn bộ 100 truy vấn kiểm thử.

- **Đạt nghiêm ngặt:** 4/100 (trong banner đồng thuận, bảng dữ liệu, bản đồ điều hướng và hiểu ảnh)
- **Điểm rubric trung bình:** 44.7%
- **Độ trễ trung bình:** 2,199 ms trên RTX 5060 Ti
- **Lỗi:** 0

Xem xét phản hồi của LFM3-VLD theo từng bậc độ khó cho thấy độ tin cậy ổn định:

| Bậc độ khó | Trường hợp | Đạt nghiêm ngặt | Điểm rubric trung bình | Độ trễ trung bình |
| --- | ---: | ---: | ---: | ---: |
| **Dễ** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Cơ bản** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Trung cấp** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Nâng cao** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Thách thức** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD được tinh chỉnh chủ yếu như mô hình **Vision-Language Decision (VLD)**—nhằm vào định tuyến công cụ nhỏ gọn, chọn hành động kế tiếp và xác minh ground-truth hành động trong vòng lặp trình duyệt của WebBrain (nơi nó đồng hạng nhất với 36.0% khớp định tuyến lỏng trong benchmark định tuyến công cụ song song của chúng tôi).

Khi được dùng lại thành bộ mô tả màn hình end-to-end, nó xác định đáng tin cậy các trường nhập form chính, tab đang hoạt động và blocker primary, dù có bỏ sót những đoạn nền nhỏ mà rubric 100 trường hợp của chúng tôi thưởng điểm.

---

## Phân rã theo danh mục

Benchmark 100 trường hợp của chúng tôi trải trên hai mươi danh mục UI thực tế:

![Phân rã theo danh mục cho LFM3-VLD và MiniCPM-V 4.7 trên 20 danh mục UI trình duyệt](/assets/browser-vision-benchmark-strict-passes.png)

| Danh mục | LFM3-VLD-2B (Nghiêm ngặt) | MiniCPM-V 4.7 (Ngữ nghĩa) | Bài kiểm tra nhấn mạnh điều gì |
| --- | ---: | ---: | --- |
| **Hiểu ảnh** | **62.2%** | 22.2% | ngữ cảnh cảnh quan tự nhiên, nhãn ảnh |
| **Lớp phủ modal** | **61.8%** | 71.4% | xác định nền che chắn và nút đóng |
| **Hiệu chỉnh độ bất định** | **59.3%** | 50.0% | từ chối ảo giác dữ liệu bị che một phần |
| **Bản đồ và du lịch** | **58.2%** | 42.9% | ghim, chỉ đường, điều khiển thu phóng |
| **Bảng dữ liệu** | **53.3%** | 68.6% | liên kết cột với tiêu đề hàng |
| **Đọc biểu đồ** | 47.5% | **65.0%** | đọc trục, chiều cao cột, đường xu hướng |
| **Kết quả tìm kiếm** | 45.8% | **73.3%** | số lượng kết quả, đoạn trích, truy vấn tìm kiếm |
| **Soạn email** | 44.2% | **62.5%** | trường To/CC, tệp đính kèm, thanh công cụ rich-text |
| **Thông báo toast** | 41.8% | **58.3%** | popup thoáng qua, banner tự biến mất |
| **OCR đa ngôn ngữ** | 32.7% | **54.5%** | ký tự không phải Latin (Nhật, Cyrillic, Ả Rập) |
| **Kiểm tra form** | 26.0% | **64.0%** | viền lỗi đỏ, chú thích lỗi inline |
| **Thanh toán & thẻ** | 28.4% | **61.5%** | form thẻ, chuyển đổi địa chỉ hóa đơn, tổng tiền |

Trong các danh mục thiên về đọc chữ UI chi tiết (Checkout, Kiểm tra form, Kết quả tìm kiếm và Biểu đồ), bộ mã hóa thị giác của MiniCPM-V 4.7 thể hiện độ trung thực văn bản cao hơn, nắm đúng các lỗi kiểm tra và số tiền tệ.

Trong suy luận theo ngữ cảnh và sự dè dặt (Hiệu chỉnh độ bất định, Phát hiện modal và Cảnh ảnh), LFM3-VLD thận trọng hơn, từ chối đoán các trường không đọc được và đánh dấu chính xác trạng thái lớp phủ.

---

## Dấu chân phần cứng trên NVIDIA RTX 5060 Ti

Cả hai lần đánh giá đều được thực hiện trên hai card đồ họa **NVIDIA GeForce RTX 5060 Ti (16 GB)** phổ thông chạy binary `llama-server` gốc với offload toàn bộ lớp (`-ngl 99`):

- **MiniCPM-V 4.7 1B:**
  - Mô hình nền: 641 MB (Q4_K_M)
  - Bộ chiếu đa phương thức: 1.11 GB (F16)
  - Tổng VRAM được cấp phát: ~2.4 GB
  - Đánh giá prompt: ~32 ms/token (chiếu đa phương thức ~700 ms)
  - Tốc độ sinh: ~28 token/giây
  - Tổng độ trễ mỗi ảnh chụp màn hình: **1.30s**
- **LFM3-VLD-2B:**
  - Mô hình nền: 1.25 GB (Q4_K_M)
  - Bộ chiếu đa phương thức: 379 MB (F16)
  - Tổng VRAM được cấp phát: ~2.8 GB
  - Đánh giá prompt: ~35 ms/token (chiếu đa phương thức ~1.2s)
  - Tốc độ sinh: ~128 token/giây
  - Tổng độ trễ mỗi ảnh chụp màn hình: **2.20s**

Cả hai mô hình hoạt động dư dả trong biên bộ nhớ của GPU desktop phổ thông và có thể chung sống thoải mái với một mô hình ngôn ngữ cục bộ hoặc phiên bản tự động hóa trình duyệt chạy nền.

---

## Bài học thực tiễn cho người xây dựng agent

1. **Cảnh giác với sự mong manh định dạng ở mô hình thị giác nhỏ:** Các mô hình nhỏ dưới 2B tham số thường bỏ các quy ước cấu trúc (chẳng hạn đánh số danh sách hoặc tiền tố cụ thể) khi sự chú ý của chúng bị chia rẽ giữa mã hóa thị giác và sinh văn bản. Framework agent nên ưu tiên parser regex khớp cả tiêu đề phần được đánh số lẫn có tên.
2. **Đánh đổi chuyên biệt so với đa năng:** LFM3-VLD-2B được tối ưu làm bộ định tuyến hành động—vai trò mà nó xuất sắc trong việc quyết định đích click/gõ. MiniCPM-V 4.7 là một bộ đọc thị giác đa năng mạnh mẽ với OCR và neo giữ thị giác vượt xa hạng cân 1B của nó.
3. **Thị giác cục bộ khả thi trên phần cứng phổ thông:** Cả hai mô hình đạt quan sát ảnh chụp màn hình dưới 2.5 giây một cách cục bộ trên RTX 5060 Ti với chưa tới 3 GB VRAM, khiến API thị giác đám mây trở nên không cần thiết cho agent trình duyệt cục bộ.
