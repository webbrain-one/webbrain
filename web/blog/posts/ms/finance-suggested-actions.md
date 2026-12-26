---
title: >
  WebBrain membaca pemfailan anda: tindakan yang dicadangkan untuk SEC EDGAR dan halaman pasaran
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Buka 10-K di SEC EDGAR atau halaman kutipan saham dan panel sisi WebBrain kini menawarkan tindakan kewangan satu klik: ringkaskan pemfailan, tarik data kewangan utama dan faktor risiko, bandingkan dengan pemfailan sebelumnya melalui API data EDGAR, serta ringkaskan kewangan syarikat dan apa yang menggerakkan sahamnya.
excerpt: >
  Pil tindakan yang dicadangkan WebBrain kini merangkumi menegak kewangan. Pada pemfailan EDGAR anda mendapat Ringkaskan pemfailan ini, Data kewangan utama & faktor risiko, dan Bandingkan dengan pemfailan sebelumnya; pada halaman kutipan anda mendapat ringkasan kewangan syarikat dan pecahan "apa yang menggerakkannya" — semuanya dibaca-sahaja, dengan penafian bukan-nasihat-pelaburan.
titleTag: >
  WebBrain membaca pemfailan anda: tindakan yang dicadangkan untuk SEC EDGAR dan halaman pasaran - Blog WebBrain
ogTitle: >
  WebBrain membaca pemfailan anda: tindakan dicadangkan untuk EDGAR dan pasaran
ogDescription: >
  Ringkasan pemfailan satu klik, data kewangan utama dan faktor risiko, perbandingan tempoh sebelumnya melalui data.sec.gov, serta ringkasan syarikat/kutipan — dibaca-sahaja, dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca pemfailan SEC anda
twitterDescription: >
  Buka 10-K atau halaman kutipan dan dapatkan ringkasan pemfailan satu klik, data kewangan dan faktor risiko, perbandingan tahun ke tahun, dan "apa yang menggerakkannya." Dibaca-sahaja. Chrome dan Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Bahagian kelima daripada [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk kewangan.** Buka 10-K, 10-Q atau 8-K di SEC EDGAR dan panel sisi menawarkan **Ringkaskan pemfailan ini**, **Data kewangan utama & faktor risiko**, dan — apabila URL pemfailan mengandungi CIK — **Bandingkan dengan pemfailan sebelumnya**, yang menarik sejarah pemfailan syarikat daripada API percuma `data.sec.gov` milik EDGAR dan membaca dokumen tempoh sebelumnya yang sepadan. Buka kutipan saham di Yahoo Finance, Nasdaq, MarketWatch, Google Finance atau halaman kutipan WSJ/Bloomberg/Reuters/FT dan anda mendapat **Ringkaskan kewangan syarikat ini** dan **Pemfailan terkini & apa yang menggerakkannya**. Semuanya dibaca-sahaja: WebBrain tidak pernah berdagang, dan setiap ringkasan menyatakan dengan jelas bahawa ia bukan nasihat pelaburan.
---

## Corak yang sama, pada dokumen yang penting bagi wang

Pemfailan dan halaman kutipan padat, berstruktur, dan sudah terbuka dalam tab — tepat bentuk yang sesuai untuk tindakan yang dicadangkan. Pengesanan berbentuk URL: halaman dokumen dan layaran EDGAR, serta hos pasaran/kutipan. Tindakan-tindakan itu menamakan alat baca yang tepat dan, apabila API JSON percuma boleh dipercayai, endpoint yang tepat.

## Pemfailan EDGAR

- **Ringkaskan pemfailan ini** membaca dokumen (pemfailan HTML melalui `read_page`, pemfailan PDF melalui pengalihan `read_pdf`) dan mengembalikan pihak pemfail, jenis borang dan tempoh, perkembangan perniagaan dan kewangan yang material, angka-angka utama, serta faktor risiko dan prosiding undang-undang — dengan rujukan seksyen.
- **Data kewangan utama & faktor risiko** menyenaraikan hasil, pendapatan bersih, tunai dan hutang, hasil segmen dan panduan seperti yang dinyatakan, kemudian merumuskan risiko utama dalam bahasa mudah, dengan tempoh dan unit pada setiap angka.
- **Bandingkan dengan pemfailan sebelumnya** (hanya apabila URL pemfailan mendedahkan CIK) memanggil `data.sec.gov/submissions/CIK##########.json` untuk mencari jenis borang yang sama bagi tempoh sebelumnya dan melaporkan perubahan tahun ke tahun serta risiko baharu atau yang digugurkan.

## Halaman kutipan dan pasaran

- **Ringkaskan kewangan syarikat ini** membaca halaman kutipan dan memetakan ticker kepada CIK melalui `company_tickers.json` milik EDGAR, kemudian menarik pemfailan terkini, dan melaporkan perniagaan, trend hasil dan keuntungan, angka penilaian pada halaman itu, serta pemfailan material terkini.
- **Pemfailan terkini & apa yang menggerakkannya** membaca pergerakan harga dan berita pada halaman dan mencari berita serta pemfailan SEC terkini, kemudian menyusun katalis bertarikh dan menyatakan apa yang tidak dapat disahkannya.

*Artikel* berita am pada hos berita kewangan dengan sengaja tidak dilayan sebagai halaman kutipan — hanya laluan data pasaran dan kutipan mendapat tindakan itu.

## Dibaca-sahaja, dan jujur

Tiada apa-apa yang berdagang, meletakkan pesanan, atau mengubah halaman. API data EDGAR menghendaki User-Agent dengan maklumat hubungan, yang ditetapkan oleh prompt. Dan setiap ringkasan dilabelkan **bukan nasihat pelaburan**, dengan angka dikaitkan kepada seksyen asalnya, supaya anda boleh mengesahkan sebelum bertindak.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.9.0 dan seterusnya. Ini ialah bahagian kewangan daripada [issue #335](https://github.com/webbrain-one/webbrain/issues/335); bahagian saintifik, pengatur cara, pelajar dan undang-undang telah dikeluarkan sebelumnya, dan perubatan serta paten dirancang seterusnya pada corak yang sama.
