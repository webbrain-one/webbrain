---
title: >
  Perbandingan Model Visi Kecil II: WebBrain, Gemma 4, dan Model Qwen 3.5 yang Lebih Besar Ikut Berpacu
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M bergabung ke benchmark visi browser 100 kasus kami bersama Qwen 3.5 2B dan 4B serta Gemma 4 E4B, dengan baseline Qwen dan LFM sebelumnya dipertahankan sebagai konteks.
excerpt: >
  Fine-tune 450M khusus browser mencapai pita strict-pass yang sama dengan Qwen 3.5 2B dan Gemma 4 E4B sambil tetap cukup kecil untuk WebGPU. Model ini akan menjadi model visi lokal default WebBrain.
titleTag: >
  Perbandingan Model Visi Kecil II: WebBrain vs Qwen 3.5 dan Gemma 4 - Blog WebBrain
ogTitle: >
  Perbandingan Model Visi Kecil II: WebBrain bergabung dengan Qwen dan Gemma
ogDescription: >
  WebBrain VL 2 450M mencatat 44 strict pass dalam benchmark browser 100 kasus, mendekati Qwen 3.5 2B dan Gemma 4 E4B dengan parameter jauh lebih sedikit.
twitterTitle: >
  WebBrain VL 2 450M bergabung ke pacuan model visi kecil
twitterDescription: >
  44/100 strict pass dalam suite visi browser WebBrain: mirip Qwen 3.5 2B dan Gemma 4 E4B dengan kira-kira seperempat sampai sepersembilan jumlah parameter.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Model 450M yang dilatih untuk satu pekerjaan sempit dapat bersaing dengan model visi serbaguna yang jauh lebih besar pada pekerjaan itu.** WebBrain VL 2 450M melewati 44 dari 100 kasus visi browser kami dalam konfigurasi ONNX/WebGPU yang diterapkan. Qwen 3.5 2B melewati 39 dan Gemma 4 E4B melewati 41. Skor rubrik rata-rata mereka tetap lebih tinggi, jadi ini bukan klaim bahwa 450M secara luas mengalahkan kedua model. Ini bukti bahwa fine-tuning khusus tugas dapat menggeser model yang benar-benar mungil ke pita observasi browser yang sama berguna.
---

## Tabel yang diperluas

[Perbandingan model visi kecil pertama](/blog/tiny-vision-models-qwen38-reference/) kami menetapkan baseline: model LFM2.5-VL siap pakai kompak tetapi lemah di bawah kontrak screenshot presisi WebBrain, sementara Qwen 3.5 0.8B ternyata luar biasa cakap untuk ukurannya.

Tindak lanjut ini menambahkan empat baris: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, dan **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Setiap model melihat 100 screenshot yang sama, prompt produksi enam bagian yang sama, dan rubrik deterministik yang sama.

