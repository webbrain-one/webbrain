---
title: >
  Kami Tidak Perlu Melakukan Loop pada Granite 4.0 H-Tiny: Mengalahkan Qwen3.5-4B pada Agen Browser Nyata dengan 1B Parameter Aktif
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  Kami menguji apakah IBM Granite 4.0 H-Tiny (7B-A1B, 36 lapisan Mamba-2 + 4 lapisan Attention) memerlukan depth looping berbagi bobot untuk otomatisasi browser Long-DOM. Ternyata tidak: LoRA SFT tanpa loop ditambah pemangkasan pakar REAP-50 yang dikalibrasi domain mencapai 94,4% Long-DOM (83,3% pada 64K), 72,0% BFCL v4, dan 47,46% akurasi alat WebBrain nyata pada 969 ms TTFA.
excerpt: >
  Kami awalnya berencana membangun GraniteLoop — versi depth-recurrent dari IBM Granite 4.0 H-Tiny (7B total, 1B aktif) — untuk melampaui skor dasar Long-DOM grounding-nya yang hanya 50%. Ablasi terkontrol membuktikan bahwa arsitektur hibrida 4-attention sama sekali bukan penghambatnya: LoRA SFT single-pass standar mencapai 94,4% pada DOM 2K–32K, 83,3% pada 64K, dan 47,46% pada 177 giliran WebBrain nyata (2×–4× lebih cepat daripada Qwen3.5-4B dan LingLoop-2). Kami merilis model 64-pakar (4,23 GB) dan model REAP-50 32-pakar yang dipangkas sesuai domain (2,39 GB) dalam format BF16, LoRA, dan GGUF di HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Tanpa Perlu Loop - Blog WebBrain
ogTitle: >
  Kami Tidak Perlu Melakukan Loop pada Granite 4.0 H-Tiny untuk Agen Browser Nyata
ogDescription: >
  Bagaimana LoRA SFT tanpa loop dan pemangkasan REAP-50 yang dikalibrasi domain mengubah MoE hibrida Mamba-2 1B-aktif menjadi agen browser 64K yang berjalan di dalam GPU 8 GB.
twitterTitle: >
  Tanpa Perlu Loop: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94,4% Long-DOM, 83,3% pada 64K, 72,0% BFCL v4, dan 47,46% akurasi alat WebBrain nyata pada 969 ms TTFA — di llama.cpp standar. BF16, LoRA, dan GGUF telah dirilis.
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Kami memulai proyek ini dengan ekspektasi membangun **GraniteLoop**: versi bergaya LingLoop yang bersifat depth-recurrent dan berbagi bobot dari [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B total, 1B parameter aktif; 36 lapisan Mamba-2, 4 lapisan Attention, 64 pakar MoE terarah). Pada baseline Fase 0 kami, Granite yang belum disentuh hanya meraih **50.0%** pada grounding `ref_id` 13 digit Long-DOM Query-First (**20.8%** pada DOM-First) dan **22.2%** pada 64K — gejala klasik kompresi state rekuren dengan jumlah lapisan atensi yang terlalu sedikit.

Sebelum membayar pajak kecepatan ~50% dari rekurensi kedalaman dan memelihara fork `llama.cpp` khusus, kami menjalankan kontrol ketat tanpa loop: **apa yang terjadi jika kita memperbaiki kalibrasi pemangkasan dan memberi Granite single-pass pelatihan SFT WebBrain yang tepat?** Jawabannya membalikkan hipotesis awal kami. Hibrida Mamba-2 dengan 4 atensi tidak pernah menjadi tembok penghalang — yang kurang hanyalah post-training.

## Model yang Dirilis (Apache-2.0)

