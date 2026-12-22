---
title: >
  DeepSeek V4 Flash Vision Exp diuji: perancang hebat dengan mata eksperimen
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Kami menguji DeepSeek V4 Flash Vision Exp pada 200 kes ejen pelayar WebBrain. Perancangan teksnya mengatasi Qwen3.8 Flash dan GLM-5.3 Flash, tetapi laluan visual eksperimennya ketinggalan berbanding kedua-duanya.
excerpt: >
  DeepSeek V4 Flash Vision Exp memberikan penghantaran tindakan pertama terbaik antara tiga model Flash baharu kami dan median perancang 2.60 detik. Bahagian visualnya pantas, tetapi hanya 68 daripada 100 tangkapan layar lulus rubrik ketat.
titleTag: >
  Penanda aras DeepSeek V4 Flash Vision Exp pada OpenRouter - Blog WebBrain
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 ujian ejen pelayar
ogDescription: >
  Sebuah MoE dengan 284B jumlah dan 13B aktif menang dalam perbandingan perancangan teks kami tetapi ketinggalan berbanding Qwen dan GLM dalam visual pelayar. Seni bina, harga dinamik, latensi, kos, dan hasil mentah.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: perancang pantas, mata eksperimen
twitterDescription: >
  45 hasil perancang kanonikal-atau-terminal, 16 laluan tepat, dan median 2.60s. Visual pantas dengan median 5.13s tetapi hanya mencapai 68/100 kelulusan ketat.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Laluan multimodal eksperimen DeepSeek ialah perancang pelayar yang lebih baik daripada namanya—dan model visual yang lebih lemah daripada yang namanya mungkin bayangkan.** Kami menghantar `deepseek/deepseek-v4-flash-vision-exp` melalui korpus perancangan Chrome 100 kes WebBrain dan 100 tangkapan layar prompt pengeluaran di OpenRouter. Semua 200 permintaan selesai. DeepSeek menghasilkan lebih banyak tindakan pertama kanonikal daripada Qwen3.8 Flash atau GLM-5.3 Flash, menyamai latensi perancang cemerlang Qwen, dan memberikan p95 terbaik. Pada tangkapan layar ia yang tercepat antara ketiga-tiganya, tetapi kualiti ketat jatuh kepada **68/100**, sebelas kelulusan di belakang Qwen. Ini ialah model teks agentic yang kuat dengan mata eksperimen yang berguna—belum lagi model multimodal serbaguna terbaik.
---

## Penghakiman ringkas

DeepSeek V4 Flash Vision Exp terbahagi dengan jelas kepada dua personaliti:

| Peranan | Hasil DeepSeek | Kedudukan antara tiga model Flash |
| --- | ---: | --- |
| Perancangan teks | **45** hasil nama-ideal-atau-terminal; **16** ideal tepat | **Pematuhan penghantaran terbaik** |
| Latensi perancang | median 2.60s; **p95 8.55s** | Hampir seri dengan Qwen pada median; latensi ekor terbaik |
| Visual pelayar | 68 kelulusan ketat; min rubrik 89.5% | Ketiga, di belakang 79 Qwen dan 76 GLM |
| Latensi visual | **median 5.13s; p95 7.60s** | **Terpantas** |
| Kos diperhatikan | $0.0942 untuk semua 200 panggilan | Sedikit di bawah Qwen dalam larian kami; di atas GLM promosi |

Laluan ini masuk akal apabila teks, pengaturcaraan, penaakulan, atau penggunaan alat mendominasi dan tangkapan layar berlaku sekali-sekala. Jika visual pelayar ialah beban kerja kelas satu, Qwen3.8 Flash kekal sebagai lalai satu-model yang lebih kuat. Jika peranan boleh dipisahkan, DeepSeek ialah perancang yang menarik dipadankan dengan pakar visual yang lebih baik.

## Apakah yang sebenarnya di sebalik laluan visual?

[OpenRouter menyifatkan DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) sebagai versi eksperimen bergambar bagi [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731). Ia menerima teks dan imej, mengembalikan teks, mendedahkan tetingkap konteks 1,048,576 token, dan menyokong panggilan alat serta usaha penaakulan `low`, `high`, dan `max`.

