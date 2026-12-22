---
title: >
  Giới thiệu Chế độ Tầm nhìn (còn gọi là "chế độ Tesla"): WebBrain chỉ bằng thị giác
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Chế độ Tầm nhìn (còn gọi là "chế độ Tesla") cho phép WebBrain hành động chỉ bằng thị giác. Giống như một chiếc Tesla chạy bằng camera, các Act run của WebBrain chỉ nhìn trang dưới dạng ảnh chụp màn hình và thao tác bằng chuột và bàn phím. Tắt nó đi và WebBrain hoạt động giống Waymo hơn, bổ sung cây khả năng truy cập của trang.
excerpt: >
  Chế độ Tầm nhìn (còn gọi là "chế độ Tesla") giúp các Act run nhìn trang qua ảnh chụp màn hình, giống như chiếc xe chạy chỉ bằng camera. Tắt nó đi và WebBrain hoạt động giống Waymo hơn, đồng thời đọc cả cấu trúc trang.
titleTag: >
  Giới thiệu Chế độ Tầm nhìn - Blog WebBrain
ogTitle: >
  Giới thiệu Chế độ Tầm nhìn (còn gọi là "chế độ Tesla")
ogDescription: >
  Chế độ Tầm nhìn của WebBrain (còn gọi là "chế độ Tesla"): ảnh chụp màn hình vào, chuột và bàn phím ra. Tắt nó đi và nó hoạt động giống Waymo hơn, với cây khả năng truy cập như một cảm biến bổ sung.
twitterTitle: >
  Giới thiệu Chế độ Tầm nhìn trong WebBrain
twitterDescription: >
  Chỉ thị giác (còn gọi là "chế độ Tesla"), giống Tesla chạy bằng camera. Tắt nó đi để theo cách của Waymo: ảnh chụp màn hình cộng với cây khả năng truy cập của trang.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Chế độ Tầm nhìn (còn gọi là "chế độ Tesla") nhìn web chỉ qua điểm ảnh.** Giống như chiếc Tesla chạy bằng camera, các Act run của WebBrain có thể vận hành trực tiếp từ ảnh chụp màn hình.
---

## Hai cách lái xe

Có hai cách nổi tiếng để chế tạo xe tự lái. Tesla đặt cược vào camera: xe nhìn đường như con người và suy ra mọi thứ còn lại từ hình ảnh. Waymo xếp chồng cảm biến: lidar, radar và camera, cùng bản đồ chi tiết, để xe không bao giờ phụ thuộc vào một loại đầu vào duy nhất.

Một agent trình duyệt cũng phải đưa ra lựa chọn tương tự.

Khi **Chế độ Tầm nhìn** (còn gọi là "chế độ Tesla") được bật, một Act run chỉ nhìn thấy tab dưới dạng ảnh chụp màn hình. Không có cây khả năng truy cập, không có tham chiếu phần tử và không có bộ chọn CSS trong góc nhìn của mô hình. Nó nhấp, gõ, cuộn và kéo theo tọa độ màn hình, giống như cách bạn làm với chuột và bàn phím.

Khi Chế độ Tầm nhìn **tắt**, WebBrain hoạt động giống Waymo hơn. Agent đọc cây khả năng truy cập của trang, nhắm phần tử theo tham chiếu và bộ chọn, và dùng ảnh chụp màn hình như một đầu vào bổ sung khi cần.

## Vì sao chỉ dùng thị giác

- **Nó hoạt động khi cấu trúc trang bị thiếu hoặc gây hiểu nhầm.** Các trình chỉnh sửa Canvas, bản đồ, biểu đồ, trò chơi và widget tùy chỉnh thường hiện thành một hộp trống trong cây khả năng truy cập. Trên màn hình, chúng hoàn toàn rõ ràng.
- **Nó thấy những gì bạn thấy.** Nếu một banner cookie che một nút, mô hình thấy banner, không phải một nút trông có thể nhấp trong DOM.
- **Các mô hình hiện đã làm tốt điều này.** Các mô hình thị giác hiện tại chỉ điểm đủ chính xác để bấm trúng các nút và liên kết nhỏ. WebBrain ánh xạ câu trả lời của chúng trở lại trang cho bạn, thông qua màn hình retina, độ phóng của trình duyệt và các mô hình trả lời theo tọa độ 0–1000.
- **Chi phí vẫn rẻ.** Một run bắt đầu từ một ảnh chụp màn hình toàn màn hình. Sau mỗi hành động, WebBrain chỉ gửi phần màn hình đã thay đổi, một khung toàn màn hình mới khi phần lớn thay đổi, hoặc một dòng "không có thay đổi nhìn thấy được". Mô hình có thể phóng to chữ nhỏ bất cứ khi nào cần.

## Khi nào Waymo thắng

Chỉ thị giác không phải lúc nào cũng đủ, và WebBrain tự động chuyển sang cây khả năng truy cập khi chỉ có cấu trúc trang mới làm được việc:

- trong vài bước quanh việc tải tệp lên, vì hộp chọn tệp gốc mở bên ngoài trang, nơi ảnh chụp màn hình không với tới;
- trong khi một quy trình làm việc của trang web chạy và sự hoàn thành phải được chứng minh dựa trên chính danh sách phần tử của trang;
- cho phần còn lại của tác vụ khi bạn yêu cầu đọc toàn bộ cuộc trò chuyện, vì WebBrain phải xác nhận đã đến tin nhắn cuối cùng;
- trên WhatsApp Web và Telegram, nơi WebBrain kiểm tra cuộc trò chuyện là với ai thông qua cấu trúc trang.

Khi việc tải tệp xong, hoặc khi run rời khỏi quy trình hay trang trò chuyện, nó quay lại chế độ thị giác với một ảnh chụp màn hình mới.

Bạn cũng có thể tự tắt Chế độ Tầm nhìn: khi bạn dùng một mô hình cục bộ nhỏ đọc văn bản tốt hơn điểm ảnh rất nhiều, hoặc khi bạn muốn nhắm phần tử chính xác nhất trên một trang có biểu mẫu dài. Nếu mô hình của bạn không nhận hình ảnh, WebBrain tự động quay lại cây khả năng truy cập.

## Cách sử dụng

Chế độ Tầm nhìn mặc định là **Tự động**, nên mọi Act run có mô hình chấp nhận hình ảnh đã dùng nó. Để thay đổi, mở **Cài đặt → Nâng cao → Chế độ Tầm nhìn** và chọn **Tự động** hoặc **Tắt**. **Kích thước ảnh chụp màn hình của Chế độ Tầm nhìn**, nằm cạnh đó, đánh đổi chi tiết lấy token: Tiết kiệm, Cân bằng hoặc Sắc nét.

Cài đặt của bạn được giữ nguyên: nếu bạn đã tắt Chế độ Tầm nhìn, nó vẫn tắt. Các run Ask và Dev không thay đổi, vì Chế độ Tầm nhìn chỉ áp dụng cho Act.

Hãy chọn chiếc xe phù hợp với con đường. Chúng tôi rất muốn biết bạn lái chiếc nào.

Tesla và Waymo là nhãn hiệu của các chủ sở hữu tương ứng. WebBrain không liên kết với công ty nào trong hai công ty; các tên gọi chỉ là một phép so sánh.

Thẻ: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
