---
title: >
  Belajar dengan WebBrain: tindakan yang dicadangkan untuk pelajaran, Wikipedia, papan pemuka LMS dan video kuliah
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Buka pelajaran Khan Academy, artikel Wikipedia, halaman Coursera atau MIT OCW, atau papan pemuka Canvas/Classroom anda, dan panel sisi WebBrain kini menawarkan tindakan belajar sekali klik: jelaskan secara ringkas, buat kad imcakan, uji diri anda, ringkaskan kerja dan gred yang perlu dihantar, bina rancangan belajar, atau ubah video kuliah menjadi kad imcakan.
excerpt: >
  Pil tindakan yang dicadangkan WebBrain kini merangkumi segmen pelajar. Pada pelajaran dan artikel Wikipedia anda mendapat Jelaskan secara ringkas, Buat kad imcakan dan Uji saya; pada Google Classroom, Canvas, Schoology, D2L dan Blackboard anda mendapat Ringkaskan kerja & gred yang perlu dihantar dan Bina rancangan belajar; dan video kuliah mendapat Kad imcakan daripada kuliah ini — semuanya baca sahaja.
titleTag: >
  Belajar dengan WebBrain: tindakan yang dicadangkan untuk pelajaran, Wikipedia, papan pemuka LMS dan video kuliah - Blog WebBrain
ogTitle: >
  WebBrain untuk pelajar: penjelasan, kad imcakan, kuiz dan rancangan belajar
ogDescription: >
  Sekali klik untuk jelaskan secara ringkas, kad imcakan, kuiz kendiri, ringkasan tarikh akhir dan gred LMS, rancangan belajar, dan kad imcakan kuliah — dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membantu anda belajar
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L dan video kuliah kini mendapat tindakan sekali klik untuk menjelaskan, kad imcakan, kuiz dan rancangan belajar. Chrome dan Firefox.
keywords:
  - WebBrain
  - students
  - Khan Academy
  - Wikipedia
  - Coursera
  - edX
  - MIT OpenCourseWare
  - Google Classroom
  - Canvas
  - flashcards
  - study plan
  - browser agent
  - Chrome extension
tags:
  - Khan Academy
  - Wikipedia
  - Google Classroom
  - Canvas
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Bahagian ketiga [issue #335](https://github.com/webbrain-one/webbrain/issues/335) adalah untuk pelajar.** Buka pelajaran Khan Academy, artikel Wikipedia, halaman Coursera atau MIT OpenCourseWare, dan panel sisi menawarkan **Jelaskan secara ringkas**, **Buat kad imcakan**, dan **Uji saya**. Buka papan pemuka Google Classroom, Canvas, Schoology, D2L atau Blackboard anda dan anda mendapat **Ringkaskan kerja & gred yang perlu dihantar** dan **Bina rancangan belajar**. Menonton kuliah rakaman? **Kad imcakan daripada kuliah ini** menukar transkrip menjadi satu set kad. Tiada satu pun menulis jawapan anda, menghantar tugasan, atau mengubah halaman — setiap tindakan adalah baca sahaja.
---

## Corak yang sama, ditujukan untuk pembelajaran

Segmen sains dan pembantu program menunjukkan bahawa tindakan yang dicadangkan hanyalah: kenali halaman daripada URL-nya, pilih apa yang paling ingin dilakukan seseorang di sana, dan berikan kepada model satu prompt yang menyebut alat yang tepat. Untuk pelajar, alatnya hampir sentiasa yang sudah ada dalam kotak — `read_page` untuk pelajaran, `read_pdf` untuk bahan bacaan, `read_youtube_transcript` untuk kuliah — maka segmen ini tidak memerlukan API luar sama sekali. Itu menjadikannya segmen paling murah dan paling rendah risiko setakat ini.

## Pelajaran dan artikel

Pada halaman pelajaran Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant dan Udacity, serta pada artikel Wikipedia:

- **Jelaskan secara ringkas** mengajar semula idea itu dalam bahasa yang jelas, dengan analogi yang konkrit, mendefinisikan istilah prasyarat yang diandaikan oleh halaman itu, dan berakhir dengan dua atau tiga perkara yang patut diingat.
- **Buat kad imcakan** menghasilkan 10-15 pasangan soal dan jawapan, disusun daripada asas ke lebih sukar, sedia untuk ditampal ke Anki atau ke kertas.
- **Uji saya** menulis 6-10 soalan ingatan dan aplikasi, lalu meletakkan kunci jawapan **di bawahnya**, supaya anda benar-benar boleh menguji diri sebelum mengintip.

## Papan pemuka LMS anda

Pada Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace dan Blackboard:

- **Ringkaskan kerja & gred yang perlu dihantar** membaca tugasan, tarikh dan gred yang kelihatan, lalu menanda apa yang lewat atau berisiko.
- **Bina rancangan belajar** menukar tarikh akhir itu menjadi jadual hari demi hari, kerja yang lebih berat dan gred lebih rendah didahulukan, dan bertanya berapa jam sehari yang anda ada sebelum ia dimuktamadkan.

## Video kuliah

Kuliah rakaman mendapat **Kad imcakan daripada kuliah ini**, yang mengambil transkrip dengan `read_youtube_transcript` dan menukarnya menjadi set soal-jawap yang sama — berada di sisi *Ringkaskan video ini* yang sedia ada. Jika sesuatu video tiada transkrip, ia memperkatakannya dan bukan mereka satu.

## Baca sahaja, dengan sengaja

Setiap tindakan pelajar berjalan dalam mod Ask dan tidak pernah menghantar, mengklik, menaip, atau mengubah halaman — kerana perkara terakhir yang anda mahu ialah agen yang menjawab kuiz *untuk* anda atau menekan Hantar pada sesuatu tugasan. Ia menjelaskan, ia melatih, ia merancang; andalah yang belajar.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.9.0 dan seterusnya. Ini ialah segmen pelajar daripada [issue #335](https://github.com/webbrain-one/webbrain/issues/335); segmen sains dan pembantu program dikeluarkan sebelumnya, dan undang-undang, kewangan, perubatan serta paten dirancang seterusnya dengan corak yang sama.
