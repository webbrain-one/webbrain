---
title: >
  WebBrain for Websites: plugin WordPress đã ra mắt
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites đưa trợ lý AI lên trang WordPress của bạn. Xem thông tin phát hành và hướng dẫn cài đặt, bao gồm các tùy chọn kiểm soát sự đồng ý của khách truy cập.
excerpt: >
  Trợ lý AI cho trang WordPress của bạn đã ra mắt. Xem cách cài đặt tệp ZIP plugin cập nhật và cấu hình cổng xin đồng ý tùy chọn cho khách truy cập.
titleTag: >
  WebBrain for Websites: plugin WordPress đã ra mắt - Blog WebBrain
ogTitle: >
  WebBrain for Websites: plugin WordPress đã ra mắt
ogDescription: >
  WebBrain for Websites đặt một trợ lý AI ngay trên trang WordPress của bạn. Xem thông tin phát hành và hướng dẫn cài đặt.
twitterTitle: >
  WebBrain for Websites: plugin WordPress đã ra mắt
twitterDescription: >
  Trợ lý AI cho trang WordPress của bạn đã ra mắt. Xem hướng dẫn cài đặt plugin cập nhật.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain for Websites — trợ lý AI chạy ngay trên trang web của riêng bạn — hiện đã có mặt dưới dạng plugin WordPress.** Plugin gốc ra mắt vào ngày 23 tháng 12. Xem hướng dẫn cài đặt thủ công cập nhật bên dưới trong thời gian danh sách trên WordPress.org đang được xét duyệt.
---

Trước hết, xin làm rõ sản phẩm này là gì. Đây **không phải** là tiện ích mở rộng trình duyệt. WebBrain for Websites là sản phẩm đặt một trợ lý AI lên chính trang web của *bạn*: khách truy cập hỏi về các trang của bạn, và nó trả lời dựa trên nội dung của bạn. Plugin WordPress là cách đơn giản nhất để thêm nó vào một trang WordPress.

## Cài đặt plugin cập nhật (tệp ZIP)

Hồ sơ niêm yết plugin đã được gửi lên thư mục WordPress.org vào ngày 23 tháng 12. Trong khi chờ xét duyệt, hãy dùng tệp ZIP cập nhật ngay khi được phát hành. Để có cổng xin đồng ý của khách truy cập đã được sửa lỗi, hãy đợi phiên bản **1.0.1 trở lên** thay vì cài gói 1.0.0 ban đầu:

1. Tìm bản phát hành dành riêng cho WordPress trên [trang releases](https://github.com/webbrain-one/webbrain/releases). Tải xuống `webbrain-ai-assistant-for-websites-1.0.1.zip` (hoặc phiên bản plugin WordPress mới hơn) khi có sẵn, và đối chiếu với tệp `SHA256SUMS` của bản phát hành đó. Nếu phiên bản đã sửa chưa được liệt kê, hãy đợi đến khi nó ra mắt.
2. Trong trang quản trị WordPress của bạn, vào **Plugins → Add New Plugin → Upload Plugin**, tải tệp ZIP lên và kích hoạt.
3. Mở **Settings → WebBrain**, tạo trang của bạn tại [sites.webbrain.one](https://sites.webbrain.one/dashboard), dán Site ID của bạn vào, đọc kỹ thông báo xử lý trên máy chủ lưu trữ (hosted-processing disclosure), đánh dấu vào ô đồng ý và bật lên.

Cho lần thiết lập đầu tiên, chế độ **Ask only** là điểm khởi đầu được khuyến nghị — trợ lý trả lời câu hỏi về các trang của bạn mà không thực hiện bất kỳ hành động nào.

## Những gì plugin làm

- **Chỉ kích hoạt khi có sự đồng ý rõ ràng (opt-in).** Không có yêu cầu ra bên ngoài nào được gửi đi trước khi bạn cấu hình plugin và xác nhận đồng ý trong trang quản trị. Trang web của bạn hoàn toàn im lặng cho đến khi bạn quyết định khác đi.
- **Trình tải chính thức.** Plugin tải `https://sites.webbrain.one/embed.js` thông qua các API script chuẩn của WordPress (`data-site-id`, `defer`) — không có thẻ script bên thứ ba nào bị lén chèn phía sau lưng bạn.
- **Nhắm mục tiêu trang.** Hiển thị trợ lý trên tất cả các trang công khai, chỉ bài viết, hoặc các trang được chọn. Mặc định nó bỏ qua `wp-admin`, trang đăng nhập, bản xem trước, nội dung riêng tư hoặc đặt mật khẩu, cùng các trang thanh toán và tài khoản WooCommerce.
- **Nút Ask Button và shortcode.** Một khối Gutenberg tùy chọn **WebBrain Ask Button** và shortcode `[webbrain_ask]` cho phép bạn đặt trợ lý vào đúng vị trí mong muốn. Cả hai đều không gửi yêu cầu AI khi tải trang.
- **Cổng xin đồng ý.** Khi bật cổng xin đồng ý tùy chọn của khách truy cập trong bản 1.0.1 trở lên, cổng cục bộ sẽ chờ lựa chọn rõ ràng của khách truy cập hoặc sự đồng ý xác nhận từ WordPress Consent API ở chế độ opt-in trước khi tải đoạn mã nhúng. Việc cho phép mặc định không được coi là đồng ý. Hãy xóa bộ nhớ đệm trang và script sau khi cập nhật; việc rút lại đồng ý sẽ dừng trợ lý ở lần tải trang tiếp theo.
- **An toàn cho Multisite.** Cô lập cài đặt theo từng trang cho WordPress Multisite, và dọn sạch cài đặt plugin khi gỡ cài đặt.

## Những lưu ý thẳng thắn

- Hồ sơ trên WordPress.org đã được nộp vào ngày 23 tháng 12 và quy trình phê duyệt tách biệt với bản phát hành trên GitHub. Chỉ sử dụng tệp ZIP cập nhật khi nó đã sẵn sàng (các bước ở trên).
- Trợ lý sử dụng **xử lý trên máy chủ lưu trữ (hosted processing)**: câu hỏi của khách truy cập được xử lý bởi dịch vụ WebBrain. Đó chính xác là lý do quá trình thiết lập yêu cầu bạn xem thông báo công khai và đồng ý rõ ràng trước khi bật bất cứ thứ gì.
- Phiên bản 1.0.0 là bản phát hành ban đầu; 1.0.1 chứa cổng xin đồng ý tùy chọn của khách truy cập đã được sửa lỗi. Nếu bạn đã cài 1.0.0, hãy cập nhật khi tệp ZIP mới khả dụng. Nếu có sự cố phát sinh, vui lòng [mở một issue](https://github.com/webbrain-one/webbrain/issues).

## Liên kết

- Mã nguồn: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Tài liệu: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Chính sách quyền riêng tư](https://www.webbrain.one/privacy) · [Điều khoản dịch vụ](https://www.webbrain.one/terms)

## Tổng kết

WebBrain for Websites mang trợ lý AI đến với các trang WordPress, đi kèm cơ chế opt-in của quản trị viên, cổng xin đồng ý tùy chọn của khách truy cập và khả năng cô lập cài đặt Multisite. Hãy kiểm tra trang releases để lấy tệp ZIP WordPress đã sửa lỗi (1.0.1 trở lên) trước khi cài đặt hoặc cập nhật.