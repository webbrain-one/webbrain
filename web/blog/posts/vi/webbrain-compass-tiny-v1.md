---
title: >
  Giới thiệu WebBrain Compass Tiny: định tuyến công cụ Compact cỡ edge cho WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 là bản xem trước riêng tư của mô hình 2.6B được xây dựng cho vòng lặp công cụ Compact của WebBrain. Trong bộ kiểm thử định tuyến đầu tiên của chúng tôi, nó sánh ngang Qwen3.6-35B-A3B về độ khớp tên công cụ và vượt mô hình nền LFM2.5 cục bộ mà nó được huấn luyện từ đó tám kết quả định tuyến, ở kích cỡ dành cho triển khai edge.
excerpt: >
  Mô hình 2.6B không thay thế mô hình 35B trong suy luận tổng quát. Nhưng bên trong vòng lặp định tuyến Compact hẹp, mang hình thái sản xuất của WebBrain, Compass Tiny v1 đạt độ khớp tên công cụ tương đương Qwen3.6-35B-A3B và vượt mô hình nền cục bộ tương ứng của nó tám kết quả định tuyến.
titleTag: >
  Giới thiệu WebBrain Compass Tiny v1 - Blog WebBrain
ogTitle: >
  WebBrain Compass Tiny v1: định tuyến công cụ trình duyệt Compact ở edge
ogDescription: >
  Cái nhìn đầu tiên vào bản xem trước mô hình Compact 2.6B của WebBrain, benchmark định tuyến công cụ của nó, và những gì một bản phát hành open-weights đòi hỏi.
twitterTitle: >
  WebBrain Compass Tiny v1: mô hình Compact cỡ edge
twitterDescription: >
  Compass Tiny v1 sánh ngang mô hình Qwen 35B về định tuyến tên công cụ Compact của WebBrain. Sắp có thêm kiểm thử và công việc cho v1.1/v2.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compass Tiny v1 là mô hình cỡ edge đầu tiên của chúng tôi được xây dựng cho vòng lặp công cụ trình duyệt Compact.** Chúng tôi không tuyên bố rằng 2.6B tham số sánh được mô hình 35B về suy luận tổng quát. Những gì bộ kiểm thử đầu tiên này cho thấy hẹp hơn: một chính sách định tuyến tập trung và có căn cứ có thể khiến mô hình nhỏ trở nên hữu ích bên trong một tác nhân trình duyệt thực thụ. Compass sánh ngang Qwen3.6-35B-A3B ở việc chọn tên công cụ mong đợi, và vượt mô hình nền LFM2.5-2.6B mà nó được huấn luyện từ đó tám kết quả định tuyến. Qwen3.8-27B vẫn là dẫn đầu về chất lượng ở bất kỳ đâu chi phí và dấu chân triển khai của nó phù hợp.
---

## Phiên bản ngắn gọn

Compass Tiny v1 hiện là bản xem trước riêng tư. Chúng tôi đang chuẩn bị một bản phát hành open-weights để nó có thể được tải về và chạy cục bộ, khi các kiểm tra còn lại về phát hành, nguồn gốc và đóng gói hoàn tất. Cho đến khi công việc đó xong, đây không phải là bản tải công khai, và bài viết này không phải thông báo phát hành.

Mô hình được tinh chỉnh cho ba hành vi Compact trong WebBrain:

1. Trả lời hoặc đặt câu hỏi làm rõ khi đó là bước tiếp theo hợp lý.
2. Phát ra một lời gọi công cụ Compact có căn cứ khi ngữ cảnh trang hỗ trợ.
3. Kiên nhẫn hoặc leo thang khi thực thi trực tiếp là không hợp lý.

Điều đó hẹp hơn "trở thành mô hình thông minh hơn một cách phổ quát", và sự hẹp chính là điểm mấu chốt. Một tác nhân trình duyệt phải chọn hành động tiếp theo từ một tập công cụ bị giới hạn.

## Chúng tôi đã đo lường những gì

Chúng tôi đã chạy bộ kiểm thử Compact Chrome hiện tại: 100 trường hợp hành động đầu tiên và 100 kịch bản có trạng thái. Mười một trong số các kịch bản cố ý nằm ngoài phạm vi của Compact, nên chúng bị loại khỏi mẫu số chất lượng kịch bản. Còn lại 89 kịch bản được chấm điểm.

Bảng báo cáo hai tín hiệu khác nhau. Hành động tham chiếu chính xác nghĩa là công cụ và đối số khớp với hành động tiếp theo chuẩn. Tên công cụ mong đợi ghi nhận mô hình đã hướng tới đúng công cụ ngay cả khi đối số khác nhau, đo định tuyến chứ không phải một tác vụ trình duyệt hoàn thành.

Hành động tiếp theo chuẩn được viết bởi Sonnet. Nó đóng vai trò tham chiếu hồi quy, không phải chân lý cho mọi chiến lược trình duyệt trực tiếp hợp lý: một mô hình cẩn trọng có thể kiểm tra điều gì đó trước khi nhấp trực tiếp. Hãy lưu ý điều đó khi đọc cột tham chiếu chính xác.

| Mô hình | Tham số | Lời gọi có cấu trúc ở lượt đầu | Hành động tham chiếu chính xác (trong 89) | Tên công cụ mong đợi (trong 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B nền (cục bộ) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Vì vậy Compass không vượt mô hình 35B ở tham chiếu nghiêm ngặt. Nó sánh ngang ở định tuyến tên công cụ trong bộ kiểm thử Compact này. Nó cũng đạt 30 kết quả tên công cụ mong đợi cao hơn Qwen 9B và tám cao hơn mô hình nền LFM cục bộ. Với một mô hình được thiết kế để chạy gần rìa sản phẩm, nơi kích cỡ, VRAM, độ trễ và khả năng kiểm soát quan trọng ngang năng lực tổng quát thô, đó là một vị trí khởi đầu tốt.

## So sánh có kiểm soát với mô hình nền

Hàng mô hình nền là phép so sánh chúng tôi quan tâm nhất. Chúng tôi đã phục vụ cục bộ bản sửa đổi nền `LiquidAI/LFM2.5-2.6B` được ghim thông qua cùng phiên bản vLLM, bộ phân tích LFM2, tokenizer, độ chính xác BF16, cửa sổ ngữ cảnh 32K, prompt Compact, công cụ và harness benchmark mà chúng tôi dùng cho Compass.

Mô hình nền tạo ra 80 lời gọi có cấu trúc ở lượt đầu, bốn hành động kịch bản tham chiếu chính xác và 34 kết quả tên công cụ mong đợi. Compass tạo ra 81, bốn và 42. Trong phép đo cố ý hẹp này, fine-tune giữ nguyên số lượng tham chiếu chính xác và bổ sung tám kết quả định tuyến Compact mong đợi.

Đó là một kết quả có giới hạn và chúng tôi muốn báo cáo đúng như vậy. Compass không tạo bước nhảy trí tuệ tổng quát lớn so với mô hình nền của nó. Huấn luyện đặc thù WebBrain đã dịch chuyển chính sách định tuyến hành động tiếp theo theo hướng chúng tôi mong muốn, mà không làm mô hình lớn thêm chút nào.

## Nơi các mô hình lớn hơn vẫn thắng

Qwen3.8-27B là mô hình tốt nhất trong phép so sánh này nếu ngân sách và dấu chân triển khai của nó chấp nhận được. Nó có điểm tham chiếu chính xác cao nhất, phát ra lời gọi công cụ ở lượt đầu gần như mọi lần, và hoàn thành các kịch bản nhanh trong lần chạy này.

Compass không được định vị để thay thế lớp đó. Tuyên bố nhỏ hơn: một mô hình chuyên biệt 2.6B đã có thể xử lý một quyết định WebBrain Compact có phạm vi rõ ràng, nên mọi bước trình duyệt rủi ro thấp không còn phải đi qua một bộ lập kế hoạch lớn hơn nhiều.

Qwen3.6-35B-A3B cũng là một điểm tham chiếu quan trọng, và việc nó hòa với Compass ở tên công cụ mong đợi không nên bị đọc quá mức thành trí tuệ tổng quát ngang nhau. Đó là bằng chứng của chuyên môn hóa tác vụ. Nó không nói gì về suy luận rộng, lập trình, kiến thức, phạm vi đa ngôn ngữ, hay độ tin cậy trình duyệt dài hạn.

## Điều gì xảy ra tiếp theo

Việc đánh giá mới chỉ bắt đầu. Chúng tôi đang bổ sung thêm nhiều bề mặt trình duyệt, quỹ đạo dài hơn, khôi phục kết quả công cụ, hành vi leo thang được hiệu chuẩn, và các trường hợp đa ngôn ngữ rộng hơn.

Lộ trình đang thực hiện có Compass v1.1 và cuối cùng là v2, với nhiều dữ liệu hơn, đánh giá đúng mục tiêu hơn và các tạo tác phát hành rõ ràng hơn. Nếu công việc đó thành hiện thực, bản xem trước riêng tư này trở thành một lựa chọn open-weights cho các đội muốn hành vi Compact gốc của WebBrain mà không phải định tuyến mọi hành động qua một mô hình đám mây lớn.

## Ghi chú về khả năng tái lập

Mọi mô hình trong bảng đều chạy trên cùng harness Compact Chrome và cùng schema công cụ có cấu trúc. Trình chạy ghi lại phản hồi tiếp theo và không thực thi hành động trình duyệt, nên các con số này là số liệu định tuyến chứ không phải tỷ lệ thành công đầu-cuối. Tuyến nhà cung cấp, hành vi lấy mẫu và bản sửa đổi mô hình đều thay đổi theo thời gian, nên hãy xem đây là một ảnh chụp benchmark có ngày tháng chứ không phải bảng xếp hạng thường trực.

Thẻ: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
