---
title: >
  WebBrain 50 đã ra mắt: tác nhân trình duyệt vision-first cho các mô hình offline mới
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50 điều chỉnh backend cây trợ năng và hiệu quả token của chúng tôi theo bước nhảy vọt của các mô hình offline nhỏ. Chế độ vision-first giờ được bật mặc định — ảnh chụp màn hình lên tiếng và các mô hình quyết định chạy gần trang hơn — trong khi chúng tôi vẫn giữ cây trợ năng cho các mô hình chỉ văn bản và prompt nhẹ hơn cho máy nhỏ và thiếu tài nguyên.
excerpt: >
  Thế giới LLM offline thay đổi rất nhanh trong vài tháng qua. WebBrain 50 đáp lại điều đó: vision-first giờ là mặc định, các mô hình quyết định tham gia sâu hơn và nhanh hơn, còn backend cây trợ năng vẫn ở đó cho các mô hình chỉ văn bản và phần cứng khiêm tốn. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 và Nanbeige khiến một AI cá nhân, riêng tư trở nên mạnh mẽ hơn nhiều.
titleTag: >
  WebBrain 50 đã ra mắt: tác nhân trình duyệt vision-first cho các mô hình offline mới - Blog WebBrain
ogTitle: >
  WebBrain 50 đã ra mắt: vision-first cho các mô hình offline mới
ogDescription: >
  WebBrain 50 đưa vision-first thành mặc định và chỉnh lại backend tiết kiệm token của chúng tôi cho bước nhảy vọt của các mô hình offline nhỏ — trong khi vẫn giữ cây trợ năng cho các mô hình chỉ văn bản và máy nhẹ hơn.
twitterTitle: >
  WebBrain 50 đã ra mắt
twitterDescription: >
  Vision-first theo mặc định, được tinh chỉnh cho lớp mô hình offline nhỏ mới. Cây trợ năng vẫn dành cho mô hình chỉ văn bản và phần cứng khiêm tốn. Miễn phí, mã nguồn mở, ngay trong trình duyệt của bạn.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 50 đã phát hành.** Thị trường LLM offline đã thay đổi rất nhiều trong vài tháng qua — các mô hình như **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** và **Nanbeige 3.3 3B** đã khiến "AI của mọi người" trở nên mạnh mẽ hơn nhiều so với một năm trước. Vì vậy chúng tôi đã chỉnh lại backend cây trợ năng và hiệu quả token của WebBrain cho thực tế đó: **chế độ vision-first giờ được bật mặc định.** Ảnh chụp màn hình lên tiếng, các mô hình quyết định nằm gần trang hơn, và toàn bộ chạy nhanh hơn. Chúng tôi vẫn giữ cây trợ năng cho các mô hình chỉ văn bản và prompt nhẹ hơn cho các mô hình nhỏ cùng những máy hạn chế tài nguyên — và mỗi ngày LingLoop 2, LFM 3 và Nanbeige của chúng tôi lại đẩy trần cao hơn.
---

## Bối cảnh mô hình offline đã chuyển động

Mười hai tháng trước, một tác nhân trình duyệt thực sự hữu ích phải dựa vào API đám mây. Giả định đó không còn. Một làn sóng các mô hình nhỏ, được lượng tử hóa, chạy trên thiết bị — Ternary Bonsai 2 Vision, LFM 2.5 của Liquid AI và dòng vision LFM 3, Nanbeige của Michionlion, gia đình Qwen 3.8, cùng những gương mặt mới như Inkling 2 Mini — giờ chạy ngay trong trình duyệt trên phần cứng thông thường. Chúng nhìn thấy ảnh chụp màn hình, suy luận về một trang, và đưa ra những quyết định decide-act-continue nhỏ mà một tác nhân cần tới hàng nghìn lần cho mỗi tác vụ.

WebBrain được xây quanh một canh bạc khác: backend **cây trợ năng** được thiết kế cho **hiệu quả token**, vì các mô hình khi ấy còn nhỏ và mỗi token đều tốn kém. Canh bạc đó vẫn đúng — nhưng các mô hình đã mạnh hơn rất nhiều, và cách nhanh nhất để hiểu một trang web hiện đại giàu tính hình ảnh thường là nhìn vào nó. Vì vậy trong bản 50, chúng tôi điều chỉnh backend theo thực tế mới thay vì ràng buộc cũ.

## Vision-first giờ là mặc định

Thay đổi đáng chú ý nhất: **chế độ vision-first được bật mặc định.** Trước đây WebBrain đọc cây trợ năng và chỉ dùng tới ảnh chụp màn hình khi buộc phải, thì giờ nó coi trang đã render — ảnh chụp màn hình — là một đầu vào hạng nhất. Ảnh chụp màn hình lên tiếng. Bố cục, màu sắc, biểu tượng, widget canvas và mọi thứ mà cây DOM làm phẳng đều trở nên hữu hình với tác nhân.

Vì các mô hình quyết định giờ đủ mạnh và rẻ để chạy cục bộ, chúng **tham gia sâu hơn**: chúng nhìn, đánh giá và hành động với nhiều ngữ cảnh hơn, và vì việc đánh giá diễn ra trên thiết bị nên nó cũng **nhanh hơn**. Không có vòng gọi đi và về tới máy chủ giữa "trên màn hình là gì" và "tiếp theo tôi nên làm gì".

## Chúng tôi không vứt bỏ cây trợ năng

Vision-first là mặc định, không phải chế độ duy nhất. Con đường cây trợ năng vẫn còn, và vẫn là công cụ đúng trong hai trường hợp:

- **Mô hình chỉ văn bản.** Nếu mô hình bạn chọn không nhìn được, WebBrain đọc cây có cấu trúc đúng như trước.
- **Máy nhỏ và hạn chế tài nguyên.** Trên phần cứng thấp hơn, chúng tôi hạ xuống prompt cấp trung và dựa vào cây, để tác nhân vẫn nhanh và nhẹ thay vì ép vision chạy khắp nơi.

Bạn có thể cố định điều này trong Cài đặt: chế độ vision ở trạng thái `auto` mặc định (nó bật khi một mô hình vision đủ mạnh đã sẵn sàng) và có thể buộc bật hoặc tắt.

## Điều gì tiếp theo, mỗi ngày

Các mô hình không đứng yên, và backend của chúng tôi cũng vậy. Các bản build hằng ngày nâng trần sức mạnh trên thiết bị lên cao hơn khi **LingLoop 2**, **LFM 3** và **Nanbeige 3.3 3B** tiến bộ — vision tốt hơn, gọi công cụ tốt hơn, dấu chân nhỏ hơn. WebBrain 50 là canh bạc của chúng tôi rằng tác nhân trình duyệt cá nhân, riêng tư và offline không còn là sự đánh đổi: nó là mặc định.

WebBrain miễn phí và mã nguồn mở (GPL-3.0-or-later), chạy trên Chrome, Edge và Firefox, không cần tài khoản, và chạy với bất kỳ mô hình nào bạn thích — kể cả mô hình cục bộ. Hãy cập nhật lên 50 và xem nó quan sát.