Bahagian yang didokumentasikan dengan baik ialah tulang belakang teks. Lampiran visual yang tepat belum didokumentasikan secara awam. OpenRouter berkata laluan itu menambah pemahaman imej sambil mengekalkan keupayaan teks model asas, tetapi baik senarainya mahupun kad model 0731 awam DeepSeek tidak menentukan pengekod visual, projektor, bajet token imej, atau resipi latihan multimodal. Butiran tersebut tidak boleh diteroka balik daripada salinan pemasaran, jadi artikel ini melayani timbunan visual sebagai kotak hitam yang diukur.

### Model 284B dengan laluan panas 13B

[Seni bina DeepSeek V4](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) yang mendasarinya ialah campuran pakar jarang dengan **284 bilion parameter teras dan 13 bilion diaktifkan setiap token**. Ia sangat besar dalam kapasiti simpanan tetapi saiz Flash dalam pengiraan hidup. Checkpoint instruksi menyimpan pemberat pakar MoE dalam FP4 manakala kebanyakan perhatian, normalisasi, dan parameter router kekal FP8.

DeepSeek menggabungkan dua mekanisme konteks panjang:

- **Compressed Sparse Attention (CSA)** mendapatkan set kecil posisi relevan dan bukannya memberi perhatian secara tumpat ke atas keseluruhan jujukan.
- **Heavily Compressed Attention (HCA)** mengekalkan representasi yang jauh lebih kecil bagi sejarah yang lebih luas.

Laporan rasmi berkata keluarga V4 mencapai konteks satu juta token manakala model Pro-nya menggunakan 27% FLOPs inferensi satu token DeepSeek V3.2 dan 10% KV cache-nya pada panjang itu. Manifold-Constrained Hyper-Connections menguatkan aliran isyarat merentasi lapisan, dan timbunan latihan berpindah kepada pengoptimum Muon. DeepSeek melatih awal V4 pada lebih daripada 32 trilion token, memupuk pakar domain-spesifik dengan penyetelan halus berpandu dan GRPO, kemudian mengkonsolidasikannya melalui penyulingan pada-policy.

Semakan 0731 menambah **penyuraian spekulatif DSpark** kepada checkpoint. Kad model DeepSeek berkata komponen sasaran dan draf dihantar bersama dan boleh mencadangkan tujuh token spekulatif setiap langkah dalam vLLM. Ini juga menjelaskan sepasang angka yang mengelirukan: OpenRouter menyifatkan teras sebagai 284B/13B, manakala metadata Hugging Face bagi repositori 0731 melaporkan kira-kira 304B parameter simpanan selepas modul spekulatif yang dilampirkan. Penjelasan itu ialah inferensasi daripada struktur checkpoint yang diterbitkan, bukan claim parameter berasingan daripada DeepSeek.

Ini ialah titik seni bina yang penting: DeepSeek V4 Flash bukan model kecil. Ia ialah model jarang yang sangat besar yang direka untuk mengekalkan hanya sebahagian kecil kapasitinya panas, memampatkan memori konteks panjang secara agresif, dan berspekulasi ke hadapan semasa penyuraian.

## Harga OpenRouter mempunyai jam melekat

Pada 27 Ogos 2026, API model OpenRouter menyenaraikan kadar standard ini:

| Model | Input / 1M | Output / 1M | Baca cache / 1M | Konteks |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promo** | **$0.25 promo** | $0.015 | 1,310,720 |

DeepSeek bukan laluan paling murah dalam kumpulan ini. Pada kadar standard, input tak-ternyahnya menelan 47% lebih mahal daripada Qwen dan outputnya 40% lebih mahal. Promosi pelancaran sementara GLM menjadikan jurang itu jauh lebih besar.

Terdapat juga ganti waktu hari yang luar biasa. Rekod model OpenRouter langsung menggandakan DeepSeek Vision Exp kepada **$0.44 input, $1.32 output, dan $0.014 baca cache setiap juta token** pada hari bekerja dari **01:00–04:00 UTC** dan **06:00–10:00 UTC**. Hujung minggu dan baki jam hari bekerja menggunakan kadar standard. Model kos pengeluaran oleh itu harus termasuk penjadualan UTC, bukan hanya harga utama.

Ujian kami dijalankan di luar tingkap puncak itu. OpenRouter melaporkan:

| Beban kerja | Token prompt | Token penyempurnaan | Kos diperhatikan |
| --- | ---: | ---: | ---: |
| 100 panggilan perancang teks | 2.587M | 25.2K | $0.0495 |
| 100 panggilan visual pengeluaran | 75.1K | 50.7K | $0.0447 |
| **Jumlah** | **2.662M** | **76.0K** | **$0.0942** |

