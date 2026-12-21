---
title: >
  WebMCP: Trang web như Công cụ cho Tác nhân AI, và Vì sao Chúng tôi Háo hức
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP cho phép các trang web cung cấp các công cụ có cấu trúc cho tác nhân AI. Cuộc trò chuyện với đội ngũ Gemini-in-Chrome của Google đang thúc đẩy chúng tôi tiến tới tích hợp, và chúng tôi không thể hào hứng hơn.
excerpt: >
  Một chuẩn trình duyệt mới cho phép các trang web trao cho tác nhân AI một thực đơn hành động thay vì bắt chúng nheo mắt nhìn ảnh chụp màn hình. Một issue trên GitHub đã châm ngòi cho cuộc trò chuyện có thể thay đổi cách WebBrain làm việc với web.
titleTag: >
  WebMCP: Trang web như Công cụ cho Tác nhân AI - Blog WebBrain
ogTitle: >
  WebMCP: Trang web như Công cụ cho Tác nhân AI, và Vì sao Chúng tôi Háo hức
ogDescription: >
  WebMCP cho phép các trang web cung cấp các công cụ có cấu trúc cho tác nhân AI. Cuộc trò chuyện với đội ngũ Gemini-in-Chrome của Google đang thúc đẩy chúng tôi tiến tới tích hợp.
twitterTitle: >
  WebMCP + WebBrain: Háo hức với Web tác nhân
twitterDescription: >
  WebMCP cho phép các trang web cung cấp các công cụ có cấu trúc cho tác nhân AI. Cuộc trò chuyện trên GitHub với đội ngũ Gemini-in-Chrome của Google khiến chúng tôi suy nghĩ lại về cách WebBrain tương tác với web.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Ngay lúc này, nếu bạn xem một tác nhân AI tương tác với một trang web, bạn sẽ thấy một điều nực cười: một mô hình hàng tỷ tham số nheo mắt nhìn ảnh chụp màn hình, đoán xem hình chữ nhật xanh nào là nút gửi, quét các phần tử DOM và hy vọng không có gì di chuyển kể từ lần tải lại gần nhất. Nó hoạt động, kiểu vậy. Nhưng đó là tương đương với việc đọc thư bằng cách mô tả hình dáng từng chữ cái cho một người viết thư pháp.

Có một cách tốt hơn, và nó đang đến với trình duyệt.

## WebMCP là gì?

[WebMCP](https://github.com/webmachinelearning/webmcp) là một chuẩn web được đề xuất — do các kỹ sư tại Google và Microsoft đồng tác giả, được ươm mầm thông qua W3C's Web Machine Learning Community Group — cho phép các trang web cung cấp trực tiếp các "công cụ" có cấu trúc cho các tác nhân AI chạy trong trình duyệt.

Thay vì tác nhân dịch ngược giao diện của một trang để tìm cách tìm kiếm, lọc, đặt chỗ hay mua hàng, chính trang đó khai báo những gì nó có thể làm: đây là các công cụ, đây là đầu vào, đây là đầu ra. Tác nhân đọc thực đơn và gọi các hàm. Không ảnh chụp màn hình. Không phỏng đoán. Không các bộ chọn CSS mong manh vỡ vụn mỗi khi trang phát hành bản thiết kế lại.

Bề mặt API gọn gàng. Một trang đăng ký các công cụ thông qua `document.modelContext.registerTool()` — các hàm JavaScript có tên, mô tả và định nghĩa đầu vào JSON Schema. Tác nhân khám phá chúng, ghép ý định của người dùng với đúng công cụ và gọi nó. Trình duyệt làm trung gian cho toàn bộ quá trình.

## Thử nghiệm origin

WebMCP đã ra mắt trong Chrome 146 Canary vào đầu năm 2026, và tính đến tháng 6 năm 2026, Chrome 149 có một [thử nghiệm origin](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) đang mở. Đặc tả vẫn là Bản thảo của Community Group — chưa nằm trên chuẩn đường chính thức của W3C — nhưng lộ trình đã rõ ràng. Angular có hỗ trợ thử nghiệm. Cloudflare Browser Run hỗ trợ nó. Hệ sinh thái đang chuyển động.

Các benchmark ban đầu cho thấy mức giảm khoảng 67% chi phí tính toán so với tương tác tác nhân dựa trên ảnh chụp màn hình. Mức sử dụng token giảm mạnh — một số ước tính cho rằng hiệu quả hơn 89% so với các cách tiếp cận dựa trên điểm ảnh. Đó không phải là cải thiện nhỏ nhặt. Đó là khoảng cách giữa một mô hình cục bộ thực sự có thể giúp ích và một mô hình chết đuối trong ngữ cảnh trước khi bấm được một nút.

## Vì sao điều này quan trọng với WebBrain

WebBrain đọc DOM và cây khả năng tiếp cận. Nó không chụp ảnh màn hình. Điều đó đã đặt chúng tôi ở vị thế tốt hơn so với các tác nhân dựa trên điểm ảnh, nhưng chúng tôi vẫn đối mặt một vấn đề nền tảng: trang web được thiết kế cho mắt người, không phải cho một mô hình ngôn ngữ đang cố tìm ra phần tử nào để tương tác.

WebMCP thay đổi bài toán. Nếu một trang cung cấp các năng lực của nó dưới dạng công cụ có cấu trúc, mô hình lập kế hoạch của chúng tôi không cần diễn giải các trạng thái UI mơ hồ để hành động — nó chỉ cần chọn đúng công cụ và điền các tham số. Điều đó nhanh hơn, rẻ hơn, đáng tin cậy hơn và an toàn hơn, vì tác nhân hoạt động trong một bề mặt được xác định thay vì được toàn quyền trên mọi phần tử của trang.

## Cuộc trò chuyện khởi nguồn mọi thứ

Vào ngày 8 tháng 7, [Dominic Farolino](https://github.com/domfarolino) — một trong những lực lượng thúc đẩy WebMCP và đội ngũ Gemini-in-Chrome — đã mở [issue #305](https://github.com/webbrain-one/webbrain/issues/305) trên repo của chúng tôi. Đề xuất rất đơn giản: WebBrain có thể tìm các công cụ WebMCP thông qua Chrome DevTools Protocol và nạp chúng vào ngữ cảnh của mô hình, mang lại cho tác nhân một cái nhìn có cấu trúc về những gì trang có thể làm trước khi nó thử làm bất cứ điều gì.

Đây chính xác là kiểu trò chuyện chúng tôi yêu thích. Một đội ngũ bên ngoài với kinh nghiệm sâu về nền tảng trình duyệt, nhìn vào WebBrain và hỏi: làm sao để điều này hoạt động tốt hơn? Việc tích hợp có thể khá thẳng tuột — khám phá công cụ qua CDP, trình ra cho mô hình lập kế hoạch, để mô hình chọn — nhưng hàm ý của nó rất đáng kể. Điều đó có nghĩa WebBrain có thể hoạt động ở hai tầng: phương án dự phòng đa dụng là đọc DOM khi không có gì khác khả dụng, và lối đi nhanh là dùng các công cụ được khai báo khi trang cung cấp chúng.

Chúng tôi hào hứng về điều này. Thật lòng.

## Một lời mời

Đây là những gì xảy ra khi những người từ các góc khác nhau của hệ sinh thái va chạm nhau. Dominic đang xây dựng AI gốc-trình-duyệt tại Google. Chúng tôi đang xây dựng các tác nhân trình duyệt cục bộ trước. WebMCP là cây cầu nối giữa họ, và việc một người từ thế giới đó chủ động liên hệ với chúng tôi cho thấy tất cả chúng ta đang giải quyết cùng một vấn đề từ những góc nhìn khác nhau.

Chúng tôi muốn nhiều hơn những va chạm như thế này.

Nếu bạn đang làm việc trên thứ gì đó lân cận với tác nhân trình duyệt — dù là tiện ích mở rộng trình duyệt, mô hình cục bộ, công cụ trợ năng, máy chủ MCP, hay một sản phẩm dựa vào tự động hóa web — hãy đến nói chuyện với chúng tôi. Mở một issue. Bắt đầu một thảo luận. Chia sẻ những ý tưởng "faydali" của bạn: những thứ hữu ích, những thứ kỳ lạ, những thứ bạn không thể ngừng nghĩ về.

Web tác nhân sẽ không tự xây dựng lấy chính nó. Nhưng có lẽ nó sẽ tự xây dựng nếu đủ người nắm những mảnh ghép khác nhau bắt đầu trao đổi ghi chú.

[Tham gia cuộc trò chuyện trên GitHub](https://github.com/webbrain-one/webbrain/issues/305) — và mang theo những ý tưởng táo bạo nhất của bạn.
