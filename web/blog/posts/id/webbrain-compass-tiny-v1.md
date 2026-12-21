---
title: >
  Memperkenalkan WebBrain Compass Tiny: routing tool Compact seukuran edge untuk WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 adalah pratinjau privat dari model 2.6B yang dibangun untuk loop tool Compact WebBrain. Dalam suite routing pertama kami, model ini menyamai Qwen3.6-35B-A3B dalam kecocokan nama tool dan mengalahkan model basis LFM2.5 lokal yang menjadi titik latihannya dengan delapan hasil routing, pada ukuran yang ditujukan untuk deployment edge.
excerpt: >
  Model 2.6B tidak menggantikan model 35B untuk penalaran umum. Namun di dalam loop routing Compact WebBrain yang sempit dan berbentuk produksi, Compass Tiny v1 mencapai kecocokan nama tool yang sama dengan Qwen3.6-35B-A3B dan mengalahkan model basis lokal yang setara dengannya dengan delapan hasil routing.
titleTag: >
  Memperkenalkan WebBrain Compass Tiny v1 - Blog WebBrain
ogTitle: >
  WebBrain Compass Tiny v1: routing tool browser Compact di edge
ogDescription: >
  Pandangan pertama ke pratinjau model Compact 2.6B WebBrain, benchmark routing tool-nya, dan syarat sebuah rilis open-weights.
twitterTitle: >
  WebBrain Compass Tiny v1: model Compact seukuran edge
twitterDescription: >
  Compass Tiny v1 menyamai model Qwen 35B pada routing nama tool Compact WebBrain. Lebih banyak pengujian dan pekerjaan v1.1/v2 akan segera datang.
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
  **WebBrain Compass Tiny v1 adalah model seukuran edge pertama kami yang dibangun untuk loop tool browser Compact.** Kami tidak mengklaim bahwa 2.6B parameter menyamai model 35B dalam penalaran umum. Yang ditunjukkan suite pertama ini lebih sempit: kebijakan routing yang terfokus dan berpijak dapat membuat model kecil berguna di dalam agen browser sungguhan. Compass menyamai Qwen3.6-35B-A3B dalam memilih nama tool yang diharapkan, dan mengalahkan model basis LFM2.5-2.6B tempat ia dilatih dengan delapan hasil routing. Qwen3.8-27B tetap menjadi pemimpin kualitas di mana pun biaya dan jejaknya cocok.
---

## Versi singkat

Compass Tiny v1 saat ini merupakan pratinjau privat. Kami sedang mempersiapkan rilis open-weights agar model ini dapat diunduh dan dijalankan secara lokal, setelah pemeriksaan rilis, asal-usul, dan pengemasan yang tersisa selesai. Sampai pekerjaan itu tuntas, ini bukan unduhan publik, dan artikel ini bukan pengumuman rilis.

Model ini disetel untuk tiga perilaku Compact di WebBrain:

1. Menjawab atau mengajukan pertanyaan klarifikasi ketika langkah berikutnya yang dibenarkan adalah demikian.
2. Mengeluarkan panggilan tool Compact yang berpijak ketika konteks halaman mendukungnya.
3. Menahan diri atau melakukan eskalasi ketika eksekusi langsung tidak dibenarkan.

Itu lebih sempit daripada "jadi model yang lebih cerdas secara universal," dan kesempitan itulah intinya. Agen browser harus memilih aksi berikutnya dari sekumpulan tool yang terbatas.

## Apa yang kami ukur

Kami menjalankan suite Compact Chrome saat ini: 100 kasus aksi pertama dan 100 skenario berstatus. Sebelas skenario sengaja berada di luar cakupan Compact, sehingga dikeluarkan dari denominasi kualitas skenario. Sisanya 89 skenario yang dinilai.

Tabel itu melaporkan dua sinyal yang berbeda. Aksi referensi tepat berarti tool dan argumennya cocok dengan aksi kanonis berikutnya. Nama tool yang diharapkan memberi kredit kepada model karena mengarah ke tool yang tepat bahkan ketika argumennya berbeda, yang mengukur routing alih-alih tugas browser yang selesai.

Aksi kanonis berikutnya ditulis oleh Sonnet. Aksi ini berfungsi sebagai referensi regresi, bukan sebagai oracle untuk setiap strategi browser langsung yang wajar: model yang cermat mungkin memeriksa sesuatu sebelum mengkliknya secara langsung. Ingat hal itu ketika membaca kolom referensi tepat.