Jumlah itu kira-kira empat peratus lebih rendah daripada larian Qwen kami walaupun kadar senarai DeepSeek lebih tinggi, terutamanya kerana penyedia men-tokenkan dan mengukur imej secara berbeza. Ia 43% di atas bil promosi GLM. Layakkan jumlah diperhatikan itu sebagai pengukuran laluan-dan-beban-kerja, bukan pengganti harga token.

## Apa yang kami jalankan

**Penanda aras LLM biasa** menggunakan korpus tindakan pertama Chrome 100 kes WebBrain pada tier Penuh. Setiap kes membawa prompt sistem semasa, konteks halaman, dan skema alat serasi OpenAI pengeluaran. Pelari menangkap satu respons dan tidak melaksanakan tindakan itu. Kami menggunakan suhu yang sama dan tiada ganti usaha penaakulan seperti perbandingan Qwen3.8 Flash dan GLM-5.3 Flash.

`idealFirstToolCall` kanonikal itu sengaja merupakan petunjuk penghantaran, bukan gred tugas lengkap. Model berwaspada mungkin memeriksa pokok kebolehcapaian di mana fixture mengharapkan klik segera dan masih berkelakuan baik dalam gelung langsung. Padanan tepat berguna untuk ujian regresi, tetapi ia tidak setara dengan kejayaan pelayar hujung-ke-hujung.

**Penanda aras visual** menghantar 100 tangkapan layar pelayar melalui kontrak visual pengeluaran tepat WebBrain: prompt sistem tetap enam seksyen, suhu 0, maksimum 800 token, pemeriksaan fakta berwajaran, dan penggerunan fakta kritikal. Kelulusan ketat memerlukan kedua-dua ambang skor dan setiap fakta kritikal.

DeepSeek mengesyorkan suhu 1.0 dan bajet penaakulan lebih besar untuk tugas agennya yang paling sukar. Kami sengaja tidak mengadaptasi tetapan itu: larian ini mengukur model di bawah perancang pantas dan laluan tangkapan layar biasa WebBrain, epal-ke-epal dengan dua model lain—bukan siling penaakulan maksimum DeepSeek.

Semua 200 permintaan kembali dengan berjaya. Tiada kunci API atau header autoriti hadir dalam hasil yang disimpan.

## Perancangan teks: DeepSeek mendahului

| Model | Panggilan alat | Nama ideal atau jawapan terminal | Ideal tepat | Pohon dahulu | Median | p95 | Kos diperhatikan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 respons prosa | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promo** |
| Qwen3.8 Flash | 97 + 3 respons prosa | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek menang kedua-dua lajur pematuhan. Ia memilih nama alat yang dijangka pada 39 kes dan memberikan jawapan prosa terminal yang betul pada enam kes `done`, menghasilkan 45 hasil nama-ideal-atau-terminal. Enam belas panggilan juga sepadan dengan hujah kanonikal tepat. Jumlah panggilan berstruktur yang lebih rendah kurang membimbangkan daripada yang kelihatan: enam daripada tujuh respons prosa ialah jawapan terminal yang betul, manakala yang ketujuh meminta klarifikasi yang dijangka dalam teks biasa dan bukannya menyeru alat `clarify`.

Ia juga membaca pokok kebolehcapaian kurang refleksif. DeepSeek memilih `get_accessibility_tree` dahulu 43 kali, berbanding 48 untuk GLM dan 54 untuk Qwen. Itu membantu pematuhan kanonikal apabila navigasi langsung atau alat khusus sudah dibenarkan, walaupun membaca dahulu masih boleh bijak dalam sesi pelayar sebenar.

Latensi ialah kemenangan yang lebih menentukan. Qwen kekal 43 milisaat lebih pantas pada median—seri secara fungsi—tetapi DeepSeek memotong p95 Qwen sebanyak tiga saat dan GLM hampir lapan. Merentasi set penuh, DeepSeek purata 3.46 saat setiap respons.

Keputusan itu sepadan dengan pemosisian keluaran 0731. DeepSeek secara khusus melatih semula Flash untuk kerja agentic dan menghantar skema alat natif serta modul penyuraian spekulatif. Dalam harness kami, penambahbaikan itu muncul sebagai disiplin laluan pertama yang lebih baik dan ekor latensi yang lebih ketat.

