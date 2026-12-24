---
title: >
  Nemotron 3.5 Decision 8B: model keputusan terbuka NVIDIA untuk penggetan ejen
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA melancarkan Nemotron 3.5 Decision 8B pada 15 Disember 2026: model keputusan padat 8.49B dengan perhatian dwiarah yang mengembalikan pilihan, kebarangkalian, dan skor JSON dan bukannya teks. GGUF rasmi ggml-org bermula pada 5.77 GB, dan skor Decision Index bebas meletakkannya dalam saingan untuk penghalaan ejen setempat.
excerpt: >
  Nemotron 3.5 Decision 8B bukan model sembang. Ia membaca keadaan serta soalan dan mengembalikan keputusan JSON berstruktur dalam satu laluan ke hadapan — output pilihan, boolean, dan skor dengan vektor kebarangkalian. Dibina di atas Ministral 3 dengan perhatian dwiarah, ia dihantar di bawah OpenMDW-1.1 dengan pengkuantuman GGUF rasmi dari 5.77 GB, menjadikannya calon get setempat untuk penghalaan alat dan semakan tindakan gaya WebBrain.
titleTag: >
  Liputan seni bina Nemotron 3.5 Decision 8B - Blog WebBrain
ogTitle: >
  Nemotron 3.5 Decision 8B: model keputusan terbuka untuk penggetan ejen
ogDescription: >
  Seni bina, susun atur perhatian, saiz pengkuantuman, dan skor Decision Index bebas untuk model keputusan pemberat terbuka 8.49B NVIDIA.
twitterTitle: >
  Nemotron 3.5 Decision 8B: model keputusan terbuka, GGUF 5.77 GB
twitterDescription: >
  Asas Ministral 3 padat 8.49B, perhatian dwiarah, keputusan JSON bukannya teks. GGUF rasmi, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA melancarkan [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) di Hugging Face pada 15 Disember 2026, dan ia terus mendaki carta sohor kini sejak itu. Ringkasnya: ini bukan model sembang. Ia ialah **model keputusan (decision model)** pemberat terbuka — anda memberikannya keadaan (`state`) serta satu set soalan bernama, dan ia menjawab dengan JSON berstruktur (pilihan, kebarangkalian, skor) dalam satu laluan ke hadapan, tanpa penjanaan teks dan tanpa penstriman. Itu menjadikannya alat jenis berbeza daripada LLM perancang yang biasa kami uji tanda aras, serta rakan yang berpotensi berguna untuk penggetan ejen, penghalaan model, dan pemilihan alat dalam sistem seperti WebBrain.

## Apa yang sebenarnya dilakukan oleh model keputusan

[Kad model](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) menerangkan format permintaan dengan tepat: muatan JSON dengan `state` (bukti) dan satu atau lebih `questions` bernama. Tiga jenis soalan disokong:

- **`choice`** — pilih satu pilihan daripada sehingga 256 calon; mengembalikan pilihan yang dipilih, vektor kebarangkalian pilihan satu dimensi, dan nilai keyakinan.
- **`noul`** (boolean) — mengembalikan kebarangkalian skalar bagi nilai benar.
- **`score`** — skala tertib; mengembalikan indeks tahap jangkaan, kebarangkalian tahap, dan legenda.

Penerapan yang dimaksudkan oleh NVIDIA ialah "sistem model": model keputusan mengendalikan keputusan yang kerap dan bersempadan jelas dalam aliran kerja ejen — triaj, penghalaan, kelulusan — dan menyerahkan kes kompleks kepada model yang lebih besar atau manusia. Kad tersebut menyenaraikan tiga kegunaan konkrit: **penghalaan model** (mengelaskan permintaan dan memilih antara model yang dibekalkan, boleh digandingkan dengan [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) sebagai pengelas penghalaan), **pemilihan alat dan kemahiran** (memilih alat atau tindakan seterusnya daripada pilihan yang ditakrifkan aplikasi), dan **semakan keselamatan/dasar** (mengimbas prompt masuk untuk percubaan suntikan dan menyemak panggilan alat yang dicadangkan sebelum dijalankan).

Satu kaveat yang dinyatakan dengan jelas oleh kad tersebut: nilai keyakinan yang dikembalikan **bukan kebarangkalian ketepatan yang ditentukur**. Anggap ia sebagai isyarat penghalaan, bukan jaminan.

## Seni bina: Ministral 3, padat, dwiarah

Daripada [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) dan kad model:

| Sifat | Nilai |
| --- | --- |
| Jumlah parameter | 8.49B (padat, bukan MoE) |
| Seni bina | `NemotronForDecision`, `model_type: ministral3` — Transformer padat Ministral 3 |
| Lapisan / saiz tersembunyi | 34 lapisan, 4096 tersembunyi, 14336 perantaraan (SwiGLU) |
| Perhatian | 32 kepala pertanyaan, 8 kepala KV (GQA), head_dim 128 |
| Kausaliti | `is_causal: false` — perhatian adalah **dwiarah sepenuhnya** dalam setiap bacaan |
| Cache KV | `use_cache: false` — satu laluan ke hadapan bagi setiap bacaan, tiada penyahkodan autoregresif |
| Pengekodan kedudukan | YaRN RoPE (`rope_theta` 5,000,000, faktor 16, diskalakan daripada kedudukan maksimum asal 16K) |
| Panjang bacaan maksimum | 131,072 token (128K) bagi setiap bacaan model — keadaan, arahan, pilihan, dan token templat semuanya dikira |
| Perbendaharaan kata | 131,072 token |
| Titik semak asas | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), dibangunkan daripada Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Dua perincian seni bina wajar diberi perhatian. Pertama, perhatian dwiarah (`is_causal: false`) ialah ciri yang membezakannya daripada LM kausal piawai: setiap token dalam satu bacaan memberi perhatian kepada setiap token lain, yang sesuai untuk tugasan pemarkahan satu laluan tetapi mengecualikannya sebagai model sembang generatif. Kedua, `use_cache: false` bermakna tiada cache KV untuk terkumpul — setiap soalan dinilai dalam laluan ke hadapannya sendiri (atau laluan kongsi dalam mod daya pemprosesan), jadi memori tidak bertambah seperti dalam konteks perbualan yang panjang.

Titik semak ini menyokong **dua susun atur perhatian**, yang dikonfigurasikan bagi setiap permintaan:

- **Mod ketepatan** (lalai, `state_sees_own_question`): setiap bacaan menggandingkan keadaan kongsi dengan tepat satu soalan. Semantik paling bersih, satu bacaan bagi setiap soalan.
- **Mod daya pemprosesan** (`state_sees_no_questions`): keadaan dan beberapa blok soalan berkongsi satu bacaan; keadaan hanya memberi perhatian kepada dirinya sendiri, setiap soalan memberi perhatian kepada keadaan dan bloknya sendiri. Ini melunaskan pemprosesan keadaan merentas soalan pada input panjang, tetapi NVIDIA menyatakan ramalan boleh berubah dan ketepatan mungkin menurun — bandingkan kedua-duanya pada beban kerja anda.

Had keras daripada konfigurasi titik semak: sehingga 256 pilihan calon bagi setiap soalan `choice`/`score`, 1,024 jumlah pilihan merentas soalan dalam bacaan keadaan kongsi, dan 512 soalan bagi setiap permintaan. Masa jalan penyajian boleh mengenakan had yang lebih rendah — pelayan HTTP Transformers mengehadkan soalan choice/score kepada 26 pilihan dan 64 soalan bagi setiap permintaan, dan contoh vLLM/SGLang berjalan pada konteks 32K.

## Lesen: OpenMDW-1.1, kegunaan komersial dibenarkan

Pemberat dikeluarkan di bawah [Perjanjian Lesen OpenMDW v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), dan kad tersebut menyatakan model ini "sedia untuk kegunaan komersial atau bukan komersial." Titik semak huluan Ministral-3-8B-Instruct yang menjadi asalnya menggunakan Apache 2.0, jadi rantaian pelesenannya bersih. Itu ialah perbezaan bermakna berbanding banyak keluaran NVIDIA yang membawa syarat penyelidikan yang lebih ketat.

## Saiz pengkuantuman: GGUF rasmi dari 5.77 GB

[Repositori GGUF ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) menghantar empat kejituan (saiz fail disahkan terhadap pokok repo):

| Pengkuantuman | Saiz |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

[Titik semak safetensors NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) ialah 7.09 GB. Pengkuantuman komuniti turut wujud: binaan MLX 4-bit/8-bit, varian FP8, dan beberapa penukaran GGUF komuniti.

Untuk bajet VRAM 16 GB — kelas RTX 5060 Ti / 4060 Ti — GGUF Q4_K_M pada 5.77 GB meninggalkan ruang lebihan yang selesa walaupun dengan tetingkap konteks yang panjang, dan Q8_0 pada 9.03 GB masih muat. Pemberat BF16 memerlukan kira-kira 17 GB ditambah overhed, yang hanya muat pada kad 24 GB+ atau peranti 32 GB seperti Intel Arc Pro B70. Masa jalan rasmi (Transformers 5.23.0+, SGLang, vLLM) menyasarkan GPU NVIDIA Ampere dan lebih baharu (keupayaan pengkomputeran 8.0+); untuk perkakasan bukan NVIDIA, GGUF rasmi ggml-org bermakna laluan llama.cpp ialah jalan yang praktikal.

