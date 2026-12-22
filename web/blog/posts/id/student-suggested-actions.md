---
title: >
  Belajar dengan WebBrain: tindakan yang disarankan untuk pelajaran, Wikipedia, dasbor LMS, dan video kuliah
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Buka pelajaran Khan Academy, artikel Wikipedia, halaman Coursera atau MIT OCW, atau dasbor Canvas/Classroom Anda, dan panel samping WebBrain kini menawarkan tindakan belajar sekali klik: jelaskan secara sederhana, buat flashcard, uji diri Anda, ringkas tugas dan nilai yang jatuh tempo, susun rencana belajar, atau ubah video kuliah menjadi flashcard.
excerpt: >
  Pil tindakan yang disarankan WebBrain kini mencakup segmen pelajar. Pada pelajaran dan artikel Wikipedia Anda mendapat Jelaskan secara sederhana, Buat flashcard, dan Uji saya; pada Google Classroom, Canvas, Schoology, D2L dan Blackboard Anda mendapat Ringkas tugas & nilai yang jatuh tempo dan Susun rencana belajar; dan video kuliah mendapat Flashcard dari kuliah ini — semuanya hanya-baca.
titleTag: >
  Belajar dengan WebBrain: tindakan yang disarankan untuk pelajaran, Wikipedia, dasbor LMS, dan video kuliah - Blog WebBrain
ogTitle: >
  WebBrain untuk pelajar: jelaskan, flashcard, kuis, dan rencana belajar
ogDescription: >
  Sekali klik untuk menjelaskan secara sederhana, flashcard, kuis mandiri, ringkasan tenggat dan nilai LMS, rencana belajar, dan flashcard kuliah — di Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membantu Anda belajar
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L dan video kuliah kini mendapat tindakan sekali klik untuk menjelaskan, flashcard, kuis, dan rencana belajar. Chrome dan Firefox.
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
  **Bagian ketiga dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ditujukan untuk pelajar.** Buka pelajaran Khan Academy, artikel Wikipedia, halaman Coursera atau MIT OpenCourseWare, dan panel samping menawarkan **Jelaskan secara sederhana**, **Buat flashcard**, dan **Uji saya**. Buka dasbor Google Classroom, Canvas, Schoology, D2L atau Blackboard Anda dan Anda mendapat **Ringkas tugas & nilai yang jatuh tempo** dan **Susun rencana belajar**. Sedang menonton kuliah rekaman? **Flashcard dari kuliah ini** mengubah transkrip menjadi satu set kartu. Tidak ada satu pun yang menulis jawaban Anda, mengirim tugas, atau mengubah halaman — setiap tindakan hanya-baca.
---

## Pola yang sama, diarahkan ke pembelajaran

Bagian sains dan programmer menunjukkan bahwa tindakan yang disarankan hanyalah: kenali halaman dari URL-nya, pilih apa yang paling ingin dilakukan seseorang di sana, dan berikan kepada model sebuah prompt yang menyebut alat yang tepat. Untuk pelajar, alatnya hampir selalu yang sudah ada di dalam kotak — `read_page` untuk pelajaran, `read_pdf` untuk bahan bacaan, `read_youtube_transcript` untuk kuliah — sehingga segmen ini tidak memerlukan API eksternal sama sekali. Itu membuatnya menjadi bagian termurah dan paling rendah risiko sejauh ini.

## Pelajaran dan artikel

Pada halaman pelajaran Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant dan Udacity, serta pada artikel Wikipedia:

- **Jelaskan secara sederhana** mengajarkan ulang ide itu dengan bahasa yang jelas, dengan analogi yang konkret, mendefinisikan istilah prasyarat yang diasumsikan halaman itu, dan diakhiri dengan dua atau tiga hal yang layak diingat.
- **Buat flashcard** menghasilkan 10-15 pasangan tanya-jawab, diurutkan dari dasar ke yang lebih sulit, siap ditempel ke Anki atau ke kertas.
- **Uji saya** menulis 6-10 pertanyaan ingatan dan penerapan, lalu menaruh kunci jawaban **di bawahnya**, sehingga Anda benar-benar bisa menguji diri sebelum mengintip.

## Dasbor LMS Anda

Pada Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace dan Blackboard:

- **Ringkas tugas & nilai yang jatuh tempo** membaca tugas, tanggal, dan nilai yang terlihat, lalu menandai apa yang terlambat atau berisiko.
- **Susun rencana belajar** mengubah tenggat itu menjadi jadwal hari demi hari, pekerjaan yang lebih berat dan bernilai lebih rendah didahulukan, dan bertanya berapa jam sehari yang Anda miliki sebelum finalisasi.

## Video kuliah

Kuliah rekaman mendapat **Flashcard dari kuliah ini**, yang mengambil transkrip dengan `read_youtube_transcript` dan mengubahnya menjadi set tanya-jawab yang sama — berdampingan dengan *Ringkas video ini* yang sudah ada. Jika sebuah video tidak punya transkrip, ia mengatakannya alih-alih mengarang satu.

## Hanya-baca, dengan sengaja

Setiap tindakan pelajar berjalan dalam mode Ask dan tidak pernah mengirim, mengklik, mengetik, atau mengubah halaman — karena hal terakhir yang Anda inginkan adalah agen yang menjawab kuis *untuk* Anda atau menekan Kirim pada sebuah tugas. Ia menjelaskan, ia melatih, ia merencanakan; Andalah yang belajar.

## Ketersediaan

Chrome dan Firefox, di WebBrain 50.9.0 ke atas. Ini adalah segmen pelajar dari [issue #335](https://github.com/webbrain-one/webbrain/issues/335); bagian sains dan programmer rilis sebelumnya, dan hukum, keuangan, medis, serta paten direncanakan berikutnya dengan pola yang sama.
