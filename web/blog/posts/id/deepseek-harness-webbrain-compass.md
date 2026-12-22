---
title: >
  Rencana Compass Anda kini bisa menjalankan agen coding
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion dapat menyajikan langganan Compass ke program di komputer Anda, jadi rencana yang menjawab pertanyaan di browser kini juga menjadi model di balik DeepSeek Harness. Satu langganan, agen browser, dan agen coding.
excerpt: >
  Langganan Compass dulu berarti asisten di dalam browser. Kini ia juga berarti model untuk agen coding di mesin Anda — rencana yang sama, jatah mingguan yang sama, dua pekerjaan.
titleTag: >
  Rencana Compass Anda kini bisa menjalankan agen coding - Blog WebBrain
ogTitle: >
  Rencana Compass Anda kini bisa menjalankan agen coding
ogDescription: >
  Companion menyajikan Compass sebagai model yang kompatibel dengan OpenAI di 127.0.0.1, sehingga DeepSeek Harness bisa mengecoding dengan rencana yang sudah Anda bayar. Integrasi browser tetap jalan, dan kini tidak perlu membayar untuk berpikir.
twitterTitle: >
  Rencana Compass, agen coding termasuk
twitterDescription: >
  Jatah mingguan yang sama kini mencakup asisten browser Anda dan agen di mesin Anda. Ini yang berubah, dan yang tidak.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Selama ini langganan Compass berarti satu hal: asisten di dalam browser Anda. Companion yang baru mengubah itu. Pada rencana berbayar, kini ia bisa menyajikan Compass ke program di komputer Anda sebagai model biasa yang kompatibel dengan OpenAI, yang berarti rencana yang Anda bayar juga bisa menjadi model di balik agen coding. Jatah yang sama, rencana yang sama, pekerjaan kedua.
---

Itulah judul utamanya, dan layak dikatakan terang-terangan karena mengubah untuk apa langganan itu. Dulu Compass dibatasi tab: berguna saat Anda menjelajah, menganggur sisa hari. Menyajikannya di loopback menjadikannya model untuk apa pun yang Anda jalankan secara lokal — dan hal yang jelas untuk dijalankan lokal adalah agen coding.

## Yang sebenarnya berubah

WebBrain Companion selalu berupa aplikasi tray yang menaruh langganan Anda di alamat lokal. Sejak rilis ini ia bisa melakukan hal yang sama untuk Compass sendiri: buka panel pada rencana berbayar, nyalakan **Serve WebBrain Compass to apps on this computer**, dan `compass` serta `compass-max` muncul di `http://127.0.0.1:8327/v1` berdampingan dengan yang lain. Sakelarnya mati secara default, ia hanya mendengarkan loopback, akses jaringan harus tetap mati, dan layanan menolak rencana gratis untuk trafik ini, jadi ini fitur rencana berbayar bukan pengaturan yang bisa diaktifkan siapa saja.

Klien mana pun yang kompatibel dengan OpenAI di mesin bisa memakainya, bukan hanya harness ini: OpenCode, Goose, Kilo Code, Aider, dan Pi memakai base URL dan nama model yang sama, dan [panduan agen coding](/docs/coding-agents/) punya pengaturan persisnya untuk masing-masing. DeepSeek Harness adalah salah satunya, dan ia agen coding terlebih dahulu: ia merencanakan, menyunting file, menjalankan perintah dan test.

## Satu rencana, dua pekerjaan

| Pekerjaan | Siapa yang melakukan | Apa yang dibelanjakan |
| --- | --- | --- |
| Menjawab pertanyaan tentang halaman tempat Anda berada, membaca formulir, mengisinya | Ekstensi WebBrain, Compass | Jatah mingguan Anda |
| Menulis dan mengubah kode, menjalankan suite, membaca repo | DeepSeek Harness, rencana yang sama | Jatah mingguan yang sama |

Dulu, agen coding berarti tagihan kedua: kunci API, langganan terpisah, atau model lokal yang harus Anda ukur dan pasang. Kini rencana yang sudah mencakup browser Anda juga mencakup kerja coding sehari-hari, dan asisten browser tetap bekerja sementara Anda melakukannya. Bagi siapa pun yang ragu soal rencana berbayar, itulah argumennya: uang yang sama membeli dua permukaan, bukan satu.

DeepSeek Harness cocok jadi partner untuk ini karena ia kecil dan jujur tentang apa adanya. Semuanya di dalamnya adalah plugin, termasuk adapter model, jadi mengarahkannya ke endpoint lokal yang kompatibel dengan OpenAI adalah perubahan pengaturan, bukan fork. Dan log sesinya menyimpan setiap panggilan tool agar bisa diperiksa, yang penting ketika model berada di rencana bermeter.

