---
title: >
  WebBrain Compass đã ra mắt, và đây là các mô hình cục bộ chúng tôi sẽ benchmark tiếp theo
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass hiện đã có trên nhánh main mới nhất, nên bạn có thể dùng thử WebBrain mà không cần chạy LLM cục bộ hay mang theo API key của riêng mình. Lộ trình được lưu trữ có giới hạn số lượt yêu cầu, nhưng đủ để cảm nhận browser agent hoạt động ra sao. Tiếp theo: benchmark cho VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B và Cohere North-Mini-Code 30B theo các dải VRAM cục bộ thực tế.
excerpt: >
  WebBrain Compass đã có mặt trên nhánh main mới nhất, nghĩa là bạn có thể dùng thử WebBrain mà không cần LLM cục bộ hay quyền truy cập API. Có giới hạn lượt yêu cầu, nhưng hữu ích để xem qua lần đầu. Chúng tôi cũng đang chuẩn bị bộ benchmark mô hình cục bộ tiếp theo theo dải phần cứng: VRAM 4-12GB, 12-24GB và 24-64GB.
titleTag: >
  WebBrain Compass đã ra mắt, cùng danh sách benchmark mô hình cục bộ tiếp theo - Blog WebBrain
ogTitle: >
  WebBrain Compass đã ra mắt, cùng danh sách benchmark mô hình cục bộ tiếp theo
ogDescription: >
  Dùng thử WebBrain từ nhánh main mới nhất mà không cần LLM cục bộ hay API key, sau đó theo dõi các benchmark tiếp theo của chúng tôi cho mô hình cục bộ thực tế theo cấp VRAM.
twitterTitle: >
  WebBrain Compass đã ra mắt
twitterDescription: >
  Không cần LLM cục bộ hay API key để xem thử có giới hạn. Tiếp theo: benchmark mô hình cục bộ theo cấp VRAM.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Hai cập nhật. Thứ nhất: **WebBrain Compass đã ra mắt** trên nhánh `main` mới nhất, nên bạn có thể bắt đầu dùng WebBrain mà không cần LLM cục bộ và không cần mang theo quyền truy cập API của riêng mình. Nó bị giới hạn ở một số lượt yêu cầu được lưu trữ, nhưng như vậy là đủ để thấy vòng lặp sản phẩm, thử luồng browser-agent và quyết định xem bạn có muốn nối mô hình cục bộ hoặc mô hình chạy qua API của mình hay không. Thứ hai: lượt benchmark tiếp theo của chúng tôi sẽ tập trung vào các mô hình cục bộ tốt nhất cho phần cứng mà người dùng thực sự có, nhóm theo VRAM.
---

## WebBrain Compass đã ra mắt

Cho đến nay, dùng thử WebBrain một cách nghiêm túc nghĩa là phải sẵn sàng một trong hai thứ: một máy chủ mô hình cục bộ, hoặc một API key cho nhà cung cấp mô hình được lưu trữ. Đó vẫn là thiết lập tốt nhất cho việc sử dụng lâu dài, nhưng quá nhiều ma sát cho một cái nhìn đầu tiên.

Lộ trình đám mây mới loại bỏ trở ngại chạy lần đầu đó. Tải xuống và cài đặt nhánh `main` mới nhất từ [kho WebBrain trên GitHub](https://github.com/webbrain-one/webbrain), rồi chạy WebBrain như bình thường. Bạn có thể dùng lộ trình WebBrain Compass tích hợp sẵn cho một số lượt yêu cầu giới hạn mà không cần cấu hình LLM cục bộ hay nhà cung cấp API bên ngoài.

Đây không có ý trở thành một bậc lưu trữ không giới hạn. Điểm đơn giản hơn: bạn phải có thể cài WebBrain, thử browser agent và xem quy trình làm việc có hợp lý hay không trước khi dành thời gian cho việc thiết lập mô hình.

<div class="callout">
<strong>Lộ trình được khuyến nghị:</strong> cài từ nhánh <code>main</code> mới nhất, thử các lượt yêu cầu giới hạn của WebBrain Compass trước, rồi chuyển sang mô hình cục bộ hoặc mô hình chạy qua API khi bạn sẵn sàng cho mức sử dụng nặng hơn.
</div>

## Chúng tôi sẽ benchmark gì tiếp theo

Bộ benchmark tiếp theo nói về triển khai cục bộ thực tế. "Mô hình tốt nhất" không phải là một hạng mục duy nhất. Một mô hình xuất sắc trên card 48GB có thể vô nghĩa với người dùng GPU laptop, và một mô hình nhỏ xíu đủ nhanh để dễ chịu có thể quá yếu cho việc lập hoạch browser-agent khó hơn.

Vì vậy chúng tôi nhóm các ứng viên tiếp theo theo dải VRAM gần đúng.

## VRAM từ 4GB đến 12GB

| Model | Vì sao có trong danh sách |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Đây là ứng viên mô hình nhỏ có nhiều khả năng vượt trội so với cỡ của nó nhất. Tuyên bố từ cộng đồng rất đơn giản: nó đang đánh bại các mô hình gần cùng cỡ và thách thức những mô hình lớn hơn nhiều, với phiên bản trước đã cho thấy hiệu năng benchmark toán học mạnh mẽ. Với WebBrain, câu hỏi là liệu lập luận đó có chuyển thành lựa chọn công cụ và điều khiển trình duyệt hay không. |

Điều hữu ích ở mô hình 3B không chỉ là nó vừa. Nó có thể đủ nhanh để giữ cho vòng lặp browser-agent có cảm giác tương tác trên phần cứng mà sẽ khiến các mô hình 12B+ trở nên khó chịu. Nếu VibeThinker-3B giữ vững khi gọi công cụ, nó trở thành ứng viên mặc định nghiêm túc cho sử dụng cục bộ phổ thông.

## VRAM từ 12GB đến 24GB

| Model | Vì sao có trong danh sách |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Được xây trên một nền tảng vốn đã mạnh, tinh chỉnh theo hướng code, giảm từ chối và công bố với mục tiêu cửa sổ ngữ cảnh 262k. Các dấu vết Fable khiến nó đặc biệt thú vị cho công việc kiểu agent, nơi mô hình phải giữ trạng thái tác vụ dài và ý định chỉnh sửa trong bộ nhớ. |

Đây có lẽ là bậc quan trọng nhất cho người dùng WebBrain với một GPU tiêu dùng đơn lẻ. Một coder 12B tốt có thể đủ lớn để suy luận về các trang lộn xộn và đủ nhỏ để chạy cục bộ mà không biến mỗi hành động thành một lần chờ.

## VRAM từ 24GB đến 64GB

| Model | Vì sao có trong danh sách |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B vốn đã là một trong những họ mô hình cục bộ mở hữu dụng nhất cho trường hợp sử dụng của chúng tôi. Biến thể diffusion thú vị vì mọi người đang báo cáo thông lượng cực cao trên phần cứng tiêu dùng. Nếu tốc độ đó giữ được trong khi vẫn bảo toàn chất lượng công cụ, nó có thể thay đổi đánh đổi của agent cục bộ. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Một mô hình code 30B mới từ một lab luôn nghiêm túc về code và retrieval. Đây là ứng viên "đẩy trần code cục bộ lên cao": không dành cho thiết lập nhỏ nhất, nhưng rất đáng thử cho người dùng muốn lập hoạch cục bộ và hành vi chỉnh sửa code mạnh hơn. |

Bậc này là nơi cục bộ bắt đầu cạnh tranh với các lộ trình mô hình lưu trữ nhỏ về chất lượng trong khi vẫn giữ hồ sơ quyền riêng tư và độ trễ của phần cứng riêng. Câu hỏi benchmark không chỉ là "mô hình nào ghi điểm cao nhất?" Mà còn là "mô hình nào cho chất lượng hành động trên mỗi giây tốt nhất?"

## Chúng tôi không thử nghiệm trước

Danh sách khuyến nghị rộng hơn của 0xSero cũng nêu GLM-5.2-REAP cho thiết lập multi-GPU rất lớn. Chúng tôi cố ý để nó ra ngoài lượt benchmark cục bộ WebBrain đầu tiên này.

Đó không phải phán xét về mô hình. Đó là quyết định về phạm vi. Khi một thiết lập cần thứ gì đó như nhiều GPU workstation hoặc các hệ thống nhỏ theo cụm, nó không còn trả lời câu hỏi mà hầu hết người dùng WebBrain đang hỏi: tôi nên chạy gì cục bộ trên phần cứng mình đã có?

## Cách chúng tôi cho điểm

Lượt đầu tiên sẽ dùng cùng chuẩn cơ bản như các bài viết browser-agent gần đây của chúng tôi: prompt và schema công cụ đóng băng, lựa chọn công cụ cho hành động đầu tiên, khả năng phân tích cú pháp, độ trễ và các chế độ lỗi. Chúng tôi quan tâm đến hành vi mô hình trụ được khi va chạm với vòng lặp trình duyệt thực tế, chứ không chỉ những tuyên bố trên bảng xếp hạng.

Với mỗi mô hình, các câu hỏi chính là:

- Nó gọi công cụ có đáng tin cậy không, hay rơi trở lại thành văn xuôi trợ lý chat?
- Nó có chọn đúng hành động trình duyệt đầu tiên không?
- Nó có phát ra tham số phân tích được mỗi lần không?
- Nó có đủ nhanh để agent vẫn cho cảm giác dùng được không?
- Nó có từ chối công việc trình duyệt bình thường thường xuyên hơn mức nên không?

Lộ trình đám mây mang cho mọi người cách ít ma sát để dùng thử WebBrain ngay hôm nay. Lượt benchmark cục bộ sẽ làm quyết định tiếp theo rõ ràng hơn: khi bạn sẵn sàng vượt qua các lượt yêu cầu lưu trữ có giới hạn, bạn nên chạy mô hình nào trên phần cứng của mình?
