---
title: >
  WebBrain đọc tủ thuốc: các hành động được đề xuất cho nhãn thuốc, hợp chất và trang sức khỏe
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Mở nhãn thuốc của FDA trên DailyMed, một hợp chất trên PubChem, trang tình trạng bệnh của MedlinePlus hoặc hướng dẫn của CDC/WHO và bảng bên của WebBrain bây giờ cung cấp các hành động y khoa một cú nhấp: tóm tắt nhãn, trích xuất tác dụng phụ và tương tác, tóm tắt một hợp chất, giải thích một tình trạng bệnh bằng ngôn ngữ đơn giản, hoặc tóm tắt hướng dẫn y tế công cộng.
excerpt: >
  Các pill hành động được đề xuất của WebBrain bao phủ một vertical y khoa. Trên nhãn DailyMed bạn nhận được Tóm tắt nhãn thuốc này và Tác dụng phụ & tương tác; hợp chất PubChem nhận được bản tóm tắt kèm công thức và mối nguy; trang MedlinePlus nhận được lời giải thích bằng ngôn ngữ đơn giản; và hướng dẫn CDC/WHO nhận được bản tóm tắt ghi ngày — tất cả chỉ đọc, kèm tuyên bố miễn trừ không phải lời khuyên y khoa.
titleTag: >
  WebBrain đọc tủ thuốc: các hành động được đề xuất cho nhãn thuốc, hợp chất và trang sức khỏe - Blog WebBrain
ogTitle: >
  WebBrain cho sức khỏe: nhãn thuốc, hợp chất, tình trạng bệnh và hướng dẫn
ogDescription: >
  Tóm tắt nhãn thuốc một cú nhấp, tác dụng phụ và tương tác, tóm tắt hợp chất qua PubChem, giải thích tình trạng bệnh bằng ngôn ngữ đơn giản và tóm tắt hướng dẫn CDC/WHO — chỉ đọc, trên Chrome và Firefox.
twitterTitle: >
  WebBrain bây giờ đọc tủ thuốc
twitterDescription: >
  Nhãn DailyMed, hợp chất PubChem, trang MedlinePlus và hướng dẫn CDC/WHO nay nhận được tóm tắt và giải thích chỉ đọc với một cú nhấp. Chrome và Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Mảnh thứ sáu của [issue #335](https://github.com/webbrain-one/webbrain/issues/335) dành cho tài liệu tham khảo y khoa.** Mở nhãn thuốc của FDA trên DailyMed và bảng bên đưa ra **Tóm tắt nhãn thuốc này** và **Tác dụng phụ & tương tác**. Một hợp chất PubChem nhận được **Tóm tắt hợp chất này**, trích công thức và các tính chất được tính toán từ API PubChem miễn phí. Trang bách khoa toàn thư hoặc trang thông tin thuốc của MedlinePlus nhận được **Giải thích tình trạng bệnh này** bằng ngôn ngữ đơn giản. Trang CDC và WHO nhận được **Tóm tắt hướng dẫn này** kèm cơ quan ban hành và ngày. Tất cả đều chỉ đọc — WebBrain không bao giờ cho liều, kê đơn hay chẩn đoán — và mọi bản tóm tắt đều nói rõ rằng đó không phải lời khuyên y khoa.
---

## Cùng một mẫu, trên các tài liệu tham khảo

Nhãn thuốc, hồ sơ hợp chất và trang bách khoa toàn thư sức khỏe đều dài, có cấu trúc và đã mở sẵn — đúng thứ mà các hành động được đề xuất nhắm tới. Việc phát hiện có dạng URL, và ở đâu có API miễn phí đáng tin cậy (PUG REST của PubChem) thì prompt nêu tên API đó; phần còn lại đọc trang trực tiếp.

## Nhãn thuốc (DailyMed)

- **Tóm tắt nhãn thuốc này** đọc nhãn (nhãn dạng PDF đi qua cùng đường dẫn `read_pdf` như PDF giấy) và báo cáo thuốc cùng hàm lượng/dạng bào chế, các chỉ định được phê duyệt, liều dùng, các chống chỉ định, cảnh báo chính, tương tác đáng chú ý và các nhóm dân số đặc biệt, mỗi mục gắn với mục tương ứng.
- **Tác dụng phụ & tương tác** trích các phản ứng có hại thường gặp và nghiêm trọng, bất kỳ cảnh báo trong khung (boxed warning) nào, các chống chỉ định và các tương tác quan trọng về lâm sàng kèm điều cần theo dõi.

## Hợp chất (PubChem)

**Tóm tắt hợp chất này** đọc trang PubChem và gọi endpoint PUG REST miễn phí cho công thức phân tử, khối lượng và cấu trúc, sau đó báo cáo danh tính, công dụng và các mối nguy chính trên trang — như một định hướng nhanh, không thay thế cho phiếu an toàn hóa chất đầy đủ.

## Tình trạng bệnh và hướng dẫn

- Trang bách khoa toàn thư hoặc trang thông tin thuốc của MedlinePlus nhận được **Giải thích tình trạng bệnh này**: nó là gì, nguyên nhân và yếu tố nguy cơ, triệu chứng, cách chẩn đoán và điều trị, và khi nào cần tìm kiếm chăm sóc y tế — bằng ngôn ngữ đơn giản.
- Trang CDC và WHO nhận được **Tóm tắt hướng dẫn này**: cơ quan ban hành và ngày, áp dụng cho ai, các khuyến nghị chính và mọi lưu ý hoặc mức độ bằng chứng.

## Chỉ đọc và trung thực về những gì nó không phải

Không gì ở đây cho liều, kê đơn hay chẩn đoán. Mọi hành động đều là Ask-mode và chỉ đọc, và mỗi hành động kèm tuyên bố miễn trừ **không phải lời khuyên y khoa** bảo bạn xác nhận với chuyên gia lâm sàng. ClinicalTrials.gov đã được xử lý bởi mảnh bài báo khoa học nên không lặp lại ở đây.

## Khả dụng

Chrome và Firefox, trong WebBrain 50.10.0 trở lên. Đây là mảnh y khoa của [issue #335](https://github.com/webbrain-one/webbrain/issues/335); các mảnh khoa học, lập trình viên, sinh viên, pháp lý và tài chính đã phát hành trước nó, và patents được lên kế hoạch tiếp theo theo cùng mẫu.
