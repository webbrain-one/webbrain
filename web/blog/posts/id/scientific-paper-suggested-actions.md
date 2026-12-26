---
title: >
  WebBrain kini membaca paper bersama Anda: aksi yang disarankan untuk arXiv, PubMed, dan PDF
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Buka preprint arXiv, abstrak PubMed, atau PDF paper dan panel samping WebBrain kini menawarkan aksi sekali klik: merangkum paper, meneliti para penulis beserta h-index dan profil media sosial, memeriksa apakah paper telah ditarik, mengambil BibTeX, mencari karya terkait, dan menemukan kodenya. Berfungsi juga pada PDF yang terbuka.
excerpt: >
  Pil aksi yang disarankan di WebBrain kini mengenali paper riset di arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview, dan penerbit besar. Sekali klik merangkum paper, menggali h-index dan profil LinkedIn atau X tiap penulis, memeriksa penarikan dan koreksi, mengambil BibTeX, menemukan karya yang mengutip, atau menemukan kodenya — bahkan ketika paper terbuka sebagai PDF biasa.
titleTag: >
  Aksi yang disarankan untuk arXiv, PubMed, dan PDF paper - Blog WebBrain
ogTitle: >
  WebBrain membaca paper: aksi yang disarankan untuk arXiv, PubMed, dan PDF
ogDescription: >
  Perangkuman paper sekali klik, riset h-index dan media sosial penulis, pemeriksaan penarikan dan pemberitahuan, BibTeX, karya terkait, dan tautan kode — di halaman paper dan PDF yang terbuka, di Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca paper bersama Anda
twitterDescription: >
  Buka halaman arXiv atau PDF paper dan dapatkan perangkuman sekali klik, h-index dan profil sosial penulis, pemeriksaan penarikan, BibTeX, karya terkait, dan tautan kode. Chrome dan Firefox.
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
  **PubMed menampilkan dua pemberitahuan penarikan untuk paper yang sama.** Yang mana menarik seluruh studi? Begini cara memeriksanya di WebBrain sebelum Anda menyimpan atau mengutipnya.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Periksa status penarikan paper di WebBrain pada PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Tonton demo PubMed 30 detik</a>
    </video>
    <figcaption id="demo-caption">30 detik · subtitle bahasa Inggris · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Buka paper di PubMed</a></figcaption>
  </figure>

  Buka preprint arXiv, rekaman PubMed, atau PDF paper. Pilih **Periksa penarikan &amp; status** di panel samping WebBrain untuk mencari penarikan, koreksi, dan ungkapan kekhawatiran. Ikuti tautan di jawabannya untuk membaca sendiri pemberitahuan itu.

  Anda juga bisa mencari ORCID iD dan h-index para penulis, mengekspor kutipan BibTeX, merangkum paper, mencari karya terkait, atau mencari kode dan dataset.
---

## Aksi yang disarankan adalah konteks, bukan polusi

Ketika panel samping WebBrain terbuka di percakapan baru, panel membaca tab aktif dan menawarkan aksi yang disarankan dalam bentuk pil — hingga empat, atau enam di tab paper atau PDF agar tidak ada yang berguna yang hilang. Panggilan Google Meet mendapat *Rekam rapat ini*. Pull request di GitHub mendapat *Tinjau pull request ini*. Halaman produk di merchant yang dikenal mendapat *Cari kode kupon*. Profil LinkedIn mendapat *Telusuri orang ini*.

Kesadaran konteks itulah yang jadi topik [issue #335](https://github.com/webbrain-one/webbrain/issues/335), dan irisan ilmiahnya kini sudah masuk ke tree. Halaman paper adalah salah satu tempat paling umum di mana "mau ngapain sih dengan halaman ini?" punya banyak jawaban, sementara browser sudah memegang satu-satunya salinan dokumen itu.

## Apa yang dihitung sebagai paper

Pendeteksiannya berbasis bentuk URL, jadi bekerja sebelum apa pun di-scrape:

- **arXiv**: `/abs/`, `/pdf/` (dengan sufiks `.pdf` atau tanpa, termasuk id berversi) dan rendering HTML di bawah `/html/`.
- **Preprint dan indeks**: bioRxiv dan medRxiv, PubMed baik dalam bentuk kanonik `pubmed.ncbi.nlm.nih.gov/<pmid>/` maupun path lama `/pubmed/<pmid>`, Europe PMC, halaman paper Semantic Scholar, DOI yang diselesaikan lewat `doi.org`.
- **Penerbit**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford dan Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet, dan Lens. Ditambah rekaman studi ClinicalTrials.gov dan graf Connected Papers.
- **Orang**: profil Google Scholar (`citations?user=…`), rekaman ORCID, halaman penulis Semantic Scholar, profil ResearchGate.

Host yang mirip (`arxiv.org.evil.test`) dan route non-paper (indeks `/list/` arXiv, root penerbit kosong) sengaja ditolak, dan setiap aksi paper diverifikasi oleh tes regresi yang berjalan identik terhadap salinan modul di Chrome maupun Firefox.

## Enam aksi di halaman paper

| Pil | Fungsinya |
| --- | --- |
| **Rangkum paper ini** | Membaca halaman atau PDF dan mengembalikan pertanyaan riset, metode, hasil utama dengan angka konkret, serta keterbatasan yang dinyatakan penulis — dan mengawali dengan pemberitahuan penarikan atau editorial bila ada. Di arXiv prompt sudah tahu endpoint PDF dan export-API, jadi tidak perlu berputar-putar. |
| **Telusuri para penulis** | Yang paling sering diminta. Aksi ini mengekstrak daftar penulis, lalu untuk tiap penulis mengambil h-index, total sitasi, ORCID, dan afiliasi pertama dari [API penulis OpenAlex](https://api.openalex.org/authors) yang publik dan kedua dari [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search), serta mencari halaman sosial dan profil publik tiap penulis sehingga bisa mencantumkan tautan Google Scholar, **X/Twitter**, LinkedIn, homepage, dan ORCID mereka. Nama yang bisa milik dua peneliti berbeda diberi label kemungkinan cocok, bukan disajikan sebagai fakta. |
| **Periksa penarikan & status** | Dimodelkan dari badge penarikan Asta/Scite: menyelesaikan paper di OpenAlex (`is_retracted`, `pull_notice_works`) dan menyilangkannya dengan pemberitahuan `updates`/`update-type` Crossref, lalu melaporkan penarikan, koreksi, errata, dan ungkapan kekhawatiran beserta tautannya. Jika sebuah sumber tidak punya rekaman, ia mengatakannya alih-alih menebak. |
| **Ambil kutipan & BibTeX** | Di arXiv mengambil BibTeX resmi dari `arxiv.org/bibtex/<id>`. Di halaman DOI memakai negosiasi konten `doi.org`. Di tempat lain menyusun entri dari metadata yang terlihat dan menyebutnya hasil derivasi, bukan pengambilan. |
| **Cari paper terkait & yang mengutip** | Endpoint sitasi dan referensi Semantic Scholar, dikelompokkan dengan tautan dan satu baris tentang bagaimana kaitannya. |
| **Cari kode & dataset** | Tautan di halaman lebih dulu — GitHub, Papers with Code, Hugging Face, arsip tambahan — lalu API Papers with Code dengan id arXiv. Setiap tautan diperiksa terhadap paper sebelum dilaporkan. |

Halaman profil peneliti mendapat **Rangkum peneliti ini**: afiliasi, bidang, h-index dan total sitasi seperti yang ditampilkan, paper yang paling banyak dikutip, dan tautan profil OpenAlex/Scholar/X/LinkedIn yang sama. Halaman pencarian Google Scholar mendapat **Peringkat hasil pencarian ini**, yang menggabungkan duplikat preprint/jurnal dan merekomendasikan apa yang dibaca lebih dulu.

## Kenapa OpenAlex lebih dulu, bukan hanya Semantic Scholar

Versi pertama aksi penulis sepenuhnya bertumpu pada Semantic Scholar. Sebuah jejak nyata saat dipakai di PDF arXiv menceritakan kisahnya: agen melepaskan empat pencarian penulis sekaligus, dua kembali dengan **HTTP 429** dari pool bersama tanpa autentikasi, agen mengimprovisasi panggilan OpenAlex yang tidak valid dan mendapat **400**, mengulanginya, dan loop guard pada run itu menghentikannya sebelum sampai ke Google atau profil sosial. Jadi metrik kini diambil dari OpenAlex lebih dulu — ia andal dan mengembalikan h-index, sitasi, ORCID, dan afiliasi ketika Semantic Scholar membalas 429 — dengan Semantic Scholar dipertahankan sebagai sumber sekunder dan aturan eksplisit: saat kena 429, simpan apa yang diberikan OpenAlex dan lanjut, dan jangan pernah mencoba ulang endpoint yang sama yang gagal. Aturan kejujuran yang sama membentuk pemeriksaan penarikan: sebuah paper tidak pernah dinyatakan bersih hanya dari satu sumber.

## PDF adalah bagian yang rumit

Tab PDF adalah target terburuk yang mungkin bagi ekstensi browser. Chrome kini membuka PDF di halaman penampil WebBrain sendiri, dan Firefox merendernya di dokumen pdf.js istimewa yang tidak bisa dijangkau content script. Bagaimana pun juga, probe halaman biasa tidak mengembalikan apa pun, sehingga implementasi naif tidak menampilkan saran justru saat Anda paling membutuhkannya.

Dua hal memperbaikinya. Panel samping jatuh kembali ke URL dan judul tab kapan pun URL itu sendiri mengidentifikasi sebuah dokumen — `.pdf`, route arXiv `/pdf/`, atau halaman penampil WebBrain yang membungkus URL asli bahkan ketika tautan yang dibungkus tidak memuat `.pdf` — sehingga aksi paper muncul di tab PDF biasa. Dan prompt bertumpu pada redirect agen yang sudah ada: `read_page` di tab PDF meneruskan ke `read_pdf`, yang mengambil berkas biner dan mengekstrak teks per halaman, berpaginasi dengan `fromPage`/`toPage`. PDF hasil pindai tanpa teks yang bisa diekstrak dilaporkan sebagai hasil pindai, bukan diam-diam dirangkum dari nama berkas. PDF terbuka lainnya — invoice, manual, kontrak — mendapat aksi sederhana **Rangkum PDF ini**.

## Hanya-baca secara default

Setiap aksi paper berjalan dalam mode Ask. Tidak ada yang masuk, mengikuti, mengirim pesan, atau mengubah; prompt mengatakannya secara eksplisit, karena "telusuri para penulis" hanya berjarak satu instruksi buruk dari agen yang mengirim DM ke lima profesor di LinkedIn. Semua yang dibaca run — halaman, byte PDF, respons API — dibungkus sebagai konten yang tidak tepercaya, sehingga paper yang menyelipkan kalimat imperatif di abstraknya tidak bisa mengarahkan agen. Dan karena prompt menyebut panggilan alat yang tepat (endpoint OpenAlex dan Semantic Scholar, route BibTeX arXiv), model lokal kecil bisa menjalankan seluruh alur tanpa perencanaan frontier.

## Ketersediaan

Aksi paper pertama dikirim di WebBrain 50.9.0 untuk Chrome dan Firefox. **Periksa penarikan &amp; status** membutuhkan 50.10.0 ke atas. Irisan ilmiah #335 masuk secara bertahap: pendeteksian dan aksi paper pertama di [PR #728](https://github.com/esokullu/webbrain/pull/728), penelusuran penulis dengan OpenAlex lebih dulu beserta tautan sosial dan X di [PR #730](https://github.com/esokullu/webbrain/pull/730), dan pemeriksaan penarikan/status dengan cakupan penerbit yang lebih luas di [PR #731](https://github.com/esokullu/webbrain/pull/731). Irisan Stripe dari #335 dikerjakan terpisah.

Kalau Anda membaca paper di browser, deretan pil kini seharusnya terasa sudah akhirnya membaca situasi.
