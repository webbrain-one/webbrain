---
title: >
  Perbandingan Model Visi Kecil II: WebBrain, Gemma 4, dan Model Qwen 3.5 Lebih Besar Turut Berpersaingan
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M menyertai penandaan aras visi pelayar 100 kes kami bersama Qwen 3.5 2B dan 4B serta Gemma 4 E4B, dengan asalan Qwen dan LFM terdahulu dikekalkan untuk konteks.
excerpt: >
  Fine-tune khusus pelayar bersaiz 450M mencapai jalur lulus ketat yang sama seperti Qwen 3.5 2B dan Gemma 4 E4B sambil kekal cukup kecil untuk WebGPU. Ia akan menjadi model visi lokal lalai WebBrain.
titleTag: >
  Perbandingan Model Visi Kecil II: WebBrain lwn Qwen 3.5 dan Gemma 4 - Blog WebBrain
ogTitle: >
  Perbandingan Model Visi Kecil II: WebBrain menyertai Qwen dan Gemma
ogDescription: >
  WebBrain VL 2 450M mencapai 44 lulus ketat dalam penandaan aras pelayar 100 kes, hampir setanding Qwen 3.5 2B dan Gemma 4 E4B dengan parameter yang jauh lebih sedikit.
twitterTitle: >
  WebBrain VL 2 450M menyertai perlumbaan visi kecil
twitterDescription: >
  44/100 lulus ketat dalam suite visi pelayar WebBrain: setara dengan Qwen 3.5 2B dan Gemma 4 E4B dengan kira-kira satu perempat hingga satu persembilan bilangan parameter.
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
  **Model 450M yang dilatih untuk satu tugas sempit boleh bersaing dengan model visi serbaguna yang jauh lebih besar dalam tugas itu.** WebBrain VL 2 450M lulus 44 daripada 100 kes visi pelayar kami dalam konfigurasi ONNX/WebGPU yang digunakan. Qwen 3.5 2B lulus 39 dan Gemma 4 E4B lulus 41. Skor rubrik min mereka kekal lebih tinggi, jadi ini bukan dakwaan bahawa 450M mengatasi kedua-dua model secara umum. Ia bukti bahawa fine-tuning khusus tugas boleh membawa model yang benar-benar kecil ke jalur pemerhatian pelayar berguna yang sama.
---

## Jadual yang diperluas

[Perbandingan visi kecil pertama](/blog/tiny-vision-models-qwen38-reference/) kami menetapkan asalan: model LFM2.5-VL siap pakai adalah kompak tetapi lemah di bawah kontrak tangkapan skrin tepat WebBrain, manakala Qwen 3.5 0.8B secara tidak dijangka mampu untuk saiznya.

Susulan ini menambah empat baris: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, dan **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Setiap model melihat 100 tangkapan skrin yang sama, prompt produksi enam bahagian yang sama, dan rubrik deterministik yang sama.

