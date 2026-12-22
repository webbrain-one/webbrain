---
title: >
  WebBrain 31 mang thị giác WebGPU ngoại tuyến đến các mô hình chỉ văn bản
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0 bổ sung thị giác ngoại tuyến tùy chọn vận hành bằng WebGPU và LFM2.5-VL-450M dưới 1GB của Liquid AI, mang đến cho các mô hình chỉ văn bản mạnh mẽ một lớp thị giác cục bộ.
excerpt: >
  WebBrain 31.0.0 có thể chạy một mô hình thị giác nhẹ cục bộ thông qua WebGPU, rồi chuyển các quan sát thị giác của nó cho bộ lập kế hoạch chỉ văn bản gốc. Điều đó khiến các mô hình giá rẻ như DeepSeek V4 Flash và Laguna S 2.1 mạnh hơn mà không biến chúng thành checkpoint đa phương thức lớn hơn.
titleTag: >
  Thị giác WebGPU ngoại tuyến của WebBrain 31 cho mô hình chỉ văn bản - Blog WebBrain
ogTitle: >
  WebBrain 31 mang thị giác WebGPU ngoại tuyến đến các mô hình chỉ văn bản
ogDescription: >
  LFM2.5-VL-450M dưới 1GB của Liquid AI mang đến cho WebBrain một lớp thị giác cục bộ tùy chọn trong khi mô hình văn bản gốc của người dùng vẫn là bộ lập kế hoạch.
twitterTitle: >
  WebBrain 31: thị giác WebGPU ngoại tuyến cho mô hình chỉ văn bản
twitterDescription: >
  Một lớp thị giác cục bộ nhẹ có nghĩa là các bộ lập kế hoạch chỉ văn bản giá rẻ có thể hiểu trạng thái trực quan của trình duyệt mà không cần chuyển sang checkpoint đa phương thức lớn hơn.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **WebBrain 31.0.0 bổ sung thị giác ngoại tuyến tùy chọn vận hành bằng WebGPU.** Nó sử dụng [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) của Liquid AI, một mô hình ngôn ngữ–thị giác 450M tham số có trọng số dưới một gigabyte. Nó đủ nhỏ để chạy như một lớp thị giác cục bộ trong trình duyệt, nhưng đủ khả năng cho việc hiểu ảnh chụp màn hình và visual grounding mà một tác nhân trình duyệt cần.
---

## Thị giác từ WebBrain, lập kế hoạch từ mô hình của bạn

Phần quan trọng của thiết kế này là mô hình thị giác cục bộ không thay thế mô hình chính của bạn.

WebBrain sử dụng LFM2.5-VL-450M để xem xét trạng thái trực quan của trình duyệt—ảnh chụp màn hình, các điều khiển hiển thị, quan hệ bố cục, phần tử đang chọn, hộp thoại, biểu đồ, canvas và những chi tiết khác có thể không xuất hiện trong văn bản trang hoặc cây khả năng tiếp cận. Sau đó nó chuyển các quan sát đó thành văn bản để mô hình chính suy luận.

Điều đó tạo ra một sự phân công rõ ràng:

1. **LFM2.5-VL-450M nhìn trang cục bộ.** Bước thị giác chạy qua WebGPU trên thiết bị của người dùng.
2. **WebBrain chuyển trạng thái trực quan hữu ích thành ngữ cảnh.** Bộ lập kế hoạch nhận được thông tin nó cần mà không đòi hỏi đầu vào hình ảnh gốc.
3. **Mô hình gốc của người dùng quyết định cần làm gì.** Checkpoint, cách phục vụ và giao diện chỉ văn bản của nó có thể giữ nguyên.

Nói cách khác, WebBrain cung cấp đôi mắt còn mô hình bạn đã chọn vẫn là bộ não.

## Nó trông như thế nào trong WebBrain 31

Trong các phiên bản hiện tại, thiết lập nằm ở **Cài đặt → Mô hình → Thị giác**. Tab này từng có tên Multimodal trong WebBrain 31.0.0. Bật **LFM2.5-VL local fallback** để chạy mô hình ONNX trên GPU của bạn. Nhà cung cấp đang hoạt động tiếp tục xử lý việc lập kế hoạch và các lời gọi công cụ; cơ chế dự phòng trong trình duyệt đọc ảnh chụp màn hình cục bộ.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="Cài đặt Multimodal Vision của WebBrain 31.0.0 với LFM2.5-VL local fallback đang bật" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 với LFM2.5-VL local fallback được bật. Ảnh chụp màn hình ở lại trên thiết bị, trong khi nhà cung cấp đang hoạt động gốc vẫn chịu trách nhiệm lập kế hoạch và gọi công cụ.</figcaption>
</figure>

## Vì sao một mô hình thị giác nhỏ đến vậy là đủ

LFM2.5-VL-450M sử dụng backbone ngôn ngữ 350M với bộ mã hóa thị giác SigLIP2 86M tham số. Model card của Liquid AI báo cáo hiệu suất thị giác thực tế mạnh hơn thế hệ LFM2-VL-450M trước đó, cùng với khả năng tuân thủ chỉ dẫn được cải thiện, hiểu hình ảnh đa ngôn ngữ, phát hiện đối tượng và dự đoán bounding box.

Nó không nhằm thay thế một bộ lập kế hoạch frontier, và đó chính xác là lý do nó phù hợp với kiến trúc này. WebBrain cần mô hình cục bộ trích xuất bằng chứng trực quan hữu ích: văn bản nào đang hiển thị, điều khiển nào trông như đang được chọn, hộp thoại nào đang chặn trang, trạng thái lỗi có xuất hiện hay không, hoặc biểu đồ và canvas đang cho thấy gì. Mô hình văn bản lớn hơn có thể xử lý việc lập kế hoạch dài hạn, lựa chọn công cụ và suy luận.

Gói ONNX mà WebBrain sử dụng tải xuống khoảng 770 MB từ Hugging Face ở lần dùng đầu tiên, sau đó lưu cache cục bộ. Việc tải chạy ở nền, nên bạn có thể chuyển tab hoặc đóng Cài đặt trong khi nó vẫn tiếp tục—chỉ cần giữ Chrome mở. Khi đã được lưu cache, nó cung cấp thị giác mà không gửi ảnh chụp màn hình tới một API thị giác từ xa. Nếu bộ lập kế hoạch chính cũng cục bộ, toàn bộ quy trình WebBrain có thể ở lại trên thiết bị.

## Điều này khiến các mô hình chỉ văn bản mạnh hữu ích hơn nhiều

Các benchmark gần đây của chúng tôi liên tục chỉ ra cùng một cơ hội: một số kết quả hiệu năng trên giá tốt nhất đến từ những mô hình mà hạn chế chính không phải chất lượng lập kế hoạch, mà là việc thiếu đầu vào hình ảnh.

Trong [benchmark bộ lập kế hoạch mười ba mô hình mới nhất của chúng tôi](/blog/american-chinese-open-model-frontier-gap-benchmark), **DeepSeek V4 Flash xếp thứ nhất theo đồng thuận peer về hành động chính xác**. Bản replay đầy đủ 100 trường hợp tốn khoảng năm xu. Nó nhanh, rẻ và cực kỳ cạnh tranh—nhưng chỉ văn bản.

