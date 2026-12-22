---
title: >
  So sánh các mô hình thị giác siêu nhỏ: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Qwen 3.8 27B thiết lập mốc tham chiếu 74/100 đầy ấn tượng trong benchmark thị giác trình duyệt gồm 100 trường hợp của WebBrain. Chúng tôi so sánh nó với Qwen 3.5 0.8B và các VLM cục bộ 450M và 1.6B của Liquid AI — đồng thời giải thích vì sao điểm benchmark thấp vẫn có thể mô tả một fallback hữu ích.
excerpt: >
  Qwen 3.8 27B rõ ràng tốt hơn. Điều bất ngờ là Qwen 3.5 0.8B và các mô hình LFM2.5-VL siêu nhỏ vẫn có thể khôi phục trạng thái trình duyệt hữu ích, đặc biệt khi thị giác chỉ là fallback cục bộ chứ không phải toàn bộ agent.
titleTag: >
  So sánh các mô hình thị giác siêu nhỏ: LFM 2.5 VL vs Qwen 3.5 0.8B - Blog WebBrain
ogTitle: >
  So sánh các mô hình thị giác siêu nhỏ: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Một benchmark thị giác WebBrain nghiêm ngặt với 100 trường hợp đặt Qwen 3.8 27B ở vị trí vượt trội, đồng thời chỉ ra nơi các mô hình cục bộ dưới 2B vẫn có thể giành chỗ đứng trong một browser agent.
twitterTitle: >
  So sánh các mô hình thị giác siêu nhỏ: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Qwen 3.8 27B đạt 74/100. Qwen 3.5 0.8B đạt 20. Các mô hình LFM2.5-VL siêu nhỏ đạt thấp hơn — nhưng thị giác dự phòng là một bài toán sản phẩm khác.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Các mô hình thị giác nhỏ không phải là sự thay thế cho một API frontier hay một mô hình cục bộ mạnh như Qwen 3.8 27B.** Benchmark 100 trường hợp mới của chúng tôi cho thấy điều đó rõ ràng. Nó cũng cho thấy một điều hữu ích hơn: một mô hình siêu nhỏ vẫn có thể đủ tốt khi thị giác chỉ là fallback cục bộ thỉnh thoảng, không phải bộ não chịu trách nhiệm cho toàn bộ phiên trình duyệt.
---

## Kết quả trong một cái nhìn

