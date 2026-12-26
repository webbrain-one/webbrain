---
title: >
  Kami Tidak Perlu Menggelung Granite 4.0 H-Tiny: Mengatasi Qwen3.5-4B pada Ejen Pelayar Sebenar dengan 1B Parameter Aktif
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  Kami menguji sama ada IBM Granite 4.0 H-Tiny (7B-A1B, 36 lapisan Mamba-2 + 4 lapisan Attention) memerlukan gelungan kedalaman berkongsi berat untuk automasi pelayar Long-DOM. Tidak perlu: LoRA SFT bebas gelung ditambah pemangkasan pakar REAP-50 yang ditentukur domain mencapai 94.4% Long-DOM (83.3% pada 64K), 72.0% BFCL v4, dan 47.46% ketepatan alat WebBrain sebenar pada 969 ms TTFA.
excerpt: >
  Kami bermula untuk membina GraniteLoop — versi berulang kedalaman bagi IBM Granite 4.0 H-Tiny (7B keseluruhan, 1B aktif) — bagi mengatasi skor asas Long-DOM grounding sebanyak 50%. Ablasi terkawal membuktikan seni bina hibrid 4-attention langsung bukan kesesakan: LoRA SFT laluan tunggal standard mencapai 94.4% pada DOM 2K–32K, 83.3% pada 64K, dan 47.46% pada 177 pusingan WebBrain sebenar (2×–4× lebih pantas daripada Qwen3.5-4B dan LingLoop-2). Kami melancarkan kedua-dua model 64-pakar (4.23 GB) dan model terpangkas domain 32-pakar REAP-50 (2.39 GB) sebagai BF16, LoRA, dan GGUF di HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Tidak Perlu Gelung - Blog WebBrain
ogTitle: >
  Kami Tidak Perlu Menggelung Granite 4.0 H-Tiny untuk Ejen Pelayar Sebenar
ogDescription: >
  Bagaimana LoRA SFT bebas gelung dan pemangkasan REAP-50 yang ditentukur domain menukar MoE hibrid Mamba-2 1B-aktif menjadi ejen pelayar 64K yang berjalan dalam GPU 8 GB.
twitterTitle: >
  Tidak Perlu Gelung: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94.4% Long-DOM, 83.3% pada 64K, 72.0% BFCL v4, dan 47.46% ketepatan alat WebBrain sebenar pada 969 ms TTFA — dalam llama.cpp standard. BF16, LoRA, dan GGUF dilancarkan.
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

Kami memulakan projek ini dengan jangkaan membina **GraniteLoop**: versi berulang kedalaman berkongsi berat gaya LingLoop bagi [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B keseluruhan, 1B parameter aktif; 36 lapisan Mamba-2, 4 lapisan Attention, 64 pakar MoE terhala). Dalam garis dasar Fasa 0 kami, Granite asal hanya mencatat **50.0%** pada grounding `ref_id` 13 digit Query-First Long-DOM (**20.8%** DOM-First) dan **22.2%** pada 64K — simptom klasik pemampatan keadaan berulang dengan terlalu sedikit lapisan attention.

Sebelum membayar cukai kelajuan ~50% daripada pengulangan kedalaman dan menyelenggara cabang `llama.cpp` tersuai, kami menjalankan kawalan bebas gelung yang ketat: **apa yang berlaku jika kita membetulkan penentukuran pemangkasan dan memberi Granite laluan tunggal latihan WebBrain SFT yang betul?** Jawapannya membalikkan hipotesis asal kami. Hibrid Mamba-2 dengan 4 attention tidak pernah menjadi penghalang — kekurangan pasca-latihanlah puncanya.

## Model yang Dilancarkan (Apache-2.0)

