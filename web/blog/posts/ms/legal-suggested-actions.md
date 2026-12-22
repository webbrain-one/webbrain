---
title: >
  WebBrain untuk peguam: tindakan yang dicadangkan untuk penghakiman mahkamah, senarai kes, akta, dan rang undang-undang
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  Buka penghakiman mahkamah, senarai kes, akta, atau rang undang-undang dan panel sisi WebBrain kini menawarkan tindakan guaman sekali klik: ringkaskan kes, cari preseden dan penghakiman serupa, keluarkan otoriti yang dirujuk, ringkaskan senarai kes dan tarikh akhir, semak teks semasa akta, atau ringkaskan rang undang-undang dan statusnya.
excerpt: >
  Pil tindakan dicadangkan WebBrain kini merangkumi menegak guaman. Pada penghakiman anda mendapat Ringkaskan kes ini, Cari preseden, dan Keluarkan petikan utama; senarai kes mendapat ringkasan tarikh akhir; akta dan rang undang-undang mendapat ringkasan teks semasa dan status — semuanya baca sahaja, dengan penafian bukan-nasihat-guaman.
titleTag: >
  WebBrain untuk peguam: tindakan yang dicadangkan untuk penghakiman mahkamah, senarai kes, akta, dan rang undang-undang - Blog WebBrain
ogTitle: >
  WebBrain untuk peguam: tindakan kes, senarai kes, akta dan rang undang-undang
ogDescription: >
  Ringkasan kes sekali klik, carian preseden, pengeluaran petikan, tarikh akhir senarai kes, kemas kini akta, dan status rang undang-undang — baca sahaja, dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca undang-undang bersama anda
twitterDescription: >
  Penghakiman mahkamah, senarai kes, akta dan rang undang-undang kini mendapat tindakan sekali klik untuk ringkasan, preseden, petikan, tarikh akhir dan status. Baca sahaja. Chrome dan Firefox.
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Irama keempat [isu #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk kerja guaman.** Buka penghakiman mahkamah di CourtListener, Google Scholar Case Law, Cornell LII atau Justia dan panel sisi menawarkan **Ringkaskan kes ini**, **Cari preseden & kes serupa**, dan **Keluarkan petikan utama**. Sebuah senarai kes mendapat **Ringkaskan senarai kes & tarikh akhir**. Akta atau peraturan — eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance — mendapat **Ringkaskan akta ini & teks semasa**. Rang undang-undang di congress.gov mendapat **Ringkaskan rang undang-undang ini & statusnya**. Semuanya baca sahaja: WebBrain tidak pernah mengfailkan, menandatangani, atau mengubah halaman, dan setiap ringkasan membawa nota ringkas "bukan nasihat guaman".
---

## Corak yang sama, taruhannya lebih tinggi

Halaman guaman sesuai secara semula jadi untuk tindakan dicadangkan kerana kerjanya berulang dan sumbernya sudah terbuka dalam tab: baca penghakiman, ambil putusannya, cari apa yang memetiknya, catat tarikh akhir. Pengesanan itu berbentuk URL (mahkamah, laman case law, hos akta, badan perundangan), dan tindakan-tindakan itu menamakan alat baca yang tepat supaya model kecil boleh menjalankannya.

## Penghakiman dan case law

- **Ringkaskan kes ini** membaca penghakiman itu (penghakiman PDF melalui laluan `read_pdf` yang sama dengan PDF kertas) dan mengembalikan pihak-pihak serta kedudukan prosedural, soalan-soalan undang-undang, putusan dan alasan yang menentukan, mana-mana pembantahan atau persetujuan, dan keputusan akhir — dengan rujukan halaman atau seksyen.
- **Cari preseden & kes serupa** mengambil nama kes, petikan dan isu, kemudian mencari case law di CourtListener dan Google Scholar, lalu mengumpulkan apa yang ditemui mengikut kaitannya dengan isu itu (menyokong, bertentangan, mendasar).
- **Keluarkan petikan utama** menyenaraikan kes, akta dan peraturan yang dijadikan rujukan dokumen serta apa yang disokong oleh setiap satu, sambil menandai apa-apa yang ditanda halaman tersebut sebagai dibatalkan, dipinda atau dimansuhkan.

## Senarai kes, akta, dan rang undang-undang

- Sebuah senarai kes CourtListener mendapat **Ringkaskan senarai kes & tarikh akhir**: bacaan kronologi failan dan perintah, kedudukan semasa, pihak dan peguam, serta tarikh akan datang, dengan jurang ditunjukkan apabila senarai kes tidak dimuat sepenuhnya.
- Akta dan peraturan mendapat **Ringkaskan akta ini & teks semasa**: bidang kuasa dan petikan, apa yang disyaratkan oleh peruntukan itu, istilah yang ditakrifkan, pengecualian dan penalti, serta tarikh kuat kuasa atau pindaan pada halaman — dan ia menyebut versi mana yang dibaca dan bukan mendakwa undang-undang itu semasa.
- Rang undang-undang mendapat **Ringkaskan rang undang-undang ini & statusnya**: tajuk, penaja, peringkat perundangan dan tindakan terakhir, peruntukan utama, dan rujukan ke jawatankuasa.

## Mengapa tiada citator, dan mengapa ia jujur

Dua bahagian sukar penyelidikan guaman — sama ada ini masih undang-undang yang baik, dan bagaimana sejarah editorialnya — biasanya memerlukan citator berbayar (KeyCite, Shepard's) atau API CourtListener, yang kini memerlukan token. WebBrain tidak berpura-pura. Tindakan preseden menggunakan carian case law yang dipaparkan pelayar, dan prompt menyatakan dengan jelas bahawa layanan seterusnya tidak disahkan dan bahawa kemas kini akta tidak disemak secara bebas. Setiap ringkasan dilabelkan **bukan nasihat guaman**.

## Baca sahaja, dan selamat

Tiada apa yang memfailkan dokumen, menandatangani apa-apa, menghantar borang, atau mengubah halaman. Proses guaman kekal dalam mod Ask, dan semua yang dibaca dilayan sebagai kandungan tidak dipercayai, jadi sebuah skrip atau penghakiman yang menyembunyikan teks imperatif tidak dapat mengarahkan agen.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.9.0 ke atas. Ini adalah irama guaman [isu #335](https://github.com/webbrain-one/webbrain/issues/335); irama sains, pengatur cara dan pelajar keluar sebelumnya, dan kewangan, perubatan serta paten dirancang seterusnya dengan corak yang sama.
