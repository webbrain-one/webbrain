---
title: >
  Mengenalkan WebBrain Compass Tiny: penghalaan alat Compact bersaiz edge untuk WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 ialah pratonton persendirian bagi model 2.6B yang dibina untuk gelung alat Compact WebBrain. Dalam suite penghalaan pertama kami, ia menyamai Qwen3.6-35B-A3B dari segi pematuhan nama alat dan mengalahkan model asas LFM2.5 setempat yang menjadi asalnya dengan lapan hasil penghalaan, pada saiz yang dimaksudkan untuk penggunaan edge.
excerpt: >
  Model 2.6B tidak menggantikan model 35B dalam penalaran umum. Tetapi dalam gelung penghalaan Compact WebBrain yang sempit dan berbentuk produksi, Compass Tiny v1 mencapai pematuhan nama alat yang sama seperti Qwen3.6-35B-A3B dan mengalahkan model asas setempat yang sebanding dengan lapan hasil penghalaan.
titleTag: >
  Mengenalkan WebBrain Compass Tiny v1 - Blog WebBrain
ogTitle: >
  WebBrain Compass Tiny v1: penghalaan alat pelayar Compact di edge
ogDescription: >
  Pandangan pertama pada pratonton model Compact 2.6B WebBrain, penanda aras penghalaan alatnya, dan apa yang diperlukan untuk rilis open-weights.
twitterTitle: >
  WebBrain Compass Tiny v1: model Compact bersaiz edge
twitterDescription: >
  Compass Tiny v1 menyamai model Qwen 35B dalam penghalaan nama alat WebBrain Compact. Lebih banyak ujian dan kerja v1.1/v2 akan datang.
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
  **WebBrain Compass Tiny v1 ialah model bersaiz edge pertama kami yang dibina untuk gelung alat pelayar Compact.** Kami tidak mendakwa bahawa 2.6B parameter menyamai model 35B dalam penalaran umum. Yang ditunjukkan oleh suite pertama ini lebih sempit: dasar penghalaan yang tertumpu dan berpijak boleh menjadikan model kecil berguna dalam agen pelayar sebenar. Compass menyamai Qwen3.6-35B-A3B dalam memilih nama alat yang diharapkan, dan mengalahkan model asas LFM2.5-2.6B yang menjadi asalnya dengan lapan hasil penghalaan. Qwen3.8-27B kekal sebagai peneraju kualiti di mana kos dan jejaknya sesuai.
---

## Versi ringkas

Compass Tiny v1 pada hari ini ialah pratonton persendirian. Kami sedang menyediakan rilis open-weights supaya ia boleh dimuat turun dan dijalankan secara setempat, sebaik sahaja pemeriksaan rilis, provenance dan pembungkusan yang tinggal selesai. Selagi kerja itu belum selesai, ia bukan muat turun awam, dan artikel ini bukan pengumuman rilis.

Model ini dijajarkan untuk tiga tingkah laku Compact dalam WebBrain:

1. Jawab atau ajukan soalan penjelasan apabila itulah langkah seterusnya yang wajar.
2. Keluarkan panggilan alat Compact yang berpijak apabila konteks halaman menyokongnya.
3. Berhenti atau eskalasi apabila pelaksanaan langsung tidak wajar.

Itu lebih sempit daripada "menjadi model yang lebih pintar secara sejagat", dan kesempitan itulah intinya. Agen pelayar perlu memilih tindakan seterusnya daripada set alat yang terkekang.

## Apa yang kami ukur

Kami menjalankan suite Compact Chrome semasa: 100 kes tindakan pertama dan 100 senario berkeadaan. Sebelas senario memang di luar skop Compact, jadi ia dikecualikan daripada penyebut kualiti senario. Itu meninggalkan 89 senario yang dinilai.

Jadual ini melaporkan dua isyarat yang berbeza. Tindakan rujukan tepat bermaksud alat dan hujahnya sepadan dengan tindakan kanonik seterusnya. Nama alat yang diharapkan memberi kredit kepada model kerana mencapai alat yang betul walaupun hujahnya berbeza, yang mengukur penghalaan dan bukan tugas pelayar yang diselesaikan.

Tindakan kanonik seterusnya ditulis oleh Sonnet. Ia berfungsi sebagai rujukan regresi, bukan sebagai oracle bagi setiap strategi pelayar langsung yang munasabah: model yang teliti mungkin memeriksa sesuatu sebelum mengkliknya secara langsung. Ingat hal itu ketika membaca lajur rujukan-tepat.

