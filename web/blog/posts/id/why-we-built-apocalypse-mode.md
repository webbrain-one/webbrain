---
title: >
  Dunia membutuhkan akses luring. Karena itulah kami membangun Apocalypse Mode.
slug: why-we-built-apocalypse-mode
sortOrder: -200
date: 2026-08-17
readTime: 6 min read
description: >
  Bencana, perang, kegagalan infrastruktur, dan hal tak terduga dapat merenggut internet. Apocalypse Mode dari WebBrain menjaga AI lokal, Wikipedia, dan referensi praktis siap dipakai di dalam peramban.
excerpt: >
  Internet terasa permanen sampai ternyata tidak. Apocalypse Mode menyiapkan inti lokal yang mandiri—model teks dan visi WebGPU, Wikipedia luring, dan Emergency Box berisi dokumen praktis—sebelum konektivitas menghilang.
titleTag: >
  Mengapa Kami Membangun Apocalypse Mode untuk Akses Luring - Blog WebBrain
ogTitle: >
  Dunia membutuhkan akses luring. Karena itulah kami membangun Apocalypse Mode.
ogDescription: >
  Siapkan AI lokal, Wikipedia luring, dan referensi praktis sebelum bencana, perang, kegagalan infrastruktur, atau hal tak terduga merenggut jaringan.
twitterTitle: >
  Mengapa WebBrain membangun Apocalypse Mode
twitterDescription: >
  Inferensi WebGPU lokal, Wikipedia luring, dan Emergency Box—diunduh sebelum jaringan menjadi masalahnya.
keywords:
  - Apocalypse Mode
  - offline access
  - offline AI
  - WebGPU
  - disaster preparedness
  - Wikipedia offline
  - local LLM
  - Emergency Box
  - WebBrain
tags:
  - Apocalypse Mode
  - offline AI
  - WebGPU
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Internet terasa permanen sampai ternyata tidak.** Bencana memadamkan listrik dan fiber. Perang mengisolasi suatu wilayah. Pemerintah memblokir akses. Badai membanjiri pusat data. Kabel putus, penyedia layanan gagal, atau sebuah keluarga biasa sekadar kehilangan koneksi yang selama ini diandalkan. Hal tak terduga tidak membuat janji—dan pengetahuan yang berguna tidak seharusnya hilang bersama sinyal.
---

## Jaringan itu kuat, tapi tidak dijamin

Perangkat lunak modern diam-diam mengandaikan bahwa jaringan akan selalu menjawab. Dokumen kita tinggal di awan. Kotak pencarian kita berada di tempat jauh. Asisten AI kita mengirim setiap pertanyaan ke pusat data. Bahkan materi referensi sederhana sering dibungkus dalam aplikasi yang menjadi cangkang kosong ketika servernya tidak dapat dijangkau.

Pada kebanyakan hari, desain itu nyaman. Pada hari-hari terburuk, itu menjadi satu titik kegagalan.

Bencana dan perang adalah contoh paling tajam, tapi bukan satu-satunya. Konektivitas bisa hilang saat bepergian, di daerah pedesaan, setelah kerusakan infrastruktur, di bawah sensor, atau karena sebuah rumah tangga tidak mampu membeli koneksi yang andal. Kadang kegagalan berlangsung beberapa menit. Kadang jauh lebih lama. Apa pun penyebabnya, akses ke pengetahuan dasar dan alat penalaran tidak boleh sepenuhnya bergantung pada akun yang aktif, rute yang sehat, dan komputer orang lain.

Karena itulah kami menciptakan **Apocalypse Mode**.

## Inti kecil yang mandiri

Apocalypse Mode menyiapkan inti lokal yang berfungsi di dalam WebBrain sebelum Anda membutuhkannya:

- **Model teks 2,6 miliar parameter** untuk percakapan dan penalaran lokal.
- **Model visi** ringkas yang dapat memahami tangkapan layar di perangkat.
- **Arsip Wikipedia** yang dapat dicari dan membuka artikel lengkap tanpa web.
- **Emergency Box** untuk buku teks OpenStax, referensi kesehatan darurat, manual lapangan, dan PDF praktis lainnya.

Pada sistem Chromium yang didukung, kedua model berjalan melalui **WebGPU**. Peramban memakai GPU yang sudah ada di komputer; tidak ada server inferensi terpisah untuk dipasang dan tidak ada endpoint model jarak jauh yang diperlukan untuk jalannya lokal. Tangkapan layar dapat tetap berada di perangkat. Wikipedia dan dokumen yang diunduh dibaca dari penyimpanan yang dikelola peramban.

Setelah sumber daya itu terunduh, intinya menjadi mandiri di dalam profil peramban. Inferensi lokal, pencarian arsip, pembacaan artikel, dan PDF yang terpasang tidak memerlukan koneksi internet.

Langkah persiapan membutuhkannya. Model, arsip, dan buku tidak bisa tiba setelah rute menuju mereka hilang. Itulah poin mode ini: pindahkan byte yang berguna ke perangkat keras yang Anda kendalikan selagi jaringan masih biasa.

## Mengapa WebGPU mengubah apa yang bisa disimpan peramban

Pengetahuan luring saja sudah berharga, tapi tumpukan file tetap menuntut orang yang sedang tertekan untuk tahu persis ke mana harus mencari dan bagaimana menafsirkan apa yang mereka temukan.

Inferensi lokal menambahkan lapisan lain. Model teks dapat menjawab dari informasi yang sudah tersedia baginya dan mengambil bagian ringkas beratribusi dari arsip Wikipedia yang terpasang. Model visi dapat memeriksa tangkapan layar secara lokal. Bersama-sama keduanya menyediakan permukaan penalaran yang sederhana tapi berguna tanpa mengubah setiap pertanyaan menjadi permintaan jaringan.

Kami sengaja memilih model yang cukup kecil untuk perangkat keras konsumen. Mereka bukan sistem pusat data kelas frontier, dan kami tidak menyajikannya sebagai demikian. Tugas mereka adalah ketangguhan: hadir, privat, dan dapat dipakai ketika alternatifnya adalah tidak ada model sama sekali.

WebGPU-lah yang memungkinkan kami mengirimkan kapabilitas itu melalui peramban. Ia menjaga penyiapannya mudah dijangkau—buka WebBrain, aktifkan mode, biarkan unduhan selesai—sambil memakai akselerasi di perangkat untuk inferensi. Tanpa token awan. Tanpa saldo API. Tanpa pulang-pergi.

## Pengetahuan harus bisa dibaca, bukan sekadar disimpan

"Sudah diunduh" tidak sama dengan "siap". Cadangan yang tidak pernah dibuka siapa pun adalah harapan, bukan rencana.

Apocalypse Mode menyertakan pembaca Wikipedia luring karena sebuah arsip hanya berguna jika orang dapat mencarinya dan membuka artikel. Penyiapan dasar dimulai dengan edisi Simple English yang lebih kecil, hanya teks. Orang yang punya lebih banyak ruang dapat menambahkan bahasa lain, edisi yang lebih lengkap, atau arsip dengan gambar. WebBrain memeriksa metadata arsip saat ini dan memverifikasi pengganti sebelum menghapus salinan lama yang masih bekerja.

Emergency Box menerapkan prinsip yang sama pada dokumen. Ia menata rak terkurasi berisi referensi pendidikan, kesehatan, dan lapangan; mengunduh PDF ke penyimpanan lokal; dan memberinya pembaca luring. Unduhan dapat dijeda dan dilanjutkan. Sumber daya dapat dihapus ketika penyimpanan lebih penting.

Tidak ada koleksi yang bisa mengantisipasi setiap keadaan darurat, dan sebuah dokumen bukan pengganti dokter, penanggap terlatih, atau otoritas setempat. Panduan medis juga menua. Emergency Box mengatakan ini secara terus-terang karena ketangguhan membutuhkan batas yang jujur, bukan fantasi.

## Luring bukan berarti kebal

Apocalypse Mode mengeluarkan jaringan langsung dari jalur inti setelah penyiapan. Ia tidak dapat mengeluarkan setiap ketergantungan dari dunia fisik.

Perangkat tetap membutuhkan listrik. Profil peramban dan penyimpanannya harus bertahan. Menghapus data ekstensi dapat menghapus peralatannya. Perangkat keras bisa rusak. Berita langsung, peringatan terkini, penyedia yang dihost, dan situs web yang tidak pernah Anda unduh tetap membutuhkan konektivitas. Firefox menyediakan pustaka luring dan Emergency Box, tetapi tidak mengekspos tumpukan model WebGPU milik Chromium.

Ini adalah alasan untuk berlatih, bukan alasan untuk menyerah. Buka chat lokal dengan jaringan terputus. Cari di Wikipedia. Baca PDF yang terpasang. Periksa lagi peralatannya setelah migrasi peramban dan pembersihan penyimpanan. Simpan salinan eksternal berkas sumber sepanjang lisensi dan keadaan mengizinkan. Perlakukan WebBrain sebagai satu lapisan dalam rencana kesiapsiagaan yang lebih besar yang mencakup listrik, komunikasi, perbekalan, dan keahlian manusia.

## Unduh selagi Anda bisa

Perangkat lunak biasanya meminta Anda mengunduhnya karena sebuah peluncuran itu menyenangkan. Apocalypse Mode meminta dengan alasan yang lebih serius: **ketersediaan besok bergantung pada persiapan hari ini**.

Pasang WebBrain. Buka Apocalypse Mode. Biarkan model teks, model visi, dan arsip Wikipedia mencapai status Ready. Pilih buku dan referensi lapangan yang masuk akal untuk bahasa, wilayah, keluarga, dan pekerjaan Anda. Lalu ujilah secara luring.

Dunia membutuhkan akses yang bertahan dari bencana, perang, kegagalan infrastruktur, sensor, dan hal tak terduga. Ia membutuhkan alat yang tetap berguna ketika sebuah server tidak dapat dijangkau. Inilah jawaban praktis pertama kami: inferensi lokal melalui WebGPU, pengetahuan lokal dalam format terbuka, dan pengalaman peramban yang dirancang untuk menjaga keduanya tetap dekat.

[Baca panduan penyiapan Apocalypse Mode lengkap](/docs/apocalypse-mode/), lalu [unduh WebBrain selagi Anda bisa](/#download).

Simpan WebBrain di peramban Anda. Siapkan terus.

Tag: #WebBrain #ApocalypseMode #OfflineAI #WebGPU #OfflineAccess #LocalAI #Wikipedia #Preparedness
