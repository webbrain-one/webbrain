---
title: >
  WebBrain membaca kotak ubat: tindakan yang dicadangkan untuk label ubat, sebatian, dan halaman kesihatan
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Buka label ubat FDA di DailyMed, satu sebatian di PubChem, halaman keadaan MedlinePlus, atau panduan CDC/WHO dan panel sisi WebBrain kini menawarkan tindakan perubatan satu klik: ringkaskan label, tarik kesan sampingan dan interaksi, ringkaskan satu sebatian, terangkan satu keadaan dalam bahasa mudah, atau ringkaskan panduan kesihatan awam.
excerpt: >
  Pil tindakan dicadangkan WebBrain kini merangkumi satu menegak perubatan. Pada label DailyMed anda mendapat Ringkaskan label ubat ini dan Kesan sampingan & interaksi; sebatian PubChem mendapat ringkasan dengan formula dan bahaya; halaman MedlinePlus mendapat penjelasan dalam bahasa mudah; dan panduan CDC/WHO mendapat ringkasan bertarikh — semuanya baca sahaja, dengan penafian bukan nasihat perubatan.
titleTag: >
  WebBrain membaca kotak ubat: tindakan yang dicadangkan untuk label ubat, sebatian, dan halaman kesihatan - Blog WebBrain
ogTitle: >
  WebBrain untuk kesihatan: label ubat, sebatian, keadaan, panduan
ogDescription: >
  Ringkasan label ubat satu klik, kesan sampingan dan interaksi, ringkasan sebatian melalui PubChem, penerangan keadaan dalam bahasa mudah, dan ringkasan panduan CDC/WHO — baca sahaja, dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca kotak ubat
twitterDescription: >
  Label DailyMed, sebatian PubChem, halaman MedlinePlus dan panduan CDC/WHO kini mendapat ringkasan dan penerangan baca sahaja satu klik. Chrome dan Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Irisan keenam [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk rujukan perubatan.** Buka label ubat FDA di DailyMed dan panel sisi menawarkan **Ringkaskan label ubat ini** dan **Kesan sampingan & interaksi**. Sebatian PubChem mendapat **Ringkaskan sebatian ini**, yang menarik formula dan sifat terkomputasi daripada API PubChem percuma. Halaman ensiklopedia atau maklumat ubat MedlinePlus mendapat **Terangkan keadaan ini** dalam bahasa mudah. Halaman CDC dan WHO mendapat **Ringkaskan panduan ini** dengan badan penerbit dan tarikh. Semuanya baca sahaja — WebBrain tidak pernah memberi dos, mempreskripsi, atau mendiagnosis — dan setiap ringkasan menyatakan secara jelas bahawa ia bukan nasihat perubatan.
---

## Corak yang sama, pada dokumen rujukan

Label ubat, rekod sebatian dan halaman ensiklopedia kesihatan adalah panjang, berstruktur dan sudah terbuka — tepat untuk apa tindakan dicadangkan itu. Pengesanan berbentuk URL, dan apabila terdapat API percuma yang boleh dipercayai (PUG REST milik PubChem), prompt menamakannya; yang lain membaca halaman secara langsung.

## Label ubat (DailyMed)

- **Ringkaskan label ubat ini** membaca label tersebut (label PDF melalui laluan `read_pdf` yang sama seperti PDF kertas) dan melaporkan ubat serta kekuatan/bentuknya, indikasi yang diluluskan, dos, kontraindikasi, amaran utama, interaksi ketara, dan populasi khusus, setiap satu dikaitkan dengan bahagiannya.
- **Kesan sampingan & interaksi** menarik reaksi advers yang biasa dan yang serius, sebarang amaran berkotak (boxed warning), kontraindikasi, dan interaksi yang penting secara klinik berserta apa yang perlu dipantau.

## Sebatian (PubChem)

**Ringkaskan sebatian ini** membaca halaman PubChem dan menghubungi hujung PUG REST percuma untuk formula molekul, berat dan struktur, kemudian melaporkan identiti, kegunaan dan bahaya utama pada halaman itu — sebagai orientasi pantas, bukan ganti lembar data keselamatan penuh.

## Keadaan dan panduan

- Halaman ensiklopedia atau maklumat ubat MedlinePlus mendapat **Terangkan keadaan ini**: apa ia, punca dan faktor risiko, gejala, cara ia didiagnosis dan dirawat, dan bila untuk mendapatkan rawatan — dalam bahasa mudah.
- Halaman CDC dan WHO mendapat **Ringkaskan panduan ini**: badan penerbit dan tarikh, kepada siapa ia terpakai, cadangan utama, dan sebarang amaran atau kekuatan bukti.

## Baca sahaja, dan jujur tentang apa yang bukan

Tiada apa di sini memberi dos, mempreskripsi, atau mendiagnosis. Setiap tindakan adalah Ask-mode dan baca sahaja, dan setiap satu membawa penafian **bukan nasihat perubatan** yang memberitahu anda untuk mengesahkannya dengan pengamal klinikal. ClinicalTrials.gov sudah diurus oleh irisan kertas sains, jadi ia tidak diulang.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.10.0 dan kemudian. Ini irisan perubatan bagi [issue #335](https://github.com/webbrain-one/webbrain/issues/335); irisan sains, pengatur cara, pelajar, undang-undang dan kewangan dikeluarkan sebelum ini, dan patents dirancang seterusnya pada corak yang sama.
