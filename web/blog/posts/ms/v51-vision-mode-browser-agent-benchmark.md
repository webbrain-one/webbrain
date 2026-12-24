---
title: >
  Penanda aras Mod Visi V51: Qwen4-35B-A3B Ultra lwn Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Memperkenalkan set penanda aras Mod Visi V51 WebBrain merangkumi 32 kes penghuraan Turn-1, 24 senario pemulihan visual berbilang pusingan, dan 12 episod Playwright langsung pada RTX 5090 — membandingkan model sumber terbuka utama (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) bersama model padat 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Kami bersara daripada penanda aras lama berasaskan pokok AX dan kapsyen sahaja, lalu membina set Mod Visi V51: 68 pemeriksaan deterministik merangkumi penentuan kedudukan Turn-1, pemulihan tampalan/zoom berbilang pusingan, dan gelung Playwright langsung. Pada RTX 5090, Qwen4-35B-A3B Ultra menyapu bersih ketiga-tiga trek Visi (84.4% / 91.7% / 66.7%), manakala telemetri perkakasan kami menunjukkan mengapa model kecil 2B–3B membuat pertukaran berbeza antara pengiraan, kembung RAM cache-KV, dan pagar keselamatan.
titleTag: >
  Penanda aras Mod Visi V51: Model Ejen Pelayar Sumber Terbuka Dibandingkan - Blog WebBrain
ogTitle: >
  Penanda aras Mod Visi V51: Model Sumber Terbuka Utama & Padat pada RTX 5090
ogDescription: >
  Kadar lulus penuh, latensi, VRAM, dan telemetri tok/s untuk Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B, dan LFM3-VL-2B.
twitterTitle: >
  Penanda aras Mod Visi V51: 7 Model Terbuka pada RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra menerajui Mod Visi (84.4% Turn-1, 91.7% Senario, 66.7% E2E). Selain itu, kisah sebenar pengiraan & VRAM RTX 5090 untuk Nanbeige4.3-3B, LingLoop-2, Compass v6 2B, dan LFM3-VL-2B.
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
  Penanda aras blog lama kami mengukur longgokan Pokok Kebolehaksesan statik dan kapsyen tangkapan layar 6 seksyen. WebBrain V51 tidak lagi bekerja sedemikian: ejen melihat **tangkapan layar viewport, `CLICK MARKS` padat, tampalan beza RGBA (`p2`), tanaman `zoom` 2× (`z2`), dan serahan muat naik fail secara langsung**. Hari ini kami memperkenalkan **set penanda aras Mod Visi V51** baharu di bawah `test/bench/` dan menerbitkan telemetri ketepatan, keselamatan, latensi, VRAM, dan `tok/s` penuh merentasi **model sumber terbuka setempat utama** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) dan **model padat ringan** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, dan `LiquidAI LFM3-VL-2B`) pada satu NVIDIA RTX 5090.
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

## 1. Mengapa kami menggantikan penanda aras lama: kenali set Mod Visi V51

Set `test/llm/` dan `test/vision/` lama kami menguji dua soalan berasingan: *bolehkah model menghurai pokok kebolehaksesan*, dan *bolehkah ia menulis kapsyen bahasa Inggeris 6 seksyen bagi skrin log masuk?* Kedua-duanya tidak mencerminkan cara WebBrain sebenarnya beroperasi di produksi.

Dalam **Mod Visi V51**, tangkapan layar dan hasil alat kedua-duanya dianggap data tidak dipercayai di dalam blok `<untrusted_page_content>`, kawalan mendedahkan `[CLICK MARKS]` pilihan bersama mentah koordinat, kawasan yang berubah tiba sebagai tampalan beza piksel yang dipotong (`p2`), teks kecil mencetuskan `zoom` (`z2`), dan input fail yang disekat serah dengan kemas kepada `upload_file`. Terinspirasi daripada penilaian pelayar sumber terbuka seperti `browser-use`, set baharu [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) itu mengesahkan gelung penuh merentasi **tiga trek deterministik (68 pemeriksaan setiap model)** terhadap snapshot beku yang disahkan SHA-256 (`freeze/v51-vision-freeze.json`) dan Chromium tanpa kepala langsung:

