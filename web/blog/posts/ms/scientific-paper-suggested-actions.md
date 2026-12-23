---
title: >
  WebBrain kini membaca kertas bersama anda: tindakan yang dicadangkan untuk arXiv, PubMed, dan PDF
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Buka pracetak arXiv, abstrak PubMed, atau PDF sebuah kertas dan panel sisi WebBrain kini menawarkan tindakan satu klik: ringkaskan kertas, selidiki pengarang dengan h-indeks dan profil sosial, semak sama ada kertas itu ditarik balik, dapatkan BibTeX, cari kerja berkaitan, dan temukan kodnya. Ia juga berfungsi pada PDF yang dibuka.
excerpt: >
  Pil tindakan yang dicadangkan oleh WebBrain kini mengenali kertas penyelidikan di arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview dan penerbit utama. Satu klik merumitkan kertas, menyelami h-indeks setiap pengarang serta profil LinkedIn atau X mereka, menyemak penarikan balik dan pembetulan, menarik BibTeX, mencari kerja yang mengutip, atau menemukan kod — walaupun kertas itu dibuka sebagai PDF biasa.
titleTag: >
  Tindakan yang dicadangkan untuk arXiv, PubMed, dan PDF kertas - Blog WebBrain
ogTitle: >
  WebBrain membaca kertas: tindakan yang dicadangkan untuk arXiv, PubMed dan PDF
ogDescription: >
  Ringkasan kertas satu klik, penyelidikan h-indeks dan sosial pengarang, semakan penarikan balik dan notis, BibTeX, kerja berkaitan, dan pautan kod — pada halaman kertas dan PDF yang dibuka, dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca kertas bersama anda
twitterDescription: >
  Buka halaman arXiv atau PDF kertas dan dapatkan ringkasan satu klik, h-indeks dan profil sosial pengarang, semakan penarikan balik, BibTeX, kerja berkaitan, dan pautan kod. Chrome dan Firefox.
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
  **PubMed menyenaraikan dua notis penarikan balik untuk kertas yang sama.** Yang satu menarik balik keseluruhan kajian? Inilah cara untuk menyemaknya dalam WebBrain sebelum anda menyimpan atau mengutipnya.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Semak status penarikan balik sesuatu kertas dalam WebBrain di PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Tonton demo PubMed 30 detik</a>
    </video>
    <figcaption id="demo-caption">30 detik · Kapsyen Bahasa Inggeris · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Buka kertas ini di PubMed</a></figcaption>
  </figure>

  Buka pracetak arXiv, rekod PubMed, atau PDF sebuah kertas. Pilih **Semak penarikan balik &amp; status** dalam panel sisi WebBrain untuk mencari penarikan balik, pembetulan, dan ungkapan kebimbangan. Ikuti pautan dalam jawapan untuk membaca notis itu sendiri.

  Anda juga boleh mencari iD ORCID dan h-indeks pengarang, mengeksport petikan BibTeX, merumitkan kertas, mencari kerja berkaitan, atau mencari kod dan set data.
---

## Tindakan yang dicadangkan ialah konteks, bukan kesesakan

Apabila panel sisi WebBrain dibuka pada perbualan baharu, ia membaca tab semasa dan menawarkan tindakan yang dicadangkan sebagai pil — sehingga empat, atau enam pada tab kertas atau PDF supaya tiada apa yang berguna terlepas. Panggilan Google Meet mendapat *Rekod mesyuarat ini*. Permintaan tarik GitHub mendapat *Semak permintaan tarik ini*. Halaman produk pada pedagang yang diketahui mendapat *Cari kod kupon*. Profil LinkedIn mendapat *Selidiki orang ini*.

Kesedaran konteks itu ialah subjek [issue #335](https://github.com/webbrain-one/webbrain/issues/335), dan bahagian saintifiknya kini ada dalam pokok itu. Halaman kertas ialah salah satu tempat paling biasa di mana "apa yang boleh saya lakukan dengan halaman ini?" mempunyai jawapan yang kaya, dan pelayar sudah pun berada pada satu-satunya salinan dokumen itu.

## Apa yang dikira sebagai kertas

Pengesanan berbentuk URL, jadi ia berfungsi sebelum apa-apa digapai:

- **arXiv**: `/abs/`, `/pdf/` (dengan atau tanpa akhiran `.pdf`, termasuk id versi) dan paparan HTML di bawah `/html/`.
- **Pracetak dan indeks**: bioRxiv dan medRxiv, PubMed dalam kedua-dua bentuk kanonik `pubmed.ncbi.nlm.nih.gov/<pmid>/` dan laluan lama `/pubmed/<pmid>`, Europe PMC, halaman kertas Semantic Scholar, DOI yang diselesaikan melalui `doi.org`.
- **Penerbit**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford dan Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet dan Lens. Serta rekod kajian ClinicalTrials.gov dan graf Connected Papers.
- **Orang**: profil Google Scholar (`citations?user=…`), rekod ORCID, halaman pengarang Semantic Scholar, profil ResearchGate.

Host yang menyerupai (`arxiv.org.evil.test`) dan laluan bukan kertas (indeks `/list/` arXiv, akar penerbit kosong) ditolak secara sengaja, dan setiap tindakan kertas disahkan oleh ujian regresi yang berjalan sama terhadap salinan Chrome dan Firefox modul itu.

## Enam tindakan pada halaman kertas

| Pil | Apa yang dilakukannya |
| --- | --- |
| **Ringkaskan kertas ini** | Membaca halaman atau PDF dan memulangkan soalan penyelidikan, kaedah, keputusan utama dengan nombor konkrit, dan had yang dinyatakan oleh pengarang — dan mendahului dengan penarikan balik atau notis editorial apabila ada. Pada arXiv, prompt sudah mengetahui hujung PDF dan API eksport, jadi ia mengelakkan pengembaraan. |
| **Selidiki pengarang** | Yang paling sering kami minta. Ia mengekstrak senarai pengarang, kemudian untuk setiap pengarang menarik h-indeks, jumlah kutipan, ORCID dan afiliasi daripada [OpenAlex author API](https://api.openalex.org/authors) awam terlebih dahulu dan [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search) kedua, dan mencari halaman sosial dan profil awam setiap pengarang supaya ia dapat menyenaraikan pautan Google Scholar, **X/Twitter**, LinkedIn, laman utama dan ORCID mereka. Nama yang mungkin milik dua penyelidik berbeza dilabel sebagai padanan mungkin dan bukan disajikan sebagai fakta. |
| **Semak penarikan balik & status** | Dimodelkan pada lencana penarikan balik Asta/Scite: menyelesaikan kertas dalam OpenAlex (`is_retracted`, `pull_notice_works`) dan menyemang silang notis `updates`/`update-type` Crossref, kemudian melaporkan penarikan balik, pembetulan, errata dan ungkapan kebimbangan dengan pautan. Jika sesuatu sumber tiada rekod, ia mengatakan begitu dan tidak meneka. |
| **Dapatkan petikan & BibTeX** | Pada arXiv ia mendapatkan BibTeX rasmi daripada `arxiv.org/bibtex/<id>`. Pada pendaratan DOI ia menggunakan rundingan kandungan `doi.org`. Di tempat lain ia membina entri daripada metadata yang kelihatan dan mengatakan entri itu diterbitkan dan bukan diperoleh. |
| **Cari kertas berkaitan & yang mengutip** | Hujung kutipan dan rujukan Semantic Scholar, dikumpulkan dengan pautan dan satu baris setiap satu tentang bagaimana kerja itu berkait. |
| **Cari kod & set data** | Pautan pada halaman dahulu — GitHub, Papers with Code, Hugging Face, arkib tambahan — kemudian API Papers with Code mengikut id arXiv. Setiap pautan disemak terhadap kertas sebelum dilaporkan. |

Halaman profil penyelidik mendapat **Ringkaskan penyelidik ini**: afiliasi, bidang, h-indeks dan jumlah kutipan seperti yang dipaparkan, kertas paling banyak dikutip, dan pautan profil OpenAlex/Scholar/X/LinkedIn yang sama. Halaman carian Google Scholar mendapat **Kedudukan hasil carian ini**, yang menggabungkan duplikat pracetak/jurnal dan mengesyorkan apa untuk dibaca dahulu.

## Mengapa OpenAlex dahulu, bukan sekadar Semantic Scholar

Versi pertama tindakan pengarang bergantung sepenuhnya kepada Semantic Scholar. Satu jejak sebenar padanya pada PDF arXiv menceritakan kisahnya: agen itu melancarkan empat carian pengarang serentak, dua kembali **HTTP 429** daripada kolam awam tanpa pengesahan yang dikongsi, agen itu mengimprovisasi panggilan OpenAlex yang tidak sah yang mengembalikan **400**, mengulanginya, dan pengawal gelung larian itu menghentikannya sebelum ia sampai ke Google atau profil sosial. Jadi metrik kini datang daripada OpenAlex dahulu — ia boleh dipercayai dan mengembalikan h-indeks, kutipan, ORCID dan afiliasi apabila Semantic Scholar memberi 429 — dengan Semantic Scholar disimpan sebagai sumber sekunder dan satu peraturan eksplisit: pada 429, simpan apa yang OpenAlex berikan dan teruskan, dan jangan sesekali mengulang hujung yang gagal sama. Peraturan kejujuran yang sama membentuk semakan penarikan balik: sesuatu kertas tidak diisytiharkan bersih berdasarkan satu sumber sahaja.

## PDF ialah bahagian yang rumit

Tab PDF ialah sasaran paling buruk untuk sambungan pelayar. Chrome kini membuka PDF dalam halaman pelihat WebBrain sendiri, dan Firefox memaparkannya dalam dokumen pdf.js istimewa yang tidak boleh dicapai skrip kandungan. Dalam kedua-dua kes, pemeriksaan halaman biasa tidak memulangkan apa-apa, jadi pelaksanaan naif langsung tidak menunjukkan cadangan tepat ketika anda paling menginginkannya.

Dua perkara memperbaikinya. Panel sisi kembali kepada URL dan tajuk tab apabila URL itu sendiri mengenal pasti sesuatu dokumen — `.pdf`, laluan `/pdf/` arXiv, atau halaman pelihat WebBrain yang membalut URL sebenar walaupun pautan yang dibalut tiada `.pdf` di dalamnya — jadi tindakan kertas muncul pada tab PDF biasa. Dan prompt bersandar pada pengalihan sedia ada agen: `read_page` pada tab PDF menyerahkan kepada `read_pdf`, yang memperoleh binari dan mengekstrak teks setiap halaman, dengan pembahagian halaman menggunakan `fromPage`/`toPage`. PDF imbasan tanpa teks boleh diekstrak dilaporkan sebagai diimbas dan bukan dirumitkan secara senyap daripada nama fail. Mana-mana PDF terbuka lain — invois, manual, kontrak — mendapat tindakan **Ringkaskan PDF ini** biasa.

## Baca sahaja secara lalai

Setiap tindakan kertas berjalan dalam mod Ask. Tiada apa yang log masuk, mengikuti, menghantar mesej, atau mengubah suai; prompt mengatakan begitu secara eksplisit, kerana "selidiki pengarang" hanyalah satu arahan buruk daripada agen yang DM lima profesor di LinkedIn. Segala yang dibaca larian itu — halaman, bait PDF, respons API — dibungkus sebagai kandungan tidak dipercayai, jadi kertas yang abstraknya menyelipkan prose imperatif tidak boleh mengarahkan agen. Dan kerana prompt menamakan panggilan alat yang tepat (hujung OpenAlex dan Semantic Scholar, laluan BibTeX arXiv), model lokal kecil boleh melaksanakan keseluruhan aliran tanpa rancangan sempadan.

## Ketersediaan

Tindakan kertas pertama dihantar dalam WebBrain 50.9.0 untuk Chrome dan Firefox. **Semak penarikan balik &amp; status** memerlukan 50.10.0 atau kemudian. Bahagian saintifik #335 mendarat secara berperingkat: pengesanan dan tindakan kertas pertama dalam [PR #728](https://github.com/esokullu/webbrain/pull/728), penyelidikan pengarang OpenAlex-dahulukan dengan pautan sosial dan X dalam [PR #730](https://github.com/esokullu/webbrain/pull/730), dan semakan penarikan balik/status dengan liputan penerbit lebih luas dalam [PR #731](https://github.com/esokullu/webbrain/pull/731). Bahagian Stripe #335 diambil secara berasingan.

Jika anda membaca kertas dalam pelayar, baris pil itu kini sepatutnya terasa seperti akhirnya membaca suasana.
