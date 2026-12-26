---
title: >
  Gói Compass của bạn giờ có thể chạy một tác nhân lập trình
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion có thể phục vụ gói Compass cho các chương trình trên máy tính của bạn, vì vậy gói trả lời câu hỏi trong trình duyệt giờ cũng là mô hình đứng sau DeepSeek Harness. Một gói đăng ký, một tác nhân trình duyệt và một tác nhân lập trình.
excerpt: >
  Gói Compass trước đây chỉ có nghĩa là một trợ lý trong trình duyệt. Giờ nó còn có nghĩa là mô hình cho tác nhân lập trình trên máy của bạn — cùng gói, cùng hạn mức hàng tuần, hai công việc.
titleTag: >
  Gói Compass của bạn giờ có thể chạy một tác nhân lập trình - Blog WebBrain
ogTitle: >
  Gói Compass của bạn giờ có thể chạy một tác nhân lập trình
ogDescription: >
  Companion phục vụ Compass như một mô hình tương thích OpenAI trên 127.0.0.1, nên DeepSeek Harness có thể viết mã bằng gói bạn đã trả tiền. Tích hợp trình duyệt vẫn hoạt động, và nó không còn phải trả phí cho phần suy luận.
twitterTitle: >
  Gói Compass, kèm theo tác nhân lập trình
twitterDescription: >
  Cùng một hạn mức hàng tuần giờ bao gồm cả trợ lý trình duyệt và tác nhân trên máy của bạn. Đây là những gì điều đó thay đổi, và những gì không.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Cho đến nay, gói Compass chỉ có một ý nghĩa: một trợ lý trong trình duyệt của bạn. Companion mới thay đổi điều đó. Trên gói trả phí, nó giờ có thể phục vụ Compass cho các chương trình trên máy tính của bạn như một mô hình tương thích OpenAI thông thường, nghĩa là gói bạn trả tiền cũng có thể là mô hình đứng sau một tác nhân lập trình. Cùng hạn mức, cùng gói, thêm một công việc.
---

Đó là tiêu đề chính, và đáng nói thẳng vì nó thay đổi mục đích của gói đăng ký. Trước đây Compass bị giới hạn trong tab: hữu ích khi bạn đang duyệt web, nhàn rỗi trong phần còn lại của ngày. Phục vụ nó trên loopback biến nó thành mô hình cho bất cứ thứ gì bạn chạy cục bộ — và điều hiển nhiên nhất để chạy cục bộ là một tác nhân lập trình.

## Thực sự đã thay đổi điều gì

WebBrain Companion vốn luôn là một ứng dụng khay hệ thống, đặt các gói đăng ký của bạn trên một địa chỉ cục bộ. Từ bản phát hành này, nó có thể làm điều tương tự với chính Compass: mở bảng điều khiển trên gói trả phí, bật **Phục vụ WebBrain Compass cho các ứng dụng trên máy tính này**, và `compass` cùng `compass-max` xuất hiện tại `http://127.0.0.1:8327/v1` bên cạnh mọi thứ khác. Công tắc mặc định ở trạng thái tắt, nó chỉ lắng nghe trên loopback, quyền truy cập mạng phải giữ nguyên tắt, và dịch vụ từ chối các gói miễn phí cho lưu lượng này, nên đây là tính năng của gói trả phí chứ không phải thiết lập ai cũng bật được.

Bất kỳ máy khách tương thích OpenAI nào trên máy đều có thể dùng nó, không riêng harness này: OpenCode, Goose, Kilo Code, Aider và Pi dùng cùng URL gốc và tên mô hình, và [hướng dẫn về các tác nhân lập trình](/docs/coding-agents/) có thiết lập chính xác cho từng cái. DeepSeek Harness là một trong số đó, và trước hết nó là một tác nhân lập trình: nó lên kế hoạch, sửa tệp, chạy lệnh và kiểm thử.

## Một gói, hai công việc

| Công việc | Ai thực hiện | Tiêu tốn gì |
| --- | --- | --- |
| Trả lời câu hỏi về trang bạn đang xem, đọc biểu mẫu, điền biểu mẫu | Phần mở rộng WebBrain, Compass | Hạn mức hàng tuần của bạn |
| Viết và sửa mã, chạy bộ kiểm thử, đọc kho mã | DeepSeek Harness, cùng gói | Cùng hạn mức hàng tuần |

Trước đây, một tác nhân lập trình có nghĩa là hóa đơn thứ hai: một khóa API, một gói đăng ký riêng, hoặc một mô hình cục bộ mà bạn phải tự ước lượng cỡ và cài đặt. Giờ gói đã bao phủ trình duyệt của bạn cũng bao phủ luôn công việc lập trình hằng ngày, và trợ lý trình duyệt vẫn hoạt động trong khi bạn làm việc đó. Với ai còn lưỡng lự về gói trả phí, đó chính là lập luận: cùng số tiền mua được hai bề mặt thay vì một.

DeepSeek Harness là bạn đồng hành tốt cho việc này vì nó nhỏ gọn và thẳng thắn về bản chất của mình. Mọi thứ trong nó đều là plugin, kể cả bộ chuyển đổi mô hình, nên trỏ nó tới một endpoint cục bộ tương thích OpenAI là thay đổi thiết lập, không phải fork. Và nhật ký phiên của nó giữ cho mọi lời gọi công cụ đều xem xét được, điều quan trọng khi mô hình chạy trên gói tính theo mức dùng.