![Hasil strict-pass untuk webbrain-vl-2, tiga ukuran Qwen 3.5, gemma4-e4b, dan lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Satu benchmark, satu prompt produksi, dan 100 screenshot browser yang dipegang. Strict pass memerlukan kontrak observasi enam bagian yang lengkap.*

| Model | Kelas parameter | Strict pass | Rubrik rata-rata | Error | Pembacaan |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | Model terkuat di tabel model kecil ini |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, deployed ONNX | **453M** | **44/100** | 76.2% | 0 | Efisiensi strict-pass terbaik; siap WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Cakupan parsial lebih baik, tiga full pass lebih sedikit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Pita observasi browser secara keseluruhan serupa |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Baseline sub-1B siap pakai yang kuat |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Bukti parsial lebih sering daripada jawaban lengkap |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | Titik awal siap pakai |

[Sumber benchmark lengkap, screenshot, fakta yang diharapkan, kode penskoran, dan berkas hasil yang di-commit ada di GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Kami sengaja mengecualikan LFM2.5-VL-3B dari perbandingan ini. Eksekusinya tidak mengikuti kontrak output enam bagian bernomor secara andal, jadi memasukkannya ke papan peringkat model ringkas sebagian besar akan mengukur kegagalan format alih-alih pemahaman visual yang berguna. Kami membahas hasil itu terpisah dalam cerita fine-tuning.

## Strict pass dan rubrik rata-rata mengukur hal berbeda

Strict pass adalah jawaban lengkap di bawah kontrak produksi WebBrain. Model harus mengembalikan enam bagian bernomor yang mencakup tujuan halaman, teks persis yang terlihat, input, sinyal status, penghalang, dan hal yang tidak diketahui. Model harus memulihkan fakta berbobot untuk kasus itu tanpa kontradiksi kritis atau tebakan percaya diri.

Skor rubrik rata-rata memberi kredit parsial. Sebuah model dapat membaca judul halaman, dua kontrol, dan pesan error dengan benar namun gagal kasusnya karena melewatkan modal yang memblokir seluruh viewport. Jawaban itu menyumbang ke skor rata-rata tetapi tidak ke jumlah strict-pass.

Ini sebabnya tiga baris tengah memerlukan bahasa yang hati-hati:

- WebBrain V2 punya **lebih banyak full pass** daripada Gemma E4B dan Qwen 2B.
- Gemma dan Qwen punya **skor rubrik rata-rata lebih tinggi**, artinya mereka memulihkan lebih banyak bukti yang diharapkan di seluruh 100 kasus.
- Kesimpulan yang adil adalah ketiganya menempati pita kinerja tugas yang serupa—bukan bahwa model 450M lebih baik secara universal.

## Apa yang diberikan fine-tuning

WebBrain V2 memakai fondasi LFM2.5-VL-450M dengan 452,847,616 parameter yang sama seperti baris dasar satu-pass. Hanya 4,128,768 parameter LoRA—sekitar 0.91% dari model—yang dapat dilatih. Checkpoint hasil merge tidak menjadi model miliaran parameter setelah pelatihan; ia tetap model 453M yang perilakunya diarahkan ulang ke screenshot browser dan kontrak respons WebBrain.

Paket yang diterapkan memakai embedding FP16 dan bobot vision encoder dengan decoder hasil merge symmetric-Q4. Paket browser lengkapnya sekitar **0.81 GB**. Sebagai gambaran, artefak lokal yang dipakai dalam perbandingan baru itu kira-kira 1.75 GB untuk Qwen 2B MLX 4-bit, 3.06 GB untuk Qwen 4B MLX 4-bit, dan 6.86 GB untuk Gemma E4B MLX 4-bit. Jumlah byte itu tidak sepenuhnya dapat dipertukarkan—WebBrain memakai ONNX sementara baris lain memakai MLX—tetapi menggambarkan perbedaan praktis unduhan dan penyimpanan.

Berdasarkan jumlah parameter nominal, WebBrain V2 punya **kira-kira seperempat parameter Qwen 2B** dan **sepersembilan dari Gemma E4B**. Itulah hasil efisiensi yang layak dirayakan.

![Sebaran kinerja-versus-parameter untuk webbrain-vl-2, Qwen 3.5, gemma4-e4b, dan lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Dengan parameter di sumbu X dan strict pass di sumbu Y, WebBrain V2 adalah pencilan efisiensi yang jelas di kiri atas. Label E4B pada Gemma menandakan kelas efektif 4B-nya.*

## Qwen 4B tetap memimpin tabel ini

Qwen 3.5 4B adalah baris terkuat di antara model yang dikumpulkan di sini: 55 strict pass dan skor rubrik rata-rata 83.4%. Keunggulannya bertahan pada kasus yang lebih sulit, dan ia lebih andal pada OCR multibahasa dibanding baris yang lebih kecil.

Jika deployment Anda dapat dengan nyaman menampungnya, Qwen 4B adalah pilihan serbaguna berkualitas lebih tinggi dalam kelompok ini. Hasil WebBrain menyasar kendala yang berbeda: berapa banyak visi khusus browser yang muat ke dalam sidecar lokal ramah ekstensi yang berjalan lewat WebGPU.

## Mengapa WebBrain V2 menjadi default

Biasanya WebBrain membaca browser lewat sumber terstruktur lebih dulu: teks halaman, status DOM, informasi aksesibilitas, URL, dan hasil tool. Visi dipanggil ketika piksel memuat informasi yang terlewatkan sumber-sumber itu—chart, konten canvas, status terpilih, overlay, label berkontras rendah, atau screenshot setelah perubahan status yang berarti.

Arsitektur itu memberi imbalan kepada spesialis ringkas. Model tidak perlu menggantikan planner atau memecahkan setiap masalah multimodal. Model perlu mengubah viewport browser menjadi bukti yang andal cukup sering untuk membuka jalan agen utama, sambil menjaga screenshot tetap lokal dan unduhannya wajar.

Untuk peran itu, V2 adalah peningkatan berarti atas fallback 450M mentah:

- 44 strict pass alih-alih satu dalam tabel deployed/siap pakai yang sebanding;
- tanpa biaya API atau token per gambar setelah unduhan;
- smoke pass Transformers.js/WebGPU yang nyata, bukan hanya inferensi ONNX sisi server;
- checkpoint bobot terbuka, dataset publik, artefak evaluasi, dan manifes rilis.

Karena itu kami **menjadikan WebBrain VL 2 450M model visi lokal default di WebBrain**, menggantikan perilaku LFM2.5-VL-450M siap pakai untuk slot fallback ini. Seperti selalu, agen harus mengonfirmasi klaim visual berdampak tinggi sebelum mengklik, mengirim, membayar, atau mengubah status akun.

## Kekuatan fine-tuning

WebBrain VL 2 450M adalah model visi mungil bobot terbuka yang berfokus pada tugas browser dan dapat dijalankan di WebGPU. Dalam uji ini ia berkinerja serupa dengan Qwen 3.5 2B dan Gemma 4 E4B sambil memakai jauh lebih sedikit parameter—kira-kira seperempat sampai sepersembilan.

Itu tidak mengecilkan setiap masalah visi menjadi 450M parameter. Itu menunjukkan bahwa kontrak produksi yang sempit, benchmark yang dipegang, data yang tertarget, dan fine-tuning yang disiplin dapat menggeser model kecil jauh lebih jauh daripada yang disarankan checkpoint mentahnya.

Kekuatan fine-tuning, sesungguhnya.

Tag: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
