---
title: >
  Memperkenalkan Mode Visi (alias "mode Tesla"): WebBrain hanya dengan visi
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Mode Visi (alias "mode Tesla") membuat WebBrain bertindak hanya dengan visi. Seperti Tesla yang mengemudi dengan kamera, Act runs WebBrain melihat halaman hanya sebagai tangkapan layar dan bertindak dengan mouse dan keyboard. Matikan mode ini dan WebBrain bekerja lebih seperti Waymo, dengan menambahkan pohon aksesibilitas halaman.
excerpt: >
  Mode Visi (alias "mode Tesla") membuat Act runs melihat halaman melalui tangkapan layar, seperti mobil yang mengemudi hanya dengan kamera. Matikan mode ini dan WebBrain bekerja lebih seperti Waymo, yang ikut membaca struktur halaman.
titleTag: >
  Memperkenalkan Mode Visi - Blog WebBrain
ogTitle: >
  Memperkenalkan Mode Visi (alias "mode Tesla")
ogDescription: >
  Mode Visi WebBrain (alias "mode Tesla"): tangkapan layar masuk, mouse dan keyboard keluar. Matikan mode ini dan ia bekerja lebih seperti Waymo, dengan pohon aksesibilitas sebagai sensor tambahan.
twitterTitle: >
  Memperkenalkan Mode Visi di WebBrain
twitterDescription: >
  Hanya visi (alias "mode Tesla"), seperti Tesla dengan kamera. Matikan untuk pendekatan Waymo: tangkapan layar ditambah pohon aksesibilitas halaman.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Mode Visi (alias "mode Tesla") melihat web hanya melalui piksel.** Seperti Tesla yang mengemudi dengan kamera, Act runs WebBrain dapat beroperasi langsung dari tangkapan layar.
---

## Dua cara mengemudi

Ada dua cara terkenal untuk membangun mobil self-driving. Tesla bertaruh pada kamera: mobil memandang jalan seperti yang dilakukan manusia dan menyimpulkan semuanya dari gambar. Waymo menumpuk sensor: lidar, radar, dan kamera, ditambah peta terperinci, sehingga mobil tidak pernah bergantung pada satu jenis input.

Sebuah browser agent harus membuat pilihan yang sama.

Dengan **Mode Visi** (alias "mode Tesla") aktif, sebuah Act run melihat tab hanya sebagai tangkapan layar. Tidak ada pohon aksesibilitas, tidak ada referensi elemen, dan tidak ada CSS selector dalam pandangan model. Ia mengklik, mengetik, menggulir, dan menyeret pada koordinat layar, seperti yang Anda lakukan dengan mouse dan keyboard.

Dengan Mode Visi **mati**, WebBrain bekerja lebih seperti Waymo. Agent membaca pohon aksesibilitas halaman, menargetkan elemen berdasarkan referensi dan selector, dan menggunakan tangkapan layar sebagai salah satu input ketika membutuhkannya.

## Mengapa hanya visi

- **Ia bekerja ketika struktur halaman tidak ada atau menyesatkan.** Editor Canvas, peta, grafik, game, dan widget kustom sering muncul sebagai kotak kosong di pohon aksesibilitas. Di layar, semuanya terlihat jelas.
- **Ia melihat apa yang Anda lihat.** Jika banner cookie menutupi sebuah tombol, model melihat banner itu, bukan tombol yang terlihat bisa diklik di DOM.
- **Model kini bagus dalam hal ini.** Model visi saat ini menunjuk cukup akurat untuk mengenai tombol dan tautan kecil. WebBrain memetakan jawaban mereka kembali ke halaman untuk Anda, melalui layar retina, zoom browser, dan model yang menjawab dengan koordinat 0–1000.
- **Biayanya tetap murah.** Sebuah run dimulai dari satu tangkapan layar penuh. Setelah setiap aksi, WebBrain hanya mengirim bagian layar yang berubah, bingkai penuh baru ketika sebagian besar berubah, atau satu baris "tidak ada perubahan yang terlihat". Model dapat memperbesar teks kecil kapan pun ia perlu.

## Kapan Waymo menang

Visi semata tidak selalu cukup, dan WebBrain sudah beralih ke pohon aksesibilitas atas inisiatifnya sendiri ketika hanya struktur halaman yang bisa menyelesaikan pekerjaan:

- untuk beberapa langkah di sekitar unggah file, karena pemilih file native terbuka di luar halaman, tempat tangkapan layar tidak bisa menjangkaunya;
- selama workflow situs berjalan yang penyelesaiannya harus dibuktikan terhadap daftar elemen halaman itu sendiri;
- untuk sisa tugas ketika Anda meminta model membaca seluruh percakapan, karena WebBrain harus memastikan ia mencapai pesan terakhir;
- di WhatsApp Web dan Telegram, tempat WebBrain memeriksa dengan siapa sebuah chat melalui struktur halaman.

Ketika unggahan selesai, atau run meninggalkan workflow atau halaman chat, ia kembali ke visi dengan tangkapan layar baru.

Anda mungkin juga ingin mematikan Mode Visi sendiri: ketika Anda menggunakan model lokal kecil yang membaca teks jauh lebih baik daripada piksel, atau ketika Anda ingin penargetan elemen paling presisi di situs dengan formulir panjang. Jika model Anda sama sekali tidak menerima gambar, WebBrain otomatis kembali ke pohon aksesibilitas.

## Cara menggunakannya

Mode Visi secara default **Auto**, sehingga setiap Act run yang modelnya menerima gambar sudah menggunakannya. Untuk mengubahnya, buka **Setelan → Lanjutan → Mode Visi** dan pilih **Auto** atau **Mati**. **Ukuran tangkapan layar Mode Visi**, di sebelahnya, menukar detail dengan token: Hemat, Seimbang, atau Tajam.

Setelan Anda dibawa: jika Anda sudah mematikan Mode Visi, ia tetap mati. Run Ask dan Dev tidak berubah, karena Mode Visi hanya berlaku untuk Act.

Pilih mobil yang cocok dengan jalannya. Kami ingin mendengar mana yang Anda kendarai.

Tesla dan Waymo adalah merek dagang dari pemiliknya masing-masing. WebBrain tidak berafiliasi dengan kedua perusahaan; nama-nama itu hanyalah sebuah analogi.

Tag: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
