---
title: >
  WebBrain membaca penghantaran anda: tindakan disyorkan untuk SEC EDGAR dan halaman pasaran
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Buka 10-K pada SEC EDGAR atau halaman petikan saham dan panel sisi WebBrain kini menawarkan tindakan kewangan satu klik: ringkaskan penghantaran itu, tarik data kewangan utama dan faktor risiko, bandingkan dengan penghantaran periode lepas melalui API data EDGAR, serta ringkaskan kewangan syarikat dan apa yang menggerakkan saham itu.
excerpt: >
  Pil tindakan disyorkan WebBrain kini merangkumi menegak kewangan. Pada penghantaran EDGAR anda mendapat Summarize this filing, Key financials & risk factors, dan Compare with prior filing; pada halaman petikan anda mendapat ringkasan kewangan syarikat dan huraian "what is moving it" — semuanya baca sahaja, dengan penafian bukan nasihat pelaburan.
titleTag: >
  WebBrain membaca penghantaran anda: tindakan disyorkan untuk SEC EDGAR dan halaman pasaran - Blog WebBrain
ogTitle: >
  WebBrain membaca penghantaran anda: tindakan disyorkan EDGAR dan pasaran
ogDescription: >
  Ringkasan penghantaran satu klik, data kewangan utama dan faktor risiko, perbandingan periode lepas melalui data.sec.gov, serta ringkasan syarikat/petikan — baca sahaja, dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca penghantaran SEC anda
twitterDescription: >
  Buka 10-K atau halaman petikan dan dapatkan ringkasan penghantaran satu klik, data kewangan dan faktor risiko, perbandingan tahun lepas, dan "what's moving it." Baca sahaja. Chrome dan Firefox.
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
  **Bahagian kelima bagi [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk kewangan.** Buka 10-K, 10-Q atau 8-K pada SEC EDGAR dan panel sisi menawarkan **Summarize this filing**, **Key financials & risk factors**, dan — apabila URL penghantaran itu mengandungi CIK — **Compare with prior filing**, yang menarik sejarah penghantaran syarikat daripada API `data.sec.gov` EDGAR yang percuma dan membaca dokumen periode lepas yang sepadan. Buka petikan saham pada Yahoo Finance, Nasdaq, MarketWatch, Google Finance atau halaman petikan WSJ/Bloomberg/Reuters/FT dan anda mendapat **Summarize this company's financials** dan **Recent filings & what is moving it**. Semuanya baca sahaja: WebBrain tidak pernah berdagang, dan setiap ringkasan menyatakan dengan jelas bahawa ia bukan nasihat pelaburan.
---

## Corak yang sama, pada dokumen yang penting untuk wang

Penghantaran dan halaman petikan padat, berstruktur, dan sudah terbuka dalam tab — tepat bentuk yang sesuai untuk tindakan disyorkan. Pengesanan berbentuk URL: halaman dokumen dan melayari EDGAR, serta hos pasaran/petikan. Tindakan-tindakan itu menamakan alat baca yang tepat dan, apabila API JSON percuma boleh dipercayai, endpoint yang tepat.

## Penghantaran EDGAR

- **Summarize this filing** membaca dokumen (penghantaran HTML melalui `read_page`, PDF penghantaran melalui pengalihan `read_pdf`) dan mengembalikan pemfail, jenis borang dan periodenya, perkembangan bisnes dan kewangan yang material, angka-angka utama, serta faktor risiko dan prosiding undang-undang — dengan rujukan seksyen.
- **Key financials & risk factors** menyenaraikan hasil, laba bersih, tunai dan hutang, hasil segmen dan bimbingan seperti yang dinyatakan, kemudian merangkumkan risiko utama dalam bahasa ringkas, dengan period dan unit pada setiap angka.
- **Compare with prior filing** (hanya apabila URL penghantaran mendedahkan CIK) memanggil `data.sec.gov/submissions/CIK##########.json` untuk mencari jenis borang yang sama bagi periode lepas dan melaporkan perubahan tahun ke tahun serta risiko baharu atau yang digugurkan.

## Halaman petikan dan pasaran

- **Summarize this company's financials** membaca halaman petikan dan memetakan ticker kepada CIK melalui `company_tickers.json` EDGAR, kemudian menarik penghantaran terkini, dan melaporkan bisnes, trend hasil dan keuntungan, angka penilaian pada halaman itu, serta penghantaran material terkini.
- **Recent filings & what is moving it** membaca pergerakan harga dan berita pada halaman lalu mencari berita serta penghantaran SEC terkini, kemudian menguraikan katalis bertarikh dan menyatakan apa yang tidak dapat disahkannya.

*Artikel* berita umum pada hos berita kewangan dengan sengaja tidak dilayan sebagai halaman petikan — hanya laluan data pasaran dan petikan mendapat tindakan itu.

## Baca sahaja, dan jujur

Tiada apa-apa yang berdagang, meletakkan pesanan, atau mengubah halaman. API data EDGAR mahukan User-Agent dengan maklumat hubungan, yang ditetapkan oleh prompt tersebut. Dan setiap ringkasan dilabelkan **not investment advice**, dengan angka dikaitkan kepada seksyen asalnya, supaya anda boleh mengesahkan sebelum bertindak.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.9.0 dan ke atas. Ini ialah bahagian kewangan bagi [issue #335](https://github.com/webbrain-one/webbrain/issues/335); bahagian sains, pengaturcara, pelajar dan undang-undang telah dikeluarkan sebelumnya, dan perubatan serta paten dirancang seterusnya dengan corak yang sama.
