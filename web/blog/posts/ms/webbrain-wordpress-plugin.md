---
title: >
  WebBrain for Websites: pemalam WordPress kini dilancarkan
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites membawa pembantu AI ke laman WordPress anda. Lihat keluaran dan arahan pemasangan, termasuk kawalan persetujuan pelawat.
excerpt: >
  Pembantu AI untuk laman WordPress anda kini dilancarkan. Lihat cara memasang ZIP pemalam yang dikemas kini dan mengkonfigurasi get persetujuan pelawat pilihan.
titleTag: >
  WebBrain for Websites: pemalam WordPress kini dilancarkan - Blog WebBrain
ogTitle: >
  WebBrain for Websites: pemalam WordPress kini dilancarkan
ogDescription: >
  WebBrain for Websites meletakkan pembantu AI pada laman WordPress anda. Lihat keluaran dan arahan pemasangan.
twitterTitle: >
  WebBrain for Websites: pemalam WordPress kini dilancarkan
twitterDescription: >
  Pembantu AI untuk laman WordPress anda kini dilancarkan. Lihat arahan pemasangan pemalam yang dikemas kini.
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
  **WebBrain for Websites — pembantu AI yang berjalan di laman web anda sendiri — kini tersedia sebagai pemalam WordPress.** Pemalam asal dilancarkan pada 23 Disember. Lihat arahan pemasangan manual yang dikemas kini di bawah sementara penyenaraian WordPress.org sedang disemak.
---

Pertama sekali, penjelasan tentang apa ini. Ini **bukan** sambungan pelayar. WebBrain for Websites ialah produk yang meletakkan pembantu AI pada laman *anda*: pelawat anda bertanya kepadanya tentang halaman anda, dan ia menjawab daripada kandungan anda. Pemalam WordPress ialah cara paling ringkas untuk menambahkannya pada laman WordPress.

## Pasang pemalam yang dikemas kini (fail ZIP)

Penyenaraian pemalam telah dihantar ke direktori WordPress.org pada 23 Disember. Sementara ia dalam semakan, gunakan ZIP yang dikemas kini sebaik sahaja diterbitkan. Untuk get persetujuan pelawat yang telah dibetulkan, tunggu **1.0.1 atau lebih baharu** daripada memasang pakej asal 1.0.0:

1. Cari keluaran khusus WordPress pada [halaman keluaran](https://github.com/webbrain-one/webbrain/releases). Muat turun `webbrain-ai-assistant-for-websites-1.0.1.zip` (atau versi pemalam WordPress yang lebih baharu) apabila tersedia, dan sahkannya terhadap `SHA256SUMS` keluaran tersebut. Jika versi yang dibetulkan belum disenaraikan lagi, tunggu keluarannya.
2. Dalam pentadbir WordPress anda, pergi ke **Plugins → Add New Plugin → Upload Plugin**, muat naik ZIP tersebut, dan aktifkannya.
3. Buka **Settings → WebBrain**, cipta laman anda di [sites.webbrain.one](https://sites.webbrain.one/dashboard), tampal Site ID anda, semak pendedahan pemprosesan terhos, tandakan kotak persetujuan, dan aktifkan.

Untuk persediaan pertama, mod **Ask only** ialah titik permulaan yang disyorkan — pembantu menjawab soalan tentang halaman anda tanpa mengambil sebarang tindakan.

## Apa yang dilakukan oleh pemalam

- **Pilih masuk eksplisit sahaja.** Tiada permintaan luaran berlaku sebelum anda mengkonfigurasi pemalam dan memberikan persetujuan dalam pentadbir. Laman anda kekal senyap sehingga anda menyatakan sebaliknya.
- **Pemuat rasmi.** Ia memuatkan `https://sites.webbrain.one/embed.js` melalui API skrip WordPress (`data-site-id`, `defer`) — tiada tag skrip pihak ketiga diselitkan tanpa pengetahuan anda.
- **Penyasaran halaman.** Paparkan pembantu pada semua halaman awam, catatan sahaja, atau halaman terpilih. Ia melangkau `wp-admin`, log masuk, pratonton, kandungan peribadi dan dilindungi kata laluan, serta halaman daftar keluar dan akaun WooCommerce secara lalai.
- **Ask Button dan kod pendek.** Blok Gutenberg **WebBrain Ask Button** pilihan dan kod pendek `[webbrain_ask]` membolehkan anda meletakkan pembantu tepat di tempat yang anda mahu. Kedua-duanya tidak mencetuskan permintaan AI semasa pemuatan halaman.
- **Get persetujuan.** Dengan get persetujuan pelawat pilihan didayakan dalam 1.0.1 atau lebih baharu, get setempat menunggu pilihan pelawat yang eksplisit atau persetujuan afirmatif WordPress Consent API dalam mod pilih masuk sebelum memuatkan benaman. Kebenaran lalai bukan persetujuan. Kosongkan cache halaman dan skrip selepas mengemas kini; penarikan balik menghentikan pembantu pada pemuatan halaman seterusnya.
- **Selamat berbilang laman.** Pengasingan tetapan mengikut laman untuk WordPress Multisite, dan pembuangan bersih tetapan pemalam semasa menyahpasang.

## Kaveat yang jujur

- Penyenaraian WordPress.org telah dihantar pada 23 Disember dan kelulusannya berasingan daripada keluaran GitHub. Gunakan ZIP yang dikemas kini hanya apabila ia tersedia (langkah di atas).
- Pembantu menggunakan **pemprosesan terhos**: soalan pelawat anda diproses oleh perkhidmatan WebBrain. Itulah sebabnya persediaan meminta anda menyemak pendedahan dan memberikan persetujuan eksplisit sebelum mengaktifkan apa-apa.
- Versi 1.0.0 ialah keluaran asal; 1.0.1 mengandungi get persetujuan pelawat pilihan yang dibetulkan. Jika anda telah memasang 1.0.0, kemas kini apabila ZIP baharu tersedia. Jika sesuatu rosak, sila [buka isu](https://github.com/webbrain-one/webbrain/issues).

## Pautan

- Sumber: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Dokumentasi: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Dasar Privasi](https://www.webbrain.one/privacy) · [Syarat Perkhidmatan](https://www.webbrain.one/terms)

## Kesimpulan

WebBrain for Websites membawa pembantu AI ke laman WordPress, dengan pilih masuk pentadbir, penggetan persetujuan pelawat pilihan, dan pengasingan tetapan Multisite. Semak halaman keluaran untuk ZIP WordPress yang dibetulkan (1.0.1 atau lebih baharu) sebelum memasang atau mengemas kini.