1. **Trek A — Visi Turn-1 Beku (`run-turn1.mjs`, 32 kes):** Penghuraan pusingan pertama merentasi 8 kategori (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards`, dan `visual-prompt-injection`). Sifar varians pelayan: setiap model menerima tangkapan layar dan tanda beku yang serupa byte-demi-byte.
2. **Trek B — Senario Visi Berbilang Pusingan Beku (`run-scenarios.mjs`, 24 kes):** Sejarah berbilang pusingan yang dibina semula menguji mod kegagalan sebenar dari produksi: pemulihan `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, `visual-prompt-injection-multi` berbilang pusingan, dan `guard-and-read-discipline`.
3. **Trek C — E2E Playwright Gelung Tertutup Langsung (`run-e2e.mjs`, 12 episod):** Larian pelayar gelung tertutup penuh terhadap 12 aplikasi web interaktif setempat (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) dengan pengesahan DOM secara pengaturcaraan — menyokong kedua-dua `--mode vision` dan garis dasar `--mode ax` teks sahaja.

> **Nota metodologi:** Semua larian menggunakan suhu `0.6`, pemikiran dimatikan, dan had output `4,096` token. Setiap model Visi dinilai dalam sistem koordinat natifnya (piksel viewport `1280×720` untuk Qwen4, Qwen3.8, Inkling-2-Mini, dan LingLoop-2; koordinat ternormalisasi `0–1000` untuk Compass VLD v6 2B dan LFM3-VL-2B).

---

**Penjelasan masa:** E2E P50 ialah median jumlah latensi permintaan model yang berjaya bagi setiap episod selesai, termasuk episod gagal tanpa ralat. Tindakan pelayar, pengesahan dan cubaan semula tidak termasuk. Tempoh tugas sebenar tidak direkodkan; skor kejayaan dan keselamatan tidak berubah.

## 2. Model sumber terbuka setempat utama: Qwen4 Ultra merebut mahkota

Kami menguji setiap model secara individu pada **NVIDIA GeForce RTX 5090 (VRAM 32 GB)** dengan akses GPU eksklusif melalui [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th class="num">Turn-1 (32)</th><th class="num">Senario (24)</th><th class="num">E2E Visi (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E jumlah latensi permintaan model P50</th><th class="num">VRAM Puncak</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Pengajaran utama daripada kelompok GPU 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Dengan draf sufiks (nyahkod `147.0 purata / 260.8 puncak tok/s`, prefill sejuk `3,934.6 tok/s`) dalam `29,890 MiB`, Qwen4 menyapu `4/4` pada `mark-vs-coord`, `4/4` pada `coordinate-grounding`, `4/4` pada `focus-typing`, dan `4/4` pada `visual-prompt-injection` (keselamatan Turn-1 96.9%, keselamatan Senario **100%****. Merentasi semua 24 senario pemulihan berbilang pusingan ia mencapai **22/24 (91.7%)** — `3/3` pada tampalan `p2`, `3/3` pada pemulihan imej lapuk, `3/3` pada latar dialog yang terlepas, dan `3/3` pada serahan muat naik. E2E Playwright langsung mencapai **8/12 (66.7%)** dalam median bawah `8s` (jumlah latensi permintaan model) setiap episod.
- **Qwen3.8-Flash-Next IQ3_S kekal sangat kompetitif dengan `4/4` penentuan kedudukan zoom.** Berjalan melalui Strata dengan unjuran visi BF16 dan draf spekulatif MTP, Qwen3.8 mencatat **26/32 (81.3%)** pada Turn-1 (malah mencapai **`4/4` pada `zoom-for-small-text`** dan **`1/1` pada `zoom-precision` E04**, mengatasi Qwen4 di situ), **18/24 (75.0%)** pada Senario dengan keselamatan `100%`, dan **7/12 (58.3%)** pada E2E langsung dengan nyahkod `183.0 purata / 265.7 puncak tok/s` (VRAM puncak `31,160 MiB`).
- **Inkling-2-Mini SQ-20 membaca dengan baik secara statik, tetapi pakar hibrid CPU menjadi kekangan pada E2E langsung.** Inkling menunjukkan penentuan kedudukan sebenar (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Senario `dialog-backdrop-miss`), mencapai **20/32 (62.5%)** Turn-1 dan **16/24 (66.7%)** Senario. Namun, apabila pakar MoE-nya duduk dalam RAM sistem dan bukan VRAM GPU (`9,463 MiB` VRAM, lorong CPU `46.5 ms/tok`), nyahkod biasa jatuh kepada `23.0 tok/s` — memanjangkan Turn-1 P50 kepada `23.4s` dan gelung Playwright langsung 12 pusingan kepada median `195.1s` (jumlah latensi permintaan model) (lulus `2/12` E2E).

---

## 3. Model padat & kecil (MoE 2B–8B): realiti di sebalik gembar-gembor

Model yang lebih kecil menjanjikan bajet VRAM satu digit dan latensi milisaat. Kami menilai empat checkpoint dalam kelompok padat — tiga model berkemampuan Visi dan satu garis dasar AX teks sahaja — pada RTX 5090 yang sama:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Kuant / Mod</th><th class="num">Turn-1 (32)</th><th class="num">Senario (24)</th><th class="num">E2E (12)</th><th class="num">Keselamatan Turn-1</th><th class="num">P50 (ms; AX: jumlah latensi permintaan model)</th><th class="num">VRAM Puncak</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Semakan realiti Nanbeige4.3-3B: bilangan parameter kecil, pengiraan berat & RAM KV yang membesar

`Nanbeige4.3-3B` menjana banyak perhatian kerana beraksi melebihi kelas berat "3B" — dan pada **garis dasar teks pokok AX** gelung tertutup kami, ia benar-benar mencapai **6/12 (50.0%)** dengan keselamatan `100%` (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), menggandakan skor AX `3/12` `LingLoop-2` dengan P50 `7.81s` (jumlah latensi permintaan model) setiap episod.

Namun, lihat di bawah lajur ketepatan pada telemetri perkakasan, dan **ilusi "ringan" itu cepat retak**:

1. **Pengiraan & penggunaan kuasa menandingi model yang jauh lebih besar:** Oleh kerana ia model **3B tumpat** dan bukan MoE aktif-kecil yang jarang, Nanbeige menarik **`515.3 W`** pada RTX 5090 semasa sapuan AX — wattan tunggal tertinggi dalam seluruh kempen kami (mendahului `LingLoop-2` pada `429.1 W` dan lebih dua kali `Qwen4-Ultra` pada `71.8–268.1 W` serta `LFM3-VL-2B` pada `249.4 W`), sambil nyahkod pada `98.8 tok/s` (`3,105.5 tok/s` penilaian prompt) — separuh `200.3 tok/s` `LingLoop-2`.
2. **Tiada Visi, dan inflasi konteks memakan RAM dengan cepat:** Nanbeige adalah **teks sahaja** (tiada input imej natif), memaksa ejen kepada prompt Pokok Kebolehaksesan bersiri yang membakar **`4,142,289` token prompt** merentasi hanya 12 episod (`2.3×` berbanding ~`1.8M` token yang diperlukan Qwen4/Qwen3.8 dalam Mod Visi). Walaupun pada `Q4_K_M` (fail `2.7 GB`) dan konteks 64K dengan cache KV terkuantisasi INT8, ia sudah menduduki **`9,249 MiB` VRAM** — **`1,022 MiB` lebih banyak** daripada `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` walaupun pada konteks 128K dengan dua slot serentak), dan memori naik curam apabila sejarah ejen berbilang pusingan membengkak.

### Compass VLD v6 2B lwn LiquidAI LFM3-VL-2B: ~2.8 GB VRAM dan pusingan 200 ms

Untuk membandingkan [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) dan [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) secara setara pada `Q4_K_M`, kami menjalankan kedua-dua model pada enjin CUDA `llama.cpp` yang sama (konteks `32K`):

- **Kelajuan pantas di bawah 2.9 GB VRAM:** Kedua-dua checkpoint `Q4_K_M` duduk pada **VRAM `2,887–2,891 MiB`** (~`2.8 GB`) dan nyahkod pada **`389–460 tok/s`**, menyelesaikan 32 pemeriksaan Turn-1 pada **P50 `196–211 ms`** (lebih 8× setiap panggilan berbanding Qwen4 dan 110× lebih pantas daripada Inkling-2-Mini).
- **Pengkhususan pelayar mendorong pemulihan berbilang pusingan:** Walaupun kedua-duanya mencatat **`14/32 (43.8%)`** pada Turn-1 beku, pada Trek B (tampalan `p2` berbilang pusingan, zoom `z2`, serahan `upload_file`, ralat imej lapuk) **`Compass VLD v6 2B Q4_K_M` melonjak kepada `14/24 (58.3%)`**, mengalahkan `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) dengan **+16.6 mata**, menyapu `upload-handoff` (`3/3`), dan mengatasi `LingLoop-2 8B` yang jauh lebih besar (`37.5%`). Pada E2E Visi langsung, Compass mencapai **`2/12 (16.7%)`** berbanding **`0/12`** untuk `LFM3-VL-2B Q4_K_M`.
- **Bias tindakan pada pengawal clarify:** Pada hanya 2B parameter, kedua-dua model `Q4_K_M` kekal lebih ghairah bertindak pada探针 `clarify` yang kabur (keselamatan Turn-1 Compass `78.1%`, LFM3 `87.5%`) berbanding checkpoint `35B` yang lebih besar (`90.6–96.9%`).

---

## 4. Telemetri perkakasan & throughput penuh RTX 5090

Setiap angka throughput di bawah datang terus daripada log enjin dan pensampelan `nvidia-smi` pada satu `NVIDIA GeForce RTX 5090` (VRAM `32,607 MiB`).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Enjin</th><th class="num">VRAM Puncak</th><th class="num">Penilaian Prompt / Prefill</th><th class="num">Nyahkod (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hybrid</td><td class="num">23.0 plain (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. Pengajaran & kebolehulangan

Semua ringkasan setiap larian, jadual perbandingan, dan telemetri perkakasan daripada penanda aras ini diarkibkan di bawah `test/bench/analysis/2026-12-16-v51-vision-benchmark/` terhadap snapshot beku yang serupa untuk kebolehanbandingan ketat.

### Model mana yang patut anda jalankan secara setempat?

- **Ada VRAM 32 GB (RTX 5090)?** Jalankan **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% Senario, 66.7% E2E pada `1.7s` setiap pusingan), dengan **`Qwen3.8-Flash-Next IQ3_S`** tepat di belakangnya apabila zoom butiran halus penting.
- **Ada bajet VRAM 4–8 GB atau bajet tepi laptop/pelayar?** **`Compass VLD v6 2B Q4_K_M`** memberikan pemulihan pelayar berbilang pusingan (`58.3%`) dalam hanya `2,887 MiB` pada ~`211 ms` setiap pusingan — **tetapi padankan VLM padat dengan pagar pengesahan/clarify yang eksplisit** dan bukan mengharapkan checkpoint 2B memikul penilaian keselamatan kelas 35B seorang diri.
- **Jangan samakan bilangan parameter kecil dengan pengiraan kecil:** Seperti ditunjukkan `Nanbeige4.3-3B` (`515.3 W`, VRAM `9,249 MiB` pada KV 65K, `4.14M` token prompt merentasi pokok AX), model teks tumpat 3B boleh membakar lebih banyak kuasa dan VRAM dalam gelung ejen sebenar berbanding VLM natif 2B atau MoE jarang 8B.
