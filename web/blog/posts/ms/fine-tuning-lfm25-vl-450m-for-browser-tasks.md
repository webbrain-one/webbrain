---
title: >
  Daripada 16K ke 50K Tangkapan Skrin Pelayar: Fine-Tuning LFM2.5-VL-450M
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Bagaimana WebBrain mengubah model visi-bahasa 450M keluaran Liquid AI menjadi pakar pelayar menggunakan dataset pertama 16,646 contoh yang disemak, dataset kedua 50,000 contoh yang disasarkan, LoRA, dan ujian pegang-hujung 100 kes.
excerpt: >
  Model 450M mentah bermula hampir sifar pada kontrak pelayar ketat WebBrain. Dua pusingan data membawanya kepada 44/100 dalam pakej WebGPU yang digunakan—melebihi satu larian LFM 3B dan berada dalam julat yang sama dengan model Qwen dan Gemma yang jauh lebih besar.
titleTag: >
  Fine-Tuning LFM2.5-VL-450M untuk Tugas Pelayar - Blog WebBrain
ogTitle: >
  Daripada 16K ke 50K tangkapan skrin: membina WebBrain VL 2 450M
ogDescription: >
  Catatan boleh direproduksi tentang data, latihan LoRA, pengesahan, eksport ONNX, dan penanda aras pelayar di sebalik model visi WebGPU 450M WebBrain.
twitterTitle: >
  Kisah fine-tuning di sebalik WebBrain VL 2 450M
twitterDescription: >
  Model asas: hampir sifar kelulusan ketat. Dataset pertama: 30/100. Dataset 50K: 36/100 PyTorch dan 44/100 dalam pakej WebGPU yang digunakan.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Keputusan penanda aras pertama teruk secukupnya untuk menjadi berguna.** LFM2.5-VL-450M siap pakai mampu memulihkan serpihan keadaan pelayar, tetapi hampir tidak pernah memenuhi kontrak tangkapan skrin enam bahagian yang tepat WebBrain. Kami mengekalkan model yang kecil dan menukar datanya sebaliknya. Pusingan latihan pertama yang dibina sekitar sasaran 20K menghasilkan 16,646 contoh diterima. Pusingan kedua mengembangkan korpus kepada tepat 50,000 tangkapan skrin dan menyasarkan kegagalan yang tinggal. Keputusan yang kini digunakan lulus 44 daripada 100 kes pegang-hujung yang sama—dan berjalan di dalam pelayar melalui WebGPU.
---

## Mengapa bermula dengan LFM2.5-VL-450M?

Cara paling ketara untuk meningkatkan kualiti visi ialah menggunakan model yang lebih besar. Untuk fallback tempatan WebBrain, jawapan itu tidak lengkap. Model itu perlu dimuat turun ke dalam sambungan, muat bersama beban kerja utama pelayar, mengekalkan tangkapan skrin pada peranti, dan berjalan pada pelaksanaan WebGPU pengguna biasa.

[LFM2.5-VL-450M keluaran Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) memberi kami bentuk permulaan yang berguna: checkpoint multimodal yang benar-benar kecil, architektur yang boleh dieksport untuk inferens pelayar, dan keluarga model yang direka untuk diadaptasi. Checkpoint mentah itu belum bagus dengan kontrak respons khusus kami. Itulah eksperimennya.

Sasarannya disengajakan sempit. Diberi viewport pelayar 1280×720, hasilkan enam bahagian untuk agen automasi pelayar:

1. tujuan halaman dan tugas semasa;
2. teks kelihatan yang tepat;
3. kawalan dan input yang boleh diambil tindakan;
4. isyarat keadaan, pemilihan, pemuatan, atau pengesahan;
5. penghalang seperti modal, lapisan persetujuan, dan cabaran keselamatan;
6. perkara tidak diketahui, teks tidak boleh dibaca, dan ketidakpastian.

Matlamatnya bukan untuk mengajar model 450M seluruh visi komputer. Matlamatnya ialah menjadikannya jauh lebih baik pada satu panggilan produksi ini.

## Gerbang penilaian yang tidak berubah

Kami membekukan satu suite 100 kes sebelum memilih checkpoint akhir. Ia merangkumi skrin pengesahan, hasil carian, pembayaran, pengesahan borang, modal, mesej toast, keadaan pemuatan, sepandak persetujuan, papan pemuka, carta, jadual, e-mel, kanban, kalendar, peta, foto, OCR berbilang bahasa, oklusi, cabaran keselamatan, dan penentukuran ketidakpastian.

