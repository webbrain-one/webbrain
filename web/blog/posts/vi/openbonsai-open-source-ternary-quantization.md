---
title: >
  Giới thiệu OpenBonsai: lượng tử hóa ternary mã nguồn mở cho các mô hình siêu nhỏ chạy trên thiết bị
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai là một framework mã nguồn mở theo giấy phép Apache-2.0 dành cho lượng tử hóa ternary, nén các mô hình 9B như Qwen3.5-9B từ 18 GB xuống còn ~2 GB trên một chiếc RTX 5090 duy nhất.
excerpt: >
  Prism ML đã chứng minh rằng các mô hình 9B có thể vừa trong 2 GB với trọng số ternary, nhưng pipeline nén vẫn đóng kín. OpenBonsai là công thức Apache-2.0 để ternary hóa chính các mô hình và bản fine-tune của bạn.
titleTag: >
  Giới thiệu OpenBonsai: Lượng Tử Hóa Ternary Mã Nguồn Mở - Blog WebBrain
ogTitle: >
  Giới thiệu OpenBonsai: lượng tử hóa ternary mã nguồn mở cho mô hình trên thiết bị
ogDescription: >
  OpenBonsai mang lượng tử hóa ternary mở đến AI cục bộ: nén Qwen3.5-9B từ ~18 GB xuống ~2 GB trong 5 giờ trên một chiếc RTX 5090 duy nhất.
twitterTitle: >
  Giới thiệu OpenBonsai: lượng tử hóa ternary mã nguồn mở
twitterDescription: >
  Nén các mô hình 9B xuống ~2 GB bằng lượng tử hóa ternary mở. OpenBonsai cho phép bạn ternary hóa chính các mô hình và bản fine-tune của mình với khả năng tương thích Prism ML.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Mục tiêu dài hạn của chúng tôi cho WebBrain là một mô hình WebGPU chạy trên thiết bị, đặt ở lõi của agent trình duyệt.** Các thử nghiệm gần đây với mô hình kết hợp thị giác-ngôn ngữ và ra quyết định — bao gồm [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) và [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — cho thấy các kiến trúc gọn nhẹ đang ngày càng tiến gần. Nhưng huấn luyện mô hình nhỏ từ đầu không phải là con đường duy nhất: thu nhỏ các mô hình nền tảng đầy năng lực thông qua lượng tử hóa ternary mở ra một lối đi hoàn toàn khác.
---

## Nửa còn thiếu của công thức ternary

Prism ML đã chứng minh điều mà lượng tử hóa ternary có thể làm được thông qua các bản phát hành Ternary Bonsai: đóng gói một mô hình 9B vào khoảng 2 GB bộ nhớ bằng cách ràng buộc trọng số về các giá trị ternary `{-1, 0, +1}`.

Các trọng số được công bố mở, nhưng pipeline nén vẫn nằm sau cánh cửa đóng kín. Bạn có thể fine-tune một checkpoint ternary có sẵn, nhưng nếu bạn huấn luyện mô hình BF16 hoặc bản fine-tune chuyên biệt của riêng mình, không có công cụ công khai nào để nén nó về cùng định dạng. Việc đi từ độ chính xác đầy đủ xuống trọng số ternary vẫn là một hộp đen độc quyền.

Đó chính là khoảng trống chúng tôi đặt quyết tâm lấp đầy.

## Hiệu chỉnh dựa trên dấu vết suy luận

Một bài báo gần đây của Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) đã cung cấp insight then chốt.

Lượng tử hóa hậu huấn luyện truyền thống đánh giá tầm quan trọng của trọng số trên các ngữ liệu văn bản chung. Nhưng khi một mô hình bị nén xuống độ chính xác ternary, việc hiệu chỉnh chung sẽ làm mờ đi các đường dẫn kích hoạt tinh tế chi phối suy luận từng bước. Wang et al. đề xuất một cách tiếp cận khác: hiệu chỉnh việc nén bằng chính các dấu vết suy luận của mô hình.

Bằng cách điều kiện hóa bộ lượng tử hóa trên các kích hoạt nội tại được tạo ra trong quá trình giải quyết vấn đề thực sự, pipeline bảo vệ các trọng số thúc đẩy việc ra quyết định và lập kế hoạch.

Chúng tôi đã triển khai và lặp lại cách tiếp cận này trong phòng thí nghiệm của mình, sử dụng các quy trình làm việc agent tự hành để tăng tốc vòng thử nghiệm.

## Những gì OpenBonsai mang lại

Kết quả là **OpenBonsai**, một framework Apache-2.0 nén các mô hình BF16 và bản fine-tune bất kỳ thành trọng số ternary tương thích với runtime của Prism ML.

Các kết quả ban đầu trên phần cứng tiêu dùng:

- **Qwen3.5-9B:** ~18 GB (BF16) được nén xuống ~2 GB ở định dạng ternary.
- **Runtime:** Tương thích drop-in trực tiếp với bản fork `llama.cpp` của Prism ML.
- **Dấu chân phần cứng:** Toàn bộ quá trình nén end-to-end mất ~5 giờ trên một chiếc NVIDIA GeForce RTX 5090.
- **Tính di động:** Chính xác cùng pipeline đó đã nén Qwen3-8B mà không cần chỉnh sửa mã đặc thù kiến trúc.

## Bản xem trước nghiên cứu

Đây là bản xem trước nghiên cứu, chưa phải sản phẩm hoàn thiện. Trong khi các mô hình đã nén tạo ra chuỗi sinh mạch lạc với chỉ một phần nhỏ dấu chân bộ nhớ, vẫn còn một khoảng chênh chất lượng đo được khi so với các mô hình nền chưa nén và các bản phát hành độc quyền của Prism ML.

Thay vì giữ pipeline bí mật cho đến khi mọi benchmark được giải quyết, chúng tôi công bố mã nguồn, checkpoint đầu tiên và nhật ký thất bại của mình. Kho lưu trữ này ghi lại các benchmark, các chế độ thất bại đã biết và những thử nghiệm hiệu chỉnh không thành công, mang lại cho cộng đồng một baseline cụ thể để xây dựng tiếp.

## Tài nguyên và checkpoint

Framework và các checkpoint ban đầu đã khả dụng ngay hôm nay:

- 🤗 **Checkpoint mô hình:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Mã nguồn và pipeline:** [esokullu/openbonsai trên GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Tài liệu dự án:** [openbonsai.org](https://openbonsai.org)

Nếu bạn đang khám phá lượng tử hóa cực đoan hoặc chạy agent trên phần cứng edge, hãy dùng thử. Các pull request và báo cáo tái hiện đều được chào đón.

Tags: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
