---
title: Giới thiệu openfal cho tạo ảnh và video cục bộ
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal phục vụ các mô hình ảnh và video trên phần cứng cục bộ thông qua API kiểu fal, với hàng đợi yêu cầu, SDK Python và Studio trên trình duyệt.
excerpt: >
  Máy chủ suy luận cục bộ cho Qwen-Image-2.1, Wan 2.2 và MiniMax H3 với API và hàng đợi mà các ứng dụng có thể sử dụng.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** cung cấp cho các ứng dụng một API cục bộ để tạo ảnh và video. Dự án này bắt nguồn từ các yêu cầu giải thích bằng video trong WebBrain. Việc xử lý các yêu cầu đó ngoại tuyến đòi hỏi một cách chạy tạo phương tiện trên cùng máy với tác nhân trình duyệt.

## Từ prompt đến tệp

Các ứng dụng có thể gửi tác vụ qua API HTTP kiểu fal hoặc SDK Python. Máy chủ trả về một ID yêu cầu cho mỗi tác vụ trong hàng đợi. Máy khách có thể thăm dò trạng thái hoặc đăng ký nhận các sự kiện do máy chủ gửi (server-sent events), sau đó tải ảnh hoặc video đã hoàn thành. Studio trên trình duyệt cho phép lập trình viên thử các quy trình làm việc tương tự một cách tương tác.

API bao gồm tạo và chỉnh sửa ảnh với Qwen-Image-2.1, tạo video với Wan 2.2 và một số quy trình ảnh và video được chọn với MiniMax H3. Theo mặc định, máy chủ lắng nghe trên localhost. Khi các tệp mô hình và đầu vào cần thiết có trên đĩa, việc tạo có thể chạy ngoại tuyến.

## Cách openfal sử dụng bộ nhớ

Được lấy cảm hứng một phần từ cách Strata tiếp cận giới hạn phần cứng, openfal có thể di chuyển các khối mô hình giữa RAM hệ thống và thiết bị tính toán trong quá trình suy luận. Điều này cho phép ít trọng số mô hình chiếm VRAM cùng lúc hơn. Yêu cầu bộ nhớ thay đổi tùy theo mô hình và cấu hình.

## Các phép thử trên RTX 5090 đo lường điều gì

Trong các phép thử được công bố trên một RTX 5090, openfal đạt trung bình **3.98 giây** cho mỗi yêu cầu đã khởi động nóng (warm) của Qwen-Image-2.1 Turbo ở 1344 × 768 và tám bước. Benchmark so sánh độ trễ và VRAM đỉnh trên bốn khối lượng công việc với ComfyUI và vLLM-Omni. Engine nhanh nhất thay đổi tùy theo khối lượng công việc. Báo cáo ghi nhận các khác biệt về cài đặt engine và độ dài đầu ra video. [Báo cáo benchmark RTX 5090](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## Chạy openfal

- [Mã nguồn và hướng dẫn cài đặt](https://github.com/webbrain-one/openfal)
- [Trang web dự án và hướng dẫn bắt đầu nhanh](https://openfal.org/)

openfal là một dự án độc lập. Mã máy chủ được cấp phép MIT, và các trọng số mô hình giữ nguyên giấy phép upstream của chúng.

Khi chia sẻ một lần chạy trên GPU nhỏ hơn, hãy kèm theo model GPU, VRAM khả dụng, checkpoint và các cài đặt tạo.