| Model | Parameter | Panggilan berstruktur giliran pertama | Tindakan rujukan tepat (daripada 89) | Nama alat yang diharapkan (daripada 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| Model asas LFM2.5-2.6B (setempat) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Jadi Compass tidak mengalahkan model 35B pada rujukan yang ketat. Ia menyamainya dalam penghalaan nama alat dalam suite Compact ini. Ia juga mencatat 30 hasil nama alat yang diharapkan lebih tinggi daripada Qwen 9B dan lapan lebih tinggi daripada model asas LFM setempat. Bagi model yang dimaksudkan untuk berjalan berhampiran edge produk, di mana saiz, VRAM, latensi dan kebolehkawalan sama penting dengan keupayaan umum mentah, itu ialah kedudukan permulaan yang baik.

## Perbandingan model asas terkawal

Baris model asas ialah perbandingan yang paling kami pedulikan. Kami menghidangkan semakan asas `LiquidAI/LFM2.5-2.6B` yang dipaku secara setempat melalui versi vLLM, parser LFM2, tokenizer, ketepatan BF16, tetingkap konteks 32K, prompt Compact, alat, dan harness penanda aras yang sama yang kami gunakan untuk Compass.

Model asas menghasilkan 80 panggilan berstruktur giliran pertama, empat tindakan senario rujukan tepat, dan 34 hasil nama alat yang diharapkan. Compass menghasilkan 81, empat, dan 42. Dalam pengukuran yang sengaja sempit ini, fine-tune meninggalkan bilangan rujukan tepat di tempatnya dan menambah lapan hasil penghalaan Compact yang diharapkan.

Itu hasil bersempadan dan kami lebih suka melaporkannya sebegitu. Compass tidak membuat lompatan kecerdasan umum yang luas melebihi model asasnya. Latihan khusus WebBrain menggerakkan dasar penghalaan tindakan seterusnya ke arah yang kami mahukan, tanpa menjadikan model itu lebih besar.

## Di mana model lebih besar masih menang

Qwen3.8-27B ialah model terbaik dalam perbandingan ini jika belanjawan dan jejak deployment-nya boleh diterima. Ia mempunyai skor rujukan tepat tertinggi, mengeluarkan panggilan alat giliran pertama hampir setiap kali, dan menyelesaikan senario dengan cepat dalam larian ini.

Compass tidak diposisikan sebagai pengganti bagi kelas itu. Tuntutannya lebih kecil: pakar 2.6B sudah boleh mengendalikan keputusan WebBrain Compact yang berlingkup baik, jadi setiap langkah pelayar berisiko rendah tidak lagi perlu melalui perancang yang jauh lebih besar.

Qwen3.6-35B-A3B juga titik rujukan yang penting, dan seri dengan Compass pada nama alat yang diharapkan tidak boleh dibaca berlebihan sebagai kecerdasan umum yang setara. Ia bukti kepakaran tugas. Ia tidak berkata apa-apa tentang penalaran luas, pengodean, pengetahuan, keluasan pelbagai bahasa, atau kebolehpercayaan pelayar jangka panjang.

## Apa yang berlaku seterusnya

Penilaian ini baru bermula. Kami menambah lebih banyak permukaan pelayar, trajektori yang lebih panjang, pemulihan hasil alat, tingkah laku eskalasi tervalibrasi, dan kes pelbagai bahasa yang lebih luas.

Peta jalan kerja mempunyai Compass v1.1 dan akhirnya v2, dengan lebih banyak data, penilaian yang lebih bersasaran, dan artifak rilis yang lebih jelas. Jika kerja itu menjadi kenyataan, pratonton persendirian ini menjadi pilihan open-weights untuk pasukan yang mahukan tingkah laku Compact asli WebBrain tanpa menghala setiap tindakan melalui model awan yang besar.

## Nota kebolehulangan

Setiap model dalam jadual dijalankan terhadap harness Compact Chrome yang sama dan skema alat berstruktur yang sama. Pelari menangkap respons seterusnya dan tidak melaksanakan tindakan pelayar, jadi angka ini ialah metrik penghalaan dan bukan kadar kejayaan hujung-ke-hujung. Laluan penyedia, tingkah laku sampling, dan semakan model semuanya berubah mengikut masa, jadi baca ini sebagai snap penanda aras bertarikh dan bukan papan pendahulu kekal.

Tag: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
