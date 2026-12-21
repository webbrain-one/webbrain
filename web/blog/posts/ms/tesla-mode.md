---
title: >
  Memperkenalkan Mod Visi (juga dikenali sebagai "mod Tesla"): WebBrain dengan visi sahaja
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Mod Visi (juga dikenali sebagai "mod Tesla") membolehkan WebBrain bertindak dengan visi sahaja. Seperti Tesla yang memandu dengan kamera, Act runs WebBrain melihat halaman hanya sebagai tangkapan skrin dan bertindak dengan tetikus dan papan kekunci. Matikannya dan WebBrain bekerja lebih seperti Waymo, dengan menambah pokok aksesibiliti halaman.
excerpt: >
  Mod Visi (juga dikenali sebagai "mod Tesla") membolehkan Act runs melihat halaman melalui tangkapan skrin, seperti kereta yang memandu dengan kamera sahaja. Matikannya dan WebBrain bekerja lebih seperti Waymo, yang turut membaca struktur halaman.
titleTag: >
  Memperkenalkan Mod Visi - Blog WebBrain
ogTitle: >
  Memperkenalkan Mod Visi (juga dikenali sebagai "mod Tesla")
ogDescription: >
  Mod Visi WebBrain (juga dikenali sebagai "mod Tesla"): tangkapan skrin masuk, tetikus dan papan kekunci keluar. Matikannya dan ia bekerja lebih seperti Waymo, dengan pokok aksesibiliti sebagai sensor tambahan.
twitterTitle: >
  Memperkenalkan Mod Visi dalam WebBrain
twitterDescription: >
  Visi sahaja (juga dikenali sebagai "mod Tesla"), seperti Tesla dengan kamera. Matikannya untuk pendekatan Waymo: tangkapan skrin ditambah pokok aksesibiliti halaman.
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
  **Mod Visi (juga dikenali sebagai "mod Tesla") melihat web melalui piksel sahaja.** Seperti Tesla yang memandu dengan kamera, Act runs WebBrain boleh beroperasi terus daripada tangkapan skrin.
---

## Dua cara memandu

Terdapat dua cara yang terkenal untuk membina kereta memandu sendiri. Tesla bertaruh pada kamera: kereta melihat jalan seperti yang dilakukan manusia dan menyimpulkan segala-galanya daripada gambar. Waymo menimbunkan sensor: lidar, radar dan kamera, ditambah peta terperinci, jadi kereta tidak pernah bergantung pada satu jenis input.

Sebuah ejen pelayar perlu membuat pilihan yang sama.

Dengan **Mod Visi** (juga dikenali sebagai "mod Tesla") dihidupkan, satu Act run melihat tab hanya sebagai tangkapan skrin. Tiada pokok aksesibiliti, tiada rujukan elemen dan tiada pemilih CSS dalam paparan model. Ia klik, taip, tatal dan seret pada koordinat skrin, seperti yang anda lakukan dengan tetikus dan papan kekunci.

Dengan Mod Visi **dimatikan**, WebBrain bekerja lebih seperti Waymo. Ejen membaca pokok aksesibiliti halaman, menyasarkan elemen melalui rujukan dan pemilih, dan menggunakan tangkapan skrin sebagai satu lagi input apabila ia memerlukannya.

## Mengapa visi sahaja

- **Ia berfungsi apabila struktur halaman tiada atau mengelirukan.** Editor Canvas, peta, carta, permainan dan widget tersuai sering muncul sebagai kotak kosong dalam pokok aksesibiliti. Di skrin, semuanya jelas sepenuhnya.
- **Ia melihat apa yang anda lihat.** Jika sepanduk kuki menutupi sebuah butang, model melihat sepanduk itu, bukan butang yang kelihatan boleh klik dalam DOM.
- **Model kini mahir dalam hal ini.** Model visi semasa menunjuk dengan agak tepat untuk mengenai butang dan pautan kecil. WebBrain memetakan jawapan mereka kembali ke halaman untuk anda, melalui paparan retina, zum pelayar, dan model yang menjawab dalam koordinat 0–1000.
- **Ia kekal murah.** Satu run bermula daripada satu tangkapan skrin penuh. Selepas setiap tindakan, WebBrain menghantar hanya bahagian skrin yang berubah, bingkai penuh baharu apabila kebanyakan berubah, atau satu baris "tiada perubahan kelihatan". Model boleh zum ke teks kecil bila-bila masa diperlukan.

## Bila Waymo menang

Visi sahaja tidak selalu mencukupi, dan WebBrain sudah beralih kepada pokok aksesibiliti secara sendiri apabila hanya struktur halaman dapat melakukan kerja itu:

- untuk beberapa langkah sekitar muat naik fail, kerana pemilih fail asli dibuka di luar halaman, tempat tangkapan skrin tidak dapat menjangkaunya;
- sementara workflow laman berjalan yang penyelesaiannya perlu dibuktikan terhadap senarai elemen halaman itu sendiri;
- untuk baki tugas apabila anda meminta ia membaca keseluruhan perbualan, kerana WebBrain perlu mengesahkan ia sampai ke mesej terakhir;
- pada WhatsApp Web dan Telegram, tempat WebBrain memeriksa dengan siapa sembang itu melalui struktur halaman.

Apabila muat naik selesai, atau run meninggalkan workflow atau halaman sembang, ia kembali kepada visi dengan tangkapan skrin baharu.

Anda mungkin juga mahu mematikan Mod Visi sendiri: apabila anda menggunakan model kecil setempat yang membaca teks jauh lebih baik daripada piksel, atau apabila anda mahu penyasaran elemen paling tepat pada laman dengan borang panjang. Jika model anda tidak menerima imej langsung, WebBrain kembali secara automatik kepada pokok aksesibiliti.

## Cara menggunakannya

Mod Visi secara lalai ialah **Auto**, jadi setiap Act run yang modelnya menerima imej sudah menggunakannya. Untuk mengubahnya, buka **Tetapan → Lanjutan → Mod Visi** dan pilih **Auto** atau **Mati**. **Saiz tangkapan skrin Mod Visi**, di sebelahnya, menukar butiran dengan token: Jimat, Seimbang atau Tajam.

Tetapan anda dibawa serta: jika anda sudah mematikan Mod Visi, ia kekal mati. Run Ask dan Dev tidak berubah, kerana Mod Visi hanya terpakai untuk Act.

Pilih kereta yang sesuai dengan jalan. Kami ingin mendengar mana satu yang anda pandu.

Tesla dan Waymo ialah tanda dagangan pemilik masing-masing. WebBrain tidak bersekutu dengan mana-mana syarikat; nama-nama itu hanyalah analogi.

Tag: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