Chúng tôi xây dựng một bộ 100 trường hợp mới xoay quanh đúng lệnh mô tả ảnh chụp màn hình mà WebBrain dùng cho `inspect_viewport`, các công cụ chụp màn hình và định tuyến ảnh chụp tự động. [Benchmark đầy đủ — hình ảnh, rubric, kiểm chứng và trình chạy — có sẵn trên GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Các trường hợp tăng dần từ những điều khiển lớn, rõ ràng đến bảng dữ liệu dày, biểu đồ, OCR đa ngôn ngữ, lớp phủ, tín hiệu mâu thuẫn, che khuất và văn bản cố ý không thể đọc.

[Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) là mốc tham chiếu chính. Đó là kết quả để các mô hình nhỏ so sánh với, không phải khẳng định rằng mọi triển khai 27B hay mọi API sẽ cho cùng một con số.

| Mô hình | Tham số | Đạt | Điểm rubric trung bình | Cách đọc |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Mốc tham chiếu cục bộ mạnh |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Ứng viên siêu nhỏ có năng lực bất ngờ |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Độ phủ một phần tốt hơn, tỷ lệ đạt nghiêm ngặt thấp hơn |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Fallback rất nhỏ, không phải sự thay thế VLM tổng quát |

Chúng tôi cố ý không so sánh độ trễ ở đây. Qwen 3.8 27B chạy dưới dạng NVFP4 qua vLLM trên GPU từ xa; Qwen 3.5 0.8B chạy qua LM Studio; các hàng LFM dùng MLX. Đó là những máy móc, phép lượng tử hóa và stack suy luận khác nhau. So sánh chất lượng vẫn hữu ích vì mỗi hàng đều nhận cùng 100 hình ảnh, cùng prompt sản xuất và cùng bộ chấm điểm tất định. Các con số tốc độ sẽ không tạo thành một so sánh mô hình có kiểm soát.

## "Đạt" nghĩa là gì

Đây không phải bảng xếp hạng chú thích ảnh tổng quát. Nó kiểm thử một hợp đồng hẹp nhưng quan trọng của browser agent.

Với mỗi viewport 1280×720, mô hình phải trả về sáu phần có cấu trúc: mục đích trang, văn bản hiển thị chính xác, các trường nhập, tín hiệu trạng thái, yếu tố chặn và những điều chưa biết. Bộ chấm điểm kiểm tra các dữ kiện có trọng số và đánh dấu lỗi nghiêm trọng. Một câu trả lời trôi chảy không đạt nếu nó bỏ sót modal đang chặn, thay đổi nhãn nút chính xác, gắn một trạng thái với sai hàng trong bảng, hoặc đoán chắc chắn một văn bản cố tình không đọc được.

Sự nghiêm ngặt đó giải thích vì sao điểm rubric trung bình quan trọng bên cạnh tỷ lệ đạt nhị phân. LFM2.5-VL-450M chỉ đạt một trường hợp, nhưng điểm trung bình 21,6% cho thấy nó vẫn trích xuất được những mảnh bằng chứng hữu ích. LFM2.5-VL-1.6B có điểm trung bình cao hơn một chút so với Qwen 3.5 0.8B, song Qwen vượt ngưỡng thành công toàn phần thường xuyên hơn. Các dữ kiện hữu ích của Qwen cô đặc thành những câu trả lời trọn vẹn hơn; LFM 1.6B dàn trải nhiều điểm một phần hơn trên toàn bộ bộ trường hợp.

## Qwen 3.8 27B là mốc tham chiếu rõ ràng

Qwen 3.8 27B đạt 74 trường hợp và duy trì điểm rubric trung bình 93,2%. Quan trọng hơn, nó vẫn hữu ích khi bộ trường hợp trở nên khó hơn: 85% ở các trường hợp dễ, 80% ở cả trường hợp cơ bản và trung cấp, 70% ở trường hợp nâng cao và 55% ở một phần năm cuối đầy thử thách.

Nó quét sạch nhiều danh mục liên quan đến trình duyệt: dashboard, biểu đồ, bảng dữ liệu, bảng kanban, thông báo toast, banner đồng thuận, ảnh thông thường và nội dung tương phản thấp hoặc bị che. Sự bao quát đó là chân dung của một mô hình thị giác cục bộ chính. Nó không chỉ đọc văn bản lớn; nó bảo toàn các quan hệ và trạng thái qua nhiều loại giao diện.

Nếu bạn có thể chạy Qwen 3.8 27B cục bộ, đó là lựa chọn hiển nhiên trong bốn mô hình này. Một API thị giác frontier mạnh cũng là lựa chọn hợp lý khi phần cứng cục bộ, thời gian thiết lập hoặc dung lượng lưu trữ mô hình quan trọng hơn việc giữ ảnh chụp màn hình trên thiết bị.

## Qwen 3.5 0.8B là bất ngờ

Kết quả thú vị ở mảng mô hình nhỏ là Qwen 3.5 0.8B. Hai mươi lượt đạt trên 100 còn xa mốc tham chiếu 27B, nhưng đó là điều đáng kinh ngạc với một mô hình dưới một tỷ tham số.

Năng lực của nó không phân bố đều. Nó đạt cả năm trường hợp bảng dữ liệu, bốn trong năm trường hợp hiểu ảnh và ba trong năm trường hợp bản đồ và du lịch. Nó kém tin cậy hơn nhiều ở xác thực, thanh toán, modal, đồng thuận, email, kanban, OCR đa ngôn ngữ và hiệu chỉnh độ bất định.

Hồ sơ đó biến nó thành ứng viên cho định tuyến mục tiêu, không phải backend thị giác phổ dụng. Nếu WebBrain đã biết nhiệm vụ hiện tại là trích xuất hàng, một bức ảnh đơn giản hay một tấm bản đồ, mô hình 0.8B có thể cung cấp bằng chứng tốt đến bất ngờ. Nếu nhiệm vụ phụ thuộc vào một lỗi thoáng qua, một yếu tố chặn hay văn bản UI nhỏ chính xác, benchmark nói rằng đừng chỉ tin vào nó.

Chúng tôi chưa đóng gói Qwen 3.5 0.8B vào đường WebGPU của WebBrain. Phục vụ nó qua LM Studio hoặc vLLM khá đơn giản, nhưng tích hợp toàn bộ stack đa phương thức của nó vào runtime trình duyệt là một vấn đề kỹ thuật khác. Kết quả đủ mạnh để chúng tôi cho rằng đáng khám phá.

## Kết quả LFM là mức nền, không phải trần

Các con số thô của LFM2.5-VL ở mức khiêm tốn. Mô hình 1.6B đạt 12 trường hợp; mô hình 450M đạt một. LFM lớn hơn hữu ích nhất với ảnh, bảng, bảng kanban và bản đồ. Checkpoint 450M thường khôi phục được một phần văn bản hiển thị hoặc trạng thái tổng quát của trang nhưng không đáp ứng trọn hợp đồng, đặc biệt ở nhãn chính xác, yếu tố chặn và độ bất định.

Chúng ta nên thẳng thắn về điều đó. LFM2.5-VL-450M còn xa Qwen 3.8 27B, và lần chạy này không biện minh cho việc coi nó như sự thay thế chung cho một VLM frontier.

Đó cũng chưa phải là hồi kết của câu chuyện LFM. Liquid AI khuyến nghị rõ ràng việc fine-tune theo trường hợp sử dụng cho cả checkpoint 450M và 1.6B, đồng thời công bố các đường fine-tune có giám sát. Chúng tôi đã kiểm thử các mô hình nguyên bản trên kệ. Chúng tôi chưa fine-tune chúng trên định dạng ảnh chụp màn hình của WebBrain, trạng thái điều khiển, kỷ luật nhãn chính xác, phát hiện yếu tố chặn hay hành vi "đừng đoán".

Điều đó biến các kết quả này thành một bức ảnh "trước" hữu ích. Một tập huấn luyện đặc thù cho WebBrain có thể nhắm trực tiếp vào những thất bại mà benchmark này phơi bày. Fine-tuning không phải lời bảo đảm, và mọi cải thiện phải vượt qua cùng bộ giữ lại đó, nhưng họ LFM đặc biệt thực dụng cho thử nghiệm này vì các checkpoint nhỏ và được thiết kế rõ ràng cho việc thích ứng.

## Vì sao WebBrain vẫn đi kèm fallback 450M

WebBrain không yêu cầu mô hình thị giác vận hành toàn bộ agent. Bộ lập kế hoạch chính vẫn chọn công cụ, suy luận trên lịch sử và quyết định bước tiếp theo. Phần lớn trạng thái trình duyệt thường có thể khôi phục từ URL, văn bản trang, DOM, cây khả năng tiếp cận và kết quả công cụ. Thị giác xuất hiện khi các nguồn đó không đầy đủ: canvas, biểu đồ, trạng thái được chọn, yếu tố chặn trực quan, ngữ nghĩa hỏng hoặc một ảnh chụp sau thay đổi trạng thái quan trọng.

Điều đó có nghĩa mô hình thị giác cục bộ được dùng khá thưa thớt. Công việc của nó là bổ sung bằng chứng trực quan khi con đường đọc trình duyệt thông thường không đủ.

Với vai trò đó, LFM2.5-VL-450M có ba lợi thế sản phẩm ngay cả khi điểm benchmark nghiêm ngặt của nó yếu:

- **Nó đủ nhỏ cho một fallback trong trình duyệt.** Gói ONNX của WebBrain nặng khoảng 770 MB và chạy qua WebGPU trên các hệ Chromium hỗ trợ.
- **Ảnh chụp màn hình có thể ở lại thiết bị.** Quan sát trực quan trở thành ngữ cảnh văn bản cho bộ lập kế hoạch được chọn thay vì đòi tải ảnh lên từ xa.
- **Nó cùng họ với stack văn bản offline của WebBrain.** [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) dùng LFM2.5 2.6B để tạo văn bản cục bộ và có thể bổ trợ bằng truy xuất offline từ các chỉ mục Wikipedia và tài liệu đã cài. Sidecar thị giác 450M trao cho stack cục bộ bền bỉ đó một đôi mắt gọn nhẹ.

Trong kịch bản offline hoặc mạng suy giảm, phép so sánh không phải lúc nào cũng là "450M so với API tốt nhất". Nó có thể là "450M so với hoàn toàn không có mô hình thị giác". Benchmark bảo ta giữ các tuyên bố của nó hẹp và kết quả đầu ra được kiểm chứng chéo; nó không bảo rằng fallback không có giá trị.

## Một stack phân tách thực dụng

Kiến trúc chúng tôi ưa thích vẫn là mô-đun:

1. Dùng **Qwen 3.8 27B cục bộ** nếu bạn có phần cứng và muốn một mốc tham chiếu đa phương thức riêng tư mạnh.
2. Dùng **API thị giác frontier** nếu bạn thích chất lượng được quản lý và chấp nhận đường dẫn dữ liệu ảnh của nhà cung cấp.
3. Hoặc ghép một bộ lập kế hoạch chỉ văn bản giá rẻ — như [Laguna S 2.1 qua OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark) — với fallback LFM2.5-VL-450M cục bộ của WebBrain.

Tùy chọn thứ ba dễ bị đánh giá thấp. Một browser agent không cần mua một lệnh có khả năng hình ảnh cho mọi lượt lập kế hoạch khi chỉ một thiểu số trạng thái đòi hỏi kiểm tra điểm ảnh. Một mô hình văn bản rẻ có thể chạy vòng chính; sidecar cục bộ có thể lấp khoảng trống thị giác chỉ khi cần.

WebBrain cũng đang làm việc với các đường thị giác lớn hơn đặc thù theo mô hình. Các checkpoint thử nghiệm của [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) và [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) đã có trên trang Hugging Face của chúng tôi. Những dự án đó nhằm biến các mô hình mạnh ưu tiên văn bản thành hữu ích một cách gốc trên ảnh chụp màn hình, thay vì mãi phụ thuộc vào một bộ tạo chú thích siêu nhỏ tách rời.

Tùy chọn Bonsai 27B hiện tại tách biệt khỏi so sánh này. Đó là đường beta chỉ văn bản cho stack cục bộ của WebBrain, nên nó không thay thế fallback thị giác và không thuộc bảng thị giác này.

## Kết luận

Các mô hình nhỏ không thay thế API frontier hay một mô hình cục bộ mới như Qwen 3.8 27B. Vốn dĩ chúng không được tạo ra để làm điều đó.

Qwen 3.8 27B là lựa chọn chất lượng rõ ràng trong lần chạy này. Qwen 3.5 0.8B là mô hình nhỏ đáng ngạc nhiên nhất và xứng đáng được đầu tư thêm, nhất là nếu chúng tôi có thể khiến tích hợp trình duyệt/WebGPU của nó trở nên thực dụng. LFM2.5-VL-1.6B là mục tiêu thích ứng hữu ích. LFM2.5-VL-450M hôm nay có tỷ lệ thành công nghiêm ngặt kém, nhưng nó vẫn nhỏ gọn, riêng tư, khả dụng offline và có khả năng khôi phục bằng chứng thị giác một phần khi các công cụ đọc trang thông thường của WebBrain không đủ.

Đó là ý nghĩa của "hoạt động" ở đây. Không phải một mô hình 450M hóa thành mô hình 27B, cũng không phải một chú thích may mắn khiến nó đáng tin. Nghĩa là hệ thống có thể dành phần thị giác đắt đỏ hoặc nặng ký cho những trường hợp cần nó, giữ một fallback gọn nhẹ trên thiết bị, kiểm chứng các quan sát của nó bằng bằng chứng gốc của trình duyệt, và cải thiện checkpoint nhỏ bằng fine-tuning đặc thù nhiệm vụ theo thời gian.

Thẻ: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode
