---
title: >
  WebBrain giờ đây đọc bài báo cùng bạn: hành động được đề xuất cho arXiv, PubMed và PDF
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Mở một bản preprint trên arXiv, một tóm tắt trên PubMed hay một PDF bài báo và bảng bên của WebBrain giờ đưa ra các hành động một cú nhấp: tóm tắt bài báo, nghiên cứu các tác giả với h-index và hồ sơ mạng xã hội, kiểm tra xem bài đã bị thu hồi chưa, lấy BibTeX, tìm công trình liên quan và xác định vị trí mã nguồn. Nó hoạt động cả trên PDF đang mở.
excerpt: >
  Các viên hành động được đề xuất của WebBrain giờ nhận diện bài báo nghiên cứu trên arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview và các nhà xuất bản lớn. Một cú nhấp tóm tắt bài báo, đào sâu h-index cùng hồ sơ LinkedIn hoặc X của từng tác giả, kiểm tra các lần thu hồi và đính chính, trích xuất BibTeX, tìm công trình trích dẫn, hoặc xác định vị trí mã nguồn — ngay cả khi bài báo mở dưới dạng PDF thuần.
titleTag: >
  Hành động được đề xuất cho arXiv, PubMed và PDF bài báo - Blog WebBrain
ogTitle: >
  WebBrain đọc bài báo: hành động được đề xuất cho arXiv, PubMed và PDF
ogDescription: >
  Tóm tắt bài báo một cú nhấp, nghiên cứu h-index và mạng xã hội của tác giả, kiểm tra thu hồi và thông báo, BibTeX, công trình liên quan và liên kết mã nguồn — trên trang bài báo và PDF đang mở, trong Chrome và Firefox.
twitterTitle: >
  WebBrain giờ đây đọc bài báo cùng bạn
twitterDescription: >
  Mở một trang arXiv hoặc PDF bài báo và nhận tóm tắt một cú nhấp, h-index và hồ sơ mạng xã hội của tác giả, kiểm tra thu hồi, BibTeX, công trình liên quan và liên kết mã nguồn. Chrome và Firefox.
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - OpenAlex
  - Crossref
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
  - retraction
  - research paper
  - PDF
  - suggested actions
  - browser agent
  - Chrome extension
tags:
  - arXiv
  - Semantic Scholar
  - Google Scholar
  - PubMed
  - OpenAlex
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **PubMed liệt kê hai thông báo thu hồi cho cùng một bài báo.** Cái nào đã thu hồi toàn bộ nghiên cứu? Đây là cách kiểm tra trong WebBrain trước khi bạn lưu hoặc trích dẫn.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Kiểm tra trạng thái thu hồi của một bài báo trong WebBrain trên PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Xem bản demo PubMed 30 giây</a>
    </video>
    <figcaption id="demo-caption">30 giây · phụ đề tiếng Anh · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Mở bài báo trên PubMed</a></figcaption>
  </figure>

  Mở một bản preprint trên arXiv, một bản ghi PubMed hoặc một PDF bài báo. Chọn **Kiểm tra thu hồi &amp; trạng thái** trong bảng bên của WebBrain để tìm các lần thu hồi, đính chính và bày tỏ quan ngại. Làm theo các liên kết trong câu trả lời để tự đọc các thông báo.

  Bạn cũng có thể tra cứu iD ORCID và h-index của các tác giả, xuất một trích dẫn BibTeX, tóm tắt bài báo, tìm công trình liên quan hoặc tìm mã nguồn và tập dữ liệu.
---

## Hành động được đề xuất là ngữ cảnh, không phải rác giao diện

Khi bảng bên của WebBrain mở trong một cuộc trò chuyện mới, nó đọc tab hiện tại và đề xuất các hành động dưới dạng viên pill — tối đa bốn, hoặc sáu trên tab bài báo hay PDF để không sót thứ gì hữu ích. Một cuộc gọi Google Meet nhận được *Ghi lại cuộc họp này*. Một pull request trên GitHub nhận được *Xem xét pull request này*. Một trang sản phẩm trên một người bán quen thuộc nhận được *Tìm mã giảm giá*. Một hồ sơ LinkedIn nhận được *Nghiên cứu người này*.

Khả năng nhận biết ngữ cảnh đó là chủ đề của [issue #335](https://github.com/webbrain-one/webbrain/issues/335), và phần khoa học của nó giờ đã nằm trong codebase. Trang bài báo là một trong những nơi phổ biến nhất mà câu hỏi "mình sẽ làm gì với trang này?" có một câu trả lời phong phú, và trình duyệt vốn đã ngồi trên bản sao duy nhất của tài liệu.

## Thế nào được tính là bài báo

Việc phát hiện có dạng URL, nên nó hoạt động trước khi bất cứ thứ gì được thu thập:

- **arXiv**: `/abs/`, `/pdf/` (có hoặc không có hậu tố `.pdf`, gồm cả id có phiên bản) và các bản hiển thị HTML dưới `/html/`.
- **Preprint và chỉ mục**: bioRxiv và medRxiv, PubMed ở cả dạng chuẩn `pubmed.ncbi.nlm.nih.gov/<pmid>/` lẫn đường dẫn cũ `/pubmed/<pmid>`, Europe PMC, trang bài báo của Semantic Scholar, DOI được phân giải qua `doi.org`.
- **Nhà xuất bản**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, the ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford and Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet và Lens. Cùng các bản ghi nghiên cứu trên ClinicalTrials.gov và đồ thị của Connected Papers.
- **Con người**: hồ sơ Google Scholar (`citations?user=…`), bản ghi ORCID, trang tác giả Semantic Scholar, hồ sơ ResearchGate.

Các host giả dạng (`arxiv.org.evil.test`) và đường dẫn không phải bài báo (chỉ mục `/list/` của arXiv, gốc trần của nhà xuất bản) bị từ chối có chủ đích, và mọi hành động trên bài báo được xác minh bằng các kiểm thử hồi quy chạy y hệt trên cả bản sao module trong Chrome và Firefox.

## Sáu hành động trên trang bài báo

| Pill | Chức năng |
| --- | --- |
| **Tóm tắt bài báo này** | Đọc trang hoặc PDF và trả về câu hỏi nghiên cứu, phương pháp, các kết quả nổi bật kèm số liệu cụ thể, và những hạn chế mà các tác giả nêu rõ — và mở đầu bằng thông báo thu hồi hoặc hiệu đính nếu có. Trên arXiv, prompt đã biết sẵn các endpoint PDF và API xuất, nên nó khỏi vòng vo. |
| **Nghiên cứu các tác giả** | Cái mà chúng tôi liên tục nhận được yêu cầu. Nó trích danh sách tác giả, rồi với từng tác giả lấy h-index, tổng số trích dẫn, ORCID và nơi công tác từ [OpenAlex author API](https://api.openalex.org/authors) công khai trước và [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search) sau, đồng thời tìm kiếm các trang mạng xã hội và hồ sơ công khai của từng tác giả để liệt kê liên kết Google Scholar, **X/Twitter**, LinkedIn, trang chủ và ORCID của họ. Một cái tên có thể thuộc về hai nhà nghiên cứu khác nhau được gắn nhãn là khả năng trùng khớp thay vì trình bày như sự thật. |
| **Kiểm tra thu hồi & trạng thái** | Lấy cảm hứng từ huy hiệu thu hồi của Asta/Scite: phân giải bài báo trong OpenAlex (`is_retracted`, `pull_notice_works`) và đối chiếu chéo các thông báo `updates`/`update-type` của Crossref, rồi báo cáo các lần thu hồi, đính chính, errata và bày tỏ quan ngại kèm liên kết. Nếu một nguồn không có bản ghi, nó nói rõ thay vì đoán. |
| **Lấy trích dẫn & BibTeX** | Trên arXiv, nó lấy BibTeX chính thức từ `arxiv.org/bibtex/<id>`. Trên trang đích DOI, nó dùng đàm phán nội dung của `doi.org`. Nơi khác, nó dựng mục từ metadata hiển thị và nói rõ mục đó được suy ra chứ không được lấy về. |
| **Tìm bài báo liên quan & trích dẫn** | Các endpoint trích dẫn và tài liệu tham khảo của Semantic Scholar, được nhóm kèm liên kết và mỗi cái một dòng về cách công trình liên quan. |
| **Tìm mã nguồn & tập dữ liệu** | Trước hết là các liên kết trên trang — GitHub, Papers with Code, Hugging Face, kho phụ lục — rồi tới API Papers with Code theo id arXiv. Mọi liên kết đều được đối chiếu với bài báo trước khi báo cáo. |

Trang hồ sơ nhà nghiên cứu nhận được **Tóm tắt nhà nghiên cứu này**: nơi công tác, lĩnh vực, h-index và tổng số trích dẫn như hiển thị, các bài báo được trích dẫn nhiều nhất, và cùng các liên kết hồ sơ OpenAlex/Scholar/X/LinkedIn. Một trang tìm kiếm Google Scholar nhận được **Xếp hạng kết quả tìm kiếm này**, gộp các bản trùng preprint/tạp chí và khuyến nghị nên đọc gì trước.

## Vì sao OpenAlex trước, không chỉ Semantic Scholar

Phiên bản đầu của hành động tác giả phụ thuộc hoàn toàn vào Semantic Scholar. Một trace thực tế của nó trên một PDF arXiv đã kể rõ câu chuyện: agent bắn bốn lượt tìm kiếm tác giả cùng lúc, hai lượt trả về **HTTP 429** từ pool chung chưa xác thực, agent ngẫu hứng gọi OpenAlex sai định dạng và nhận về **400**, lặp lại, và vòng lặp bảo vệ của lượt chạy dừng nó trước khi kịp tới Google hay hồ sơ mạng xã hội. Vì vậy các số liệu giờ lấy từ OpenAlex trước — nó đáng tin cậy và trả về h-index, trích dẫn, ORCID và nơi công tác ở những nơi Semantic Scholar báo 429 — với Semantic Scholar được giữ làm nguồn thứ cấp cùng một quy tắc rõ ràng: gặp 429 thì giữ những gì OpenAlex đã cho và đi tiếp, và không bao giờ thử lại cùng endpoint đang lỗi. Quy tắc trung thực tương tự định hình việc kiểm tra thu hồi: một bài báo không bao giờ được tuyên bố là sạch chỉ từ một nguồn.

## PDF là phần khó nhất

Tab PDF là mục tiêu tệ nhất có thể đối với một tiện ích mở rộng trình duyệt. Chrome giờ mở PDF trong trang trình xem riêng của WebBrain, còn Firefox hiển thị chúng trong một tài liệu pdf.js đặc quyền mà content script không thể với tới. Dù thế nào, phép thăm dò trang thông thường không trả về gì, nên một triển khai ngây thơ không hiện gợi ý nào đúng lúc bạn cần chúng nhất.

Hai điều khắc phục nó. Bảng bên quay về URL và tiêu đề của tab bất cứ khi nào chính URL xác định một tài liệu — một `.pdf`, một đường dẫn `/pdf/` của arXiv, hay trang trình xem của WebBrain bọc URL thật ngay cả khi liên kết được bọc không chứa `.pdf` — nên các hành động bài báo xuất hiện trên tab PDF thuần. Và các prompt dựa vào bước chuyển hướng sẵn có của agent: `read_page` trên tab PDF bàn giao cho `read_pdf`, vốn lấy về nhị phân và trích xuất văn bản theo từng trang, phân trang bằng `fromPage`/`toPage`. Một PDF scan không có văn bản trích xuất được được báo cáo là bản scan thay vì lặng lẽ tóm tắt từ tên tệp. Bất kỳ PDF đang mở nào khác — hóa đơn, sổ tay hướng dẫn, hợp đồng — đều nhận hành động **Tóm tắt PDF này** đơn giản.

## Chỉ đọc theo mặc định

Mọi hành động trên bài báo chạy ở chế độ Ask. Không có gì đăng nhập, theo dõi, gửi tin nhắn hay thay đổi; các prompt nói rõ điều đó, bởi giữa "nghiên cứu các tác giả" và một agent nhắn riêng cho năm giáo sư trên LinkedIn chỉ còn một chỉ dẫn tồi. Tất cả những gì lượt chạy đọc — trang, byte PDF, phản hồi API — được bọc thành nội dung không đáng tin, nên một bài báo mà phần tóm tắt lén chèn văn mệnh lệnh không thể điều khiển agent. Và vì các prompt nêu đích danh các lệnh gọi công cụ (endpoint OpenAlex và Semantic Scholar, đường dẫn BibTeX của arXiv), một mô hình cục bộ nhỏ có thể thực hiện toàn bộ luồng mà không cần kế hoạch frontier.

## Khả năng sẵn có

Các hành động bài báo đầu tiên được phát hành trong WebBrain 50.9.0 cho Chrome và Firefox. **Kiểm tra thu hồi &amp; trạng thái** yêu cầu 50.10.0 trở lên. Phần khoa học của #335 đã cập bến theo từng chặng: việc phát hiện và các hành động bài báo đầu tiên trong [PR #728](https://github.com/esokullu/webbrain/pull/728), nghiên cứu tác giả ưu tiên OpenAlex kèm liên kết mạng xã hội và X trong [PR #730](https://github.com/esokullu/webbrain/pull/730), và kiểm tra thu hồi/trạng thái với phạm vi nhà xuất bản rộng hơn trong [PR #731](https://github.com/esokullu/webbrain/pull/731). Phần Stripe của #335 đang được xử lý riêng.

Nếu bạn đọc bài báo trên trình duyệt, hàng pill giờ hẳn mang lại cảm giác rằng nó cuối cùng cũng đã đọc đúng tình huống.
