---
title: >
  Giới thiệu WebBrain Compass Tiny: định tuyến công cụ Compact cỡ edge cho WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 là bản xem trước riêng tư của mô hình 2.6B được xây dựng cho vòng lặp công cụ Compact của WebBrain. Trong bộ kiểm tra định tuyến đầu tiên của chúng tôi, nó sánh ngang Qwen3.6-35B-A3B về tuân thủ tên công cụ và vượt mô hình nền LFM2.5 cục bộ mà nó được huấn luyện từ đó tám kết quả định tuyến, ở kích cỡ dành cho triển khai edge.
excerpt: >
  Mô hình 2.6B không thay thế mô hình 35B trong suy luận tổng quát. Nhưng bên trong vòng lặp định tuyến Compact hẹp, mang hình thái production của WebBrain, Compass Tiny v1 đạt mức tuân thủ tên công cụ tương đương Qwen3.6-35B-A3B và vượt mô hình nền cục bộ tương ứng tám kết quả định tuyến.
titleTag: >
  Giới thiệu WebBrain Compass Tiny v1 - Blog WebBrain
ogTitle: >
  WebBrain Compass Tiny v1: định tuyến công cụ trình duyệt Compact ở edge
ogDescription: >
  Cái nhìn đầu tiên vào bản xem trước mô hình Compact 2.6B của WebBrain, benchmark định tuyến công cụ của nó, và những gì cần có cho một bản phát hành open-weights.
twitterTitle: >
  WebBrain Compass Tiny v1: mô hình Compact cỡ edge
twitterDescription: >
  Compass Tiny v1 sánh ngang mô hình Qwen 35B về định tuyến tên công cụ WebBrain Compact. Sẽ có thêm kiểm thử và công việc cho v1.1/v2.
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
  **WebBrain Compass Tiny v1 là mô hình cỡ edge đầu tiên của chúng tôi được xây dựng cho vòng lặp công cụ trình duyệt Compact.** Chúng tôi không tuyên bố rằng 2.6B tham số sánh được mô hình 35B về suy luận tổng quát. Điều bộ kiểm tra đầu tiên này cho thấy hẹp hơn: một chính sách định tuyến tập trung và có căn cứ có thể khiến mô hình nhỏ trở nên hữu ích bên trong một agent trình duyệt thực thụ. Compass sánh ngang Qwen3.6-35B-A3B ở việc chọn tên công cụ dự kiến, và vượt mô hình nền LFM2.5-2.6B mà nó được huấn luyện từ đó tám kết quả định tuyến. Qwen3.8-27B vẫn dẫn đầu về chất lượng ở bất cứ đâu chi phí và footprint của nó phù hợp.
---

## Bản tóm tắt

Compass Tiny v1 hiện là bản xem trước riêng tư. Chúng tôi đang chuẩn bị một bản phát hành open-weights để nó có thể được tải về và chạy cục bộ, khi các bước kiểm tra còn lại về phát hành, nguồn gốc và đóng gói hoàn tất. Cho đến khi công việc đó xong, đây không phải là bản tải về công khai, và bài viết này không phải một thông báo phát hành.

Mô hình được tinh chỉnh cho ba hành vi Compact trong WebBrain:

1. Trả lời hoặc đặt câu hỏi làm rõ khi đó là bước tiếp theo hợp lý.
2. Phát ra một lời gọi công cụ Compact có căn cứ khi ngữ cảnh trang hỗ trợ điều đó.
3. Kiềm chế hoặc leo thang khi việc thực thi trực tiếp không hợp lý.

Điều đó hẹp hơn "trở thành một mô hình thông minh hơn một cách phổ quát", và sự hẹp chính là điểm mấu chốt. Một agent trình duyệt phải chọn hành động tiếp theo từ một tập công cụ bị ràng buộc.

## Những gì chúng tôi đo

Chúng tôi đã chạy bộ kiểm tra Compact Chrome hiện tại: 100 trường hợp hành động đầu tiên và 100 kịch bản có trạng thái. Mười một kịch bản cố ý nằm ngoài phạm vi của Compact, nên chúng bị loại khỏi mẫu số của điểm chất lượng kịch bản. Còn lại 89 kịch bản được chấm.

Bảng báo cáo hai tín hiệu khác nhau. Hành động tham chiếu chính xác nghĩa là công cụ và đối số khớp với hành động tiếp theo chuẩn. Tên công cụ dự kiến ghi nhận mô hình vì đã với tới đúng công cụ ngay cả khi đối số khác nhau, đo định tuyến chứ không phải một tác vụ trình duyệt đã hoàn thành.

Hành động tiếp theo chuẩn được viết bởi Sonnet. Nó đóng vai trò tham chiếu hồi quy, không phải oracle cho mọi chiến lược trình duyệt trực tiếp hợp lý: một mô hình cẩn trọng có thể kiểm tra cái gì đó trước khi bấm trực tiếp. Hãy nhớ điều đó khi đọc cột tham chiếu chính xác.

| Mô hình | Tham số | Lời gọi có cấu trúc ở lượt đầu | Hành động tham chiếu chính xác (trong 89) | Tên công cụ dự kiến (trong 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| Mô hình nền LFM2.5-2.6B (cục bộ) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Vì vậy Compass không đánh bại mô hình 35B theo tham chiếu nghiêm ngặt. Nó sánh ngang về định tuyến tên công cụ trong bộ kiểm tra Compact này. Nó cũng đạt 30 kết quả tên công cụ dự kiến cao hơn Qwen 9B và tám cao hơn mô hình nền LFM cục bộ. Với một mô hình được tạo để chạy ở gần rìa sản phẩm, nơi kích cỡ, VRAM, độ trễ và khả năng kiểm soát quan trọng ngang với năng lực tổng quát thô, đó là một vị trí khởi đầu tốt.

## Phép so sánh mô hình nền được kiểm soát

Dòng mô hình nền là phép so sánh chúng tôi quan tâm nhất. Chúng tôi đã phục vụ bản sửa đổi nền `LiquidAI/LFM2.5-2.6B` được ghim một cách cục bộ thông qua cùng phiên bản vLLM, bộ phân tích LFM2, tokenizer, độ chính xác BF16, cửa sổ ngữ cảnh 32K, prompt Compact, công cụ và harness benchmark mà chúng tôi dùng cho Compass.

Mô hình nền tạo ra 80 lời gọi có cấu trúc ở lượt đầu, bốn hành động kịch bản tham chiếu chính xác và 34 kết quả tên công cụ dự kiến. Compass tạo ra 81, bốn và 42. Trong phép đo cố ý hẹp này, fine-tune giữ số lượng tham chiếu chính xác nguyên như cũ và thêm tám kết quả định tuyến Compact dự kiến.

Đó là một kết quả có giới hạn và chúng tôi muốn báo cáo đúng như vậy. Compass không tạo ra bước nhảy rộng về trí tuệ tổng quát so với mô hình nền của nó. Việc huấn luyện đặc thù WebBrain đã dịch chuyển chính sách định tuyến hành động tiếp theo theo hướng chúng tôi muốn, mà không làm mô hình lớn thêm chút nào.

## Nơi các mô hình lớn hơn vẫn thắng

Qwen3.8-27B là mô hình tốt nhất trong phép so sánh này nếu ngân sách và footprint triển khai của nó chấp nhận được. Nó có điểm tham chiếu chính xác cao nhất, phát ra lời gọi công cụ ở lượt đầu gần như mọi lần, và hoàn thành các kịch bản nhanh chóng trong lượt chạy này.

Compass không được định vị như sự thay thế cho lớp đó. Tuyên bố nhỏ hơn: một mô hình chuyên biệt 2.6B đã có thể xử lý một quyết định WebBrain Compact có phạm vi rõ ràng, nên mỗi bước trình duyệt rủi ro thấp không còn phải đi qua một planner lớn hơn nhiều.

Qwen3.6-35B-A3B cũng là một điểm tham chiếu quan trọng, và thế hòa của nó với Compass về tên công cụ dự kiến không nên được hiểu quá mức là trí tuệ tổng quát ngang nhau. Đó là bằng chứng của chuyên biệt hóa tác vụ. Nó không nói gì về suy luận rộng, lập trình, kiến thức, độ phủ đa ngôn ngữ hay độ tin cậy trình duyệt dài hạn.

## Điều gì xảy ra tiếp theo

Việc đánh giá mới chỉ bắt đầu. Chúng tôi đang bổ sung thêm nhiều bề mặt trình duyệt, chuỗi hành động dài hơn, khôi phục từ kết quả công cụ, hành vi leo thang được hiệu chuẩn và các trường hợp đa ngôn ngữ rộng hơn.

Lộ trình đang làm có Compass v1.1 và cuối cùng là v2, với nhiều dữ liệu hơn, các đánh giá nhắm mục tiêu hơn và artifact phát hành rõ ràng hơn. Nếu công việc đó thành hiện thực, bản xem trước riêng tư này sẽ trở thành một lựa chọn open-weights cho các đội muốn hành vi Compact gốc của WebBrain mà không phải định tuyến mọi hành động qua một mô hình đám mây lớn.

## Ghi chú về khả năng tái lập

Mọi mô hình trong bảng đều chạy với cùng harness Compact Chrome và cùng schema công cụ có cấu trúc. Runner ghi lại phản hồi tiếp theo và không thực thi hành động trình duyệt, nên các con số này là số liệu định tuyến chứ không phải tỷ lệ thành công end-to-end. Tuyến của nhà cung cấp, hành vi lấy mẫu và bản sửa đổi mô hình đều thay đổi theo thời gian, vì vậy hãy đọc đây như một ảnh chụp benchmark có ngày chứ không phải một bảng xếp hạng thường trực.

Thẻ: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
