---
title: >
  Cập nhật dịch vụ: WebBrain Compass đã được khôi phục sau các trục trặc upstream của Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Một cập nhật trạng thái ngắn gọn về các gián đoạn tạm thời của WebBrain Compass do sự cố hạ tầng tại Novita, hiện đã được giải quyết.
excerpt: >
  Các lỗi ngắt quãng ảnh hưởng đến WebBrain Compass đã được khắc phục sau một sự cố hạ tầng upstream với Novita. Dịch vụ đã hoạt động bình thường trở lại.
titleTag: >
  Cập Nhật Dịch Vụ: WebBrain Compass Đã Khôi Phục - Blog WebBrain
ogTitle: >
  Cập nhật dịch vụ: WebBrain Compass đã được khôi phục
ogDescription: >
  WebBrain Compass đã hoạt động hoàn toàn trở lại sau những trục trặc tạm thời với nhà cung cấp hạ tầng của chúng tôi, Novita.
twitterTitle: >
  Cập nhật dịch vụ: WebBrain Compass đã được khôi phục
twitterDescription: >
  Các sự cố kết nối tạm thời của WebBrain Compass do lỗi upstream từ Novita đã được giải quyết.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  Nếu bạn gặp lỗi kết nối hoặc hết thời gian chờ với WebBrain Compass trong vài ngày qua, bạn không đơn độc. Một sự cố upstream với Novita, nhà cung cấp hạ tầng của chúng tôi cho suy luận được lưu trữ, đã gây ra những trục trặc ngắt quãng cho lưu lượng Compass. Vấn đề nền tảng đã được xác định và xử lý, và Compass đã trở lại hoạt động ổn định, bình thường.
---

## Chuyện gì đã xảy ra

WebBrain Compass là dịch vụ định tuyến được lưu trữ của chúng tôi, được thiết kế để cho phép người dùng thử nghiệm và chạy WebBrain ngay khi mở hộp mà không cần phần cứng GPU cục bộ hay API key riêng. Phần suy luận hỗ trợ dịch vụ này được lưu trữ trên hạ tầng của Novita.

Đầu tuần này, Novita gặp một lỗi nền tảng upstream dẫn đến các lần rớt kết nối lẻ tẻ, thời gian phản hồi bị suy giảm và các yêu cầu suy luận thất bại đối với những request được định tuyến qua Compass. Dù không phải là sự cố mất hoàn toàn, điều đó có nghĩa là một số phiên đã thất bại giữa lượt hoặc không thể kết nối tới worker từ xa.

## Trạng thái hiện tại

Novita đã giải quyết sự cố, và dữ liệu telemetry của chúng tôi xác nhận rằng tỷ lệ request thành công, số lượng lỗi và độ trễ phản hồi đã trở về mức cơ sở. Tất cả các endpoint của WebBrain Compass đều hoạt động bình thường.

Nếu bạn tự mang API key (thông qua OpenRouter, Anthropic, OpenAI, v.v.) hoặc chạy WebBrain hoàn toàn bằng mô hình cục bộ thông qua Ollama, LM Studio hoặc vLLM, cấu hình của bạn chạy cục bộ hoặc kết nối trực tiếp tới nhà cung cấp bạn chọn, vì vậy bạn không hề bị ảnh hưởng bởi sự cố này.

Cảm ơn bạn đã kiên nhẫn trong thời gian sự cố được xử lý. Nếu bạn nhận thấy bất kỳ vấn đề tồn dư nào, hãy cho chúng tôi biết trên [GitHub](https://github.com/webbrain-one/webbrain/issues) hoặc liên hệ trong Discord.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
