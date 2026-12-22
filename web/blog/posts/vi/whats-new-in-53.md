---
title: Có gì mới trong 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: Khám phá sáu thay đổi trong WebBrain 53.0.0 cho Chrome và Firefox, từ kiểm tra một trích dẫn trên trang đến đánh dấu ảnh chụp màn hình và tái sử dụng prompt.
excerpt: So sánh màn hình cũ và mới cho thao tác trên trang, dịch, điều hướng PDF, đánh dấu ảnh chụp màn hình, prompt đã lưu và tải video.
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: Khám phá sáu thay đổi trong WebBrain cho Chrome và Firefox. Chọn một ảnh chụp màn hình để xem cả hai phiên bản cạnh nhau.
---

<section id="extension" class="grid" aria-label="Extension changes">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">Thao tác trên trang</h2>
      <p class="origin">Panel bên · Cạnh Lịch sử</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="Thanh công cụ trò chuyện với Lịch sử và Trò chuyện mới" loading="lazy">
      <figcaption>Gợi ý trên trang biến mất ngay khi cuộc trò chuyện bắt đầu.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="Menu thao tác trên trang mở phía trên cuộc trò chuyện">
      <figcaption><h3>Mở menu</h3><p>Nhấp vào biểu tượng trang cạnh Lịch sử để quay lại các công cụ cho trang này mà không rời khỏi trò chuyện.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="Hiển thị trên trang dưới một câu trả lời có trích dẫn" loading="lazy">
      <figcaption><h3>Tìm trích dẫn</h3><p>Chọn Hiển thị trên trang dưới một câu trả lời để tìm đúng nguyên văn trong tài liệu gốc.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="Một câu tương ứng và nút Kiểm tra các nhận định này" loading="lazy">
      <figcaption><h3>Kiểm tra một nhận định</h3><p>Chọn đoạn tương ứng để đọc trong ngữ cảnh. Dùng Kiểm tra các nhận định này để hỏi về bằng chứng đằng sau câu trả lời.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="Hai đoạn đã lưu được chọn để so sánh" loading="lazy">
      <figcaption><h3>So sánh các đoạn</h3><p>Lưu một đoạn từ mỗi trang. Trong Mục đã lưu, chọn từ hai đến sáu và hỏi điểm khác biệt. Chỉ các trích đoạn được chọn và thông tin nguồn của chúng đi vào phép so sánh.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="Điểm dừng đầu tiên trong tour hướng dẫn qua một trang" loading="lazy">
      <figcaption><h3>Đọc theo từng phần</h3><p>Chọn Dẫn tôi qua trang này để di chuyển giữa các tiêu đề hoặc trang PDF. Dừng ở bất kỳ phần nào để hỏi về phần đó.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="Xem trước với địa chỉ đích và văn bản lân cận" loading="lazy">
      <figcaption><h3>Xem trước liên kết</h3><p>Kiểm tra liên kết dẫn đến đâu và đọc văn bản xung quanh trước khi quyết định có theo dõi hay không.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="Vùng đã chọn trên biểu đồ giao thông sẵn sàng để xem lại" loading="lazy">
      <figcaption><h3>Giải thích một vùng</h3><p>Vẽ một hộp quanh biểu đồ hoặc sơ đồ. Xem lại phần cắt trong bản nháp trước khi gửi cho mô hình hỗ trợ hình ảnh.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="Menu chọn văn bản cũ không có Sao chép và lưu" loading="lazy">
      <figcaption>Menu chọn văn bản đưa ra các câu hỏi và bản viết lại. Việc giữ một trích dẫn kèm nguồn cần một bước riêng.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="Menu Sao chép và lưu cho đoạn đã chọn" loading="lazy">
      <figcaption><h3>Sao chép kèm nguồn</h3><p>Chọn văn bản và mở Thêm → Sao chép & lưu. Giữ trích dẫn kèm nguồn, sao chép Markdown, hoặc lưu trên thiết bị này.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">Dịch và viết</h2>
      <p class="origin">Chọn văn bản · Dịch hoặc Soát lỗi</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="Thẻ dịch cũ chỉ hiển thị một kết quả" loading="lazy">
      <figcaption>Thẻ hiển thị một bản dịch và một trường cho câu hỏi tiếp theo.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="Hai bản dịch tiếng Anh kèm ghi chú cách dùng">
      <figcaption><h3>Các phương án thay thế</h3><p>“atmosphere” hay “mood” phù hợp hơn? Chọn Các phương án thay thế để xem các bản dịch khác nhau và khi nào dùng từng bản.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="Bản dịch chuẩn với menu Văn phong" loading="lazy">
      <figcaption><h3>Bản dịch chuẩn</h3><p>Chọn ngôn ngữ và văn phong, rồi sao chép kết quả. Quay lại một văn phong bạn đã thử trong thẻ này để xem lại câu trả lời.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="Chế độ từ điển với định nghĩa và câu ví dụ" loading="lazy">
      <figcaption><h3>Từ điển</h3><p>Với một từ hoặc cụm từ tối đa 120 ký tự, chọn Từ điển để yêu cầu mô hình đưa ra định nghĩa và ví dụ.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="Thẻ soát lỗi gốc với một bản viết lại duy nhất" loading="lazy">
      <figcaption>Soát lỗi đề xuất một chỉnh sửa mà không có lựa chọn văn phong.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="Bản viết lại ngắn hơn của câu về công viên" loading="lazy">
      <figcaption><h3>Chỉnh sửa bản nháp</h3><p>Làm cho một câu rõ ràng hơn, ngắn hơn, trang trọng hơn hoặc thân thiện hơn. Trong các trường văn bản được hỗ trợ, bản nháp gốc của bạn vẫn giữ nguyên trong khi bạn xem lại đề xuất.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Early preview">
    <div class="row">
      <h2 id="sources-title">Nguồn và PDF</h2>
      <p class="origin">Liên kết đã lưu · Tài liệu tham khảo · Trình xem PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="Xem trước cũ của danh sách liên kết không có hộp kiểm" loading="lazy">
      <figcaption>Bản xem trước ban đầu cho phép tìm liên kết và xem từng đích một.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="Ba liên kết công khai được chọn trong danh sách">
      <figcaption><h3>Lưu nhiều liên kết</h3><p>Chọn nhiều liên kết cùng lúc trong Xem trước liên kết. Giữ tối đa 100 liên kết công khai trên thiết bị này và sao chép danh sách đọc của bạn dưới dạng Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="Xem trước cũ với một mục đã lưu" loading="lazy">
      <figcaption>Các đoạn đã lưu kèm liên kết nguồn. Không có cách sao chép toàn bộ tài liệu tham khảo cùng lúc.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="Các định dạng tài liệu tham khảo và tùy chọn trích dẫn trong văn bản" loading="lazy">
      <figcaption><h3>Trích dẫn một đoạn</h3><p>Sao chép tài liệu tham khảo theo APA, MLA, BibTeX hoặc Markdown. Bạn cũng có thể soạn một trích dẫn trong văn bản. Hãy kiểm tra tên, ngày tháng và số trang trước khi trích dẫn.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="Một hình trong trình xem PDF cũ" loading="lazy">
      <figcaption>Sau khi theo dõi một tài liệu tham khảo, bạn phải tự tìm đường về trang đang đọc.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="Quay lại trang 1 dưới một hình ở trang 3" loading="lazy">
      <figcaption><h3>Quay lại trang của bạn</h3><p>Theo dõi một hình hoặc trích dẫn, rồi chọn Quay lại trang. Với PDF dạng văn bản tối đa 100 trang, WebBrain còn có thể tìm các tài liệu tham khảo được đánh số duy nhất và nhãn hình hoặc bảng bằng tiếng Anh.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">Đánh dấu ảnh chụp màn hình</h2>
      <p class="origin">Xem trước ảnh chụp · Đánh dấu</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="Nút Lưu thành dưới một ảnh chụp màn hình" loading="lazy">
      <figcaption>Bạn có thể lưu PNG gốc và mở bằng ứng dụng khác để đánh dấu.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="Tổng được làm nổi bật, mũi tên và địa chỉ bị che trong biểu đồ">
      <figcaption><h3>Đánh dấu trên bản sao</h3><p>Chỉ vào một điểm tăng vọt, làm nổi bật một con số hoặc che một chi tiết. Lưu bản sao PNG sẽ xuất các chỉnh sửa của bạn. Bản gốc và mọi hình ảnh đã đính kèm trong trò chuyện không thay đổi.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="Đánh dấu cạnh Lưu thành trong xem trước" loading="lazy">
      <figcaption><h3>Mở trình chỉnh sửa</h3><p>Chạy /screenshot và chọn Đánh dấu cạnh Lưu thành. Bạn có thể vẽ bằng phím mũi tên và hoàn tác bằng Ctrl+Z hoặc Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">Prompt đã lưu</h2>
      <p class="origin">Ô nhắn tin · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="Gợi ý lệnh cũ cho /pr" loading="lazy">
      <figcaption>Gõ /pr đưa ra các lệnh có sẵn như progress và print. Bạn phải tự dán prompt lặp đi lặp lại.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="Prompt đã lưu cho báo cáo hàng tuần và ghi chú cuộc họp">
      <figcaption><h3>Thư viện prompt</h3><p>Lưu tối đa 50 prompt trên thiết bị này. Tìm theo tên hoặc theo một cụm từ trong prompt, rồi chèn một prompt vào bản nháp.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="Gợi ý lệnh bao gồm /prompts" loading="lazy">
      <figcaption><h3>Tìm prompt</h3><p>Gõ /prompts để mở thư viện hoặc thêm từ khóa tìm kiếm, như /prompts weekly, để thu hẹp kết quả.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="Đang sửa hướng dẫn cho báo cáo giao thông hàng tuần" loading="lazy">
      <figcaption><h3>Sửa hướng dẫn</h3><p>Đặt tên cho prompt và lưu các hướng dẫn bạn muốn tái sử dụng. Bạn có thể sửa hoặc xóa sau.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="Prompt báo cáo hàng tuần trong ô nhắn tin" loading="lazy">
      <figcaption><h3>Xem lại trước khi gửi</h3><p>Chọn Chèn để đưa văn bản vào ô nhắn tin. Điều chỉnh ngày tháng hoặc thêm câu hỏi cho trang hiện tại, rồi tự tay gửi.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">Tải video</h2>
      <p class="origin">Trang video công khai · Tùy chọn tải xuống</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="Gợi ý tải xuống không có menu" loading="lazy">
      <figcaption>Gợi ý tải xuống cung cấp tệp mặc định chỉ với một cú nhấp.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="Tùy chọn tải xuống cho video công khai">
      <figcaption><h3>Chất lượng và âm thanh</h3><p>Chọn tối đa 360p hoặc 720p, hoặc chỉ yêu cầu âm thanh. Hãy thử menu trong bản xem trước này. Nó sẽ không bắt đầu tải xuống.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="Mũi tên cạnh gợi ý tải xuống thường lệ" loading="lazy">
      <figcaption><h3>Giữ mặc định</h3><p>Nút chính vẫn yêu cầu tệp mặc định. Trên các bài đăng công khai được hỗ trợ, mũi tên xuất hiện khi dịch vụ tải xuống tích hợp khả dụng.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">Thay đổi về chia sẻ</h2>
  <p>Giúp cải thiện WebBrain mặc định tắt. Bạn có thể bật tùy chọn này trong quá trình thiết lập hoặc trong Cài đặt → Nâng cao. Nếu bật, các ảnh chụp màn hình đủ điều kiện được lưu mà không che. WebBrain bỏ qua các ảnh chụp khi phát hiện trường nhạy cảm hoặc cuộc trò chuyện riêng tư. <a href="/privacy">Đọc chính sách quyền riêng tư</a>.</p>
  <p class="origin">Các ảnh chụp màn hình Chrome này dùng dữ liệu mẫu và câu trả lời mô hình minh họa. Màn hình Nguồn và PDF cũ đến từ bản xem trước đang phát triển. Menu video ở đây có thể tương tác, nhưng sẽ không tải tệp.</p>
</section>
