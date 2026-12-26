---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: MoE pengekodan ejen terbuka NVIDIA akhirnya mempunyai pengkuantuman GGUF
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA melancarkan Nemotron-Labs Cascade-3 30B-A3B pada 18 Disember 2026: MoE hibrid Mamba 30B dengan 3B parameter aktif, dipascalatih untuk pengekodan ejen dengan Cascade RL, dan kini tersedia sebagai pengkuantuman GGUF dari ~16.7 GiB. SWE-bench Verified 75.7 dan Terminal-Bench 2.1 85.3, semuanya dilaporkan vendor buat masa ini.
excerpt: >
  Cascade-3 ialah model pengekodan ejen terbuka generasi ketiga NVIDIA: hibrid Nemotron-H 31.6B (23 Mamba, 23 MoE, 6 lapisan perhatian) dengan 3B parameter aktif, dilatih pada hampir 1 juta persekitaran pengekodan dan terminal. Ia menyamai Qwen4-35B-A3B pada Terminal-Bench 2.1 dengan 3B aktif, mencatat 75.7 pada SWE-bench Verified, dan 97 repo pengkuantuman bermakna ia akhirnya berjalan secara setempat — Q4_K_M pada ~24.7 GB muat pada kad 32 GB atau tindanan 2x16 GB.
titleTag: >
  Liputan seni bina Nemotron-Labs Cascade-3 30B-A3B - Blog WebBrain
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: MoE pengekodan ejen terbuka NVIDIA
ogDescription: >
  Seni bina, latihan Cascade RL, penanda aras vendor, saiz pengkuantuman GGUF, dan kesesuaian perkakasan setempat untuk model pengekodan hibrid Nemotron-H 30B-A3B NVIDIA.
twitterTitle: >
  Cascade-3 30B-A3B: MoE pengekodan ejen, pengkuantuman GGUF kini tersedia
twitterDescription: >
  MoE hibrid Mamba 31.6B NVIDIA dengan 3B parameter aktif: SWE-bench Verified 75.7, Terminal-Bench 2.1 85.3 (dilaporkan vendor). 97 repo pengkuantuman, Q4_K_M ~24.7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA melancarkan [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) pada 18 Disember 2026, dan ia ialah model pengekodan ejen yang kami tandakan dalam imbasan 21 Disember kami tetapi terpaksa langkau: ketika itu ia belum mempunyai pengkuantuman GGUF. Perkara itu berubah minggu ini — model ini kini mempunyai 97 repo pengkuantuman, daripada Q2_K pada ~16.7 GiB hingga Q8_0, dan binaan llama.cpp terkini membawa sokongan `nemotron_h` MoE yang diperlukan untuk menjalankannya. Bagi model pengekodan berparameter aktif 3B di bawah lesen terbuka, itu ialah calon inferens setempat yang berbaloi untuk diliputi atas kelebihannya sendiri.

## Apa sebenarnya Cascade-3

[Kad model](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) menerangkannya sebagai model Mixture-of-Experts 30B terbuka dengan kira-kira 3B parameter teraktif, dipascalatih daripada [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — asas yang sama seperti Nemotron-Cascade 2. Resipi pasca-latihannya ialah Cascade RL ditambah penyulingan atas-dasar berbilang domain (MOPD), diterapkan ke atas hampir 1 juta persekitaran dan tugasan merangkumi kejuruteraan perisian, penggunaan terminal, pengekodan bahagian hadapan, keselamatan siber, dan penciptaan 3D. Lesennya ialah [Perjanjian Lesen OpenMDW v1.1](https://openmdw.ai/license/1-1/) — permisif, tetapi bukan Apache/MIT; anggap ia sebagai "pemberat terbuka dengan syarat NVIDIA," keluarga yang sama dengan model Nemotron 3.5 Decision yang kami liputi sebelum ini.

## Seni bina: MoE hibrid Mamba

Rentetan seni binanya ialah `NemotronHForCausalLM` (`nemotron_h`), dan angka daripada kad tersebut luar biasa terperinci:

| Sifat | Nilai |
| --- | --- |
| Jumlah parameter | 31,577,937,344 (~31.6B) |
| Parameter teraktif | ~3B (penamaan A3B) |
| Lapisan | 52: 23 Mamba, 23 MoE, 6 perhatian |
| Saiz tersembunyi | 2,688 |
| Pakar terhala | 128, 6 dipilih setiap token; 1 pakar kongsi |
| Kepala perhatian / kepala KV | 32 / 2 (GQA) |
| Perbendaharaan kata | 131,072 |
| Had konteks konfigurasi | 1,048,576 token |

Dua perincian struktur penting untuk kegunaan setempat. Pertama, gabungan lapisan — 23 lapisan Mamba-2, 23 lapisan MoE, dan hanya 6 lapisan perhatian — ialah corak hibrid Nemotron-H: konteks panjang kekal murah kerana kebanyakan lapisan tidak membawa cache KV, dan 6 lapisan perhatian hanya menggunakan 2 kepala KV. Kedua, dengan 128 pakar terhala dan 6 aktif setiap token ditambah satu pakar kongsi, pengiraan setiap token kekal dalam julat A3B walaupun pemberatnya 31.6B — anda membayar memori, bukan FLOP.

Templat sembangnya ialah ChatML dengan mod pemikiran secara lalai (`enable_thinking=True`) dan mod arahan yang memulakan giliran pembantu dengan blok penaakulan kosong; untuk perbualan berbilang giliran ia mengekalkan penaakulan terdahulu melainkan anda menghantar `truncate_history_thinking=True`. Panggilan alat menggunakan format XML Qwen3-Coder, jadi `--tool-call-parser qwen3_coder` milik vLLM dan penghurai penaakulan `nano_v3` yang disertakan mengendalikan kedua-duanya.

## Penanda aras: kuat, tetapi semuanya dilaporkan vendor

Jadual utama kad model, dijalankan dalam abah-abah mini-swe-agent (suhu 1.0, top_p 0.95):

| Penanda aras | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

Bacaan jujur: Cascade-3 menyamai atau mengatasi Qwen4-35B-A3B pada kebanyakan baris ejen (Terminal-Bench 2.1 85.3 lwn 85.7 ialah seri, NL2Repo dan CyberGym ialah kemenangan jelas, DeepSWE dan HLE ialah kekalahan) sambil mengaktifkan hanya 3B parameter. BrowseComp 70.5 dan Tau3 72.9 ialah baris yang paling patut diberi perhatian oleh pembina ejen pelayar — itu ialah penanda aras web/penggunaan alat umum, bukan sekadar kod.

**Belum ada pengukuran bebas lagi.** Setiap skor di atas datang daripada abah-abah NVIDIA sendiri, dan [analisis Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) mengesahkan Artificial Analysis juga belum menyenaraikan skornya. Laporan teknikalnya masih belum diterbitkan, jadi anggap jadual itu sebagai dakwaan vendor sehingga seseorang menjalankannya semula — iaitu jenis perkara yang akan kami uji tanda aras dalam abah-abah WebBrain sendiri sebelum mempercayainya sebagai perancang.

## Pengkuantuman: 97 repo, dan saiznya muat pada 32 GB

Sebab penolakan daripada imbasan terakhir kami — tiada GGUF — sudah tiada. [Pokok model](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) menyenaraikan 97 pengkuantuman; dua yang paling banyak digunakan ialah milik [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) dan [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Saiz perwakilan (bartowski, GB perpuluhan):

| Pengkuantuman | Saiz |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

Perhatikan had bawahnya: walaupun IQ2_XXS ialah ~18 GB kerana jumlah keseluruhan 31.6B parameter adalah nyata — ini ialah model yang berat memori tetapi ringan pengiraan. Pada perkakasan rujukan kami, itu bermakna:

- **RTX 5060 Ti / 4060 Ti 16 GB (kad tunggal):** tiada yang muat sepenuhnya di atas kad; Q2_K/Q3_K_S pada ~16.7–18.2 GiB memerlukan pemindahan tensor pakar ke CPU. Dengan 3B parameter aktif, inferens MoE yang dipindahkan sebenarnya berdaya maju — pakar merangkumi sebahagian besar pemberat dan laluan panasnya kecil.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24.7 GB) muat dengan ruang untuk konteks. Ini ialah rumah kad tunggal yang semula jadi.
- **Tindanan 2x 16 GB (jumlah 32 GB):** Q4_K_M terbahagi dengan kemas merentas kedua-dua kad.

**OpenRouter:** tidak disenaraikan — menyemak [API model](https://openrouter.ai/api/v1/models) pada 23 Disember 2026; tiada entri Cascade-3 wujud, jadi vLLM setempat atau dihoskan sendiri ialah satu-satunya cara untuk menjalankannya.

Untuk llama.cpp, anda memerlukan binaan yang mengenali `nemotron_h` MoE — repo pengkuantuman diuji terhadap binaan dari pertengahan Disember 2026 (contohnya repo Jpluethe memetik llama.cpp `59b7165`; binaan tergabung yang lebih lama dalam aplikasi seperti LM Studio atau Ollama mungkin kekurangan sokongan tersebut). Sokongan vLLM adalah rasmi bermula `vllm>=0.25.1` dengan pemalam penghurai penaakulan `nano_v3`.

## Konteks WebBrain

Cascade-3 disasarkan tepat ke arah niche ejen pengekodan dan ejen terminal, tetapi baris BrowseComp/Tau3 menjadikannya **calon perancang umum** yang munasabah juga: latihan penggunaan alat ejen, mod pemikiran/arahan, dan laluan nyahkod 3B-aktif yang memastikan kependaman terkawal pada perkakasan pengguna. Reka bentuk hibrid Mamba ialah pertaruhan yang menarik — jika dakwaan NVIDIA bahawa lapisan ini berskala hingga konteks 1M bertahan dalam amalan, perancang setempat boleh membawa sejarah pelayaran yang panjang tanpa halangan cache KV yang menghentikan model 30B padat.

Kaveatnya sama seperti setiap keluaran terbuka NVIDIA kebelakangan ini: OpenMDW-1.1 bukan lesen permisif piawai, setiap penanda aras dilaporkan oleh vendor, dan komuniti pengesahan bebas belum sempat mengejarnya. Pantau laporan teknikal dan ujian semula SWE-bench pihak ketiga; jika abah-abah bebas menghasilkan semula angka menghampiri 75.7 pada SWE-bench Verified dengan 3B aktif, ini menjadi model pengekodan ejen setempat lalai. Sehingga itu ia adalah "dakwaan vendor yang kuat, akhirnya boleh dijalankan secara setempat" — berbaloi untuk memuat turun pengkuantuman pada kad 32 GB, belum berbaloi untuk penghijrahan perancang.

**Pautan:** [Kad model](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [Blog penyelidikan NVIDIA](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [GGUF bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Analisis Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)