## Jujur soal separuh coding

Dua hal benar sekaligus. Ia benar-benar berguna untuk sehari kerja berisi perubahan kecil: skrip, perbaikan bug dengan test, membaca repo yang asing, menyambung dua file, refactor yang bisa Anda jelaskan dalam satu paragraf. Ia bukan model coding frontier, dan tidak akan memikul perubahan multi-file besar seperti langganan coding khusus. Jika sebagian besar pekerjaan Anda mirip jenis kedua, tetap arahkan harness ke model yang lebih kuat dan pakai Compass untuk hal yang Compass kuasai.

Jatah juga dibagi, bukan digandakan. Compass berbayar dihitung per minggu, dan agen coding mengirim ulang konteksnya di setiap giliran, jadi sesi panjang membelanjakan kendi yang sama dengan tempat menjelajah Anda keluar. Perhatikan meter di panel; 402 milik ekstensi adalah layanan yang memberitahu minggu sudah habis, bukan tebakan lokal.

Penggunaan wajar masih berlaku, dan dirumuskan terhadap penggunaan otomatis bervolume sangat tinggi. Seseorang yang bekerja dengan agen seharian bukan sasarannya; sekumpulan agen adalah sasarannya.

## Separuh browser masih trik yang lebih enak

Menyajikan Compass sebagai model adalah hal baru. Integrasi yang lebih lama tetap yang orang remehkan: plugin kecil, `@webbrain/dsh-local`, mendaftarkan server MCP WebBrain sebagai set tool stdio lokal, sehingga harness yang sama bisa mengendalikan browser tempat Anda sudah masuk.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Pasangkan sekali di **Settings → Bridge → DeepSeek Harness** dengan kunci yang dicetak `npx -y @webbrain/mcp-server@0.1.2 pairing-key`, lalu minta harness memanggil `mcp__webbrain__webbrain_connection`. Muncul enam tool; tidak ada yang berupa klik mentah, karena gerbang izin ekstensi dan tombol stop tetap di dalam loop. WebBrain menjalankan kerja halaman dengan Compass, harness membaca hasilnya, dan kedua separuh berhenti membayar halaman yang sama dua kali.

## Lima kebiasaan yang meregangkan jatah

1. **Ekstrak sekali, bernalar di harness.** Minta `webbrain_extract` dengan schema, lalu bandingkan dan ringkas di harness. Menjalankan ulang lintasan browser untuk setiap tindak lanjut adalah kebiasaan mahal.
2. **Sebutkan tabnya.** Kirim `tab_id` agar sebuah lintasan tidak mencari, menebak, dan membaca ulang halaman yang salah.
3. **Jangan menunggu pada kerja panjang.** Mulai dengan `wait: false`, terus bekerja, poll `webbrain_status`.
4. **Berhenti lebih awal.** `webbrain_abort` lebih murah daripada lima klik bingung lagi.
5. **Jawab pertanyaannya sendiri.** Ketika sebuah lintasan mengembalikan `needs_user_input`, sampaikan dan balas dengan `webbrain_respond`; token termurah adalah kalimat manusia.

## Yang masih kasar

DeepSeek Harness adalah pratinjau pengembang dan mengatakannya dengan huruf kapital: rilis memecah kompatibilitas, dan dokumen keamanannya sendiri blak-blakan bahwa belum diaudit. Yang rusak setelah upgrade adalah pengkabelannya, bukan modelnya — pin plugin-nya, pertahankan kebijakan persetujuan pada `ask`, dan periksa ulang `webbrain_connection` sebelum memercayai kerja terjadwal.

Ekstensi juga memegang tepat satu soket bridge keluar: WebBrain Cloud di `17373`, MCP di `17374`, plugin LM Studio di `17375`. Arahkan ke harness dan dua lainnya diam sampai Anda kembali. Dan langganan Compass terikat ke id perangkat, jadi pasang ulang ekstensi atau pindah mesin dan Anda menyambung ulang rencana berbayar.

## Coba dalam sepuluh menit

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Lalu minta harness sesuatu yang butuh kedua separuh: "baca issue yang terbuka di repo saya, reproduksi yang soal tombol ekspor, dan tulis test yang gagal." Harness merencanakan dan mengecoding dengan Compass, WebBrain membaca halaman dengan rencana yang sama, dan tak ada separuh yang membayar tagihan kedua untuk melakukannya.

Pengaturan lengkap, opsi model, pagar pengaman, dan tabel pemecahan masalah ada di panduan: [DeepSeek Harness dengan WebBrain](/docs/deepseek-harness/).

Tag: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
