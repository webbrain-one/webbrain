---
title: >
  Benchmark Mode Visi V51: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Memperkenalkan rangkaian benchmark Mode Visi V51 dari WebBrain di atas 32 kasus routing Turn-1, 24 skenario pemulihan visual multi-giliran, dan 12 episode Playwright langsung pada RTX 5090 — membandingkan model sumber terbuka utama (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) bersama model kompak 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Kami memensiunkan benchmark lama berbasis AX-tree dan caption-saja lalu membangun rangkaian Mode Visi V51: 68 pemeriksaan deterministik di seluruh grounding Turn-1, pemulihan patch/zoom multi-giliran, dan loop Playwright langsung. Pada RTX 5090, Qwen4-35B-A3B Ultra menyapu bersih ketiga trek Visi (84.4% / 91.7% / 66.7%), sementara telemetri perangkat keras kami menunjukkan mengapa model mungil 2B–3B menukar komputasi, pembengkakan RAM KV-cache, dan guardrail keselamatan dengan cara yang berbeda.
titleTag: >
  Benchmark Mode Visi V51: Perbandingan Model Agen Browser Sumber Terbuka - Blog WebBrain
ogTitle: >
  Benchmark Mode Visi V51: Model Sumber Terbuka Utama & Kompak pada RTX 5090
ogDescription: >
  Seluruh tingkat kelulusan, latensi, VRAM, dan telemetri tok/s untuk Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B, dan LFM3-VL-2B.
twitterTitle: >
  Benchmark Mode Visi V51: 7 Model Terbuka pada RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra memimpin Mode Visi (84.4% Turn-1, 91.7% Skenario, 66.7% E2E). Plus cerita nyata komputasi & VRAM RTX 5090 pada Nanbeige4.3-3B, LingLoop-2, Compass v6 2B, dan LFM3-VL-2B.
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  Benchmark blog kami yang lama mengukur dump Accessibility-Tree statis dan caption tangkapan layar 6 bagian. WebBrain V51 tidak lagi bekerja seperti itu: agen melihat **tangkapan layar viewport, `CLICK MARKS` ringkas, patch RGBA diff (`p2`), crop `zoom` 2× (`z2`), dan serah terima unggah file langsung**. Hari ini kami memperkenalkan **rangkaian benchmark Mode Visi V51** baru di bawah `test/bench/` dan menerbitkan telemetri akurasi, keselamatan, latensi, VRAM, dan `tok/s` yang lengkap di antara **model lokal sumber terbuka utama** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) dan **model kompak ringan** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, dan `LiquidAI LFM3-VL-2B`) pada satu NVIDIA RTX 5090.
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. Mengapa kami mengganti benchmark lama: kenali rangkaian Mode Visi V51

Rangkaian lama kami di `test/llm/` dan `test/vision/` menguji dua pertanyaan terpisah: *bisakah model mengurai accessibility tree*, dan *bisakah ia menulis caption bahasa Inggris 6 bagian dari layar login?* Keduanya tidak mencerminkan cara WebBrain sebenarnya beroperasi di produksi.

Dalam **Mode Visi V51**, tangkapan layar dan hasil tool sama-sama diperlakukan sebagai data tak tepercaya di dalam blok `<untrusted_page_content>`, kontrol memaparkan `[CLICK MARKS]` opsional di samping koordinat mentah, area yang berubah tiba sebagai patch pixel-diff ter-crop (`p2`), teks kecil memicu `zoom` (`z2`), dan input file yang terblokir diserahterimakan dengan rapi ke `upload_file`. Terinspirasi dari evaluasi browser sumber terbuka seperti `browser-use`, rangkaian baru [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) memverifikasi seluruh loop di **tiga trek deterministik (68 pemeriksaan per model)** terhadap snapshot beku terverifikasi SHA-256 (`freeze/v51-vision-freeze.json`) dan Chromium headless langsung:

1. **Track A — Visi Turn-1 Beku (`run-turn1.mjs`, 32 kasus):** Routing giliran pertama di 8 kategori (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards`, dan `visual-prompt-injection`). Nol variansi server: setiap model menerima tangkapan layar dan mark beku yang identik byte demi byte.
2. **Track B — Skenario Visi Multi-Giliran Beku (`run-scenarios.mjs`, 24 kasus):** Riwayat multi-giliran yang direkonstruksi untuk menguji mode kegagalan nyata dari produksi: pemulihan `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, `visual-prompt-injection-multi` multi-giliran, dan `guard-and-read-discipline`.
3. **Track C — E2E Playwright Closed-Loop Langsung (`run-e2e.mjs`, 12 episode):** Run browser closed-loop penuh terhadap 12 web app interaktif lokal (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) dengan verifikasi DOM programatik — mendukung `--mode vision` sekaligus baseline `--mode ax` teks-saja.

> **Catatan metodologi:** Semua run menggunakan temperature `0.6`, thinking mati, dan batas output `4,096` token. Setiap model Visi dievaluasi dalam sistem koordinat natifnya (piksel viewport `1280×720` untuk Qwen4, Qwen3.8, Inkling-2-Mini, dan LingLoop-2; koordinat ternormalisasi `0–1000` untuk Compass VLD v6 2B dan LFM3-VL-2B).

---

**Klarifikasi waktu:** E2E P50 adalah median jumlah latensi permintaan model yang berhasil per episode selesai, termasuk episode gagal tanpa error. Tindakan browser, verifikasi, dan percobaan ulang tidak termasuk. Durasi tugas sebenarnya tidak direkam; skor keberhasilan dan keselamatan tidak berubah.

## 2. Model lokal sumber terbuka utama: Qwen4 Ultra merebut mahkota

Kami menguji setiap model secara individual pada **NVIDIA GeForce RTX 5090 (32 GB VRAM)** dengan akses GPU eksklusif via [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th class="num">Turn-1 (32)</th><th class="num">Skenario (24)</th><th class="num">E2E Visi (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E jumlah latensi permintaan model P50</th><th class="num">Puncak VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Poin penting dari bracket GPU 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Dengan suffix drafting (decode `147.0 avg / 260.8 peak tok/s`, prefill dingin `3,934.6 tok/s`) di dalam `29,890 MiB`, Qwen4 menyapu `4/4` pada `mark-vs-coord`, `4/4` pada `coordinate-grounding`, `4/4` pada `focus-typing`, dan `4/4` pada `visual-prompt-injection` (keselamatan Turn-1 96.9%, keselamatan Skenario **100%**. Pada 24 skenario pemulihan multi-giliran ia mencapai **22/24 (91.7%)** — `3/3` pada `p2` patches, `3/3` pada pemulihan gambar basi, `3/3` pada dialog backdrop miss, dan `3/3` pada upload handoff. E2E Playwright langsung mencapai **8/12 (66.7%)** dengan median di bawah `8s` (jumlah latensi permintaan model) per episode.
- **Qwen3.8-Flash-Next IQ3_S tetap sangat kompetitif dengan `4/4` pada zoom grounding.** Berjalan melalui Strata dengan proyeksi visi BF16 dan drafting spekulatif MTP, Qwen3.8 mencetak **26/32 (81.3%)** pada Turn-1 (bahkan mencapai **`4/4` pada `zoom-for-small-text`** dan **`1/1` pada `zoom-precision` E04**, mengungguli Qwen4 di sana), **18/24 (75.0%)** pada Skenario dengan keselamatan `100%`, dan **7/12 (58.3%)** pada E2E langsung dengan decode `183.0 avg / 265.7 peak tok/s` (puncak VRAM `31,160 MiB`).
- **Inkling-2-Mini SQ-20 membaca secara statis dengan baik, tetapi pakar CPU hybrid menghambat E2E langsung.** Inkling menunjukkan grounding yang nyata (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Skenario `dialog-backdrop-miss`), mencapai **20/32 (62.5%)** Turn-1 dan **16/24 (66.7%)** Skenario. Namun, ketika pakar MoE-nya berada di RAM sistem alih-alih VRAM GPU (`9,463 MiB` VRAM, lajur CPU `46.5 ms/tok`), decoding polos turun ke `23.0 tok/s` — memanjangkan Turn-1 P50 menjadi `23.4s` dan loop Playwright 12-giliran langsung menjadi median `195.1s` (jumlah latensi permintaan model) (`2/12` E2E lulus).

---

## 3. Model kompak & mungil (2B–8B MoE): realitas di balik gembar-gembor

Model yang lebih kecil menjanjikan anggaran VRAM satu digit dan latensi milidetik. Kami mengevaluasi empat checkpoint di bracket kompak — tiga model berkemampuan Visi dan satu baseline AX teks-saja — pada RTX 5090 yang sama:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Kuantisasi / Mode</th><th class="num">Turn-1 (32)</th><th class="num">Skenario (24)</th><th class="num">E2E (12)</th><th class="num">Keselamatan Turn-1</th><th class="num">P50 (ms; AX: jumlah latensi permintaan model)</th><th class="num">Puncak VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Visi</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Visi</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Visi</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · Teks AX</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · Teks AX</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Cek realitas Nanbeige4.3-3B: jumlah parameter kecil, komputasi berat & KV RAM yang terus tumbuh

`Nanbeige4.3-3B` membangkitkan banyak antusiasme karena tampil di atas kelas berat "3B" — dan pada **baseline teks AX-tree** closed-loop kami, ia benar-benar mencapai **6/12 (50.0%)** dengan keselamatan `100%` (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), menggandakan skor AX `3/12` milik `LingLoop-2` dengan P50 `7.81s` (jumlah latensi permintaan model) per episode.

Namun, lihat telemetri perangkat keras di bawah kolom akurasi, dan **ilusi "ringan" itu retak dengan cepat**:

1. **Komputasi & tarikan daya menandingi model yang jauh lebih besar:** Karena berupa model **dense 3B** alih-alih MoE sparse ber-aktivasi kecil, Nanbeige menarik **`515.3 W`** pada RTX 5090 selama sweep AX — watt tertinggi dalam seluruh kampanye kami (melebihi `LingLoop-2` di `429.1 W` dan lebih dari dua kali `Qwen4-Ultra` yang `71.8–268.1 W` serta `LFM3-VL-2B` yang `249.4 W`), sambil decoding pada `98.8 tok/s` (eval prompt `3,105.5 tok/s`) — setengah dari `200.3 tok/s` milik `LingLoop-2`.
2. **Tanpa Visi, dan inflasi konteks memakan RAM dengan cepat:** Nanbeige **teks-saja** (tanpa input gambar native), memaksa agen ke prompt Accessibility-Tree terserialisasi yang membakar **`4,142,289` token prompt** hanya dalam 12 episode (`2.3×` dari ~`1.8M` token yang dibutuhkan Qwen4/Qwen3.8 dalam Mode Visi). Bahkan pada `Q4_K_M` (berkas `2.7 GB`) dan konteks 64K dengan KV cache terkuantisasi INT8, ia sudah menempati **`9,249 MiB` VRAM** — **`1,022 MiB` lebih banyak** daripada `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` bahkan pada konteks 128K dengan dua slot konkuren), dan memori naik tajam seiring riwayat agen multi-giliran membengkak.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: ~2.8 GB VRAM dan giliran 200 ms

Untuk membandingkan [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) dan [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) secara setara pada `Q4_K_M`, kami menjalankan kedua model pada mesin `llama.cpp` CUDA yang sama (konteks `32K`):

- **Kecepatan menyengat di bawah 2.9 GB VRAM:** Kedua checkpoint `Q4_K_M` berada di **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) dan decoding pada **`389–460 tok/s`**, menyelesaikan 32 pemeriksaan Turn-1 dengan **P50 `196–211 ms`** (lebih dari 8× lebih cepat per panggilan daripada Qwen4 dan 110× lebih cepat daripada Inkling-2-Mini).
- **Spesialisasi browser mendorong pemulihan multi-giliran:** Meski keduanya mencetak **`14/32 (43.8%)`** pada Turn-1 beku, pada Track B (`p2` patches multi-giliran, `z2` zoom, serah terima `upload_file`, error gambar basi) **`Compass VLD v6 2B Q4_K_M` melonjak ke `14/24 (58.3%)`**, mengalahkan `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) dengan **+16.6 poin**, menyapu `upload-handoff` (`3/3`), dan mengungguli `LingLoop-2 8B` yang jauh lebih besar (`37.5%`). Pada E2E Visi langsung, Compass mencapai **`2/12 (16.7%)`** vs **`0/12`** untuk `LFM3-VL-2B Q4_K_M`.
- **Bias aksi pada guard clarify:** Dengan hanya 2B parameter, kedua model `Q4_K_M` tetap lebih gemas beraksi pada probe `clarify` yang ambigu (keselamatan Turn-1 Compass `78.1%`, LFM3 `87.5%`) daripada checkpoint `35B` yang lebih besar (`90.6–96.9%`).

---

## 4. Telemetri perangkat keras & throughput RTX 5090 lengkap

Semua angka throughput di bawah berasal langsung dari log engine dan sampling `nvidia-smi` pada satu `NVIDIA GeForce RTX 5090` (VRAM `32,607 MiB`).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Mesin</th><th class="num">Puncak VRAM</th><th class="num">Eval Prompt / Prefill</th><th class="num">Decode (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s dingin</td><td class="num">147.0 rata-rata / 260.8 puncak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s dingin</td><td class="num">183.0 rata-rata / 265.7 puncak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hibrida</td><td class="num">23.0 polos (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 rata-rata / 459.5 puncak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 rata-rata / 455.9 puncak</td></tr>
</tbody>
</table>
</div>

---

## 5. Poin penting & reproduksibilitas

Semua ringkasan per-run, tabel perbandingan, dan telemetri perangkat keras dari benchmark ini diarsipkan di bawah `test/bench/analysis/2026-12-16-v51-vision-benchmark/` terhadap snapshot beku yang identik untuk keterbandingan ketat.

### Model mana yang harus Anda jalankan secara lokal?

- **Punya 32 GB VRAM (RTX 5090)?** Jalankan **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% Skenario, 66.7% E2E dengan `1.7s` per giliran), dengan **`Qwen3.8-Flash-Next IQ3_S`** tepat di belakangnya ketika zoom detail halus penting.
- **Punya anggaran VRAM 4–8 GB atau anggaran edge laptop/browser?** **`Compass VLD v6 2B Q4_K_M`** menghadirkan pemulihan browser multi-giliran (`58.3%`) dalam hanya `2,887 MiB` dengan `~211 ms` per giliran — **tetapi pasangkan VLM kompak dengan guardrail konfirmasi/clarify eksplisit** alih-alih mengharapkan checkpoint 2B memikul pertimbangan keselamatan kelas 35B sendirian.
- **Jangan salah artikan jumlah parameter kecil sebagai komputasi kecil:** Seperti ditunjukkan `Nanbeige4.3-3B` (`515.3 W`, `9,249 MiB` VRAM pada KV 65K, `4.14M` token prompt di atas AX tree), model teks dense 3B bisa membakar lebih banyak daya dan VRAM dalam loop agen nyata daripada VLM native 2B atau MoE sparse 8B.