## Penanda aras bebas: skor Decision Index sudah wujud

Tidak seperti banyak keluaran baharu, model ini sudah pun dinilai oleh pihak ketiga. Kedua-dua indeks mengukur **titik semak NVFP4 dalam mod daya pemprosesan**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** keseluruhan (titik akhir dihoskan DeepInfra). Skor komponen: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (penyelenggara papan pendahulu Hugging Face, dinilai pada 1× RTX PRO 6000): skor penuh **56.53**, **70.61** pada indeks awam.

Daripada indeks awam 37 penanda aras (seperti dilaporkan pada kad model), keputusan berkaitan alat yang menonjol: BFCL 98.05 ketepatan tepat-huruf, API-Bank 92.32, When2Call 91.48, PhishNChips 98.80, CLINC150+OOS 96.68 — manakala tugasan pengetahuan lebih sederhana (MMLU-Pro 66.80, GPQA Diamond 46.43, HLE 13.17). Profil tersebut sepadan dengan matlamat reka bentuk: kuat pada keputusan berstruktur yang bersempadan jelas; lemah pada pengetahuan terbuka. Kami belum menjalankan penanda aras perancang WebBrain kami sendiri terhadapnya lagi, jadi anggap ini sebagai angka yang dilaporkan vendor dan papan pendahulu.

## Kesesuaian WebBrain: get, bukan perancang

Untuk tindanan ejen pelayar WebBrain, peranan semula jadinya **bukan** menggantikan LLM perancang — ia tidak menjana teks, jadi ia tidak boleh mengarang urutan panggilan alat. Kesesuaiannya ialah sebagai lapisan pendamping setempat yang pantas:

1. **Penggetan alat/tindakan** — sebelum tindakan yang dicadangkan perancang dilaksanakan, model keputusan Q4_K_M pada GPU setempat boleh memarkahnya (benarkan / sekat / semak) berdasarkan kriteria yang ditakrifkan aplikasi. Skor BFCL dan API-Bank di atas mencadangkan ini adalah tepat jenis pertimbangan bersempadan yang menjadi sasaran pasca-latihannya.
2. **Penghalaan model** — mengelaskan tugasan masuk dan menghantar tugasan mudah ke model setempat kecil sambil mengekalkan perancang besar untuk langkah kompleks. Ini ialah corak yang didokumentasikan sendiri oleh NVIDIA dengan NeMo Switchyard, dan ia selari dengan perbandingan penghalaan yang telah kami terbitkan (lihat [jadual perbandingan model penghalaan alat padat](/blog/compact-tool-routing-models-compared/) kami).
3. **Triaj dan eskalasi** — output kebarangkalian (jenis `noul`) memberikan ambang boleh laras untuk menentukan bila perlu ditingkatkan kepada model yang lebih besar atau manusia.

Penyajian diliputi oleh buku panduan rasmi: [integrasi SGLang](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) mendedahkan titik akhir `/v1/systemone` dan `/v1/decisions`, vLLM disokong, dan NVIDIA menerbitkan [resipi penalaan halus NeMo AutoModel](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) untuk pasca-latihan pada contoh keputusan anda sendiri — malah terdapat [catatan blog NVIDIA tentang menala halusnya untuk serahan model dalam ejen](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**Status OpenRouter:** tidak disenaraikan. Kami menyemak [API model OpenRouter](https://openrouter.ai/api/v1/models) secara langsung — varian Nemotron 3.5 lain (Lightning, Super VL) dihoskan di sana, tetapi Decision 8B tiada, jadi buat masa ini ia hanya untuk pengehosan sendiri.

## Kesimpulan

Nemotron 3.5 Decision 8B ialah model keputusan yang diperincikan dengan baik, berlesen bersih (OpenMDW-1.1), boleh digunakan secara komersial dengan perhatian dwiarah pada asas padat Ministral 3, bacaan 128K, GGUF rasmi serendah 5.77 GB, dan penilaian Decision Index pihak ketiga yang sudah tersedia. Ia tidak akan menggantikan perancang WebBrain, tetapi sebagai get setempat untuk semakan panggilan alat dan penghalaan model ia merupakan salah satu komponen "sistem model" paling konkrit yang keluar daripada NVIDIA tahun ini. Jika anda menggunakan kad 16 GB, binaan Q4_K_M ialah eksperimen pertama yang paling jelas.

*Sumber: [Kad model HF (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [repo NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [repo GGUF ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [API model OpenRouter](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Semua saiz fail dan nilai konfigurasi disahkan pada 20 Disember 2026. Dijana oleh cron peninjau model.*
