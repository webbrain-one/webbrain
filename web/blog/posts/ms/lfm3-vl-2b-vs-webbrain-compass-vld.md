---
title: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: penanda aras hari pelancaran
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Kami menjalankan LFM3-VL-2B baharu keluaran Liquid menentang WebBrain Compass VLD Tiny v5, fine-tune MiniCPM-V-4.7-1B kami, pada 4,857 tugas BenchKit setiap model pada malam LFM3 dilancarkan. LFM3 menang enam daripada sembilan suite.
excerpt: >
  LFM3-VL-2B mengalahkan Compass VLD Tiny v5 pada enam daripada sembilan suite visual dan teks umum, seri tiga, dan tidak kalah mana-mana. Compass masih satu-satunya antara kedua-duanya yang juga merupakan model keputusan. Seterusnya: VLD berasaskan LFM3.
titleTag: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5 - Blog WebBrain
ogTitle: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: penanda aras hari pelancaran
ogDescription: >
  Tugas sama, binaan llama.cpp sama, GPU sewa sama. LFM3-VL-2B menang enam daripada sembilan suite BenchKit menentang Compass berasaskan MiniCPM kami. Compass kekal satu kelebihan: ia juga model keputusan.
twitterTitle: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 tugas BenchKit setiap model pada hari pelancaran. LFM3 menang pada visual dan teks; Compass masih melipat keputusan ke dalam model yang sama. Kami akan membina VLD berasaskan LFM3 seterusnya.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid melancarkan LFM3 pada 27 Oktober, dan pada malam itu kami menjalankan LFM3-VL-2B menentang WebBrain Compass VLD Tiny v5, model kecil peranti setempat di dalam WebBrain.** Tugas sama, enjin sama, GPU sama: 4,857 tugas BenchKit setiap model pada RTX A4000 sewa. Jujurnya, Compass kalah: LFM3-VL-2B menang enam daripada sembilan suite dan Compass menang tiada. Compass masih satu-satunya antara kedua-duanya yang juga merupakan model keputusan, dan itu membentuk apa yang kami bina seterusnya.
---

## Apa sebenarnya Compass

WebBrain Compass VLD Tiny v5 bukan model yang kami latih dari kosong. Ia ialah fine-tune kami ke atas [MiniCPM-V-4.7-1B keluaran OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), dilatih dalam dua pusingan pada satu RTX 5090, kira-kira 20 jam jumlah keseluruhan:

- **Pusingan 1:** satu lintasan ke atas 344,139 sampel: data tangkapan skrin WebBrain sendiri, penjasadan GUI MolmoPoint, trajektori WebChain dan keluaran teks Compass. LoRA (rank 64) pada setiap lapisan linear model bahasa, penggabung visual-kepada-bahasa dilatih sepenuhnya, menara visual dibekukan.
- **Pusingan 2:** 51,811 sampel lagi, menambah data keputusan keadaan halaman d1, bahagian teks yang lebih besar, dan main semula data visual.

Hasilnya ialah satu checkpoint untuk tiga kerja: visual-bahasa (membaca tangkapan skrin, menunjuk elemen), teks dan panggilan alat, dan keputusan (adakah tugas selesai, pilihan mana sepadan dengan halaman). Itulah VLD dalam namanya. [Kad model](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) mengandungi resipi penuh.

## Saiz dahulu

Kedua-dua model tidak bersaiz sama, dan mereka membelanjakan parameter di tempat yang berbeza. Kiraan ini terus daripada pemberat setiap checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Jumlah parameter | 1.55B | 1.92B |
| Model bahasa, lapisan | 498M | 1,467M |
| Model bahasa, embedding dan kepala output | 508M | 262M |
| Pengekod visual | 522M | 164M |
| Projektor visual-kepada-bahasa | 26M | 25M |
| Reka bentuk model bahasa | Gaya Qwen3.5-0.8B: 18 Gated DeltaNet + 6 lapisan perhatian | LFM3: 13 konvolusi pendek berpintu, 5 lapisan perhatian tetingkap gelongsor dan 6 global |

LFM3-VL-2B secara keseluruhan lebih besar sekitar suku. Ia meletakkan hampir tiga kali lebih banyak parameter ke dalam lapisan model bahasanya, manakala MiniCPM meletakkan sekitar tiga kali lebih banyak ke dalam pengekod visualnya. Ingat hal itu di bawah: suite sarat teks memihak kepada model bahasa yang lebih besar, dan yang lebih kecil menyahkod dengan lebih laju.

## Cara kami menjalankannya

- **Peranti uji:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, tanpa kepala, suhu 0, 300 saat setiap tugas. Sembilan suite: empat visual (MMVP, V* Bench, OCRBench, ChartQA) dan lima teks (set sanity BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro dan BANKING77 dijalankan pada hirisan tetap, dan BenchKit mengagihkan hirisan visual merentas kategori.
- **Enjin:** pada hari pelancaran tiada keluaran vLLM atau SGLang boleh menghidangkan LFM3-VL, dan sokongan llama.cpp ialah pull request terbuka, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Kami membina cabang itu pada pod; ia digabungkan ke dalam llama.cpp kemudian pada hari yang sama. Kedua-dua model berjalan pada satu binaan itu, pemberat BF16 dengan pengekod visual F16, 16 permintaan dalam penerbangan. Kami menukar Compass ke GGUF daripada pemberat gabungannya dengan penukar milik llama.cpp.
- **Tetapan:** pemikiran dimatikan untuk kedua-duanya. Compass tiada mod pemikiran dan LFM3 menghidupkannya secara lalai, jadi kami mematikannya untuk membandingkan seperti dengan seperti. LFM3 mengekalkan penalti pengulangan disyorkan Liquid iaitu 1.1; Compass tidak menggunakan apa-apa.
- **Perkakasan:** satu RTX A4000 16 GB pada awan komuniti RunPod. Seluruh sesi mengambil 121 minit, termasuk dua binaan llama.cpp, penukaran, larian d1-2B di bahagian bawah dan sedikit masa terbiar pada penghujung.
- **Semakan ke atas port:** skor LFM3 dengan pemikiran dimatikan berada dalam sekitar satu mata daripada kad model Liquid sendiri: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4. Sokongan llama.cpp prapelancaran berkelakuan baik.

Kedua-dua model menjawab tugas yang serupa, jadi kami membandingkannya tugas demi tugas. Jadual memberikan perbezaan berpasangan dengan selang 95%-nya, dan satu suite dikira sebagai kemenangan hanya apabila selang itu kekal pada satu sisi sifar.

## Keputusan

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">Tugas</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Perbezaan (selang 95%)</th><th>Keputusan</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">terlalu hampir</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">terlalu hampir</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">terlalu hampir</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B menang enam daripada sembilan suite, tiga terlalu hampir untuk diputuskan, dan Compass menang tiada.** [Lampiran](#appendix-charts) mengandungi nombor-nombor ini sebagai carta.

**Jurang visual itu nyata.** LFM3 mendahului V* Bench, yang bertanya tentang butiran kecil dalam imej resolusi tinggi, dengan 14 mata; ChartQA dengan 16; OCRBench dengan 9. MMVP, pasangan imej yang berbeza pada satu butiran, seri. Dalam OCRBench, Compass paling jauh ketinggalan pada soalan dokumen (65.5 vs 80.0), pengekstrakan maklumat kunci (64.5 vs 79.0) dan matematik tulisan tangan (46.0 vs 70.0). Ia mendahului pada teks artistik (92.0 vs 84.0). Pada ChartQA jurang paling lebar pada soalan janaan mesin (74.4 vs 94.2) dan masih 13 mata pada soalan tulisan manusia (56.8 vs 69.8).

**Jurang teks mengikut saiz model bahasa.** LFM3 mendahului IFEval dengan 14.6 mata, MMLU-Pro dengan 23.7 dan BANKING77 dengan 6.4. GSM8K ialah pengecualian: seri secara statistik, dengan Compass sedikit mendahului pada 70.6 berbanding 68.2.

**Dua kesan peranti uji memotong dua arah.** BenchKit mengira kedua-duanya sebagai jawapan salah. LFM3 menulis penerangan panjang walaupun dengan pemikiran dimatikan, kira-kira 1,080 token setiap soalan MMLU-Pro, dan 52 daripada 300 jawapannya melepasi had 300 saat. Compass, tanpa penalti pengulangan, jatuh ke gelung pengulangan yang dihentikan BenchKit: 60 kali pada IFEval dan 24 pada GSM8K. Compass juga menjawab sangat ringkas, 63 token setiap soalan MMLU-Pro secara purata, yang sebahagian daripada sebab skornya rendah di sana dan sebahagian daripada sebab ia laju.

**Setiap token, Compass model yang lebih laju.** Pada A4000, satu permintaan pada satu masa, ia menyahkod 157 token sesaat berbanding 91 milik LFM3. Itu berikutan model bahasa yang lebih kecil, dan pada mesin pengguna ia penting: Compass menjawab permintaan keputusan keadaan halaman dalam kira-kira 0.94 saat dalam pelayar pada RTX 5090.

Kami membiarkan mod pemikiran LFM3 dimatikan. Liquid melaporkan skor lebih tinggi dengan ia dihidupkan (ChartQA 92.7, V* 86.4), dengan kos jauh lebih banyak token dijana.

## Ini penanda aras umum, bukan tugas WebBrain

Suite BenchKit menguji kecekapan visual dan teks umum. Kerja WebBrain sendiri lebih sempit: memutuskan sama ada halaman menunjukkan tugas selesai, menunjuk elemen yang betul, memilih alat pelayar yang betul. Compass diselaraskan tepat untuk itu, dan pada penilaian kami sendiri ia mendapat skor 120 daripada 126 pada ujian keadaan halaman d1 dengan sifar penyiapan palsu, dan meletakkan 65.5% matanya dalam 0.05 daripada sasaran pada set penjasadan visual kami. Kami belum menjalankan LFM3-VL-2B pada ujian itu, jadi siaran ini tidak menetapkan model mana lebih baik di dalam WebBrain.

## Compass juga model keputusan

Perbezaan yang lebih besar terletak pada apa yang dilakukan setiap checkpoint. Compass ialah VLD: model yang sama yang membaca tangkapan skrin dan memanggil alat juga menjawab soalan keputusan WebBrain. Ia men skor setiap pilihan dengan lintasan pengesahan ya/tidak plus probe kecil di atasnya, semuanya di dalam pelayar.

Liquid memisahkan kerja-kerja ini. LFM3-VL-2B ialah model sembang visual-bahasa, dan keputusan datang daripada checkpoint berasingan, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), yang dibina pada tulang belakang LFM3-VL-2B yang sama. Ia memulangkan kebarangkalian terkalibrasi untuk setiap pilihan dalam satu lintasan, tanpa menjana teks. Hari ini tiada satu model Liquid pun yang melakukan kedua-duanya.

Kami menjalankan d1-2B juga, melalui hujung titik keputusan llama.cpp (`/v1/systemone`, sokongan masih dalam pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), pada empat suite yang BenchKit boleh skor dalam mod keputusan. Tugas sama seperti di atas:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">d1-2B (keputusan)</th><th class="num">LFM3-VL-2B (sembang)</th><th class="num">Compass v5 (sembang)</th><th class="num">Ralat kalibrasi</th><th class="num">Latensi median</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Skor terbaik dalam setiap baris disorot. Pada V* Bench, d1-2B dan LFM3-VL-2B berada dalam selang 95% satu sama lain, jadi kedua-duanya ditanda.

Memilih antara pilihan tersenarai ialah sebab d1 dibina, dan itu kelihatan. Pada BANKING77 model sembang perlu menulis satu daripada 77 nama niat dengan tepat, manakala d1 hanya perlu memilih satu. Kebarangkaliannya terkalibrasi dengan baik, dan satu keputusan mengambil 120 hingga 190 milisaat pada A4000, kira-kira 1.9 saat pada imej besar V*. Ia kalah kepada LFM3 sembang pada MMLU-Pro, di mana menulis penalaran membantu.

BenchKit tidak boleh meletakkan Compass dalam mod keputusan, kerana llama.cpp hanya menghidangkan seni bina keputusan asli melalui hujung titik itu. Nombor keputusan Compass datang daripada ujian d1 kami sendiri di atas.

## Apa yang kami ambil daripadanya

LFM3-VL-2B ialah asas yang jelas lebih kuat daripada MiniCPM-V-4.7-1B pada visual dan teks umum, untuk sekitar suku lebih banyak parameter dan kira-kira 60% kelajuan nyahkod. Kelebihan Compass ialah ia sudah melipat keputusan ke dalam model yang sama, yang barisan produk Liquid tidak.

Jadi langkah seterusnya ialah menggabungkan dua idea ini: **VLD berasaskan LFM3**, iaitu LFM3-VL-2B yang di-fine-tune dengan resipi Compass (data tangkapan skrin kami, keluaran teks Compass dan data keputusan d1). Kami akan mengkajinya, dan jika ia kekal kukuh pada ujian keputusan, penjasadan dan penghalaan kami sendiri serta berjalan cukup laju dalam pelayar, kami jangka menjadikannya model peranti setempat lalai WebBrain sebaik ia di-fine-tune. Liquid sudah menerbitkan binaan ONNX LFM3-VL-2B, yang membantu laluan WebGPU.

Sementara itu, LFM3-VL-2B sudah berfungsi dalam WebBrain sebagai model setempat melalui llama.cpp.

## Lampiran: carta

<figure class="bench-fig" id="chart-difference">
<h3>A. Perbezaan setiap suite</h3>
<figcaption>LFM3-VL-2B tolak Compass v5 dalam mata, dengan selang 95% perbezaan setiap tugas. Kanan sifar memihak kepada LFM3. Satu suite ialah kemenangan hanya apabila selangnya kekal pada satu sisi sifar.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Terlalu hampir untuk diputuskan</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B tolak Compass v5 setiap suite, dengan selang 95%</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass lebih baik</text>
<text class="tick" x="223.8" y="380">LFM3 lebih baik →</text>
<text class="grp" x="0" y="36">Visual</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">Teks</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. Skor setiap suite</h3>
<figcaption>Kejituan daripada 100 untuk kedua-dua model, dengan selang Wilson 95%. Nombor di sebelah kanan ialah kedua-dua skor itu.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Skor setiap suite untuk kedua-dua model, dengan selang Wilson 95%</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. Dalam suite visual</h3>
<figcaption>Kategori yang dilaporkan oleh OCRBench, ChartQA dan V* Bench, daripada 100. Dalam setiap suite, baris di mana Compass paling ketinggalan didahulukan.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Skor setiap kategori dalam OCRBench, ChartQA dan V* Bench untuk kedua-dua model</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">Matematik tulisan tangan</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Soalan dokumen</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Pengekstrakan maklumat kunci</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Teks bukan semantik</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Tulisan tangan</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Teks biasa</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Teks tidak biasa</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Soalan teks adegan</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Rentetan digit</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Teks artistik</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Soalan janaan mesin</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Soalan tulisan manusia</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Atribut objek</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Kedudukan relatif</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B dalam mod keputusan</h3>
<figcaption>Model keputusan Liquid bersebelahan kedua-dua model sembang pada tugas yang sama, daripada 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (mod keputusan)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B dalam mod keputusan bersebelahan LFM3-VL-2B dan Compass v5 dalam mod sembang</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

Tag: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