| Model | Parameter | Panggilan terstruktur di giliran pertama | Aksi referensi tepat (dari 89) | Nama tool yang diharapkan (dari 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B basis (lokal) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Jadi Compass tidak mengalahkan model 35B pada referensi yang ketat. Compass menyamainya pada routing nama tool dalam suite Compact ini. Compass juga mencatat 30 hasil nama tool yang diharapkan di atas Qwen 9B dan delapan di atas model basis LFM lokal. Untuk model yang dirancang untuk berjalan di dekat tepi produk, tempat ukuran, VRAM, latensi, dan kendali sama pentingnya dengan kapabilitas umum mentah, itu adalah posisi awal yang baik.

## Perbandingan model basis yang terkontrol

Baris model basis adalah perbandingan yang paling kami pedulikan. Kami menyajikan revisi basis `LiquidAI/LFM2.5-2.6B` yang dipatok secara lokal melalui versi vLLM, parser LFM2, tokenizer, presisi BF16, jendela konteks 32K, prompt Compact, tool, dan harness benchmark yang sama yang kami gunakan untuk Compass.

Model basis menghasilkan 80 panggilan terstruktur di giliran pertama, empat aksi skenario referensi tepat, dan 34 hasil nama tool yang diharapkan. Compass menghasilkan 81, empat, dan 42. Dalam pengukuran yang sengaja sempit ini, fine-tune meninggalkan jumlah referensi tepat seperti sebelumnya dan menambahkan delapan hasil routing Compact yang diharapkan.

Itu adalah hasil yang terbatas dan kami lebih memilih melaporkannya apa adanya. Compass tidak melakukan lompatan kecerdasan umum yang luas di atas model basisnya. Pelatihan khusus WebBrain menggeser kebijakan routing aksi berikutnya ke arah yang kami inginkan, tanpa membuat modelnya lebih besar.

## Di mana model yang lebih besar tetap menang

Qwen3.8-27B adalah model terbaik dalam perbandingan ini jika anggaran dan jejak deployment-nya dapat diterima. Model ini memiliki skor referensi tepat tertinggi, mengeluarkan panggilan tool di giliran pertama hampir setiap kali, dan menyelesaikan skenario dengan cepat dalam run ini.

Compass tidak diposisikan sebagai pengganti kelas itu. Klaimnya lebih kecil: spesialis 2.6B sudah dapat menangani keputusan WebBrain Compact yang terdefinisi dengan baik, sehingga setiap langkah browser berisiko rendah tidak lagi harus melewati planner yang jauh lebih besar.

Qwen3.6-35B-A3B juga merupakan titik referensi penting, dan hasilnya yang seri dengan Compass pada nama tool yang diharapkan tidak boleh dibaca berlebihan sebagai kecerdasan umum yang setara. Itu adalah bukti spesialisasi tugas. Itu tidak mengatakan apa pun tentang penalaran luas, coding, pengetahuan, keluasan multibahasa, atau keandalan browser jangka panjang.

## Apa yang terjadi selanjutnya

Evaluasi ini baru saja dimulai. Kami menambahkan lebih banyak permukaan browser, trajektori yang lebih panjang, pemulihan hasil tool, perilaku eskalasi yang terkalibrasi, dan kasus multibahasa yang lebih luas.

Peta jalan kerja memuat Compass v1.1 dan akhirnya v2, dengan lebih banyak data, evaluasi yang lebih terarah, dan artefak rilis yang lebih jelas. Jika pekerjaan itu berhasil, pratinjau privat ini menjadi opsi open-weights untuk tim yang menginginkan perilaku Compact native WebBrain tanpa merutekan setiap aksi melalui model cloud besar.

## Catatan reproduktibilitas

Setiap model di tabel dijalankan terhadap harness Compact Chrome yang sama dan skema tool terstruktur yang sama. Runner menangkap respons berikutnya dan tidak mengeksekusi aksi browser, sehingga angka-angka ini adalah metrik routing alih-alih tingkat keberhasilan ujung ke ujung. Rute penyedia, perilaku sampling, dan revisi model semuanya berubah seiring waktu, jadi baca ini sebagai snapshot benchmark bertanggal alih-alih papan peringkat tetap.

Tag: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