![Keputusan lulus ketat untuk webbrain-vl-2, tiga saiz Qwen 3.5, gemma4-e4b, dan lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Satu penandaan aras, satu prompt produksi, dan 100 tangkapan skrin pelayar terpegang. Lulus ketat memerlukan kontrak pemerhatian enam bahagian yang lengkap.*

| Model | Kelas parameter | Lulus ketat | Rubrik min | Ralat | Bacaan |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | Model terkuat dalam jadual model kecil ini |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, ONNX digunakan | **453M** | **44/100** | 76.2% | 0 | Kecekapan lulus ketat terbaik; sedia WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Liputan separa lebih baik, tiga lulus penuh lebih sedikit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Jalur pemerhatian pelayar keseluruhan yang serupa |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Asalan sub-1B siap pakai yang kukuh |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Bukti separa lebih kerap daripada jawapan lengkap |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | Titik mula siap pakai |

Sumber penuh [penandaan aras, tangkapan skrin, fakta dijangka, kod pemarkahan, dan fail hasil yang dihantar berada di GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Kami dengan sengaja mengecualikan LFM2.5-VL-3B daripada perbandingan ini. Larinya tidak mematuhi kontrak output enam bahagian bernombor secara boleh dipercayai, jadi memasukkannya dalam papan pendahulu model kompak sebahagian besarnya akan mengukur kegagalan format dan bukan pemahaman visual yang berguna. Kami membincangkan hasil itu secara berasingan dalam cerita fine-tuning.

## Lulus ketat dan rubrik min mengukur perkara berbeza

Satu lulus ketat ialah jawapan lengkap di bawah kontrak produksi WebBrain. Model mesti mengembalikan enam bahagian bernombor yang merangkumi tujuan halaman, teks kelihatan tepat, input, isyarat keadaan, penghalang, dan perkara tidak diketahui. Ia mesti memulihkan fakta berwajaran untuk kes itu tanpa percanggahan kritikal atau tekaan yakin.

Skor rubrik min memberi kredit separa. Model boleh membaca tajuk halaman dengan betul, dua kawalan, dan satu mesej ralat namun gagal kes itu kerana ia terlepas modal yang menyekat seluruh viewport. Jawapan itu menyumbang kepada skor min tetapi bukan kepada kiraan lulus ketat.

Inilah sebabnya tiga baris tengah memerlukan bahasa yang teliti:

- WebBrain V2 mempunyai **lebih banyak lulus lengkap** daripada Gemma E4B dan Qwen 2B.
- Gemma dan Qwen mempunyai **skor rubrik purata lebih tinggi**, bermakna mereka memulihkan lebih banyak bukti dijangka merentas semua 100 kes.
- Kesimpulan adil ialah ketiga-tiganya menduduki jalur prestasi tugas yang serupa—bukan bahawa model 450M itu lebih baik secara universal.

## Apa yang fine-tuning beli

WebBrain V2 menggunakan asas LFM2.5-VL-450M 452,847,616 parameter yang sama seperti baris asalan satu lulus. Hanya 4,128,768 parameter LoRA—kira-kira 0.91% model—boleh dilatih. Checkpoint gabungan tidak menjadi model berbilion parameter selepas latihan; ia kekal model 453M yang kelakuannya dialihkan ke arah tangkapan skrin pelayar dan kontrak respons WebBrain.

Pakej yang digunakan menggunakan embedding FP16 dan bobot pengekodan visi dengan decoder gabungan Q4 simetri. Pakej pelayar lengkapnya kira-kira **0.81 GB**. Untuk skala, artifak lokal yang digunakan dalam perbandingan baharu ialah kira-kira 1.75 GB untuk Qwen 2B MLX 4-bit, 3.06 GB untuk Qwen 4B MLX 4-bit, dan 6.86 GB untuk Gemma E4B MLX 4-bit. Kiraan bait itu tidak boleh bertukar sepenuhnya—WebBrain menggunakan ONNX manakala baris lain menggunakan MLX—tetapi ia menerangkan perbezaan muat turun dan penyimpanan praktikal.

Mengikut kiraan parameter nominal, WebBrain V2 mempunyai kira-kira **satu perempat bilangan parameter Qwen 2B** dan **satu persembilan Gemma E4B**. Itulah hasil kecekapan yang layak diraikan.

![Plot serakan prestasi lawan parameter untuk webbrain-vl-2, Qwen 3.5, gemma4-e4b, dan lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Dengan parameter pada X dan lulus ketat pada Y, WebBrain V2 ialah pencilan kecekapan kiri atas yang jelas. Label E4B Gemma menunjukkan kelas 4B berkesannya.*

## Qwen 4B masih mendahului jadual ini

Qwen 3.5 4B ialah baris terkuat antara model yang dikumpulkan di sini: 55 lulus ketat dan skor rubrik min 83.4%. Keunggulannya berkekalan dalam kes yang lebih sukar, dan ia lebih boleh dipercayai untuk OCR berbilang bahasa daripada baris yang lebih kecil.

Jika penggunaan anda boleh menampungnya dengan selesa, Qwen 4B ialah pilihan serbaguna berkualiti lebih tinggi dalam kumpulan ini. Hasil WebBrain menangani kekangan berbeza: berapa banyak visi khusus pelayar boleh muat ke dalam sidecar lokal mesra sambungan yang berjalan melalui WebGPU.

## Mengapa WebBrain V2 menjadi lalai

WebBrain biasanya membaca pelayar melalui sumber terstruktur dahulu: teks halaman, keadaan DOM, maklumat kebolehaksesan, URL, dan hasil alat. Visi dipanggil apabila piksel mengandungi maklumat yang terlepas daripada sumber itu—graf, kandungan kanvas, keadaan terpilih, overlay, label kontras rendah, atau tangkapan skrin selepas perubahan keadaan yang bermakna.

Arkitektur itu memberi ganjaran kepada pakar kompak. Model tidak perlu menggantikan perancang atau menyelesaikan setiap masalah multimodal. Ia perlu menukar viewport pelayar kepada bukti yang boleh dipercayai cukup kerap untuk membuka sekatan agen utama, sambil mengekalkan tangkapan skrin secara lokal dan muat turun yang munasabah.

Untuk peranan itu, V2 ialah peningkatan ketara berbanding fallback 450M mentah:

- 44 lulus ketat dan bukan satu dalam jadual digunakan/siap pakai yang sebanding;
- tiada API atau kos token setiap imej selepas muat turun;
- smoke pass Transformers.js/WebGPU yang sebenar, bukan hanya inferens ONNX pelayan;
- checkpoint bobot terbuka, dataset awam, artifak penilaian, dan manifest rilis.

Oleh itu kami menjadikan **WebBrain VL 2 450M model visi lokal lalai dalam WebBrain**, menggantikan kelakuan LFM2.5-VL-450M siap pakai untuk slot fallback ini. Seperti biasa, agen harus menyahihkan tuntutan visual berdampak tinggi sebelum mengklik, menghantar, membayar, atau mengubah keadaan akaun.

## Kuasa fine-tuning

WebBrain VL 2 450M ialah model visi kecil bobot terbuka yang tertumpu pada tugas pelayar dan boleh dijalankan pada WebGPU. Dalam ujian ini ia berprestasi serupa dengan Qwen 3.5 2B dan Gemma 4 E4B sambil menggunakan jauh lebih sedikit parameter—kira-kira satu perempat hingga satu persembilan bilangan.

Itu tidak mengecilkan setiap masalah visi kepada 450M parameter. Ia menunjukkan bahawa kontrak produksi sempit, penandaan aras terpegang, data tersasar, dan fine-tuning berdisiplin boleh membawa model kecil jauh lebih jauh daripada dicadangkan oleh checkpoint mentahnya.

Kuasa fine-tuning, sebenarnya.

Tag: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
