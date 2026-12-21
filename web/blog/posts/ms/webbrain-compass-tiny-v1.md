---
title: >
  Memperkenalkan WebBrain Compass Tiny: laluan alat Compact saiz pinggir untuk WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 ialah pratonton persendirian model 2.6B yang dibina untuk gelung alat Compact WebBrain. Dalam suite laluan pertama kami, ia menyamai Qwen3.6-35B-A3B dari segi pematuhan nama alat dan mengalahkan model asas LFM2.5 setempat yang menjadi asasnya dengan lapan hasil laluan, pada saiz yang ditujukan untuk penerapan pinggir.
excerpt: >
  Model 2.6B tidak menggantikan model 35B untuk penaakulan umum. Tetapi dalam gelung laluan Compact WebBrain yang sempit dan berbentuk pengeluaran, Compass Tiny v1 mencapai pematuhan nama alat yang sama seperti Qwen3.6-35B-A3B dan mengalahkan model asas setempat yang sebanding dengannya dengan lapan hasil laluan.
titleTag: >
  Memperkenalkan WebBrain Compass Tiny v1 - Blog WebBrain
ogTitle: >
  WebBrain Compass Tiny v1: laluan alat pelayar Compact di pinggir
ogDescription: >
  Pandangan pertama kepada pratonton model Compact 2.6B WebBrain, penanda aras laluan alatnya, dan apa yang diperlukan untuk rilis bobot terbuka.
twitterTitle: >
  WebBrain Compass Tiny v1: model Compact saiz pinggir
twitterDescription: >
  Compass Tiny v1 menyamai model Qwen 35B dalam laluan nama alat Compact WebBrain. Lebih banyak ujian dan kerja v1.1/v2 akan datang.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compass Tiny v1 ialah model saiz pinggir pertama kami yang dibina untuk gelung alat pelayar Compact.** Kami tidak mendakwa bahawa 2.6B parameter menyamai model 35B dalam penaakulan umum. Apa yang ditunjukkan suite pertama ini lebih sempit: dasar laluan yang tertumpu dan berpijak boleh menjadikan model kecil berguna dalam agen pelayar sebenar. Compass menyamai Qwen3.6-35B-A3B dalam memilih nama alat yang dijangka, dan mengalahkan model asas LFM2.5-2.6B yang menjadi asasnya dengan lapan hasil laluan. Qwen3.8-27B kekal sebagai peneraju kualiti di mana sahaja kos dan jejaknya sesuai.
---

## Versi ringkas

Compass Tiny v1 pada hari ini ialah pratonton persendirian. Kami sedang menyediakan rilis bobot terbuka supaya ia boleh dimuat turun dan dijalankan secara setempat, sebaik pemeriksaan rilis, provenans, dan pembungkusan yang tinggal selesai. Sehingga kerja itu selesai, ia bukan muat turun awam, dan artikel ini bukan pengumuman rilis.

Model ini disetel untuk tiga tingkah laku Compact dalam WebBrain:

1. Jawab atau ajukan soalan penjelasan apabila itulah langkah seterusnya yang wajar.
2. Keluarkan panggilan alat Compact yang berpijak apabila konteks halaman menyokongnya.
3. Lepaskan diri atau esklasi apabila pelaksanaan langsung tidak wajar.

Itu lebih sempit daripada "jadi model yang lebih pintar secara universal," dan kesempitan itulah intinya. Agen pelayar mesti memilih aksinya yang seterusnya daripada set alat yang terkekang.

## Apa yang kami ukur

Kami menjalankan suite Compact Chrome semasa: 100 kes tindakan pertama dan 100 senario berkeadaan. Sebelas senario sengaja berada di luar skop Compact, jadi ia dikecualikan daripada penyebut kualiti senario. Itu meninggalkan 89 senario yang dinilai.

Jadual itu melaporkan dua isyarat berbeza. Tindakan rujukan tepat bermaksud alat dan hujah sepadan dengan tindakan kanonik seterusnya. Nama alat yang dijangka memberi kredit kepada model kerana mencapai alat yang betul walaupun hujah berbeza, yang mengukur laluan dan bukan tugas pelayar yang selesai.

Tindakan kanonik seterusnya ditulis oleh Sonnet. Ia berfungsi sebagai rujukan regresi, bukan sebagai oracle untuk setiap strategi pelayar langsung yang munasabah: model yang teliti mungkin memeriksa sesuatu sebelum mengkliknya secara langsung. Ingat hal itu apabila membaca lajur rujukan tepat.