## Visual: terpantas, tetapi sebelas kelulusan di belakang Qwen

| Model | Kelulusan ketat | Min rubrik | Median | p95 | Token output | Kos diperhatikan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promo** / ~$0.042 senarai |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek pastinya pantas. Ia mengatasi GLM pada kedua-dua median dan p95 dan jauh lebih pantas daripada Qwen. Tetapi jurang kualiti terlalu besar untuk diketepikan sebagai hingar ambang: DeepSeek kehilangan lapan kelulusan ketat kepada GLM dan sebelas kepada Qwen, manakala min rubriknya jatuh lebih empat mata di bawah Qwen.

Lengkung kesukaran menjadikan corak itu kelihatan:

| Kesukaran | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Mudah | 70% | **80%** | 70% |
| Asas | 75% | 70% | **85%** |
| Pertengahan | 75% | **85%** | **85%** |
| Lanjutan | 65% | **80%** | **80%** |
| Mencabar | 55% | 65% | **75%** |

Laluan eksperimen itu bertahan melalui borang, jadual, dan papan pemuka biasa, kemudian merosot lebih cepat apabila tangkapan layar menjadi tumpat, berbilang bahasa, terhalang, atau sarat penentukuran. Ia lulus kelima-lima kes dalam pemberitahuan toast, sepanduk persetujuan, pembacaan carta, jadual data, dan papan kanban. Ia hanya mencapai 2/5 untuk pengesahan, kalendar, dan OCR berbilang bahasa, 1/5 untuk pengesahan borang, dan 0/5 untuk tindanan modal.

Sebahagian kegagalan itu dikongsi. Qwen dan GLM juga mencatat 0/5 pada tindanan modal dan 1/5 pada pengesahan borang dalam larian yang sama. Laluan visual tidak rosak secara unik di situ. Kebimbangan yang lebih tajam ialah jalur mencabar, di mana Qwen mengekalkan 15 kelulusan, GLM 13, dan DeepSeek 11.

Pada 68 kelulusan ketat, DeepSeek mendarat tepat sejajar dengan hasil Qwen3-VL-30B-A3B yang lebih lama dan satu di belakang Qwen3-VL-32B daripada [perbandingan visual bajet kami](/blog/qwen-budget-vision-openrouter). Itu wajar untuk kemampuan eksperimen yang baru dilampirkan, tetapi ia tidak menetapkan semula peringkat visual bajet seperti yang dilakukan oleh Qwen3.8 Flash dan GLM-5.3 Flash.

## Cara yang betul untuk menyebarkannya

- **Sebab terbaik untuk memilih DeepSeek:** ejen pelayar sarat teks. Ia memimpin penghantaran kanonikal, hampir menyamai median Qwen, dan mempunyai p95 terbaik.
- **Lalai multimodal satu-model terbaik:** Qwen3.8 Flash. Perancangnya sama responsif pada median dan kualiti visualnya lebih kuat secara ketara.
- **Nilai semasa terbaik untuk tangkapan layar kerap:** GLM-5.3 Flash sementara diskaun pelancaran berlangsung. Ia mengekalkan kebanyakan kualiti Qwen, menghampiri kelajuan visual DeepSeek, dan hari ini jauh lebih murah.
- **Konfigurasi pemisahan terbaik:** DeepSeek sebagai perancang utama, dengan Qwen atau GLM mengendalikan huraian tangkapan layar. WebBrain boleh mengkonfigurasi kedua-dua peranan secara berasingan.

DeepSeek V4 Flash Vision Exp masih berguna sebagai hujung satu-model apabila imej sekali-sekala dan penukaran penyedia tidak diingini. Ia menerima imej, menghasilkan huraian berstruktur dengan pantas, dan mengekalkan tulang belakang agen V4 Flash yang cemerlang untuk baki gelung. Sufiks `exp` pada ID model itu harus diambil serius secara ringkas: timbunan visual boleh diukur dan berfungsi, tetapi belum sematang sisi teks.

## Hasil mentah

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

Harness penanda aras, tangkapan layar, rubrik, dan fail hasil lengkap berada di [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) dan [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Analisis Qwen3.8 Flash dan GLM-5.3 Flash yang boleh dibandingkan secara langsung berada dalam [pos sebelumnya kami](/blog/qwen38-flash-vs-glm53-flash).

Tanda: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