[Suite itu awam di GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Imej latihan dan pengesahan diperiksa untuk pertindihan tepat dan pertindihan persepsi dengan 100 kes tersebut. Penanda aras hanya dijalankan selepas pemilihan checkpoint; ia tidak digunakan sebagai kehilangan latihan atau oracle pemberhentian awal.

Pemisahan itu penting. Tanpanya, “44/100” mungkin hanya bermakna model itu menghafal ujian rilis kami.

## Pusingan satu: sasaran 20K, 16,646 contoh diterima

Korpus pertama dirancang sebagai dataset GUI pelayar lebih kurang 20K. Semakan pelesenan, penduplikatan, pengesahan struktur, dan semakan label meninggalkan **16,646 baris diterima**:

| Sumber | Baris diterima | Peranan |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Layout dan teks halaman web yang luas |
| Farama Foundation MiniWoB++ | 4,592 | Tugas dan kawalan pelayar yang ringkas |
| docling-project/ScreenParse | 2,493 | Penguraian skrin dan struktur GUI |
| **Jumlah** | **16,646** | Korpus latihan beku pertama |

Setiap tangkapan skrin digandingkan dengan prompt sistem produksi WebBrain dan respons guru enam bahagian. Respons itu sama pentingnya dengan imej: model boleh mengenali skrin log masuk tetapi masih gagal pada WebBrain jika mereka cipta label, menghilangkan penghalang, atau mengabaikan bahagian yang diperlukan.

Fine-tune LoRA pertama ini menggerakkan keputusan jalur rilis daripada **0/100 kelulusan ketat dan rubrik min 4.17%** kepada **30/100 dan 70.06%** di bawah laluan penilaian PyTorch/Transformers yang sama. Ia belum siap produksi, tetapi membuktikan bahawa asas kecil itu mempunyai kapasiti khusus tugas yang ketara.

## Pusingan dua: kekalkan baris berguna, sasarkan kegagalan

Korpus 50K tidak membuang pusingan satu. Ia mengekalkan 16,646 contoh yang disemak dan menambah **33,354 tangkapan skrin GUI pelayar yang disasarkan**, menghasilkan tepat 50,000 baris unik:

| Komponen | Baris |
| --- | ---: |
| Korpus pusingan-satu yang disemak | 16,646 |
| Korpus sintetik GUI pelayar yang disasarkan | 33,354 |
| **Jumlah** | **50,000** |

“Sintetik” di sini tidak bermakna penjana imej melukis laman web yang lebih kurang. Kami menjana antara muka pelayar HTML/CSS yang terkawal dan memaparkannya sebagai tangkapan skrin dalam pelayar sebenar. Itu memberi kami pengetahuan tepat tentang label, keadaan, penghalang, kawalan yang dilumpuhkan, tindanan, kontras, dan rentetan berbilang bahasa dalam setiap pemandangan.

Campuran bersasar itu menumpu pada mod kegagalan yang didedahkan oleh pusingan satu: 8,000 contoh OCR berbilang bahasa, 4,500 borang, 3,500 keadaan modal dan persetujuan, 3,500 jadual, 2,500 pemandangan pengesahan, 2,500 keadaan pemuatan, 2,500 papan pemuka, 2,500 kalendar, 1,500 contoh oklusi dan kontras, serta pemerhatian pelayar umum.

Label guru dijana terutamanya oleh `qwen/qwen3.6-35b-a3b`, dengan 366 label diterima daripada varian Q4 tempatan. Penapis struktur dan grounding menolak output tidak sah, tetapi label guru masih boleh mengandungi kesilapan OCR atau halusinasi; kad dataset menyatakan hal itu secara eksplisit.

Pembahagian akhir mengandungi **46,879 baris latihan dan 3,121 baris pengesahan**, dikumpulkan mengikut tugas/laman dan dibuang penduplikatannya berdasarkan identiti imej.

[Dataset 50K diterbitkan di Hugging Face](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), dengan provenan peringkat baris, metadata pembahagian, pengenal guru, dan semakan kebocoran yang didokumentasikan dalam kad datasetnya.

## Melatih kurang satu peratus model

Pusingan dua menggunakan fine-tuning LoRA berpandu pada satu RTX 4090 dengan 24 GB VRAM:

| Tetapan | Nilai |
| --- | --- |
| Checkpoint asas | LiquidAI/LFM2.5-VL-450M |
| Jumlah parameter | 452,847,616 |
| Parameter LoRA boleh dilatih | 4,128,768, lebih kurang 0.91% |
| Konfigurasi LoRA | rank 16, alpha 32, dropout 0.05 |
| Saiz kelompok efektif | 16 |
| Ketepatan | BF16 |
| Panjang latihan | satu epoch, 2,929 langkah |
| VRAM puncak | 23,272 MiB |

Kehilangan pengesahan terus meningkat sehingga akhir. Penilai pasca-latihan deterministik mengukur 0.326301 pada langkah 2,500 dan 0.324976 pada langkah 2,929, jadi kami memilih checkpoint akhir dan bukannya berhenti awal.

Hanya adapter yang kecil. Setelah digabungkan, model yang dirilis kekal dalam kelas parameter 453M yang sama seperti asasnya; menambah lebih banyak contoh latihan mengubah pemberat, bukan bilangan parameter.

## Apa yang berubah merentas dua pusingan

Perbandingan jalur yang paling bersih menggunakan penilai PyTorch/Transformers yang sama:

| Checkpoint | Contoh latihan | Kelulusan ketat | Rubrik min | Ralat |
| --- | ---: | ---: | ---: | ---: |
| LFM2.5-VL-450M siap pakai | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

Pusingan data pertama menghasilkan peningkatan yang mendadak. Pusingan kedua menghasilkan peningkatan yang lebih kecil tetapi tetap nyata pada suite pegang-hujung yang sama: enam kelulusan penuh tambahan dan 4.93 mata rubrik min. Itu lengkung fine-tuning yang biasa. Setelah model kecil mempelajari tugas secara luas dan tatabahasa output, lebih banyak data kebanyakannya memperbaiki kes tepi yang sukar dan bukannya mengulangi lompatan pertama.

[Penanda aras model kecil](/blog/tiny-vision-models-qwen38-reference/) yang lebih awal melaporkan checkpoint 450M mentah pada 1/100 dan 21.6% melalui MLX. Itu timbunan inferens dan penyahkodan yang berbeza daripada baris PyTorch jalur rilis di atas, jadi kami tidak menolak satu angka daripada yang lain. Kedua-dua pengukuran menceritakan kisah praktikal yang sama: model tanpa fine-tuning berada jauh di bawah checkpoint khusus pelayar.

## Keputusan WebGPU yang digunakan

Kejayaan latihan tidak mencukupi jika eksport pelayar runtuh. Kami menggabungkan adapter, mengeksport model ke ONNX, mengekalkan embeddings dan pengekod visi dalam FP16 untuk memelihara butiran teks kecil dan GUI, dan menguantisasikan decoder gabungan kepada Q4 simetri.

Pakej yang digunakan lulus ujian asap Transformers.js/WebGPU yang sebenar dan menghasilkan keputusan gerbang rilis ini:

| Penerbitan | Kelulusan ketat | Rubrik min | Penyelesaian enam bahagian | Ralat |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Keputusan kelulusan ketat untuk webbrain-vl-2, tiga saiz Qwen 3.5, gemma4-e4b, dan lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Baris WebGPU yang digunakan ditunjukkan berbanding keputusan penanda aras model padat yang sama digunakan dalam perbandingan lanjutan kami.*

Kuantisasi biasanya tidak menjanjikan kualiti lebih tinggi. Penjanaan autoregresif boleh beralih mengikut format berangka, kernel runtime, dan kelakuan penyahkodan, dan dalam suite ini peralihan itu kebetulan melepasi lebih banyak ambang ketat. Kami menerbitkan kedua-dua baris dan bukannya berpura-pura bahawa satu runtime ialah sifat sejagat checkpoint itu.

[Model gabungan](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) dan [pakej ONNX sedia WebGPU](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) kedua-duanya tersedia di Hugging Face.

## Pakar 450M berbanding model yang jauh lebih besar

Model 450M yang di-fine-tune melakukan sesuatu yang saiz mentahnya tidak ramalkan. Keputusan 44/100 yang digunakan berada dalam jalur kelulusan ketat yang sama dengan Qwen 3.5 2B pada 39/100 dan Gemma 4 E4B pada 41/100. Qwen dan Gemma mengekalkan skor rubrik min yang lebih tinggi, jadi dakwaan yang betul ialah kesetaraan khusus tugas, bukan kehebatan sejagat.

![Plot serakan prestasi-versus-parameter untuk webbrain-vl-2, Qwen 3.5, gemma4-e4b, dan lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Dengan parameter pada paksi X dan kelulusan ketat pada paksi Y, model 450M khusus pelayar itu terletak berasingan di kiri atas. Gemma E4B ditunjukkan pada kelas efektif 4B-nya.*

Keputusan berbanding LFM2.5-VL-3B lebih mendadak. Larian 3B MLX mencatat 0/100 kelulusan ketat dan min 7.76% kerana ia berulang kali mengabaikan kontrak enam bahagian bernombor yang diperlukan. WebBrain V2 mengikut kontrak itu dengan jauh lebih boleh dipercayai dan mencatat 44/100 walaupun mempunyai lebih kurang satu per tujuh bilangan parameter.

Itu **tidak** membuktikan bahawa 450M ialah model visi yang secara umum lebih kuat daripada LFM 3B. Ia membuktikan sesuatu yang lebih berguna untuk kejuruteraan produk: di bawah prompt pemerhatian pelayar dan pentaksir tepat WebBrain, pakar yang lebih kecil itu jauh lebih berkesan daripada checkpoint siap pakai yang lebih besar.

Terima kasih kepada Liquid AI. Fine-tune hanya boleh mendedahkan kapasiti dan kebolehsuaian yang wujud dalam asas itu. LFM2.5-VL-450M memberi kami kedua-duanya secukupnya untuk membina pakar pelayar yang berguna tanpa menukar sambungan itu menjadi radas inferens berbilang gigabait.

## Timbunan WebBrain yang jauh lebih murah

WebBrain boleh memisahkan perancangan dan visi dan bukannya membayar API multimodal untuk setiap giliran:

1. Jalankan gelung teks-dan-alat utama melalui perancang hos yang murah seperti [Poolside Laguna S 2.1 pada OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/).
2. Halakan minoriti panggilan yang benar-benar memerlukan piksel kepada WebBrain VL 2 450M secara tempatan melalui WebGPU.
3. Terus menyokong pemerhatian berimpak tinggi dengan DOM, kebolehcapaian, dan keadaan asli pelayar.

Ekonominya menarik. Main semula perancang Laguna S penalaran tinggi 100 kes yang kami simpan melaporkan **$0.0227**, manakala main semula perancang 100 kes GPT-5.6 Luna Pro yang berasingan melaporkan **$0.228**—lebih kurang sepuluh kali ganda. Larian itu menggunakan revisi penanda aras yang berbeza dan tidak boleh dianggap sebagai perbandingan pengebilan terkawal, tetapi ia menunjukkan skala tingkat bajet yang ada. Harga dan kelakuan cache OpenRouter juga boleh berubah.

Bahagian visi tempatan tidak menambah bil token imej jarak jauh selepas muat turun model. Itu menjadikan masuk akal untuk menjalankan WebBrain dengan API teks-sahaja yang murah dan fallback tangkapan skrin tempatan yang peribadi pada kos perancang yang diperhatikan lebih kurang satu tertib magnitud lebih rendah daripada laluan hos yang sudah menjimatkan seperti Luna, tanpa melepaskan pemulihan visual sepenuhnya.

Jika anda boleh menjalankan model multimodal tempatan yang kuat atau mengutamakan API visi frontier, itu kekal sebagai pilihan yang sangat baik. Intinya ialah mereka bukan lagi satu-satunya cara yang munasabah untuk memberi agen pelayar mata.

## Apa yang eksperimen ini ajarkan kepada kami

Lebih banyak parameter ialah prior serbaguna yang kuat. Data yang lebih baik ialah prior khusus produk yang kuat.

Model 450M siap pakai tidak cukup baik untuk kontrak tangkapan skrin WebBrain. 16,646 contoh diterima yang pertama mengajarkannya tugas itu. Korpus 50K memperluas keadaan pelayar yang sukar dan memperbaiki keputusan pegang-hujung sekali lagi. Eksport ONNX memelihara—dan dalam larian rilis ini sedikit memperbaiki—kelakuan dalam runtime yang pengguna benar-benar akan laksanakan.

Itulah kekuatan fine-tuning: bukan menjadikan 450M sama rata dengan 4B secara sejagat, tetapi menjadikan 450M luar biasa baik pada kerja tepat yang sistem anda perlukan.

Tag: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation
