---
title: >
  So sánh các mô hình thị giác siêu nhỏ II: WebBrain, Gemma 4 và các mô hình Qwen 3.5 lớn hơn tham gia cuộc đua
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M tham gia benchmark thị giác trình duyệt 100 trường hợp của chúng tôi bên cạnh Qwen 3.5 2B và 4B cùng Gemma 4 E4B, với các mốc cơ sở Qwen và LFM trước đó được giữ lại để làm ngữ cảnh.
excerpt: >
  Một bản fine-tune 450M chuyên cho trình duyệt đạt cùng dải strict-pass với Qwen 3.5 2B và Gemma 4 E4B trong khi vẫn đủ nhỏ cho WebGPU. Nó sẽ trở thành mô hình thị giác cục bộ mặc định của WebBrain.
titleTag: >
  So sánh các mô hình thị giác siêu nhỏ II: WebBrain so với Qwen 3.5 và Gemma 4 - Blog WebBrain
ogTitle: >
  So sánh các mô hình thị giác siêu nhỏ II: WebBrain gia nhập Qwen và Gemma
ogDescription: >
  WebBrain VL 2 450M đạt 44 lượt strict pass trong benchmark trình duyệt 100 trường hợp, gần bằng Qwen 3.5 2B và Gemma 4 E4B với ít tham số hơn nhiều.
twitterTitle: >
  WebBrain VL 2 450M tham gia cuộc đua thị giác siêu nhỏ
twitterDescription: >
  44/100 lượt strict pass trong bộ kiểm tra thị giác trình duyệt của WebBrain: tương đương Qwen 3.5 2B và Gemma 4 E4B với số tham số chỉ bằng khoảng một phần tư đến một phần chín.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Một mô hình 450M được huấn luyện cho một công việc hẹp có thể cạnh tranh với các mô hình thị giác đa dụng lớn hơn nhiều ở chính công việc đó.** WebBrain VL 2 450M đã vượt qua 44 trong 100 trường hợp thị giác trình duyệt của chúng tôi ở cấu hình ONNX/WebGPU được triển khai. Qwen 3.5 2B vượt qua 39 và Gemma 4 E4B vượt qua 41. Điểm rubric trung bình của chúng vẫn cao hơn, nên đây không phải tuyên bố rằng 450M vượt trội rộng rãi so với cả hai mô hình. Đó là bằng chứng cho thấy fine-tuning theo tác vụ có thể đưa một mô hình thực sự siêu nhỏ vào cùng dải quan sát trình duyệt hữu ích.
---

## Bảng mở rộng

[So sánh thị giác siêu nhỏ đầu tiên](/blog/tiny-vision-models-qwen38-reference/) của chúng tôi đã thiết lập mốc cơ sở: các mô hình LFM2.5-VL có sẵn gọn nhẹ nhưng yếu theo đúng hợp đồng ảnh chụp màn hình của WebBrain, trong khi Qwen 3.5 0.8B lại có năng lực bất ngờ so với kích thước của nó.

Bài tiếp theo này bổ sung bốn hàng: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, và **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Mọi mô hình đều xem cùng 100 ảnh chụp màn hình, cùng prompt sản xuất sáu phần và cùng rubric tất định.

