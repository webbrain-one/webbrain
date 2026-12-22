---
title: >
  Pelan Compass anda kini boleh menjalankan ejen pengodean
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion boleh menghidangkan langganan Compass kepada program pada komputer anda, jadi pelan yang menjawab soalan dalam pelayar anda kini juga menjadi model di sebalik DeepSeek Harness. Satu langganan, satu ejen pelayar dan satu ejen pengodean.
excerpt: >
  Langganan Compass bermaksud pembantu di dalam pelayar. Kini ia juga bermaksud model untuk ejen pengodean pada mesin anda — pelan yang sama, elaun mingguan yang sama, dua tugas.
titleTag: >
  Pelan Compass anda kini boleh menjalankan ejen pengodean - Blog WebBrain
ogTitle: >
  Pelan Compass anda kini boleh menjalankan ejen pengodean
ogDescription: >
  Companion menghidangkan Compass sebagai model serasi OpenAI pada 127.0.0.1, jadi DeepSeek Harness boleh mengode dengan pelan yang sudah anda bayar. Integrasi pelayar masih berfungsi, dan ia tidak lagi perlu membayar untuk proses berfikir itu.
twitterTitle: >
  Pelan Compass, ejen pengodean disertakan
twitterDescription: >
  Elaun mingguan yang sama kini merangkumi pembantu pelayar anda dan ejen pada mesin anda. Ini apa yang berubah, dan apa yang tidak.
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
  Selama ini langganan Compass bermaksud satu perkara: pembantu di dalam pelayar anda. Companion baharu mengubah itu. Pada pelan berbayar, ia kini boleh menghidangkan Compass kepada program pada komputer anda sebagai model serasi OpenAI yang biasa, yang bermaksud pelan yang anda bayar boleh juga menjadi model di sebalik ejen pengodean. Elaun yang sama, pelan yang sama, satu tugas kedua.
---

Itulah tajuk utamanya, dan ia wajar dinyatakan secara terus kerana ia mengubah tujuan langganan itu. Dulu Compass terikat pada tab: berguna semasa anda melayari web, terbiar pada baki hari. Menghidangkannya pada loopback menjadikannya model untuk apa sahaja yang anda jalankan secara setempat — dan perkara paling jelas untuk dijalankan secara setempat ialah ejen pengodean.

## Apa yang sebenarnya berubah

WebBrain Companion sentiasa menjadi aplikasi tray yang meletakkan langganan anda pada alamat setempat. Sejak keluaran ini, ia boleh melakukan perkara yang sama untuk Compass sendiri: buka panel pada pelan berbayar, hidupkan **Hidangkan WebBrain Compass kepada aplikasi pada komputer ini**, dan `compass` serta `compass-max` muncul di `http://127.0.0.1:8327/v1` bersebelahan dengan yang lain. Suis ini mati secara lalai, ia mendengar pada loopback sahaja, akses rangkaian mesti kekal mati, dan perkhidmatan ini menolak pelan percuma untuk trafik ini, jadi ia ciri pelan berbayar dan bukan tetapan yang sesiapa boleh hidupkan sesuka hati.

Sebarang klien serasi OpenAI pada mesin boleh menggunakannya, bukan hanya harness ini: OpenCode, Goose, Kilo Code, Aider dan Pi menerima URL asas dan nama model yang sama, dan [panduan ejen pengodean](/docs/coding-agents/) mempunyai tetapan tepat untuk setiap satunya. DeepSeek Harness ialah salah satunya, dan ia ejen pengodean terlebih dahulu: ia merancang, menyunting fail, menjalankan arahan dan ujian.

## Satu pelan, dua tugas

| Tugas | Siapa melakukannya | Apa yang dibelanjakan |
| --- | --- | --- |
| Menjawab soalan tentang halaman yang anda sedang lihat, membaca borang, mengisinya | Sambungan WebBrain, Compass | Elaun mingguan anda |
| Menulis dan mengubah kod, menjalankan suite, membaca repo | DeepSeek Harness, pelan yang sama | Elaun mingguan yang sama |

Dulu, ejen pengodean bermaksud bil kedua: kunci API, langganan berasingan, atau model setempat yang perlu anda saiz dan pasang. Kini pelan yang sudah merangkumi pelayar anda merangkumi juga kerja pengodean harian, dan pembantu pelayar terus berfungsi sementara anda melakukannya. Bagi sesiapa yang masih ragu-ragu tentang pelan berbayar, itulah hujahnya: wang yang sama membeli dua permukaan dan bukan satu.

DeepSeek Harness menjadi rakan yang baik untuk ini kerana ia kecil dan jujur tentang apa adanya. Segalanya di dalamnya ialah plugin, termasuk penyesuai model, jadi mengarahkannya ke endpoint setempat serasi OpenAI ialah perubahan tetapan, bukan fork. Dan log sesinya menjadikan setiap panggilan alat boleh diperiksa, yang penting ketika model berada pada pelan termeter.