Kedua-dua model penuh 64-pakar (**4.23 GB Q4_K_M**) dan model terpangkas REAP-50 32-pakar kami yang ditentukur WebBrain (**2.39 GB Q4_K_M**, muat dengan selesa di dalam GPU 8 GB pada konteks 32K) dilancarkan secara terbuka sebagai **titik semak gabungan BF16**, **penyesuai LoRA (`r=32`)**, dan **pengkuantitian GGUF (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** untuk `llama.cpp` standard:

| Varian | BF16 Gabungan | Penyesuai LoRA (r=32) | Kuant GGUF |
| --- | --- | --- | --- |
| **64-Expert Full (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Keputusan Penanda Aras (Sifar Kebocoran Data)

Semua model dinilai pada harness RTX 5090 CUDA yang sama (`llama.cpp` b13361; `llama.cpp-ringloop` untuk LingLoop-2) dengan sifar pertindihan antara set latihan/penentukuran dan `bfcl_v4_single_400`, `long_dom_eval` (72 kes merentas 2K–32K), `long_dom_64k_eval` (18 kes), atau `sft-test.jsonl` (177 episod WebBrain sebenar yang diasingkan):

| Model | Saiz Q4_K_M | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Real WB ToolAcc (177) | Real WB Ref (34) | Real WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Pada gesaan 64K DOM sepanjang 172K aksara yang sama persis, penoken Granite menghasilkan **63,476 token** manakala Qwen3.5-4B menghasilkan **87,104 token (+37.3%)** disebabkan cara rentetan `ref_id` 13 digit dikumpulkan. Pada had konteks 88K, 11/18 gesaan Qwen3.5-4B muat (11/11 betul, 6.93 s TTFA); Granite memproses kesemua 18/18 kes dalam **3.86–4.06 s** TTFA.

## Apa yang Sebenarnya Berkesan (dan Apa yang Gagal)

### 1. Mengapa GraniteLoop Dibatalkan

Dalam larian terkawal `v1` kami (hanya 1,181 contoh dihadkan pada 4K token, 15.8 minit latihan pada RTX 5090), Granite **bebas gelung** melonjak daripada **50.0% → 95.8%** pada Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) dan **20.8% → 84.7%** pada DOM-First — mengalahkan kedua-dua Qwen3.5-4B (77.8%) dan LingLoop-2 (66.7%) dengan sifar ID halusinasi. Itu terus menyelesaikan pintu keputusan Go/No-Go: pengulangan kedalaman hanya akan memperlahankan inferens sebanyak 2× dan memerlukan penyelenggaraan enjin tersuai.

### 2. Mengapa Data Penentukuran dan Formula Keserlahon (Saliency) Menentukan Kejayaan REAP-50

Titik semak awam `granite-4.0-h-tiny-reap-50-llmcompressor` oleh AMD memangkas 64 pakar kepada 32 menggunakan 128 sampel matematik. Pada tugasan pelayar, itu menyebabkan kerugian **-14.25 pp** pada BFCL (`72.75% → 58.50%`) dan **-20.8 pp** pada Query-First Long-DOM (`50.0% → 29.2%`).

Kami menentukur semula REAP-50 dalam satu laluan ke hadapan merentas 160 jejak WebBrain, Long-DOM berasingan, dan panggilan fungsi umum (195.8K token) serta membandingkan tiga formula keserlahon sebelum sebarang latihan:

- **`mean` (purata rasmi REAP):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (berwajaran pembantu/panggilan alat):** BFCL **69.50%** (+11.0 pp berbanding AMD), tetapi 32K Long-DOM runtuh kepada 5.6% kerana pakar pembacaan gesaan panjang telah dipangkas.
- **`sum` (norm pengaktifan berwajaran kekerapan):** BFCL **66.50%** (+8.0 pp berbanding AMD) dan **50.0% Long-DOM QF** — **sifar kehilangan grounding** pada pemangkasan 50% (`16K=50.0%`, `32K=44.4%`). Purata pertindihan Jaccard setiap lapisan berbanding topeng AMD hanyalah **0.472** (~11.5 pakar berbeza setiap lapisan).

Lebih baik lagi, kami mengesahkan bahawa blok Q4_K/Q6_K GGUF tidak pernah melintasi sempadan pakar, jadi menghiris sebarang Granite GGUF 64-pakar menjadi model 32-pakar tepat bersaiz 2.39 GB mengambil masa **~20 saat** pada CPU.

### 3. Membaiki Dua Pepijat Latihan Halus (`v1 → v2 → v3 → v4`)

- **Penurunan BFCL dalam `v1` (-6.25 pp):** Pengauditan peringkat baris menunjukkan 80% daripada regresi bersih berpunca daripada ketiadaan **ketidakrelevanan 0-panggilan** dan **2–4 panggilan alat selari**. Menambah contoh bukan-BFCL yang seimbang bagi panggilan tunggal, selari, dan pengecualian memulihkan BFCL serta-merta (`v2: 71.75%`, `v3: 75.00%`).
- **Pemotongan `ref_id` WebBrain sebenar dalam `v1–v3`:** Pada 177 episod sebenar yang diasingkan, `v3` mengatasi Qwen3.5-4B pada ketepatan alat (`41.24%` berbanding `39.55%`) tetapi ketinggalan pada grounding `ref_id` tepat (`11.8%`). Pengauditan mendedahkan dua punca: pemangkas konteks kami sebelum ini kadangkala menggugurkan pusingan `<tool_response>` yang mengandungi `ref_id` emas, dan menu padat 6-alat mengubah taburan berbanding menu 46–50 alat dalam pengeluaran. Dalam `v4` (`2,834` contoh, `max_seq=10,240`), kami memastikan secara ketat pemerhatian `ref_id` emas kekal dalam setiap gesaan dan mendedahkan menu penuh 46–50 alat pada 35% episod sebenar — melonjakkan **64e `v4` kepada 47.46% ketepatan alat (+16.4 pp berbanding asas), 20.6% ketepatan ref, dan 83.3% pada 64K**.

## Latihan Mamba-2 393× Lebih Pantas dengan Triton

Secara lalai, `GraniteMoeHybridMambaLayer.torch_forward` naif dalam `transformers 4.57` HuggingFace mewujudkan tensor fp32 6D yang mengambil masa **67.5 saat dan 28.4 GB VRAM** untuk satu laluan ke hadapan 1,024-token pada RTX 5090. Oleh kerana Mamba-2 SSD tanpa keadaan awal secara matematiknya sama dengan perhatian linear berpintu skalar (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), menampal `torch_forward` dengan kernel Triton terlakur dalam `fla-core` memendekkan masa laluan ke hadapan `L=1024` kepada **172 ms** (sepadan dengan kecerunan ke hadapan dan ke belakang naif dalam julat ralat L2 relatif bf16 0.4–0.7%). Menggabungkannya dengan `torch._grouped_mm` untuk pakar MoE dan unjuran `lm_head` khusus pembantu melalui `logits_to_keep` mengekalkan latihan LoRA penuh `max_seq=10,240` dengan selesa di bawah **18 GB VRAM**.

## Berjalan pada GPU 8 GB Lama (Nota Polaris Vulkan)

Pada **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** tahun 2016 dengan konteks 34K:

- Kedua-dua **Qwen3.5-4B (2.62 GB)** dan **LingLoop-v1 (5.13 GB)** tamat masa (`>600 s`) pada praisi (prefill) 16K.
- **Granite REAP-50 (2.39 GB)** berjalan 100% pada GPU di dalam **5.35 GB VRAM**, mengekalkan **146.7–175.3 tok/s praisi** dan **10.0–10.3 tok/s nyahkod** sehingga ke **32K**.

Satu isu perkakasan sebenar: pada **AMD Polaris (GCN 4.0)** lama, shader Vulkan `ssm_scan` mempunyai keadaan perlumbaan (race condition) yang mencetuskan pengulangan `'GGGG...'` secara berkala pada model hibrid Granite (turut berulang pada titik semak asas IBM yang tidak diubah). Memindahkan hanya tensor skalar/konvolusi SSM `<2 MB` ke CPU menghapuskannya 100% (4/4 padanan tepat, 0 kerosakan) sambil mengekalkan **90–100 tok/s praisi**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

Pada NVIDIA CUDA, Apple Metal, dan pemacu AMD RDNA Vulkan yang lebih baharu, jalankan pemuatan penuh GPU standard tanpa sebarang bendera `-ot`:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Jurang Berbaki & Langkah Seterusnya

Pada pusingan `pageContent` berbilang giliran sebenar dengan aksara lepas JSON dan 49 alat, Qwen3.5-4B masih mendahului dalam penyalinan `ref_id` tepat (`44.1%` berbanding `20.6%`), sebahagian besarnya kerana perhatian padat unggul dalam menyalin digit mentah merentas aksara lepas JSON yang bising apabila satu episod `sft-train.jsonl` hanya mengandungi ~434 baris `ref_id` yang boleh disahkan di bawah 10K token. Mengembangkan jejak `ref_id` berbilang giliran yang disahkan (ditambah penjajaran keutamaan DPO daripada `dpo-train.jsonl`) ialah langkah jelas seterusnya — masih bebas gelung sepenuhnya.
