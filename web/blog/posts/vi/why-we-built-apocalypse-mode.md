---
title: >
  Thế giới cần quyền truy cập ngoại tuyến. Đó là lý do chúng tôi xây dựng Apocalypse Mode.
slug: why-we-built-apocalypse-mode
sortOrder: -200
date: 2026-08-17
readTime: 6 min read
description: >
  Thiên tai, chiến tranh, sự cố hạ tầng và những điều bất ngờ có thể lấy đi internet. Apocalypse Mode của WebBrain giữ cho AI cục bộ, Wikipedia và các tài liệu tham khảo thực hành luôn sẵn sàng trong trình duyệt.
excerpt: >
  Internet có cảm giác vĩnh cửu cho đến khi không còn nữa. Apocalypse Mode chuẩn bị một lõi cục bộ tự chủ—mô hình văn bản và thị giác WebGPU, Wikipedia ngoại tuyến và Emergency Box gồm các tài liệu thực hành—trước khi kết nối biến mất.
titleTag: >
  Vì sao chúng tôi xây dựng Apocalypse Mode cho truy cập ngoại tuyến - Blog WebBrain
ogTitle: >
  Thế giới cần quyền truy cập ngoại tuyến. Đó là lý do chúng tôi xây dựng Apocalypse Mode.
ogDescription: >
  Hãy chuẩn bị AI cục bộ, Wikipedia ngoại tuyến và tài liệu tham khảo thực hành trước khi thiên tai, chiến tranh, sự cố hạ tầng hoặc điều bất ngờ lấy đi mạng.
twitterTitle: >
  Vì sao WebBrain xây dựng Apocalypse Mode
twitterDescription: >
  Suy luận WebGPU cục bộ, Wikipedia ngoại tuyến và Emergency Box—tải về trước khi mạng trở thành vấn đề.
keywords:
  - Apocalypse Mode
  - offline access
  - offline AI
  - WebGPU
  - disaster preparedness
  - Wikipedia offline
  - local LLM
  - Emergency Box
  - WebBrain
tags:
  - Apocalypse Mode
  - offline AI
  - WebGPU
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Internet có cảm giác vĩnh cửu cho đến khi không còn nữa.** Một thảm họa cắt điện và cáp quang. Một cuộc chiến cô lập một khu vực. Một chính phủ chặn truy cập. Một cơn bão làm ngập trung tâm dữ liệu. Một sợi cáp đứt, một nhà cung cấp gặp sự cố, hay một gia đình bình thường chỉ đơn giản là mất kết nối mà họ phụ thuộc. Điều bất ngờ không hẹn lịch—và tri thức hữu ích không nên biến mất cùng tín hiệu.
---

## Mạng rất mạnh mẽ, nhưng không được bảo đảm

Phần mềm hiện đại ngầm giả định rằng mạng sẽ luôn hồi đáp. Tài liệu của chúng ta sống trên đám mây. Ô tìm kiếm của chúng ta ở nơi khác. Các trợ lý AI gửi mọi câu hỏi tới một trung tâm dữ liệu. Ngay cả tài liệu tham khảo đơn giản cũng thường được bọc trong một ứng dụng trở thành vỏ rỗng khi không tiếp cận được máy chủ của nó.

Hầu hết các ngày, thiết kế đó tiện lợi. Vào những ngày tệ nhất, nó là một điểm hỏng duy nhất.

Thiên tai và chiến tranh là những ví dụ sắc nét nhất, nhưng không phải duy nhất. Kết nối có thể biến mất khi đi đường, ở nông thôn, sau hư hại hạ tầng, dưới sự kiểm duyệt, hoặc vì một hộ gia đình không kham nổi kết nối ổn định. Đôi khi sự cố kéo dài vài phút. Đôi khi lâu hơn nhiều. Dù nguyên nhân là gì, quyền truy cập tri thức cơ bản và các công cụ lập luận không nên phụ thuộc hoàn toàn vào một tài khoản đang hoạt động, một tuyến đường ổn định và máy tính của người khác.

Đó là lý do chúng tôi tạo ra **Apocalypse Mode**.

## Một lõi nhỏ, tự chủ

Apocalypse Mode chuẩn bị một lõi cục bộ hoạt động ngay trong WebBrain trước khi bạn cần đến nó:

- **Mô hình văn bản 2,6 tỷ tham số** cho hội thoại và lập luận cục bộ.
- **Mô hình thị giác** nhỏ gọn có thể hiểu ảnh chụp màn hình trên thiết bị.
- **Kho lưu trữ Wikipedia** có thể tìm kiếm, mở bài viết đầy đủ mà không cần web.
- **Emergency Box** dành cho sách giáo khoa OpenStax, tài liệu tham khảo y tế khẩn cấp, sổ tay thực địa và các PDF thực hành khác.

Trên các hệ thống Chromium được hỗ trợ, hai mô hình chạy qua **WebGPU**. Trình duyệt dùng GPU đã có sẵn trong máy tính; không cần cài máy chủ suy luận riêng và không cần endpoint mô hình từ xa cho lần chạy cục bộ. Ảnh chụp màn hình có thể ở lại trên thiết bị. Wikipedia và tài liệu đã tải được đọc từ bộ nhớ do trình duyệt quản lý.

Khi các tài nguyên đó đã tải xong, lõi hoàn toàn tự chủ trong hồ sơ trình duyệt. Suy luận cục bộ, tìm kiếm kho lưu trữ, đọc bài viết và các PDF đã cài không cần kết nối internet.

Bước chuẩn bị thì có. Mô hình, kho lưu trữ và sách không thể đến sau khi tuyến đường tới chúng đã mất. Đó chính là ý nghĩa của chế độ này: đưa các byte hữu ích lên phần cứng bạn kiểm soát khi mạng vẫn bình thường.

## Vì sao WebGPU thay đổi những gì trình duyệt có thể giữ

Chỉ riêng tri thức ngoại tuyến đã có giá trị, nhưng một đống tệp vẫn đòi hỏi người đang chịu áp lực phải biết chính xác cần tìm ở đâu và diễn giải những gì tìm thấy như thế nào.

Suy luận cục bộ bổ sung một lớp nữa. Mô hình văn bản có thể trả lời từ thông tin đã có sẵn và trích các đoạn ngắn gọn, có ghi nguồn từ kho lưu trữ Wikipedia đã cài. Mô hình thị giác có thể xem xét ảnh chụp màn hình ngay trên máy. Cùng nhau, chúng cung cấp một bề mặt lập luận khiêm tốn nhưng hữu ích mà không biến mọi câu hỏi thành một yêu cầu mạng.

Chúng tôi cố ý chọn những mô hình đủ nhỏ cho phần cứng phổ thông. Chúng không phải hệ thống frontier trong trung tâm dữ liệu, và chúng tôi không trình bày chúng như vậy. Nhiệm vụ của chúng là khả năng chống chịu: hiện diện, riêng tư và dùng được khi lựa chọn còn lại là không có mô hình nào cả.

WebGPU là thứ cho phép chúng tôi đưa khả năng đó qua trình duyệt. Nó giữ việc thiết lập dễ tiếp cận—mở WebBrain, bật chế độ, để các lượt tải hoàn tất—trong khi dùng tăng tốc trên thiết bị cho suy luận. Không token đám mây. Không số dư API. Không vòng đi và về.

## Tri thức cần đọc được, không chỉ được lưu trữ

“Đã tải về” không giống “đã sẵn sàng”. Một bản sao lưu chưa ai mở chỉ là hy vọng, không phải kế hoạch.

Apocalypse Mode bao gồm trình đọc Wikipedia ngoại tuyến vì kho lưu trữ chỉ hữu ích khi người dùng có thể tìm và mở một bài viết. Thiết lập cơ bản bắt đầu với phiên bản Simple English nhỏ hơn, chỉ văn bản. Người có nhiều dung lượng hơn có thể thêm ngôn ngữ khác, phiên bản đầy đủ hơn, hoặc kho lưu trữ có hình ảnh. WebBrain kiểm tra siêu dữ liệu kho lưu trữ hiện hành và xác minh bản thay thế trước khi xóa bản cũ đang hoạt động.

Emergency Box áp dụng nguyên tắc tương tự cho tài liệu. Nó sắp xếp một kệ tham khảo được tuyển chọn về giáo dục, y tế và thực địa; tải PDF vào bộ nhớ cục bộ; và cung cấp trình đọc ngoại tuyến cho chúng. Lượt tải có thể tạm dừng và tiếp tục. Tài nguyên có thể gỡ khi bộ nhớ quan trọng hơn.

Không bộ sưu tập nào lường trước được mọi tình huống khẩn cấp, và một tài liệu không thay thế được bác sĩ, nhân viên cứu hộ được đào tạo hay chính quyền địa phương. Hướng dẫn y tế cũng cũ đi. Emergency Box nói rõ điều này vì khả năng chống chịu cần ranh giới trung thực, không phải ảo tưởng.

## Ngoại tuyến không có nghĩa là bất khả xâm phạm

Apocalypse Mode loại bỏ mạng đang hoạt động khỏi đường dẫn lõi sau khi thiết lập. Nó không thể loại bỏ mọi phụ thuộc khỏi thế giới vật lý.

Thiết bị vẫn cần điện. Hồ sơ trình duyệt và bộ nhớ của nó phải còn nguyên. Việc xóa dữ liệu tiện ích có thể làm mất bộ kit. Phần cứng có thể hỏng. Tin tức trực tiếp, cảnh báo hiện hành, nhà cung cấp được lưu trữ và các trang web bạn chưa từng tải vẫn cần kết nối. Firefox cung cấp thư viện ngoại tuyến và Emergency Box, nhưng không cung cấp stack mô hình WebGPU của Chromium.

Đó là những lý do để thực hành, không phải để bỏ cuộc. Hãy mở chat cục bộ khi ngắt mạng. Tìm trên Wikipedia. Đọc một PDF đã cài. Kiểm tra lại bộ kit sau các lần di trú trình duyệt và dọn dẹp bộ nhớ. Giữ bản sao bên ngoài của các tệp nguồn khi giấy phép và hoàn cảnh cho phép. Hãy coi WebBrain là một lớp trong kế hoạch chuẩn bị lớn hơn bao gồm điện, liên lạc, vật tư và chuyên môn con người.

## Hãy tải về khi còn có thể

Phần mềm thường yêu cầu bạn tải về vì một đợt ra mắt thật hào hứng. Apocalypse Mode đưa ra lý do nghiêm túc hơn: **sự sẵn sàng ngày mai phụ thuộc vào sự chuẩn bị hôm nay**.

Hãy cài WebBrain. Mở Apocalypse Mode. Để mô hình văn bản, mô hình thị giác và kho lưu trữ Wikipedia đạt trạng thái Ready. Chọn những cuốn sách và tài liệu thực địa phù hợp với ngôn ngữ, khu vực, gia đình và công việc của bạn. Sau đó hãy thử chúng khi ngoại tuyến.

Thế giới cần quyền truy cập sống sót qua thiên tai, chiến tranh, sự cố hạ tầng, kiểm duyệt và điều bất ngờ. Nó cần những công cụ vẫn có thể hữu ích khi không tiếp cận được máy chủ. Đây là câu trả lời thực hành đầu tiên của chúng tôi: suy luận cục bộ qua WebGPU, tri thức cục bộ ở định dạng mở, và trải nghiệm trình duyệt được thiết kế để giữ cả hai ở gần.

[Đọc hướng dẫn thiết lập Apocalypse Mode đầy đủ](/docs/apocalypse-mode/), sau đó [tải WebBrain khi còn có thể](/#download).

Hãy giữ WebBrain trong trình duyệt của bạn. Hãy giữ nó sẵn sàng.

Tags: #WebBrain #ApocalypseMode #OfflineAI #WebGPU #OfflineAccess #LocalAI #Wikipedia #Preparedness