![Kết quả strict pass cho webbrain-vl-2, ba cỡ của Qwen 3.5, gemma4-e4b và lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Một benchmark, một prompt sản xuất và 100 ảnh chụp màn hình trình duyệt được giữ riêng. Một lượt strict pass đòi hỏi hợp đồng quan sát sáu phần hoàn chỉnh.*

| Mô hình | Lớp tham số | Strict pass | Rubric trung bình | Lỗi | Nhận định |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | Mô hình mạnh nhất trong bảng mô hình nhỏ này |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, ONNX đã triển khai | **453M** | **44/100** | 76.2% | 0 | Hiệu quả strict pass tốt nhất; sẵn sàng cho WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Độ phủ một phần tốt hơn, ít hơn ba lượt pass trọn vẹn |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Dải quan sát trình duyệt tổng thể tương đương |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Mốc cơ sở sub-1B có sẵn mạnh mẽ |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Bằng chứng một phần thường xuyên hơn câu trả lời đầy đủ |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | Điểm xuất phát có sẵn |

[toàn bộ mã nguồn benchmark, ảnh chụp màn hình, dữ kiện mong đợi, mã chấm điểm và các tệp kết quả đã commit nằm trên GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Chúng tôi cố ý để LFM2.5-VL-3B ngoài so sánh này. Lần chạy của nó không tuân thủ đáng tin cậy hợp đồng đầu ra sáu phần được đánh số, nên đưa vào bảng xếp hạng mô hình gọn nhẹ chủ yếu sẽ đo thất bại định dạng thay vì hiểu biết thị giác hữu ích. Chúng tôi bàn riêng kết quả đó trong câu chuyện về fine-tuning.

## Strict pass và rubric trung bình đo những thứ khác nhau

Một lượt strict pass là câu trả lời đầy đủ theo hợp đồng sản xuất của WebBrain. Mô hình phải trả về sáu phần được đánh số bao gồm mục đích trang, văn bản hiển thị chính xác, trường nhập, tín hiệu trạng thái, yếu tố chặn và những điểm chưa biết. Nó phải khôi phục các dữ kiện có trọng số của trường hợp đó mà không có mâu thuẫn nghiêm trọng hay phỏng đoán tự tin.

Điểm rubric trung bình cho điểm một phần. Một mô hình có thể đọc đúng tiêu đề trang, hai điều khiển và một thông báo lỗi nhưng vẫn trượt trường hợp vì bỏ qua modal đang chặn toàn bộ viewport. Câu trả lời đó đóng góp vào điểm trung bình nhưng không vào số lượt strict pass.

Đó là lý do ba hàng giữa cần cách diễn đạt cẩn trọng:

- WebBrain V2 có **nhiều lượt pass trọn vẹn hơn** so với Gemma E4B và Qwen 2B.
- Gemma và Qwen có **điểm rubric trung bình cao hơn**, nghĩa là chúng khôi phục nhiều hơn bằng chứng mong đợi trên toàn bộ 100 trường hợp.
- Kết luận công bằng là cả ba chiếm một dải hiệu năng tác vụ tương tự—chứ không phải mô hình 450M tốt hơn theo nghĩa phổ quát.

## Fine-tuning đã mua được gì

WebBrain V2 dùng cùng nền tảng LFM2.5-VL-450M 452,847,616 tham số như hàng cơ sở one-pass. Chỉ 4,128,768 tham số LoRA—khoảng 0.91% mô hình—là có thể huấn luyện. Checkpoint đã hợp nhất không trở thành mô hình nhiều tỷ tham số sau khi huấn luyện; nó vẫn là mô hình 453M có hành vi được định hướng lại vào ảnh chụp màn hình trình duyệt và hợp đồng phản hồi của WebBrain.

Gói triển khai dùng embedding FP16 và trọng số bộ mã hóa thị giác cùng bộ giải mã hợp nhất Q4 đối xứng. Gói trình duyệt hoàn chỉnh của nó nặng khoảng **0.81 GB**. Để so sánh quy mô, các tạo tác cục bộ dùng trong so sánh mới nặng xấp xỉ 1.75 GB cho Qwen 2B MLX 4-bit, 3.06 GB cho Qwen 4B MLX 4-bit và 6.86 GB cho Gemma E4B MLX 4-bit. Các số byte đó không hoàn toàn đánh đổi được cho nhau—WebBrain dùng ONNX trong khi các hàng khác dùng MLX—nhưng chúng mô tả khác biệt thực tế về tải xuống và lưu trữ.

Theo số tham số danh định, WebBrain V2 có khoảng **một phần tư số tham số so với Qwen 2B** và **một phần chín so với Gemma E4B**. Đó là kết quả hiệu quả đáng ăn mừng.

![Biểu đồ phân tán hiệu năng theo tham số cho webbrain-vl-2, Qwen 3.5, gemma4-e4b và lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Với tham số trên trục X và strict pass trên trục Y, WebBrain V2 là điểm ngoại lệ hiệu quả rõ ràng ở góc trên bên trái. Nhãn E4B của Gemma chỉ lớp 4B hiệu dụng của nó.*

## Qwen 4B vẫn dẫn đầu bảng này

Qwen 3.5 4B là hàng mạnh nhất trong số các mô hình được tập hợp ở đây: 55 lượt strict pass và điểm rubric trung bình 83.4%. Lợi thế của nó duy trì ở các trường hợp khó hơn và nó đáng tin cậy hơn trong OCR đa ngôn ngữ so với các hàng nhỏ hơn.

Nếu môi trường triển khai của bạn có thể chứa nó một cách thoải mái, Qwen 4B là lựa chọn đa dụng chất lượng cao hơn trong nhóm này. Kết quả của WebBrain giải quyết một ràng buộc khác: bao nhiêu thị giác chuyên cho trình duyệt có thể nằm trong một sidecar cục bộ thân thiện với tiện ích mở rộng chạy qua WebGPU.

## Vì sao WebBrain V2 trở thành mặc định

WebBrain thường đọc trình duyệt qua các nguồn có cấu trúc trước: văn bản trang, trạng thái DOM, thông tin trợ năng, URL và kết quả công cụ. Thị giác được gọi khi điểm ảnh chứa thông tin mà các nguồn đó bỏ lỡ—biểu đồ, nội dung canvas, trạng thái được chọn, lớp phủ, nhãn tương phản thấp, hoặc ảnh chụp màn hình sau một thay đổi trạng thái có ý nghĩa.

Kiến trúc đó tôn vinh một chuyên gia gọn nhẹ. Mô hình không cần thay thế bộ lập kế hoạch hay giải mọi bài toán đa phương thức. Nó cần biến viewport trình duyệt thành bằng chứng đáng tin cậy đủ thường để mở đường cho agent chính, đồng thời giữ ảnh chụp màn hình ở cục bộ và mức tải xuống hợp lý.

Với vai trò đó, V2 là bản nâng cấp đáng kể so với fallback 450M thô:

- 44 lượt strict pass thay vì một trong bảng triển khai/có sẵn tương đương;
- không tốn API hay token theo ảnh sau khi tải xuống;
- một phép thử khói Transformers.js/WebGPU thực sự, không chỉ suy luận ONNX phía máy chủ;
- checkpoint trọng số mở, dataset công khai, tạo tác đánh giá và manifest phát hành.

Vì vậy chúng tôi đưa **WebBrain VL 2 450M thành mô hình thị giác cục bộ mặc định trong WebBrain**, thay thế hành vi LFM2.5-VL-450M có sẵn cho vị trí fallback này. Như mọi khi, agent nên kiểm chứng chéo các tuyên bố thị giác tác động lớn trước khi nhấp, gửi, thanh toán hoặc thay đổi trạng thái tài khoản.

## Sức mạnh của fine-tuning

WebBrain VL 2 450M là mô hình thị giác siêu nhỏ trọng số mở tập trung vào tác vụ trình duyệt và chạy được trên WebGPU. Trong phép thử này, nó thể hiện tương đương Qwen 3.5 2B và Gemma 4 E4B trong khi dùng ít tham số hơn nhiều—chỉ khoảng một phần tư đến một phần chín.

Điều đó không thu nhỏ mọi bài toán thị giác về 450M tham số. Nó cho thấy một hợp đồng sản xuất hẹp, một benchmark được giữ riêng, dữ liệu nhắm đích và fine-tuning kỷ luật có thể đưa một mô hình nhỏ đi xa hơn nhiều so với những gì checkpoint thô của nó gợi ý.

Sức mạnh của fine-tuning, thực chất là vậy.

Thẻ: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
