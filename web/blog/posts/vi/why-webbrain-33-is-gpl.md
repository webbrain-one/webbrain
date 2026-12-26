---
title: >
  Tại sao WebBrain 33.0.0 là GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 được phát hành theo GPL-3.0-or-later vì tiện ích mở rộng đóng gói runtime WebAssembly của Xapian/libzim cho tìm kiếm toàn văn ZIM của Wikipedia. Các bản phát hành trước 33.0.0 vẫn là MIT.
excerpt: >
  33.0.0 là GPL vì tìm kiếm toàn văn Wikipedia trong tiện ích mở rộng cần runtime GPL trong gói. Các tag trước đó vẫn là MIT.
titleTag: >
  Tại sao WebBrain 33.0.0 là GPL - Blog WebBrain
ogTitle: >
  Tại sao WebBrain 33.0.0 là GPL
ogDescription: >
  Chúng tôi đổi giấy phép của 33.0.0 sang GPL-3.0-or-later sau khi đóng gói runtime Wasm của Xapian/libzim cho tìm kiếm Wikipedia ngoại tuyến. Các bản cũ hơn vẫn là MIT.
twitterTitle: >
  Tại sao WebBrain 33.0.0 là GPL
twitterDescription: >
  Tìm kiếm toàn văn ZIM của Wikipedia cần runtime GPL trong các gói Chrome và Firefox. Đó là lý do 33.0.0 là GPL.
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 theo GPL-3.0-or-later.** Các bản phát hành gắn tag trước đó vẫn là MIT.
---

Trình đọc Wikipedia của Apocalypse Mode cần tìm kiếm toàn văn thực sự trên các kho lưu trữ ZIM, không chỉ tra cứu tiêu đề. Cách hoạt động để truy vấn chỉ mục Xapian bên trong các tệp đó, trên trình duyệt, là [libzim](https://github.com/openzim/libzim) biên dịch sang WebAssembly. Runtime đó là GPL. Khi đã được đóng gói và tích hợp vào các gói Chrome và Firefox, tác phẩm kết hợp phải được phát hành theo các điều khoản GPL tương thích. Một công tắc trong cài đặt ẩn Apocalypse Mode không thay đổi giấy phép của những gì đã được phân phối.

Phiên bản được chọn là GPL-3.0-or-later vì javascript-libzim là GPL-3.0-or-later trong khi libzim và Xapian là GPL-2.0-or-later, và "or later" cho phép cả hai nâng phiên bản. GPL-3.0 cũng tương thích với các thư viện Apache-2.0 mà chúng tôi đã phân phối.

Máy chủ MCP và plugin LM Studio vẫn là MIT. Các tệp của bên thứ ba giữ nguyên thông báo của riêng chúng. Mỗi bản phát hành 33.x công bố mã nguồn tương ứng cho Wasm được đóng gói. Ghi chép đầy đủ hơn nằm ở [quyết định về giấy phép](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).