Baik model penuh 64-pakar (**4.23 GB Q4_K_M**) maupun model pangkas REAP-50 32-pakar yang dikalibrasi untuk WebBrain (**2.39 GB Q4_K_M**, muat dengan nyaman di dalam GPU 8 GB pada konteks 32K) dirilis secara publik sebagai **checkpoint gabungan BF16**, **adapter LoRA (`r=32`)**, dan **kuantisasi GGUF (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** untuk `llama.cpp` standar:

| Varian | BF16 Gabungan | Adapter LoRA (r=32) | Kuantisasi GGUF |
| --- | --- | --- | --- |
| **Penuh 64-Pakar (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **REAP-50 32-Pakar (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Hasil Benchmark (Nol Kebocoran Data)

Semua model dievaluasi pada perangkat uji CUDA RTX 5090 yang sama (`llama.cpp` b13361; `llama.cpp-ringloop` untuk LingLoop-2) dengan nol tumpang tindih antara set pelatihan/kalibrasi dan `bfcl_v4_single_400`, `long_dom_eval` (72 kasus di 2K–32K), `long_dom_64k_eval` (18 kasus), maupun `sft-test.jsonl` (177 episode WebBrain nyata yang disisihkan):

| Model | Ukuran Q4_K_M | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | WB ToolAcc Nyata (177) | WB Ref Nyata (34) | WB TTFA Nyata |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Pada prompt DOM 64K berkarakter 172K yang persis sama, tokenizer Granite menghasilkan **63,476 token** sementara Qwen3.5-4B menghasilkan **87,104 token (+37.3%)** akibat cara pengelompokan string `ref_id` 13 digit. Pada batas konteks 88K, hanya 11/18 prompt Qwen3.5-4B yang muat (11/11 benar, 6.93 s TTFA); Granite memproses seluruh 18/18 kasus dalam **3.86–4.06 s** TTFA.

## Apa yang Benar-Benar Berhasil (dan Apa yang Gagal)

### 1. Mengapa GraniteLoop Dibatalkan

Dalam uji terkontrol `v1` kami (hanya 1,181 contoh yang dibatasi pada 4K token, 15.8 menit pelatihan di satu RTX 5090), Granite **tanpa loop** melonjak dari **50.0% → 95.8%** pada Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) dan **20.8% → 84.7%** pada DOM-First — mengalahkan baik Qwen3.5-4B (77.8%) maupun LingLoop-2 (66.7%) dengan nol ID halusinasi. Itu langsung memutuskan gerbang Go/No-Go: rekurensi kedalaman hanya akan memperlambat inferensi sebesar 2× dan mengharuskan pemeliharaan engine khusus.

### 2. Mengapa Data Kalibrasi dan Rumus Saliency Menentukan REAP-50

Checkpoint publik AMD `granite-4.0-h-tiny-reap-50-llmcompressor` memangkas 64 pakar menjadi 32 menggunakan 128 sampel matematika. Pada tugas browser hal tersebut menurunkan **-14.25 pp** di BFCL (`72.75% → 58.50%`) dan **-20.8 pp** di Query-First Long-DOM (`50.0% → 29.2%`).

Kami mengkalibrasi ulang REAP-50 dalam satu forward pass atas 160 jejak WebBrain, Long-DOM terpisah, dan pemanggilan fungsi umum (195.8K token) serta membandingkan tiga rumus saliency sebelum pelatihan apa pun:

- **`mean` (rata-rata resmi REAP):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (berbobot asisten/panggilan alat):** BFCL **69.50%** (+11.0 pp vs AMD), tetapi Long-DOM 32K anjlok ke 5.6% karena pakar pembaca prompt panjang ikut terpangkas.
- **`sum` (norma aktivasi berbobot frekuensi):** BFCL **66.50%** (+8.0 pp vs AMD) dan **50.0% Long-DOM QF** — **nol kehilangan grounding** pada pemangkasan 50% (`16K=50.0%`, `32K=44.4%`). Rata-rata tumpang tindih Jaccard per lapisan terhadap mask AMD hanya **0.472** (~11.5 pakar berbeda per lapisan).

Lebih baik lagi, kami memastikan bahwa blok GGUF Q4_K/Q6_K tidak pernah melintasi batas pakar, sehingga memotong GGUF Granite 64-pakar mana pun menjadi model 32-pakar 2.39 GB yang persis hanya memakan waktu **~20 detik** di CPU.

### 3. Memperbaiki Dua Bug Pelatihan Halus (`v1 → v2 → v3 → v4`)

- **Penurunan BFCL di `v1` (-6.25 pp):** Audit tingkat baris menunjukkan 80% regresi bersih berasal dari kurangnya **ketidakrelevanan 0-panggilan** dan **2–4 panggilan alat paralel**. Menambahkan contoh tunggal, paralel, dan abstensi non-BFCL yang seimbang langsung memulihkan BFCL (`v2: 71.75%`, `v3: 75.00%`).
- **Pemotongan `ref_id` WebBrain nyata di `v1–v3`:** Pada 177 episode nyata yang disisihkan, `v3` mengalahkan Qwen3.5-4B dalam akurasi alat (`41.24%` vs `39.55%`) tetapi tertinggal dalam grounding `ref_id` persis (`11.8%`). Audit mengungkap dua penyebab: pemangkas konteks kami sebelumnya terkadang membuang giliran `<tool_response>` yang memuat `ref_id` emas, dan menu ringkas 6 alat menggeser distribusi dibandingkan menu produksi berisi 46–50 alat. Di `v4` (`2,834` contoh, `max_seq=10,240`), kami secara ketat menjamin observasi `ref_id` emas tetap berada di setiap prompt dan memaparkan menu penuh 46–50 alat pada 35% episode nyata — mendorong **64e `v4` ke 47.46% akurasi alat (+16.4 pp di atas dasar), 20.6% ref persis, dan 83.3% pada 64K**.

## Pelatihan Mamba-2 393× Lebih Cepat dengan Triton

Secara bawaan, implementasi naif `GraniteMoeHybridMambaLayer.torch_forward` di HuggingFace `transformers 4.57` mewujudkan tensor fp32 6D yang memakan **67.5 detik dan 28.4 GB VRAM** untuk satu forward pass 1,024-token pada RTX 5090. Karena Mamba-2 SSD tanpa initial state secara matematis identik dengan linear attention berpintu skalar (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), menambal `torch_forward` dengan kernel Triton terfusi di `fla-core` memangkas waktu forward `L=1024` menjadi **172 ms** (cocok dengan gradien forward dan backward naif dalam galat L2 relatif bf16 0.4–0.7%). Menggabungkannya dengan `torch._grouped_mm` untuk pakar MoE dan proyeksi `lm_head` khusus asisten melalui `logits_to_keep` menjaga pelatihan LoRA penuh `max_seq=10,240` nyaman di bawah **18 GB VRAM**.

## Berjalan pada GPU 8 GB Lawas (Catatan Polaris Vulkan)

Pada **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** tahun 2016 dengan konteks 34K:

- **Qwen3.5-4B (2.62 GB)** dan **LingLoop-v1 (5.13 GB)** keduanya mengalami timeout (`>600 s`) pada prefill 16K.
- **Granite REAP-50 (2.39 GB)** berjalan 100% di GPU dalam **5.35 GB VRAM**, mempertahankan **146.7–175.3 tok/s prefill** dan **10.0–10.3 tok/s decode** hingga **32K**.

Satu kendala perangkat keras nyata: pada **AMD Polaris (GCN 4.0)** lawas, shader Vulkan `ssm_scan` memiliki race condition yang memicu pengulangan `'GGGG...'` sesekali pada model hibrida Granite (juga direproduksi pada checkpoint dasar IBM yang belum disentuh). Memindahkan hanya tensor skalar/conv SSM berukuran `<2 MB` ke CPU menghilangkannya 100% (4/4 cocok persis, 0 korupsi) sambil mempertahankan **90–100 tok/s prefill**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

Pada NVIDIA CUDA, Apple Metal, dan driver Vulkan AMD RDNA yang lebih baru, jalankan offload GPU penuh standar tanpa flag `-ot` apa pun:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Celah yang Tersisa & Langkah Berikutnya

Pada giliran multi-turn nyata `pageContent` ber-escape JSON dengan 49 alat, Qwen3.5-4B masih unggul dalam menyalin `ref_id` persis (`44.1%` vs `20.6%`), terutama karena dense attention unggul dalam menyalin digit mentah melintasi escape JSON yang bising ketika satu episode `sft-train.jsonl` hanya berisi ~434 baris `ref_id` terverifikasi di bawah 10K token. Memperluas jejak `ref_id` multi-turn terverifikasi (ditambah penyelarasan preferensi DPO dari `dpo-train.jsonl`) adalah pengungkit berikutnya yang jelas — tetap sepenuhnya tanpa loop.