## Hãy thẳng thắn về nửa lập trình

Hai điều đúng cùng một lúc. Nó thực sự hữu ích cho một ngày làm việc toàn thay đổi nhỏ: script, một bản sửa lỗi kèm kiểm thử, đọc một kho mã lạ, nối hai tệp với nhau, một lần refactor mà bạn có thể mô tả trong một đoạn văn. Nó không phải mô hình lập trình đỉnh cao, và sẽ không gánh một thay đổi lớn nhiều tệp như một gói đăng ký lập trình chuyên dụng. Nếu phần lớn công việc của bạn giống loại thứ hai, hãy giữ harness trỏ tới một mô hình mạnh hơn và dùng Compass cho những gì Compass làm tốt.

Hạn mức cũng dùng chung, không nhân đôi. Compass trả phí được tính theo tuần, và một tác nhân lập trình gửi lại toàn bộ ngữ cảnh của nó trong mỗi lượt, nên một phiên dài tiêu tốn cùng một chiếc nồi mà việc lướt web của bạn cũng rút từ đó. Hãy theo dõi đồng hồ đo trong bảng điều khiển; mã 402 của phần mở rộng là dịch vụ báo rằng tuần đã hết, không phải phỏng đoán cục bộ.

Chính sách sử dụng hợp lý vẫn áp dụng, và nó được viết nhằm chống lại việc dùng tự động với khối lượng cao bất thường. Một người làm việc với tác nhân cả ngày không phải đối tượng nhắm tới; một đội tác nhân thì mới phải.

## Nửa trình duyệt vẫn là chiêu hay hơn

Phục vụ Compass như một mô hình là cái mới. Tích hợp cũ vẫn là thứ mọi người đánh giá thấp: một plugin nhỏ, `@webbrain/dsh-local`, đăng ký máy chủ MCP của WebBrain như một bộ công cụ stdio cục bộ, nên chính harness đó có thể điều khiển trình duyệt mà bạn đã đăng nhập.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Ghép nối một lần trong **Cài đặt → Bridge → DeepSeek Harness** với khóa mà `npx -y @webbrain/mcp-server@0.1.2 pairing-key` in ra, rồi yêu cầu harness gọi `mcp__webbrain__webbrain_connection`. Sáu công cụ xuất hiện; không công cụ nào là một cú click thô, vì cổng quyền của phần mở rộng và nút dừng vẫn nằm trong vòng lặp. WebBrain chạy công việc trên trang bằng Compass, harness đọc kết quả, và cả hai nửa ngừng trả tiền hai lần cho cùng một trang.

## Năm thói quen kéo dài hạn mức

1. **Trích xuất một lần, suy luận trong harness.** Yêu cầu `webbrain_extract` kèm schema, rồi so sánh và tóm tắt trong harness. Chạy lại một lượt trình duyệt cho mỗi câu hỏi tiếp theo là thói quen đắt đỏ.
2. **Gọi tên tab.** Truyền `tab_id` để một lượt chạy không tìm kiếm, đoán và đọc lại nhầm trang.
3. **Đừng chặn chờ việc dài.** Bắt đầu với `wait: false`, tiếp tục làm việc, thăm dò `webbrain_status`.
4. **Dừng sớm.** `webbrain_abort` rẻ hơn năm cú click bối rối tiếp theo.
5. **Tự trả lời câu hỏi.** Khi một lượt chạy trả về `needs_user_input`, chuyển tiếp nó và trả lời bằng `webbrain_respond`; token rẻ nhất là một câu của con người.

## Những gì còn gồ ghề

DeepSeek Harness là bản xem trước dành cho nhà phát triển và nói rõ điều đó bằng chữ in hoa: các bản phát hành phá vỡ tính tương thích, và chính tài liệu an toàn của nó thẳng thừng rằng nó chưa được kiểm toán. Thứ hỏng sau khi nâng cấp là cách nối, không phải mô hình — hãy pin plugin, giữ chính sách phê duyệt ở `ask`, và kiểm tra lại `webbrain_connection` trước khi bạn tin một công việc theo lịch.

Phần mở rộng cũng giữ đúng một socket cầu nối hướng ra: WebBrain Cloud trên `17373`, MCP trên `17374`, plugin LM Studio trên `17375`. Trỏ nó về phía harness thì hai cái kia im lặng cho tới khi bạn chuyển lại. Và gói Compass gắn với một device id, nên cài lại phần mở rộng hoặc đổi máy nghĩa là bạn đang gắn lại một gói trả phí.

## Dùng thử trong mười phút

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Rồi yêu cầu harness làm thứ cần cả hai nửa: "đọc các issue đang mở trong kho mã của tôi, tái hiện cái về nút xuất, và viết một bài kiểm thử thất bại." Harness lên kế hoạch và viết mã bằng Compass, WebBrain đọc trang bằng cùng gói, và không nửa nào phải trả hóa đơn thứ hai để làm việc đó.

Toàn bộ thiết lập, các lựa chọn mô hình, các hàng rào an toàn và bảng khắc phục sự cố nằm trong hướng dẫn: [DeepSeek Harness với WebBrain](/docs/deepseek-harness/).

Thẻ: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
