---
title: >
  SmolSwarm-9B: resipi terbuka Hugging Face untuk melatih model menjadi rakan sepasukan kawanan
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face melancarkan SmolSwarm-9B pada 15 Disember 2026: talaan halus Qwen3.5 9B yang dilatih pada kerjasama berbilang ejennya sendiri yang berjaya, dengan resipi terbuka sepenuhnya, pemberat Apache 2.0, dan pengkuantuman GGUF dari 5.68 GB. Empat ejen mengatasi enam belas pada bajet matematik yang sama dengan 4.7x lebih sedikit token.
excerpt: >
  SmolSwarm-9B bukan perancang yang lebih besar — ia ialah model rakan sepasukan 9B yang ditala halus pada 4,119 transkrip kerjasamanya sendiri. Pada AoPS-400, empat daripadanya mencapai 76.0% berbanding empat ejen asas pada 67.7%, dan peningkatan ini kekal untuk pasukan 8 dan 16. Apache 2.0, set data terbuka, kod latihan terbuka, dan GGUF Q4_K_M pada 5.68 GB menjadikannya murah untuk diuji sebagai unit pengesahan selari.
titleTag: >
  Liputan seni bina SmolSwarm-9B - Blog WebBrain
ogTitle: >
  SmolSwarm-9B: resipi terbuka untuk model rakan sepasukan kawanan
ogDescription: >
  Seni bina, resipi penyulingan kendiri, penanda aras kerjasama, dan saiz pengkuantuman GGUF untuk model rakan sepasukan berbilang ejen 9B Hugging Face.
twitterTitle: >
  SmolSwarm-9B: model rakan sepasukan 9B, GGUF 5.68 GB
twitterDescription: >
  Qwen3.5-9B ditala halus pada transkrip kawanannya sendiri. Tiada orkestrator, papan mesej kongsi, 76.0% Team@4 pada AoPS-400. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face melancarkan [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) pada pertengahan Disember 2026, dan ia ialah salah satu daripada sedikit keluaran pemberat terbuka terkini yang menarik atas sebab struktur dan bukan sekadar skala mentah. Ia bukan perancang yang lebih besar. Ia ialah model 9B yang ditala halus untuk melakukan satu kerja khusus dengan baik: menjadi rakan sepasukan di dalam kawanan salinan dirinya sendiri. Pemberatnya ialah Apache 2.0, data latihan dan resipinya terbuka sepenuhnya, dan [repo GGUF](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) rasmi bermula pada 5.68 GB — cukup kecil untuk menjalankan empat ejen pada satu kad 16 GB.

## Apa sebenarnya SmolSwarm-9B

Ringkasan daripada [kad model](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): beberapa ejen menerima masalah yang sama dan mengerjakannya secara selari pada papan mesej kongsi. Mereka menyiarkan rancangan dan hasil separa, menyemak kerja satu sama lain dengan kod, dan mengekalkan jawapan sendiri melainkan seseorang menunjukkan ralat yang konkrit. Tiada orkestrator — ejen mengatur diri mereka di papan tersebut melalui tiga alat (`message_board.post`, `message_board.read`, `message_board.wait`) di dalam sandbox yang mempunyai shell dan pentafsir Python.

Bahagian yang menarik ialah latihannya. Ini ialah **penyulingan kendiri tanpa guru yang lebih kuat**:

- Qwen3.5-9B asas dijalankan dalam pasukan empat ejen pada 4,703 masalah matematik pertandingan.
- Pasukan itu hanya menyimpan transkrip apabila pasukan mencapai jawapan yang betul **dan** ejen benar-benar bekerjasama (menyiarkan rancangan, menyemak silang, menyemak semula selepas membaca papan).
- Hasilnya ialah [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4,119 transkrip tertapis merentasi 1,953 masalah, 102.4M token, 52.6M daripadanya token kehilangan pembantu.
- SFT parameter penuh pada Qwen3.5-9B selama 3 epok (387 langkah, LR puncak 1e-5), dengan kehilangan dikira hanya pada giliran ejen itu sendiri supaya model tidak pernah berlatih pada hantaran rakan sepasukan. Konfigurasi latihan tersedia secara umum dalam [repo smol-swarm](https://github.com/huggingface/smol-swarm).

Tiada demonstrasi manusia, tiada model guru yang lebih besar, tiada RL. Hanya menapis larian pasukan sendiri yang berjaya dan menala halus ke atasnya.

## Seni bina

SmolSwarm-9B mengekalkan seni bina [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) tanpa perubahan:

| Sifat | Nilai |
| --- | --- |
| Parameter | ~9B (padat) |
| Asas | Qwen/Qwen3.5-9B |
| Perhatian | Hibrid: perhatian linear Gated DeltaNet berselang-seli dengan perhatian penuh berget pada nisbah 3:1 |
| Penglihatan | Pengekod penglihatan Qwen3.5 asal dikekalkan |
| Konteks | Menerima 262,144 token; contoh latihan sehingga 131,072 |
| Pemikiran | Dilatih dan dinilai dengan `enable_thinking=False` |
| Lalai pensampelan | suhu 1.0, top-p 1.0, top-k 40 (daripada `generation_config.json`) |
| Lesen | Apache 2.0 |

Dua perincian penggunaan wajar diberi perhatian. Pertama, titik semak ini membekalkan **templat sembang pemelihara awalan**: giliran terdahulu dipaparkan sama seperti sebelumnya, jadi trajektori ejen berbilang giliran yang panjang menggunakan semula cache KV dari satu giliran ke giliran seterusnya — relevan secara langsung untuk gelung kawanan di mana papan bertambah setiap giliran. Kedua, model ini dilatih dengan panggilan alat melalui abah-abah Qwen3, dan Hugging Face menyajikannya dengan vLLM menggunakan `--tool-call-parser qwen3_coder` dan `--max-model-len 262144`.

## Angka kerjasama

Daripada penilaian kad model (semuanya dalaman abah-abah, protokol yang sama untuk asas dan talaan halus):

| Tetapan | AoPS-400 Team@4 | Nota |
| --- | --- | --- |
| 4 ejen Qwen3.5-9B asas | 67.7% | Pasukan rujukan |
| 4 ejen SmolSwarm-9B | **76.0%** | Tetapan terlatih |
| 1 ejen, jumlah bajet token sama | 65.0% | Garis asas bersiri |
| 4 ejen SmolSwarm lwn 16 ejen asas | setara | Dengan **4.7x lebih sedikit token output** |

Dakwaan generalisasi ialah perkara yang patut diperhatikan: mereka melatih hanya dengan pasukan empat, tetapi peningkatan kekal untuk pasukan 8 dan 16 pada AoPS, dan terbawa ke SmallMath-600 — penanda aras yang tidak dilatih oleh mereka (85.2% berbanding 80.5% untuk pasukan asas). Kependaman laluan kritikal adalah kira-kira 2.5x lebih pantas daripada bajet ejen tunggal bersiri.

Kad tersebut juga luar biasa jujur tentang apa yang bukan keupayaan model ini:

- **Matematik sahaja.** Semua data latihan ialah matematik pertandingan. Resipi ini direka untuk dibawa ke kejuruteraan perisian, tetapi ia belum dilatih atau dinilai di sana.
- **Bukan penaakul solo yang lebih baik.** Dengan bajet bersaiz pasukan, satu ejen SmolSwarm tidak lebih baik daripada satu ejen asas (65.0% berbanding 65.5% pada AoPS-400). Peningkatan datang daripada kerjasama, bukan daripada model yang lebih kuat.
- **Terikat pada abah-abah.** Ia belajar bekerjasama dalam tetapan tertentu (papan kongsi, sandbox, arahan `team.md`, senarai semak bangun). Prompt atau format alat lain mungkin berkelakuan berbeza.
- **Kerjasama tidak sempurna.** Ejen jarang menyapa rakan sepasukan tertentu, dan pengarang tidak mengukur berapa kerap mereka bersetuju tanpa menyemak.

**Belum ada penanda aras pihak ketiga bebas lagi** — setiap nombor di atas datang daripada abah-abah penilaian dan kad model Hugging Face sendiri. [Catatan blog HF](https://huggingface.co/blog/smolswarm) dan [repo smol-swarm](https://github.com/huggingface/smol-swarm) membawa angka yang sama.

## Pengkuantuman dan kesesuaian setempat

Repo GGUF rasmi menyenaraikan setiap pengkuantuman bersama saiz pada cakera:

| Fail | Saiz |
| --- | --- |
| Q4_K_M | 5.68 GB |
| Q5_K_M | 6.58 GB |
| Q6_K | 7.46 GB |
| Q8_0 | 9.53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5.97 – 12.97 GB |
| BF16 | 17.92 GB |
| mmproj-BF16 (penglihatan) | 0.92 GB |

Baris pelancaran llama.cpp kad itu sendiri menjalankan `Q8_0` dengan `-ngl 999 -fa on`, cache KV terkuantum (`-ctk q8_0 -ctv q8_0`), `-c 262144`, dan `-np 4` — empat slot selari untuk empat ejen kawanan. Pada kad 16 GB, Q4_K_M atau Q5_K_M meninggalkan ruang untuk empat konteks; Q8_0 memuatkan satu atau dua. Ini ialah model di mana corak kawanan mampu milik secara setempat: keseluruhan tujuannya ialah menjalankan beberapa ejen, dan 5.68 GB setiap ejen menjadikannya latihan satu GPU.

Model ini **tidak disenaraikan di OpenRouter** (disahkan terhadap API model OpenRouter pada 22 Disember 2026), jadi vLLM setempat atau dihoskan sendiri ialah satu-satunya laluan penyajian.

## Mengapa ia penting untuk WebBrain

Kerja perancang WebBrain kebanyakannya tentang satu model kuat yang membuat satu tindakan seterusnya yang baik. SmolSwarm menunjuk ke arah paksi lain: **pengesahan selari yang murah**. Empat ejen 9B yang menyemak silang rancangan pada papan kongsi mempunyai profil kegagalan yang berbeza daripada satu perancang 35B — lebih banyak pengiraan berlebihan, kurang penaakulan titik kegagalan tunggal, dan bil token yang turun apabila pasukan menumpu (angka 4.7x).

Tiga pengajaran konkrit:

1. **Resipinya lebih mudah dipindahkan daripada pemberatnya.** Rakan sepasukan 9B matematik sahaja bukan calon perancang WebBrain, tetapi "tapis transkrip berbilang ejen anda sendiri yang berjaya dan lakukan SFT padanya" ialah gelung latihan yang boleh kami jalankan pada jejak ejen kami sendiri — skema set data, peraturan penapisan, dan konfigurasi semuanya terbuka.
2. **Templat pemelihara awalan ialah infrastruktur yang dipandang rendah.** Jika WebBrain pernah menjalankan kawanan berbilang giliran gaya papan, penggunaan semula cache KV merentas giliran ialah perbezaan antara mampu milik dan tidak.
3. **Bahagian kejujuran ialah penanda arasnya.** "Bukan penaakul solo yang lebih baik," "terikat pada abah-abah," "sahkan keputusan penting secara bebas" — kad ini memberitahu anda dengan tepat apa maksud angka tersebut, lebih daripada kebanyakan keluaran lain.

Status: berbaloi untuk dipantau, belum berbaloi untuk diterima pakai hari ini. Jika Hugging Face atau sesiapa sahaja memperluaskan resipi ini melangkaui matematik — repo menyatakan kejuruteraan perisian ialah domain sasaran seterusnya — model rakan sepasukan 9B pada harga ini menjadi blok binaan yang serius untuk sistem ejen selari. Sehingga itu, ia ialah resipi untuk dikaji dan model untuk disimpan di rak.

## Sumber

- Kad model: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- Repo GGUF: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Data latihan: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Kod + resipi: https://github.com/huggingface/smol-swarm
- Catatan blog HF: https://huggingface.co/blog/smolswarm
- Rangka kerja kawanan: https://github.com/huggingface/legion
