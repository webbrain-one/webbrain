---
title: >
  WebBrain đã có handoff khi khởi chạy Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Một handoff khởi chạy Ollama mới có thể cấu hình WebBrain cho một mô hình Ollama cục bộ chỉ từ một lệnh terminal. Tích hợp này chưa được đưa lên Ollama upstream, nhưng đã khả dụng ngay hôm nay từ nhánh esokullu/ollama trong khi chúng tôi hướng tới tích hợp chính thức.
excerpt: >
  WebBrain giờ có thể được cấu hình từ lệnh khởi chạy Ollama: chọn một mô hình cục bộ, mở trang handoff của WebBrain, xác nhận lời nhắc trên trình duyệt, và tiện ích mở rộng sẽ tự động chuyển sang Ollama. Nó chưa có trong Ollama upstream, nhưng bạn có thể dùng thử từ nhánh ngay hôm nay.
titleTag: >
  Thông báo handoff khởi chạy Ollama của WebBrain - Blog WebBrain
ogTitle: >
  WebBrain đã có handoff khi khởi chạy Ollama
ogDescription: >
  Dùng thử handoff mới của WebBrain từ một nhánh fork của Ollama trong khi chúng tôi hướng tới tích hợp với Ollama upstream.
twitterTitle: >
  WebBrain đã có handoff khi khởi chạy Ollama
twitterDescription: >
  Chỉ một lệnh có thể bàn giao một mô hình Ollama cục bộ cho WebBrain và kích hoạt nó trong tiện ích mở rộng trình duyệt.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  Chúng tôi đã có handoff WebBrain đầu tiên hoạt động được cho **Ollama launch**. Từ một bản dựng Ollama cục bộ, bạn có thể chạy một lệnh, chọn mô hình, phê duyệt lời nhắc trên trình duyệt của WebBrain, và WebBrain sẽ chuyển nhà cung cấp cục bộ của nó sang mô hình Ollama đó. Điều này chưa được tích hợp vào Ollama upstream. Hiện tại, bạn có thể cài đặt từ [nhánh codex/ollama-webbrain-launch-handoff của esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Chúng tôi hy vọng Ollama sẽ tích hợp nó upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Logo WebBrain, một trái tim và logo Ollama cho thông báo handoff khởi chạy">
  <figcaption>WebBrain giờ có thể nhận thông tin thiết lập Ollama cục bộ từ một lệnh khởi chạy Ollama.</figcaption>
</figure>

## Handoff làm gì

WebBrain đã hỗ trợ Ollama như một nhà cung cấp OpenAI-compatible cục bộ. Handoff mới loại bỏ sự rườm rà của trang cài đặt xoay quanh việc thiết lập đó.

Thay vì mở cài đặt WebBrain, nhập một base URL cục bộ, chọn mô hình và tự kiểm tra context window, Ollama có thể mở một URL khởi chạy WebBrain với các giá trị phù hợp đã được đính kèm:

- mô hình Ollama đã chọn
- base URL OpenAI-compatible cục bộ, chẳng hạn như `http://127.0.0.1:11434/v1`
- context window được phát hiện
- một dấu vết nguồn để WebBrain biết điều này đến từ Ollama

Sau đó WebBrain yêu cầu một xác nhận trên trình duyệt trước khi cập nhật nhà cung cấp Ollama cục bộ và kích hoạt nó.

## Dùng thử từ nhánh

Tích hợp này không nằm trong các bản dựng Ollama upstream chính thức tại thời điểm viết bài. Để dùng thử ngay, hãy build từ nhánh:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Khởi động Ollama với các origin của tiện ích mở rộng trình duyệt được cho phép. Điều này cần thiết vì WebBrain chạy từ origin `chrome-extension://` hoặc `moz-extension://`, và Ollama bảo vệ HTTP API cục bộ của nó bằng một allowlist origin:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Sau đó, trong một terminal khác:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Bạn sẽ thấy kết quả tương tự như này:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Giao diện trông như thế nào

URL khởi chạy mở WebBrain và hỏi có nên cấu hình tiện ích mở rộng cho mô hình Ollama đã chọn hay không.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Hộp thoại xác nhận của WebBrain để cấu hình mô hình Ollama qwen3.5:9b">
  <figcaption>WebBrain nhận mô hình, URL nhà cung cấp và context window từ handoff khởi chạy Ollama.</figcaption>
</figure>

Sau khi xác nhận, WebBrain hiển thị một thông báo thành công trên trang.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Thông báo cấu hình thành công của WebBrain sau khi chấp nhận handoff Ollama">
  <figcaption>Tiện ích mở rộng xác nhận rằng mô hình Ollama đã được cấu hình và sẵn sàng.</figcaption>
</figure>

Mở bảng điều khiển WebBrain và nhà cung cấp đang hoạt động giờ là `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Bảng bên WebBrain đang dùng nhà cung cấp Ollama cục bộ trong khi trả lời">
  <figcaption>WebBrain sử dụng nhà cung cấp Ollama cục bộ từ bảng bên.</figcaption>
</figure>

Và sau đó mô hình phản hồi từ máy chủ Ollama cục bộ của bạn.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Bảng bên WebBrain hiển thị phản hồi từ mô hình Ollama qwen3.5:9b cục bộ">
  <figcaption>Một mô hình Ollama cục bộ trả lời bên trong WebBrain sau handoff.</figcaption>
</figure>

## Vì sao điều này quan trọng

Các agent trình duyệt cục bộ phải thực sự cục bộ đến tận cùng. Nếu bạn đã cài các mô hình Ollama, WebBrain không nên bắt bạn sao chép URL nhà cung cấp hay đối chiếu tên mô hình thủ công. Handoff biến Ollama thành nơi bạn chọn mô hình và WebBrain thành nơi bạn sử dụng nó trong trình duyệt.

Đây cũng là một vòng lặp mã nguồn mở tốt hơn: Ollama phục vụ mô hình, WebBrain điều khiển trình duyệt, và người dùng giữ cả hai phần đều có thể kiểm tra và tự host.

Triển khai hiện tại nằm trên [nhánh codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Chúng tôi hy vọng nó có thể đi vào Ollama chính thức để việc thiết lập WebBrain trở thành một đường dẫn `ollama launch webbrain --model ...` bình thường cho mọi người.
