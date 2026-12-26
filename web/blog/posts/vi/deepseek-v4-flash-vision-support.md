---
title: >
  DeepSeek V4 Flash đã hỗ trợ thị giác
slug: deepseek-v4-flash-vision-support
sortOrder: -150
date: 2026-08-04
readTime: 2 min read
description: >
  Bản phát hành NVFP4 của DeepSeek V4 Flash Vision thuộc WebBrain bổ sung khả năng hiểu ảnh chụp màn hình và giao diện cho một mô hình trước đây chỉ xử lý văn bản.
excerpt: >
  DeepSeek V4 Flash giờ đây có thể kiểm tra ảnh chụp màn hình, giao diện, bố cục và các ngữ cảnh trực quan khác của trình duyệt—vẫn giữ nguyên hồ sơ hiệu năng trên giá thành vượt trội mà chúng tôi thấy trong các bài kiểm thử nội bộ.
titleTag: >
  DeepSeek V4 Flash đã hỗ trợ thị giác - Blog WebBrain
ogTitle: >
  DeepSeek V4 Flash đã hỗ trợ thị giác
ogDescription: >
  Bản phát hành DeepSeek V4 Flash Vision NVFP4 mới của WebBrain mang đến cho mô hình mở hiệu quả cao ngữ cảnh trực quan mà tác nhân trình duyệt cần.
twitterTitle: >
  DeepSeek V4 Flash đã hỗ trợ thị giác
twitterDescription: >
  Ảnh chụp màn hình, giao diện, bố cục và ngữ cảnh trực quan của trình duyệt giờ đã được hỗ trợ trong bản phát hành DeepSeek V4 Flash Vision NVFP4 của WebBrain.
keywords:
  - WebBrain
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
  - vision-language model
  - multimodal model
  - browser vision
  - browser agent
  - open-weight AI
tags:
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
lede: >
  **DeepSeek V4 Flash không còn bị giới hạn ở văn bản.** Chúng tôi đã bổ sung khả năng thị giác vào mô hình để nó có thể hiểu ảnh chụp màn hình, giao diện, bố cục và các ngữ cảnh trực quan khác mà tác nhân trình duyệt cần.
---

## Vì sao chúng tôi bổ sung thị giác

Tác nhân trình duyệt không thể chỉ dựa vào văn bản. Trạng thái mang tính quyết định có thể chỉ hiển thị trong ảnh chụp màn hình: một tab đang được chọn, một điều khiển bị vô hiệu hóa, một biểu đồ, một canvas, một quan hệ bố cục, hay một lỗi không bao giờ xuất hiện trong cây khả năng truy cập.

Điều đó khiến hỗ trợ thị giác trở thành yêu cầu thực tế đối với DeepSeek V4 Flash. Checkpoint mới có thể kết hợp ngữ cảnh trực quan của trình duyệt với các khả năng lập kế hoạch và suy luận hiện có của mô hình, thay vì buộc tác nhân làm việc từ một biểu diễn chỉ gồm văn bản của trang.

## Mô hình

Bản phát hành NVFP4 hiện đã có trên Hugging Face:

[webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4)

Các benchmark nội bộ của chúng tôi cũng cho thấy lợi thế hiệu năng trên giá thành vượt trội so với các mô hình khác mà chúng tôi đã thử nghiệm. Chúng tôi sẽ chia sẻ kết quả chi tiết hơn về thị giác và triển khai khi mở rộng tập đánh giá.

## Bức tranh tổng thể về mô hình mở

Bản phát hành này cũng quan trọng trong cuộc thảo luận rộng hơn về ranh giới mô hình mở Mỹ–Trung. [Benchmark lập kế hoạch mười ba mô hình](/blog/american-chinese-open-model-frontier-gap-benchmark) gần đây của chúng tôi nhận thấy DeepSeek V4 Flash là một bộ lập kế hoạch văn bản cực kỳ rẻ, đồng thời ghi nhận rằng lộ trình được kiểm thử không thể kiểm tra ảnh chụp màn hình. Bản phát hành thị giác này giải quyết khoảng trống triển khai đó; nó không thay đổi hồi tố lộ trình chỉ-văn-bản hay các kết quả được chấm điểm trong benchmark đó.

Chúng tôi hoan nghênh phản hồi, kết quả benchmark và báo cáo triển khai. Nếu bạn chạy mô hình—đặc biệt trên các khối lượng công việc tác nhân trình duyệt thực tế—chúng tôi rất muốn nghe điều gì hiệu quả, điều gì hỏng và hồ sơ hiệu năng trên giá thành trụ vững ra sao trong stack của bạn.