| Model | Parameter | Panggilan berstruktur giliran pertama | Tindakan rujukan tepat (daripada 89) | Nama alat yang dijangka (daripada 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B asas (setempat) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Jadi Compass tidak mengalahkan model 35B pada rujukan ketat. Ia menyamainya pada laluan nama alat dalam suite Compact ini. Ia juga mencatat 30 hasil nama alat yang dijangka melebihi Qwen 9B dan lapan melebihi model asas LFM setempat. Bagi model yang direka untuk berjalan berhampiran pinggir produk, di mana saiz, VRAM, latensi, dan kebolehkawalan sama penting dengan keupayaan umum mentah, itu adalah posisi permulaan yang baik.

## Perbandingan model asas terkawal

Baris model asas ialah perbandingan yang paling kami pedulikan. Kami menghidap semakan asas `LiquidAI/LFM2.5-2.6B` yang dipatok secara setempat melalui versi vLLM, parser LFM2, tokenizer, kepersisan BF16, tetingkap konteks 32K, prompt Compact, alat, dan harness penanda aras yang sama yang kami gunakan untuk Compass.

Model asas menghasilkan 80 panggilan berstruktur giliran pertama, empat tindakan senario rujukan tepat, dan 34 hasil nama alat yang dijangka. Compass menghasilkan 81, empat, dan 42. Dalam pengukuran yang sengaja sempit ini, fine-tune meninggalkan bilangan rujukan tepat seperti sedia ada dan menambah lapan hasil laluan Compact yang dijangka.

Itu hasil yang terhad dan kami lebih suka melaporkannya sebegitu. Compass tidak membuat lompatan kecerdasan umum yang luas melebihi model asasnya. Latihan khusus WebBrain menggerakkan dasar laluan tindakan seterusnya ke arah yang kami mahu, tanpa menjadikan model itu lebih besar.

## Di mana model yang lebih besar masih menang

Qwen3.8-27B ialah model terbaik dalam perbandingan ini jika belanjawan dan jejak penerapannya boleh diterima. Ia mempunyai skor rujukan tepat tertinggi, mengeluarkan panggilan alat pada giliran pertama hampir setiap kali, dan menyelesaikan senario dengan pantas dalam larian ini.

Compass tidak diposisikan sebagai pengganti kelas itu. Dakwaannya lebih kecil: pakar 2.6B sudah boleh mengendalikan keputusan WebBrain Compact yang berlingkup baik, jadi setiap langkah pelayar berisiko rendah tidak lagi perlu melalui perancang yang jauh lebih besar.

Qwen3.6-35B-A3B juga titik rujukan penting, dan seri Compass dengannya pada nama alat yang dijangka tidak boleh dibaca berlebihan sebagai kecerdasan umum yang setara. Ia bukti kepakaran tugas. Ia tidak berkata apa-apa tentang penaakulan luas, pengodean, pengetahuan, keluasan pelbagai bahasa, atau kebolehpercayaan pelayar jangka panjang.

## Apa yang berlaku seterusnya

Penilaian baru bermula. Kami menambah lebih banyak permukaan pelayar, trajektori lebih panjang, pemulihan hasil alat, tingkah laku eskalasi terkalibrasi, dan kes pelbagai bahasa yang lebih luas.

Peta jalan kerja mempunyai Compass v1.1 dan akhirnya v2, dengan lebih banyak data, penilaian lebih tersasar, dan artifak rilis yang lebih jelas. Jika kerja itu menjadi kenyataan, pratonton persendirian ini menjadi pilihan bobot terbuka untuk pasukan yang mahukan tingkah laku Compact asli WebBrain tanpa melalukan setiap tindakan melalui model awan besar.

## Nota kebolehulangan

Setiap model dalam jadual dijalankan terhadap harness Compact Chrome yang sama dan skema alat berstruktur yang sama. Pelari menangkap respons seterusnya dan tidak melaksanakan tindakan pelayar, jadi angka ini ialah metrik laluan dan bukan kadar kejayaan hujung ke hujung. Laluan penyedia, tingkah laku pensampelan, dan semakan model semuanya berubah mengikut masa, jadi baca ini sebagai snapshots penanda aras bertarikh dan bukan papan pendahulu tetap.

Tag: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
