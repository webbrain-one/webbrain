---
title: >
  WebBrain đọc bằng sáng chế: các hành động được đề xuất cho Google Patents, Espacenet và USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Mở một bằng sáng chế trên Google Patents, Espacenet, FreePatentsOnline hoặc USPTO và panel bên của WebBrain giờ đây cung cấp các hành động bằng sáng chế chỉ với một cú nhấp chuột: tóm tắt bằng sáng chế, tìm prior art và các bằng sáng chế tương tự, và trích xuất các yêu sách cùng tình trạng pháp lý.
excerpt: >
  Các viên hành động được đề xuất của WebBrain giờ đã bao phủ mảng bằng sáng chế. Một cú nhấp chuột tóm tắt bằng sáng chế kèm các định danh, các bên, ngày tháng và các yêu sách độc lập, tìm kiếm prior art trên Espacenet và Google Patents, hoặc liệt kê các yêu sách và tình trạng pháp lý mà trang hiển thị — tất cả chỉ đọc, kèm tuyên bố miễn trừ rằng đây không phải ý kiến pháp lý.
titleTag: >
  WebBrain đọc bằng sáng chế: các hành động được đề xuất cho Google Patents, Espacenet và USPTO - Blog WebBrain
ogTitle: >
  WebBrain đọc bằng sáng chế: tóm tắt, prior art, yêu sách và tình trạng
ogDescription: >
  Tóm tắt bằng sáng chế một cú nhấp chuột, tìm kiếm prior art trên Espacenet và Google Patents, và trích xuất yêu sách/tình trạng pháp lý — chỉ đọc, trên Chrome và Firefox.
twitterTitle: >
  WebBrain giờ đã đọc bằng sáng chế
twitterDescription: >
  Các trang Google Patents, Espacenet và USPTO giờ có hành động một cú nhấp chuột để tóm tắt, tìm prior art và trích yêu sách/tình trạng. Chỉ đọc. Chrome và Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Mảnh thứ bảy của [issue #335](https://github.com/webbrain-one/webbrain/issues/335) dành cho bằng sáng chế.** Mở một bằng sáng chế trên Google Patents, Espacenet, FreePatentsOnline hoặc USPTO và panel bên sẽ đề xuất **Tóm tắt bằng sáng chế này** (các định danh, bên được chuyển giao và nhà phát minh, ngày tháng, lĩnh vực kỹ thuật, vấn đề được giải quyết và cách diễn giải các yêu sách độc lập bằng ngôn ngữ đơn giản), **Tìm prior art và bằng sáng chế tương tự** (một tìm kiếm được render trên Espacenet và Google Patents), và **Trích xuất yêu sách và tình trạng pháp lý** (các yêu sách độc lập nguyên văn cộng với tình trạng mà trang báo cáo). Mọi thứ đều chỉ đọc: WebBrain không bao giờ nộp hay chỉnh sửa bất cứ gì, và mỗi bản tóm tắt đều nói rõ rằng đây không phải ý kiến pháp lý về phạm vi hay hiệu lực.
---

## Cùng một mẫu, trên những tài liệu dày đặc nhất

Bằng sáng chế là trang "đọc giúp tôi cả tường chữ này" tối thượng: một trang đầu gồm các định danh và ngày tháng, rồi đến phần yêu sách viết bằng ngôn ngữ pháp lý, rồi đến bản mô tả. Việc phát hiện có dạng URL — các cơ sở dữ liệu bằng sáng chế và USPTO — và các hành động đọc trang đang mở và, với prior art, dùng tìm kiếm bằng sáng chế được render của trình duyệt thay vì một API JSON mong manh.

## Bạn nhận được gì

- **Tóm tắt bằng sáng chế này** báo cáo tiêu đề, số công bố và số hồ sơ yêu cầu cấp bằng, bên được chuyển giao và nhà phát minh, ngày nộp và ngày ưu tiên, lĩnh vực kỹ thuật, vấn đề, và một bản tóm tắt các yêu sách độc lập bằng ngôn ngữ đơn giản, trích dẫn số các yêu sách mà nó dựa vào. Một tệp PDF bằng sáng chế đi qua cùng đường dẫn `read_pdf` như các PDF bài báo và nhãn.
- **Tìm prior art và bằng sáng chế tương tự** lấy tiêu đề, phân loại và các yêu sách, sau đó tìm kiếm trên Espacenet và Google Patents và nhóm các tài liệu sớm hơn hoặc liên quan kèm số công bố và liên kết — được dán nhãn là tìm kiếm khởi đầu, không phải ý kiến prior art chính thức.
- **Trích xuất yêu sách và tình trạng pháp lý** tái hiện đầy đủ các yêu sách độc lập, tóm tắt các yêu sách phụ thuộc, và báo cáo tình trạng mà trang hiển thị (hiệu lực, hết hạn, từ bỏ, đang chờ) kèm các sự kiện về gia đình bằng sáng chế và bảo trì, ghi chú rằng điều đó chưa được xác minh độc lập.

## Chỉ đọc và trung thực về giới hạn

Phạm vi và hiệu lực của bằng sáng chế là những vấn đề pháp lý, nên mọi hành động đều tuyên bố không phải ý kiến pháp lý và nói tình trạng nào được trang phản ánh thay vì khẳng định sổ đăng ký là cập nhật. Không có gì nộp, trả phí hay chỉnh sửa hồ sơ. Các gốc tìm kiếm (`patents.google.com/`) và các host giống hệt không nhận hành động bằng sáng chế.

## Khả năng sẵn có

Chrome và Firefox, trong WebBrain 50.10.1 trở lên. Đây là mảnh bằng sáng chế của [issue #335](https://github.com/webbrain-one/webbrain/issues/335); các mảnh khoa học, lập trình viên, sinh viên, pháp lý, y khoa và tài chính đã ra mắt trước đó, và các mảnh việc làm, bất động sản, tin tức, du lịch và hỗ trợ được lên kế hoạch tiếp theo theo cùng mẫu.