## Jujur tentang separuh pengodean

Dua perkara benar serentak. Ia benar-benar berguna untuk hari kerja yang penuh perubahan kecil: skrip, pembetulan pepijat dengan ujian, membaca repositori yang tidak dikenali, menyambung dua fail, refactor yang boleh anda huraikan dalam satu perenggan. Ia bukan model pengodean frontier, dan ia tidak akan memikul perubahan besar berbilang fail seperti langganan pengodean khusus. Jika kebanyakan kerja anda menyerupai jenis kedua, kekalkan harness diarah ke model yang lebih kuat dan gunakan Compass untuk apa yang Compass mahir.

Elaun itu juga dikongsi, bukan digandakan. Compass berbayar dimeter setiap minggu, dan ejen pengodean menghantar semula konteksnya pada setiap giliran, jadi sesi panjang membelanjakan periuk yang sama dengan belanjawan pelayaran anda. Perhatikan meter dalam panel; kod 402 daripada sambungan itu ialah perkhidmatan yang memberitahu anda minggu sudah berakhir, bukan tekaan setempat.

Penggunaan adil masih terpakai, dan ia ditulis terhadap penggunaan automatik bervolume luar biasa tinggi. Seseorang yang bekerja dengan ejen sepanjang hari bukan sasaran; sekumpulan ejen pula akan menjadi sasaran.

## Separuh pelayar masih trik yang lebih cantik

Menghidangkan Compass sebagai model ialah perkara baharu. Integrasi lama pula masih satu yang orang pandang rendah: plugin kecil, `@webbrain/dsh-local`, mendaftarkan pelayan MCP WebBrain sebagai set alat stdio setempat, jadi harness yang sama boleh memacu pelayar yang sudah anda log masuk.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Gandingkan sekali dalam **Tetapan → Jambatan → DeepSeek Harness** dengan kunci yang dicetak oleh `npx -y @webbrain/mcp-server@0.1.2 pairing-key`, kemudian minta harness memanggil `mcp__webbrain__webbrain_connection`. Enam alat muncul; tiada satunya ialah klik mentah, kerana gerbang kebenaran sambungan dan butang henti kekal dalam gelung. WebBrain menjalankan kerja halaman dengan Compass, harness membaca hasilnya, dan kedua-dua separuh berhenti membayar dua kali untuk halaman yang sama.

## Lima tabiat yang meregangkan elaun

1. **Ekstrak sekali, berfikir dalam harness.** Minta `webbrain_extract` dengan skema, kemudian bandingkan dan ringkaskan dalam harness. Menjalankan semula laluan pelayar untuk setiap susulan ialah tabiat mahal.
2. **Namakan tab.** Luluskan `tab_id` supaya sesuatu larian tidak mencari, meneka, dan membaca semula halaman yang salah.
3. **Jangan menyekat pada kerja panjang.** Mulakan dengan `wait: false`, teruskan bekerja, soal `webbrain_status`.
4. **Berhenti awal.** `webbrain_abort` lebih murah daripada lima klik keliru lagi.
5. **Jawab soalan itu sendiri.** Apabila sesuatu larian mengembalikan `needs_user_input`, sampaikan dan balas dengan `webbrain_respond`; token paling murah ialah satu ayat manusia.

## Apa yang masih kasar

DeepSeek Harness ialah pratonton pembangun dan ia mengatakannya dengan huruf besar: keluaran memecahkan keserasian, dan dokumen keselamatannya sendiri tegas menyatakan bahawa ia belum diaudit. Pendawaian yang rosak selepas naik taraf, bukan model — pin plugin, kekalkan polisi kelulusan pada `ask`, dan periksa semula `webbrain_connection` sebelum anda mempercayai kerja berjadual.

Sambungan itu juga memegang tepat satu soket jambatan keluar: WebBrain Cloud pada `17373`, MCP pada `17374`, plugin LM Studio pada `17375`. Arahkannya ke harness dan dua lagi menjadi senyap sehingga anda bertukar kembali. Dan langganan Compass terikat pada id peranti, jadi pasang semula sambungan atau pindah mesin dan anda sedang menyambung semula pelan berbayar.

## Cuba dalam sepuluh minit

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Kemudian minta harness sesuatu yang memerlukan kedua-dua separuh: "baca isu terbuka dalam repo saya, hasilkan semula yang tentang butang eksport, dan tulis ujian yang gagal." Harness merancang dan mengode dengan Compass, WebBrain membaca halaman dengan pelan yang sama, dan tiada separuh membayar bil kedua untuk melakukannya.

Penetapan penuh, pilihan model, pagar keselamatan dan jadual penyelesaian masalah ada dalam panduan: [DeepSeek Harness dengan WebBrain](/docs/deepseek-harness/).

Tag: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