**[Poolside Laguna S 2.1 cho thấy sự đánh đổi tương tự trong phân khúc của nó.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Nó đạt 71% mức căn chỉnh Sonnet trong lượt chạy bộ lập kế hoạch yêu cầu suy luận cao của chúng tôi, phản hồi với trung vị 1.52 giây, và bản replay 100 trường hợp tốn chưa tới ba xu. MiniMax M3 ghi điểm cao hơn bốn điểm trong bài kiểm tra đông lạnh đó, nhưng bản replay đã lưu của nó tốn $1.06. Đường dẫn OpenRouter của Laguna cũng chỉ văn bản.

Đây là những góc nhìn benchmark khác nhau, nên không nên gộp các tỷ lệ phần trăm thành một bảng xếp hạng. Điều quan trọng là tín hiệu sản phẩm nhất quán: cả DeepSeek V4 Flash và Laguna S 2.1 đều thể hiện tốt trong phân khúc và mức giá tương ứng, đồng thời chi phí thấp hơn hẳn các đối thủ mạnh. Với cả hai, thị giác là khả năng thiếu hụt rõ ràng.

Sự thiếu hụt thị giác đó có ý nghĩa. Một tác nhân trình duyệt thường có thể hành động từ URL, văn bản trang, DOM và dữ liệu khả năng tiếp cận, nhưng một số thông tin mang tính quyết định chỉ tồn tại ở dạng trực quan: giao diện render trên canvas, cây khả năng tiếp cận bị hỏng, tab đang chọn, nút bị vô hiệu hóa, mục tiêu kéo thả, biểu đồ, hoặc trạng thái cuối cùng sau một hành động.

WebBrain 31 thay đổi phương trình lựa chọn mô hình. Thay vì chuyển từ một mô hình văn bản mạnh và rẻ sang một biến thể đa phương thức lớn hơn hoặc đắt hơn, người dùng có thể giữ nguyên DeepSeek V4 Flash, Laguna S 2.1 hoặc một mô hình chỉ văn bản gốc khác và để WebBrain cung cấp ngữ cảnh trực quan còn thiếu một cách cục bộ.

## Rẻ hơn, riêng tư hơn và linh hoạt hơn

Tách thị giác khỏi lập kế hoạch có ba lợi ích thực tế:

- **Chi phí thấp hơn.** Hiểu nội dung trực quan không đòi hỏi một lời gọi hình ảnh trả phí cho mỗi ảnh chụp màn hình, và người dùng có thể giữ một đường dẫn chỉ văn bản giá rẻ cho vòng tác nhân chính.
- **Riêng tư hơn.** Khi thị giác ngoại tuyến được bật, ảnh chụp màn hình được xử lý trên thiết bị thay vì tải lên một nhà cung cấp thị giác. Nếu bộ lập kế hoạch ở xa, ngữ cảnh văn bản thông thường của nó vẫn đi theo đường dẫn dữ liệu của nhà cung cấp đó; bản thân hình ảnh thì không cần.
- **Nhiều lựa chọn hơn.** Người dùng không phải chờ một bản fine-tune thị giác đặc biệt hay rời bỏ một mô hình vốn đã thể hiện tốt với công việc của họ. Checkpoint văn bản gốc, chưa chỉnh sửa, có thể ở lại chỗ cũ.

Đây cũng là cách bền vững hơn để cải thiện WebBrain. Một lớp thị giác nhẹ có thể phục vụ nhiều bộ lập kế hoạch khác nhau, nên mỗi bản phát hành chỉ văn bản mạnh mẽ đều trở thành một lựa chọn tác nhân trình duyệt hoàn chỉnh hơn mà không cần một mảnh ghép đa phương thức mới cho từng mô hình.

## Khả dụng ngay trong WebBrain 31.0.0

Thị giác WebGPU ngoại tuyến là tùy chọn trong WebBrain 31.0.0. Người dùng có hỗ trợ trình duyệt và thiết bị tương thích có thể bật mô hình cục bộ ở **Cài đặt → Mô hình → Thị giác**, trong khi các cấu hình thị giác cục bộ và hosted hiện có vẫn khả dụng cho những người ưa thích chúng hoặc cần một hồ sơ năng lực khác.

Chúng tôi sẽ tiếp tục chia sẻ ghi chú tương thích và kết quả thị giác WebBrain thực tế khi ngày càng nhiều người sử dụng cơ chế dự phòng cục bộ.

Trên hết, cảm ơn **Liquid AI** đã phát hành LFM2.5-VL-450M dưới dạng mã nguồn mở và sẵn sàng công khai. Một mô hình thị giác hiệu quả dưới một gigabyte chính là điều khiến kiến trúc tách đôi này khả thi, và việc phát hành nó theo LFM Open License mang cho các dự án như WebBrain một nền tảng để xây dựng.

Tags: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent
