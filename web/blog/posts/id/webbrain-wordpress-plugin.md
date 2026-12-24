---
title: >
  WebBrain for Websites: plugin WordPress kini telah dirilis
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites menghadirkan asisten AI ke situs WordPress Anda. Lihat informasi rilis dan panduan instalasi, termasuk kontrol persetujuan pengunjung.
excerpt: >
  Asisten AI untuk situs WordPress Anda telah dirilis. Lihat cara memasang ZIP plugin yang diperbarui dan mengonfigurasi gerbang persetujuan pengunjung opsional.
titleTag: >
  WebBrain for Websites: plugin WordPress kini telah dirilis - Blog WebBrain
ogTitle: >
  WebBrain for Websites: plugin WordPress kini telah dirilis
ogDescription: >
  WebBrain for Websites memasang asisten AI di situs WordPress Anda. Lihat informasi rilis dan panduan instalasi.
twitterTitle: >
  WebBrain for Websites: plugin WordPress kini telah dirilis
twitterDescription: >
  Asisten AI untuk situs WordPress Anda telah dirilis. Lihat panduan instalasi plugin yang diperbarui.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain for Websites — asisten AI yang berjalan di situs web Anda sendiri — kini tersedia sebagai plugin WordPress.** Plugin aslinya diluncurkan pada 23 Desember. Lihat panduan instalasi manual yang diperbarui di bawah ini sementara pendaftaran di WordPress.org sedang ditinjau.
---

Pertama, klarifikasi tentang apa produk ini. Ini **bukan** ekstensi peramban. WebBrain for Websites adalah produk yang memasang asisten AI di situs *Anda*: pengunjung Anda bertanya kepadanya mengenai halaman Anda, dan ia menjawab dari konten Anda. Plugin WordPress adalah cara paling sederhana untuk menambahkannya ke situs WordPress.

## Pasang plugin yang diperbarui (ZIP)

Pendaftaran plugin telah diajukan ke direktori WordPress.org pada 23 Desember. Selama masih dalam peninjauan, gunakan ZIP yang diperbarui setelah dipublikasikan. Untuk gerbang persetujuan pengunjung yang sudah diperbaiki, tunggu versi **1.0.1 atau lebih baru** alih-alih memasang paket 1.0.0 asli:

1. Temukan rilis khusus WordPress di [halaman rilis](https://github.com/webbrain-one/webbrain/releases). Unduh `webbrain-ai-assistant-for-websites-1.0.1.zip` (atau versi plugin WordPress yang lebih baru) saat tersedia, dan verifikasi terhadap `SHA256SUMS` rilis tersebut. Jika versi yang diperbaiki belum terdaftar, tunggu hingga dirilis.
2. Di admin WordPress Anda, buka **Plugins → Add New Plugin → Upload Plugin**, unggah ZIP tersebut, lalu aktifkan.
3. Buka **Settings → WebBrain**, buat situs Anda di [sites.webbrain.one](https://sites.webbrain.one/dashboard), tempel Site ID Anda, tinjau pengungkapan pemrosesan terkelola (hosted-processing), centang kotak persetujuan, dan aktifkan.

Untuk penyiapan pertama, mode **Ask only** adalah titik awal yang disarankan — asisten menjawab pertanyaan tentang halaman Anda tanpa mengambil tindakan apa pun.

## Apa yang dilakukan plugin ini

- **Hanya opt-in eksplisit.** Tidak ada permintaan eksternal yang terjadi sebelum Anda mengonfigurasi plugin dan memberikan persetujuan di admin. Situs Anda tetap tenang hingga Anda menentukan sebaliknya.
- **Pemuat resmi.** Plugin ini memuat `https://sites.webbrain.one/embed.js` melalui API skrip WordPress (`data-site-id`, `defer`) — tidak ada tag skrip pihak ketiga yang diselipkan di belakang Anda.
- **Penargetan halaman.** Tampilkan asisten di semua halaman publik, hanya postingan, atau halaman tertentu. Secara bawaan plugin melewati `wp-admin`, login, pratinjau, konten privat dan yang dilindungi kata sandi, serta halaman checkout dan akun WooCommerce.
- **Ask Button dan shortcode.** Blok Gutenberg opsional **WebBrain Ask Button** dan shortcode `[webbrain_ask]` memungkinkan Anda menempatkan asisten tepat di tempat yang Anda inginkan. Keduanya tidak mengirimkan permintaan AI saat halaman dimuat.
- **Gerbang persetujuan.** Dengan gerbang persetujuan pengunjung opsional diaktifkan pada versi 1.0.1 atau lebih baru, gerbang lokal menunggu pilihan eksplisit pengunjung atau persetujuan afirmatif WordPress Consent API dalam mode opt-in sebelum memuat embed. Izin bawaan bukanlah persetujuan. Bersihkan cache halaman dan skrip setelah memperbarui; pencabutan persetujuan akan menghentikan asisten pada pemuatan halaman berikutnya.
- **Aman untuk Multisite.** Isolasi pengaturan per situs untuk WordPress Multisite, dan pembersihan pengaturan plugin secara tuntas saat dicopot.

## Catatan jujur

- Pendaftaran WordPress.org diajukan pada 23 Desember dan persetujuannya terpisah dari rilis GitHub. Gunakan ZIP yang diperbarui hanya setelah tersedia (langkah di atas).
- Asisten menggunakan **pemrosesan terkelola (hosted processing)**: pertanyaan pengunjung Anda diproses oleh layanan WebBrain. Itulah tepatnya alasan penyiapan mewajibkan Anda meninjau pengungkapan dan memberikan persetujuan eksplisit sebelum mengaktifkan apa pun.
- Versi 1.0.0 adalah rilis awal; 1.0.1 berisi gerbang persetujuan pengunjung opsional yang telah diperbaiki. Jika Anda memasang 1.0.0, perbarui saat ZIP baru tersedia. Jika ada yang bermasalah, silakan [buka issue](https://github.com/webbrain-one/webbrain/issues).

## Tautan

- Sumber: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Dokumentasi: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Kebijakan Privasi](https://www.webbrain.one/privacy) · [Ketentuan Layanan](https://www.webbrain.one/terms)

## Kesimpulan

WebBrain for Websites menghadirkan asisten AI ke situs WordPress, dengan opt-in administrator, gerbang persetujuan pengunjung opsional, dan isolasi pengaturan Multisite. Periksa halaman rilis untuk ZIP WordPress yang telah diperbaiki (1.0.1 atau lebih baru) sebelum memasang atau memperbarui.