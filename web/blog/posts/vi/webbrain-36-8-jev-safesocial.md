---
title: >
  Jev và SafeSocial xuất hiện trong WebBrain 36.8.0
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  WebBrain 36.8.0 bổ sung Jev cho các quyết định trình duyệt nhanh tùy chọn và SafeSocial, bộ phân loại ảnh Instagram cục bộ 13.6 MB do chính chúng tôi phát triển. Kết quả của chúng tôi cố ý trái chiều: Jev không làm cho các workload của chúng tôi nhanh hơn, trong khi mô hình SafeSocial nhỏ hơn nhiều lại hoạt động tốt cho công việc hẹp của nó.
excerpt: >
  WebBrain 36.8.0 bổ sung hai tính năng mô hình nhỏ rất khác nhau. Jev là sidecar trình duyệt dạng bộ phân loại cộng LLM, không mang lại tăng tốc đáng kể trong các thử nghiệm của chúng tôi. SafeSocial là bộ phân loại cục bộ 13.6 MB công khai do chính chúng tôi phát triển, hoạt động hiệu quả đến bất ngờ trong việc lọc Instagram từng khoảnh khắc.
titleTag: >
  Jev và SafeSocial trong WebBrain 36.8.0 - Blog WebBrain
ogTitle: >
  Jev và SafeSocial xuất hiện trong WebBrain 36.8.0
ogDescription: >
  Hai bổ sung mô hình nhỏ, hai kết quả rất khác nhau: Jev không tăng tốc các workload agent trình duyệt của chúng tôi, trong khi SafeSocial biến một bộ lọc Instagram cục bộ gọn nhẹ thành điều khả thi.
twitterTitle: >
  Jev và SafeSocial trong WebBrain 36.8.0
twitterDescription: >
  Jev là sidecar kết hợp bộ phân loại và LLM. SafeSocial là bộ phân loại ảnh Instagram cục bộ 13.6 MB. Chúng tôi đã tung ra cả hai, và câu chuyện hiệu năng không giống nhau.
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  WebBrain 36.8.0 phát hành hai tính năng tùy chọn, cả hai đều dùng một mô hình nhỏ để giữ cho một hệ thống lớn hơn tập trung: **Jev** giúp chọn một thao tác trình duyệt, trong khi **SafeSocial** phân loại ảnh Instagram trên thiết bị của bạn. Nghe cứ như những biến thể của cùng một ý tưởng. Trên thực tế, chúng đã dạy chúng tôi một bài học hữu ích: một mô hình nhỏ có thể xuất sắc khi câu hỏi đủ hẹp, nhưng thêm một mô hình như vậy vào vòng lặp trình duyệt chung không tự động làm vòng lặp nhanh hơn.
---

## Hai mô hình nhỏ, hai công việc rất khác nhau

Tiêu điểm của bản 36.8.0 dễ tóm gọn: **Jev và SafeSocial đã có mặt trong WebBrain.** Câu chuyện thú vị hơn là chúng giải quyết hai bài toán gần như trái ngược nhau.

Jev ngồi cạnh agent trình duyệt chính. Nó nhìn vào một góc nhìn có giới hạn và có cấu trúc của trang, và có thể phân loại thao tác tiếp theo được hỗ trợ: click, điền, chọn, tick, cuộn, chờ, hoặc khả năng hoàn tất. Mô hình lớn vẫn sẵn sàng cho suy luận, đầu vào thị giác, các điều khiển không được hỗ trợ, tạo văn bản và xác minh. Nói cách khác, Jev không phải bộ não thay thế. Nó là một lớp quyết định nhanh bao quanh bộ não đó.

SafeSocial hẹp hơn nhiều. Nó nhìn vào một ảnh Instagram hoặc ảnh đại diện video và trả lời một nhóm nhỏ các câu hỏi phân loại: điều này trông giống lãng mạn và ghen tuông, xa hoa và địa vị, du lịch và phong cách sống, FOMO xã hội, hay một danh mục so sánh xã hội đã chọn khác? Nếu điểm vượt ngưỡng đã cấu hình, WebBrain có thể làm mờ, ẩn, làm tối hoặc cảnh báo trước khi bạn quyết định có hiện ảnh lên hay không.

Sự khác biệt đó quan trọng. Một bộ phân loại không cần hiểu toàn bộ tác vụ nếu ranh giới quyết định rõ ràng. Một agent trình duyệt thì thường cần.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev đứng cạnh một bộ phân loại Transformer lớn hơn nhiều trong một meme so sánh hài hước" loading="lazy">
  <figcaption>Đôi khi bộ phân loại nhỏ chính xác là công cụ phù hợp. Đôi khi trang web vẫn là một bài toán của agent trình duyệt.</figcaption>
</figure>

## Jev: một bộ phân loại cộng với một LLM

Cách đơn giản nhất để nghĩ về tích hợp Jev của chúng tôi là **bộ phân loại + LLM**.

Trạng thái trình duyệt được chuyển thành một danh mục gọn nhẹ các điều khiển quan sát được. Jev phân loại thao tác tiếp theo và, khi cần, điều khiển đích từ danh mục đó. Nếu thao tác được chọn là điền một trường, một mô hình ngôn ngữ vẫn chuẩn bị giá trị văn bản. Nếu trang đòi hỏi hiểu biết thị giác, một iframe, một canvas, một lượt tải tệp, một widget bàn phím tùy ý, hoặc một hành động ngoài tập được hỗ trợ, WebBrain quay về mô hình chính. Một đích được chọn cũng được gắn với trạng thái tài liệu quan sát được và được kiểm tra lại trước khi thực thi.

Cách bố trí này hấp dẫn vì một lý do: phần lớn các bước trình duyệt không phải viết lách mở. Trên một trang ổn định, "nhấn vào nút hiển thị này" là câu hỏi nhỏ hơn nhiều so với "suy luận trên toàn bộ bản ghi trình duyệt, schema công cụ và ảnh chụp màn hình, rồi phát ra một lệnh gọi công cụ hợp lệ." Một chuyên gia có thể trả lời câu hỏi nhỏ đó với không gian đầu ra nhỏ hơn.

Nhưng sidecar phải tự trả giá cho sự tồn tại của mình. WebBrain vẫn phải quan sát trang, dựng trạng thái có giới hạn, gửi yêu cầu Jev, kiểm chứng kết quả và quyết định có cần mô hình chính hay không. Trên một workflow thường xuyên đổi trang, yêu cầu ảnh chụp màn hình, cần xác minh, hoặc quay về mô hình chính, những bước thêm đó có thể chiếm ưu thế.

## Kết quả hiệu năng trung thực

Đây là nơi trải nghiệm của chúng tôi khác với sự hào hứng quanh các tích hợp Jev trong cộng đồng.

[Dự án Browser Use Jev Ultrafast](https://github.com/browser-use/jev-ultrafast) báo cáo thời gian tác vụ trung vị thấp hơn 25% trong một so sánh Google Flights nhỏ, tương thích: từ 9.450 giây xuống 7.092 giây. Nó cũng báo cáo mức giảm lớn số lần gọi giao thức trình duyệt, từ trung vị 1,092 xuống 101. [Ghi chú hiệu năng](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) hiếm khi rõ ràng đến vậy về các ranh giới: sáu lượt chạy luân phiên, một tác vụ, một hồ sơ Chrome, ba cặp, và không có tuyên bố đây là một benchmark agent rộng. [Thảo luận cộng đồng trên X](https://x.com/Layton_Gott/status/2101031818413650111) nắm lấy cùng lời hứa cơ bản: Jev có thể khiến agent trình duyệt nhanh hơn đáng kể khi vòng lặp được định hình quanh các hành động được đánh chỉ mục và một mô hình trợ giúp nhỏ.

Chúng tôi đã không nhận được mức tăng hiệu năng đó từ Jev trong WebBrain.

Đó không phải tuyên bố rằng Jev chậm, hay rằng kết quả của Browser Use sai. Đó là báo cáo về workload và kiến trúc của chính chúng tôi. Trong WebBrain, mô hình chính thường phải xử lý nhiều hơn một lựa chọn hành động gọn gàng: ảnh chụp màn hình, diễn giải trang, các giá trị phụ thuộc vào tác vụ, cổng an toàn, khôi phục trang cũ, bằng chứng hoàn tất, và những trang web không vừa với lối đi điều khiển có cấu trúc hẹp. Jev hữu ích khi nó có thể tự tin thực hiện một bước nhỏ được hỗ trợ. Nó ít hữu ích khi hệ thống đã trả giá cho việc quan sát mà vẫn cần ngay mô hình chính sau đó.

Vì vậy khuyến nghị hiện tại của 36.8.0 khá khiêm tốn: bật Jev nếu bạn muốn thử nghiệm một sidecar hành động nhanh và có sẵn cấu hình TypeSafe, nhưng đừng bật nó với kỳ vọng vào một hệ số tăng tốc được bảo đảm. Hãy tự đo các tác vụ của bạn. Kết quả có thể thay đổi khi cách biểu diễn trạng thái, chính sách dự phòng và độ phủ hành động được cải thiện.

## SafeSocial: mô hình nhỏ khớp với câu hỏi

SafeSocial có câu chuyện hiệu năng dễ chịu hơn nhiều vì công việc của nó cố ý nhỏ.

  Đây là một **bộ phân loại ảnh cục bộ đa nhãn tùy chọn**, không phải nhà cung cấp chat. SafeSocial là mô hình do chính chúng tôi phát triển: chúng tôi xây bộ phân loại trigger cho trường hợp sử dụng so sánh xã hội của WebBrain, rồi công bố nó trên [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) để các dự án khác cũng có thể dùng. Việc bật nó sẽ tải một lần mô hình EfficientNet-Lite0 13.6 MB từ Hugging Face và giữ nó trong trình duyệt. Việc phân loại ảnh chạy trên thiết bị. Nó mặc định tắt, và chỉ hoạt động trên ảnh Instagram và ảnh bìa video.

  Đây là điểm khác biệt quan trọng so với một checkpoint tính năng riêng tư. Tích hợp trình duyệt là của chúng tôi, nhưng mô hình sẵn có như một tạo tác độc lập. Nếu bạn đang xây một bộ lọc feed, một tiện ích mở rộng trình duyệt, một công cụ phân tích hàng loạt, hay một thử nghiệm local-first khác, bạn không cần tái dựng giao diện WebBrain để thử bộ phân loại. Hãy bắt đầu với [mô hình SafeSocial công khai](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0), rồi tự đưa ra quyết định về nhãn, ngưỡng và cách hiển thị.

Các danh mục hiện tại được thiết kế quanh những trigger so sánh xã hội:

- Lãng mạn và ghen tuông
- FOMO xã hội
- Xa hoa và địa vị
- Du lịch và phong cách sống
- So sánh cơ thể và vẻ đẹp
- Thành tựu và thành công
- Sự phổ biến
- Tính độc quyền và quyền tiếp cận

Bạn chọn danh mục nào quan trọng với mình, điều chỉnh ngưỡng điểm và chọn điều gì xảy ra khi có kết quả khớp. Một ảnh bị lọc luôn có thể được hiện lại. Bộ phân loại không phải bảo đảm an toàn; điểm số của nó là ước lượng của mô hình, và tính năng này cố ý ở dạng thử nghiệm.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="Cài đặt SafeSocial của WebBrain hiển thị bộ phân loại ảnh Instagram cục bộ tùy chọn, các danh mục và ngưỡng điểm" loading="lazy">
  <figcaption>SafeSocial là tùy chọn bật, có thể cấu hình, và cục bộ sau một lượt tải mô hình duy nhất.</figcaption>
</figure>

Mô hình chỉ khoảng 13.6 MB, nhưng phần quan trọng không phải kích thước tệp tự thân. Phần quan trọng là mô hình đặt ra một câu hỏi với không gian trả lời nhỏ, vào đúng thời điểm một ảnh đi vào feed của bạn. Nó không cần viết một đoạn văn, điều hướng một trang web, suy ra một mục tiêu nhiều bước, hay quyết định liệu một tác vụ đã hoàn tất. Nó cần tạo ra một nhãn đủ hữu ích một cách nhanh chóng.

Với những quyết định Instagram từng khoảnh khắc đó, bộ phân loại đơn giản đã hiệu quả đến bất ngờ trong tay chúng tôi. Đó là kiểu kết quả chúng tôi muốn từ một tính năng tùy chọn: đủ nhỏ để bỏ qua nếu bạn không cần, đủ cục bộ để giữ việc phân loại trên thiết bị của bạn, và đủ tập trung để chúng tôi có thể giải thích nó làm gì.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Feed Instagram với một ảnh được làm dịu bởi SafeSocial và nút Show image" loading="lazy">
  <figcaption>Khi SafeSocial khớp một danh mục đã chọn, ảnh được làm dịu và có thể được hiện ra một cách tường minh.</figcaption>
</figure>

## Vì sao sự tương phản này hữu ích

Jev và SafeSocial đều là ví dụ của cùng một bản năng kỹ thuật rộng: định tuyến một quyết định hẹp tới mô hình nhỏ hơn thay vì yêu cầu một mô hình đa dụng làm mọi thứ.

Bản năng này đúng, nhưng bài toán kinh tế thì khác.

Với SafeSocial, bộ phân loại thay thế một quyết định mà nếu không sẽ đòi hỏi sự chú ý của bạn. Nó chạy ở rìa feed, với một tập nhãn cố định và một mô hình cục bộ đủ nhỏ để tải một lần. Không cần đánh thức một LLM chung cho mỗi bức ảnh.

Với Jev, bộ phân loại được chèn vào một vòng lặp agent lớn hơn. Nó có thể giảm gánh nặng cho mô hình chính, nhưng cũng thêm một quyết định từ xa, một lối trích xuất trạng thái, kiểm chứng và các lối dự phòng. Nó thắng khi những chi phí đó nhỏ hơn phần việc suy luận mà nó tránh được. Nó thua, hoặc đơn giản hòa vốn, khi workflow bị chi phối bởi suy luận thị giác, chuyển trang hay xác minh.

Đó cũng là lý do "mô hình nhỏ" tự thân không phải một hạng mục hiệu năng. Những câu hỏi đúng là:

1. Ranh giới quyết định chính xác là gì?
2. Bao lâu một lần mô hình nhỏ có thể trả lời mà không cần dự phòng?
3. Việc chuẩn bị và kiểm chứng đầu vào của nó có tốn kém ít hơn phần việc nó thay thế không?
4. Điều gì xảy ra khi nó không chắc chắn?

SafeSocial có câu trả lời rõ ràng cho cả bốn ngày nay. Jev vẫn là một thử nghiệm đang hoạt động đối với workload agent trình duyệt rộng hơn của chúng tôi.

## Điều gì để mong đợi ở 36.8.0

Cả hai tính năng đều tùy chọn.

Dùng Jev khi bạn muốn kiểm thử lối trình duyệt bộ-phân-loại-cộng-LLM trên các tác vụ của chính mình. Hãy để mô hình chính chịu trách nhiệm cho những phần đòi hỏi suy luận, hiểu biết thị giác, các điều khiển không được hỗ trợ và kiểm tra hoàn tất độc lập.

Dùng SafeSocial khi bạn muốn một lớp đệm có thể cấu hình chống lại các chủ đề so sánh Instagram đã chọn. Nó bắt đầu ở trạng thái tắt, chỉ tải mô hình nhỏ của nó khi bạn chuẩn bị, phân loại cục bộ và cho phép bạn hiện lại bất cứ thứ gì nó đã lọc.

Bài học lớn hơn từ bản phát hành này hấp dẫn ở chỗ nó không hào nhoáng: chúng tôi đã tung ra cả hai tính năng, đo lường chúng một cách trung thực, và nhận được hai câu trả lời khác nhau. Jev có thể trở nên nhanh hơn cho WebBrain khi lối đi trở nên hẹp hơn và nhiều hơn vòng lặp trình duyệt có thể được phục vụ bởi các quyết định có cấu trúc. SafeSocial đã cho thấy một bộ phân loại đơn giản, tập trung có thể đi xa đến mức nào khi câu hỏi đủ nhỏ.

Đó là một điểm khởi đầu tốt.

Thẻ: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification
