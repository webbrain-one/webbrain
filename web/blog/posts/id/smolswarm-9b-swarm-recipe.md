---
title: >
  SmolSwarm-9B: resep terbuka Hugging Face untuk melatih model menjadi rekan tim swarm
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face merilis SmolSwarm-9B pada 15 Desember 2026: fine-tune Qwen3.5 9B yang dilatih pada kolaborasi multi-agennya sendiri yang berhasil, dengan resep sepenuhnya terbuka, bobot Apache 2.0, dan quant GGUF mulai 5,68 GB. Empat agen mengalahkan enam belas agen pada anggaran matematika yang sama dengan 4,7x lebih sedikit token.
excerpt: >
  SmolSwarm-9B bukanlah planner yang lebih besar — ini adalah model rekan tim 9B yang di-fine-tune pada 4.119 transkrip kolaborasinya sendiri. Pada AoPS-400, empat model ini mencapai 76,0% di tempat empat agen dasar mencapai 67,7%, dan peningkatannya bertahan untuk tim berjumlah 8 dan 16. Apache 2.0, dataset terbuka, kode pelatihan terbuka, dan GGUF Q4_K_M pada 5,68 GB membuatnya murah untuk diuji sebagai unit verifikasi paralel.
titleTag: >
  Liputan arsitektur SmolSwarm-9B - Blog WebBrain
ogTitle: >
  SmolSwarm-9B: resep terbuka untuk model rekan tim swarm
ogDescription: >
  Arsitektur, resep self-distillation, benchmark kolaborasi, dan ukuran quant GGUF untuk model rekan tim multi-agen 9B dari Hugging Face.
twitterTitle: >
  SmolSwarm-9B: model rekan tim 9B, GGUF 5,68 GB
twitterDescription: >
  Qwen3.5-9B yang di-fine-tune pada transkrip swarm-nya sendiri. Tanpa orkestrator, papan pesan bersama, 76,0% Team@4 pada AoPS-400. Apache 2.0.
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

Hugging Face merilis [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) pada pertengahan Desember 2026, dan ini adalah salah satu dari sedikit rilis berbobot terbuka terbaru yang menarik karena alasan struktural, bukan sekadar skala mentah. Ia bukan planner yang lebih besar. Ia adalah model 9B yang di-fine-tune untuk melakukan satu tugas spesifik dengan baik: menjadi rekan tim di dalam swarm yang berisi salinan dirinya sendiri. Bobotnya berlisensi Apache 2.0, data pelatihan serta resepnya terbuka sepenuhnya, dan [repo GGUF](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) resminya mulai dari 5,68 GB — cukup kecil untuk menjalankan empat agen pada satu kartu 16 GB.

## Apa sebenarnya SmolSwarm-9B

Versi ringkas dari [model card](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): beberapa agen menerima masalah yang sama dan mengerjakannya secara paralel di papan pesan bersama. Mereka mengunggah rencana dan hasil parsial, memeriksa pekerjaan satu sama lain dengan kode, dan mempertahankan jawaban masing-masing kecuali ada yang menunjuk kesalahan yang konkret. Tidak ada orkestrator — para agen mengatur diri sendiri di papan melalui tiga tool (`message_board.post`, `message_board.read`, `message_board.wait`) di dalam sandbox yang dilengkapi shell dan interpreter Python.

Pelatihannya adalah bagian yang menarik. Ini adalah **self-distillation tanpa guru yang lebih kuat**:

- Model dasar Qwen3.5-9B dijalankan dalam tim beranggotakan empat agen pada 4.703 soal matematika kompetisi.
- Tim hanya menyimpan transkrip di mana tim mencapai jawaban yang benar **dan** para agen benar-benar berkolaborasi (mengunggah rencana, memeriksa silang, merevisi setelah membaca papan).
- Hasilnya adalah [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4.119 transkrip tersaring atas 1.953 soal, 102,4M token, 52,6M di antaranya adalah token assistant-loss.
- SFT full-parameter pada Qwen3.5-9B selama 3 epoch (387 langkah, puncak LR 1e-5), dengan loss yang dihitung hanya pada giliran agen itu sendiri sehingga model tidak pernah berlatih pada unggahan rekan setimnya. Konfigurasi pelatihan bersifat publik di [repo smol-swarm](https://github.com/huggingface/smol-swarm).

Tanpa demonstrasi manusia, tanpa model guru yang lebih besar, tanpa RL. Hanya menyaring eksekusi tim Anda sendiri yang berhasil lalu melakukan fine-tuning di atasnya.

## Arsitektur

SmolSwarm-9B mempertahankan arsitektur [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) tanpa perubahan:

| Properti | Nilai |
| --- | --- |
| Parameter | ~9B (padat) |
| Basis | Qwen/Qwen3.5-9B |
| Atensi | Hibrida: atensi linear Gated DeltaNet diselingi dengan gated full attention pada rasio 3:1 |
| Visi | Encoder visi asli Qwen3.5 dipertahankan |
| Konteks | Menerima 262.144 token; contoh pelatihan hingga 131.072 |
| Thinking | Dilatih dan dievaluasi dengan `enable_thinking=False` |
| Bawaan sampling | temperature 1.0, top-p 1.0, top-k 40 (dari `generation_config.json`) |
| Lisensi | Apache 2.0 |

Dua detail penerapan patut dicatat. Pertama, checkpoint membawa **template obrolan prefix-preserving**: giliran sebelumnya dirender persis seperti sebelumnya, sehingga lintasan agen multi-turn yang panjang menggunakan ulang KV cache dari satu giliran ke giliran berikutnya — relevan langsung untuk loop swarm di mana papan terus bertambah setiap giliran. Kedua, model dilatih dengan pemanggilan tool melalui harness Qwen3, dan Hugging Face menyajikannya dengan vLLM menggunakan `--tool-call-parser qwen3_coder` dan `--max-model-len 262144`.

## Angka kolaborasi

Dari evaluasi di model card (seluruhnya internal harness, protokol yang sama untuk model dasar dan fine-tune):

| Pengaturan | AoPS-400 Team@4 | Catatan |
| --- | --- | --- |
| 4 agen dasar Qwen3.5-9B | 67,7% | Tim acuan |
| 4 agen SmolSwarm-9B | **76,0%** | Pengaturan terlatih |
| 1 agen, total anggaran token yang sama | 65,0% | Baseline serial |
| 4 agen SmolSwarm vs 16 agen dasar | setara | Dengan **4,7x lebih sedikit token output** |

Klaim generalisasinya adalah hal yang patut dipantau: mereka hanya melatih dengan tim beranggotakan empat, tetapi peningkatan bertahan untuk tim berjumlah 8 dan 16 pada AoPS, dan terbawa ke SmallMath-600 — benchmark yang tidak mereka latih (85,2% vs 80,5% untuk tim dasar). Latensi jalur kritis sekitar 2,5x lebih cepat dibandingkan anggaran agen tunggal serial.

Model card juga luar biasa jujur mengenai apa yang bukan menjadi kemampuannya:

- **Khusus matematika.** Semua data pelatihan adalah matematika kompetisi. Resep ini dirancang agar dapat dibawa ke rekayasa perangkat lunak, tetapi belum dilatih maupun dievaluasi di sana.
- **Bukan penalar solo yang lebih baik.** Dengan anggaran seukuran tim, satu agen SmolSwarm tidak lebih baik daripada satu agen dasar (65,0% vs 65,5% pada AoPS-400). Peningkatan berasal dari kolaborasi, bukan dari model yang lebih kuat.
- **Terikat harness.** Ia belajar berkolaborasi di dalam pengaturan spesifik (papan bersama, sandbox, instruksi `team.md`, daftar periksa bangun). Prompt atau format tool lain mungkin berperilaku berbeda.
- **Kolaborasi belum sempurna.** Agen jarang menyapa rekan tim secara spesifik, dan penulis tidak mengukur seberapa sering mereka setuju tanpa memeriksa.

**Belum ada benchmark pihak ketiga yang independen** — setiap angka di atas berasal dari harness evaluasi dan model card milik Hugging Face sendiri. [Postingan blog HF](https://huggingface.co/blog/smolswarm) dan [repo smol-swarm](https://github.com/huggingface/smol-swarm) memuat angka yang sama.

## Kuantisasi dan kecocokan lokal

Repo GGUF resmi mencantumkan setiap quant beserta ukuran di disk-nya:

| Berkas | Ukuran |
| --- | --- |
| Q4_K_M | 5,68 GB |
| Q5_K_M | 6,58 GB |
| Q6_K | 7,46 GB |
| Q8_0 | 9,53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5,97 – 12,97 GB |
| BF16 | 17,92 GB |
| mmproj-BF16 (visi) | 0,92 GB |

Baris peluncuran llama.cpp di model card sendiri menjalankan `Q8_0` dengan `-ngl 999 -fa on`, KV cache terkuantisasi (`-ctk q8_0 -ctv q8_0`), `-c 262144`, dan `-np 4` — empat slot paralel untuk empat agen swarm. Pada kartu 16 GB, Q4_K_M atau Q5_K_M menyisakan ruang untuk empat konteks; Q8_0 muat untuk satu atau dua. Ini adalah model di mana pola swarm terjangkau secara lokal: intinya adalah menjalankan beberapa agen, dan 5,68 GB per agen menjadikannya latihan pada satu GPU.

Model ini **tidak terdaftar di OpenRouter** (diverifikasi terhadap API model OpenRouter pada 22 Desember 2026), sehingga vLLM lokal atau hosting mandiri adalah satu-satunya jalur penyajian.

## Mengapa hal ini penting bagi WebBrain

Pekerjaan planner WebBrain sebagian besar tentang satu model kuat yang membuat satu aksi berikutnya yang tepat. SmolSwarm menunjuk ke sumbu lain: **verifikasi paralel yang murah**. Empat agen 9B yang saling memeriksa rencana di papan bersama memiliki profil kegagalan yang berbeda dari satu planner 35B — lebih banyak komputasi redundan, lebih sedikit penalaran titik kegagalan tunggal, dan tagihan token yang turun saat tim mencapai konvergensi (angka 4,7x tersebut).

Tiga poin penting yang konkret:

1. **Resepnya lebih mudah dipindahkan daripada bobotnya.** Rekan tim 9B khusus matematika bukanlah kandidat planner WebBrain, tetapi "saring transkrip multi-agen Anda sendiri yang berhasil dan lakukan SFT di atasnya" adalah loop pelatihan yang dapat kita jalankan pada jejak agen kita sendiri — skema dataset, aturan penyaringan, dan konfigurasi semuanya bersifat publik.
2. **Template prefix-preserving adalah infrastruktur yang diremehkan.** Jika WebBrain kelak menjalankan swarm multi-turn bergaya papan, penggunaan ulang KV-cache antar giliran adalah pembeda antara terjangkau dan tidak.
3. **Bagian kejujuran adalah tolok ukurnya.** "Bukan penalar solo yang lebih baik", "terikat harness", "verifikasi hasil penting secara independen" — model card ini memberi tahu Anda persis apa arti angka-angkanya, lebih dari yang dilakukan kebanyakan rilis lain.

Status: layak dipantau, belum layak diadopsi hari ini. Jika Hugging Face atau pihak lain memperluas resepnya melampaui matematika — repo menyebut rekayasa perangkat lunak sebagai domain sasaran berikutnya — model rekan tim 9B pada harga ini menjadi blok bangunan yang serius untuk sistem agen paralel. Sampai saat itu, ini adalah resep untuk dipelajari dan model untuk disimpan di rak.

## Sumber

- Model card: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- Repo GGUF: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Data pelatihan: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Kode + resep: https://github.com/huggingface/smol-swarm
- Postingan blog HF: https://huggingface.co/blog/smolswarm
- Kerangka swarm: https://github.com/huggingface/legion