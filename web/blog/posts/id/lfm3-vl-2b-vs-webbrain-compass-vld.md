---
title: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: benchmark hari peluncuran
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Kami menjalankan LFM3-VL-2B terbaru dari Liquid melawan WebBrain Compass VLD Tiny v5, hasil fine-tune MiniCPM-V-4.7-1B kami, dengan 4,857 tugas BenchKit per model pada malam LFM3 diluncurkan. LFM3 menang di enam dari sembilan suite.
excerpt: >
  LFM3-VL-2B mengalahkan Compass VLD Tiny v5 di enam dari sembilan suite visi dan teks umum, seri di tiga, dan tidak kalah sama sekali. Compass tetap satu-satunya dari keduanya yang juga model keputusan. Berikutnya: VLD berbasis LFM3.
titleTag: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5 - Blog WebBrain
ogTitle: >
  Liquid LFM3-VL-2B vs WebBrain Compass VLD: benchmark hari peluncuran
ogDescription: >
  Tugas sama, build llama.cpp sama, GPU sewaan sama. LFM3-VL-2B menang di enam dari sembilan suite BenchKit melawan Compass berbasis MiniCPM kami. Compass mempertahankan satu keunggulan: ia juga model keputusan.
twitterTitle: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 tugas BenchKit per model di hari peluncuran. LFM3 menang di visi dan teks; Compass tetap menyatukan keputusan dalam model yang sama. Kami akan membangun VLD berbasis LFM3 berikutnya.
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
  **Liquid merilis LFM3 pada 27 Oktober, dan malam itu kami menjalankan LFM3-VL-2B melawan WebBrain Compass VLD Tiny v5, model kecil di perangkat yang ada di dalam WebBrain.** Tugas sama, mesin sama, GPU yang sama: 4,857 tugas BenchKit per model di RTX A4000 sewaan. Terus terang, Compass kalah: LFM3-VL-2B menang di enam dari sembilan suite dan Compass tidak menang sama sekali. Compass tetap satu-satunya dari keduanya yang juga model keputusan, dan itu membentuk apa yang kami bangun berikutnya.
---

## Apa Compass sebenarnya

WebBrain Compass VLD Tiny v5 bukan model yang kami latih dari nol. Ini adalah fine-tune kami dari [MiniCPM-V-4.7-1B milik OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), dilatih dalam dua putaran pada satu RTX 5090, total sekitar 20 jam:

- **Putaran 1:** satu lintasan atas 344,139 sampel: data screenshot WebBrain sendiri, grounding GUI MolmoPoint, trajektori WebChain dan rilis teks Compass. LoRA (rank 64) di setiap lapisan linear model bahasa, merger visi-ke-bahasa dilatih penuh, vision tower dibekukan.
- **Putaran 2:** 51,811 sampel lagi, dengan menambahkan data keputusan keadaan halaman d1, porsi teks yang lebih besar, dan replay data visual.

Hasilnya adalah satu checkpoint untuk tiga pekerjaan: visi-bahasa (membaca screenshot, menunjuk elemen), teks dan panggilan tool, serta keputusan (apakah tugas selesai, opsi mana yang cocok dengan halaman). Itulah VLD dalam namanya. [Model card](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) memuat resep lengkapnya.

## Ukuran dulu

Kedua model tidak berukuran sama, dan keduanya menghabiskan parameternya di tempat yang berbeda. Hitungan ini diambil langsung dari bobot tiap checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Total parameter | 1.55B | 1.92B |
| Model bahasa, lapisan | 498M | 1,467M |
| Model bahasa, embedding dan output head | 508M | 262M |
| Encoder visi | 522M | 164M |
| Projektor visi-ke-bahasa | 26M | 25M |
| Desain model bahasa | Gaya Qwen3.5-0.8B: 18 Gated DeltaNet + 6 lapisan attention | LFM3: 13 konvolusi pendek bergate, 5 lapisan attention sliding-window dan 6 global |

LFM3-VL-2B sekitar seperempat lebih besar secara keseluruhan. Model ini menempatkan hampir tiga kali lebih banyak parameter ke lapisan model bahasanya, sementara MiniCPM menempatkan sekitar tiga kali lebih banyak ke encoder visinya. Ingat itu di bawah: suite yang kaya teks menguntungkan model bahasa yang lebih besar, dan yang lebih kecil melakukan decoding lebih cepat.

## Cara kami menjalankannya

- **Harness:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, headless, temperature 0, 300 detik per tugas. Sembilan suite: empat visi (MMVP, V* Bench, OCRBench, ChartQA) dan lima teks (sanity set BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro dan BANKING77 berjalan pada slice tetap, dan BenchKit menyebar slice visi lintas kategori.
- **Mesin:** pada hari peluncuran tidak ada rilis vLLM atau SGLang yang bisa menyajikan LFM3-VL, dan dukungan llama.cpp masih pull request terbuka, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Kami membangun branch itu di pod; branch tersebut digabung ke llama.cpp kemudian di hari yang sama. Kedua model berjalan pada satu build itu, bobot BF16 dengan encoder visi F16, 16 permintaan berjalan serentak. Kami mengonversi Compass ke GGUF dari bobot tergabungnya dengan konverter bawaan llama.cpp.
- **Pengaturan:** thinking dimatikan untuk keduanya. Compass tidak punya mode thinking dan LFM3 menyalakannya secara default, jadi kami mematikannya agar perbandingannya setara. LFM3 mempertahankan repeat penalty 1.1 yang direkomendasikan Liquid; Compass tidak memakai.
- **Perangkat keras:** satu RTX A4000 16 GB di cloud komunitas RunPod. Seluruh sesi butuh 121 menit, termasuk dua build llama.cpp, konversi, jalannya d1-2B di bagian bawah dan beberapa waktu idle di akhir.
- **Pengecekan port:** skor thinking-off LFM3 berada dalam sekitar satu poin dari model card Liquid sendiri: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4. Dukungan llama.cpp prarilis berperilaku baik.

Kedua model menjawab tugas yang identik, jadi kami membandingkannya tugas demi tugas. Tabel memberikan selisih berpasangan dengan interval 95%-nya, dan sebuah suite dihitung menang hanya ketika interval itu tetap di satu sisi nol.

## Hasil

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
<th>Suite</th><th class="num">Tugas</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Selisih (interval 95%)</th><th>Putusan</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">terlalu tipis</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">terlalu tipis</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">terlalu tipis</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B menang di enam dari sembilan suite, tiga terlalu tipis untuk dipastikan, dan Compass tidak menang sama sekali.** [Lampiran](#appendix-charts) menyajikan angka-angka ini sebagai grafik.

**Selisih visi itu nyata.** LFM3 unggul di V* Bench, yang menanyakan detail-detail kecil pada gambar resolusi tinggi, dengan 14 poin; ChartQA dengan 16; OCRBench dengan 9. MMVP, pasangan gambar yang berbeda pada satu detail, berakhir seri. Di dalam OCRBench, Compass paling tertinggal pada pertanyaan dokumen (65.5 vs 80.0), ekstraksi informasi kunci (64.5 vs 79.0) dan matematika tulisan tangan (46.0 vs 70.0). Compass unggul pada teks artistik (92.0 vs 84.0). Di ChartQA selisihnya paling lebar pada pertanyaan yang dihasilkan mesin (74.4 vs 94.2) dan masih 13 poin pada pertanyaan tulisan manusia (56.8 vs 69.8).

**Selisih teks mengikuti ukuran model bahasa.** LFM3 unggul di IFEval dengan 14.6 poin, MMLU-Pro dengan 23.7 dan BANKING77 dengan 6.4. GSM8K adalah pengecualiannya: seri secara statistik, dengan Compass sedikit unggul di 70.6 terhadap 68.2.

**Dua efek harness saling mengimbangi.** BenchKit menghitung keduanya sebagai jawaban salah. LFM3 menulis penjelasan panjang bahkan dengan thinking mati, sekitar 1,080 token per pertanyaan MMLU-Pro, dan 52 dari 300 jawabannya melewati batas 300 detik. Compass, tanpa repeat penalty, jatuh ke loop pengulangan yang dihentikan BenchKit: 60 kali di IFEval dan 24 di GSM8K. Compass juga menjawab sangat singkat, rata-rata 63 token per pertanyaan MMLU-Pro, yang sebagian menjelaskan mengapa skornya rendah di sana dan sebagian mengapa ia cepat.

**Per token, Compass adalah model yang lebih cepat.** Di A4000, satu permintaan pada satu waktu, ia melakukan decoding 157 token per detik terhadap 91 milik LFM3. Itu mengikuti model bahasa yang lebih kecil, dan di mesin pengguna hal itu penting: Compass menjawab permintaan keputusan keadaan halaman dalam sekitar 0.94 detik di browser pada RTX 5090.

Kami membiarkan mode thinking LFM3 mati. Liquid melaporkan skor lebih tinggi dengan mode itu hidup (ChartQA 92.7, V* 86.4), dengan biaya token yang dihasilkan jauh lebih banyak.

## Ini benchmark umum, bukan tugas WebBrain

Suite-suite BenchKit menguji kemampuan umum visi dan teks. Pekerjaan WebBrain sendiri lebih sempit: memutuskan apakah halaman menunjukkan tugas yang selesai, menunjuk elemen yang tepat, memilih tool browser yang tepat. Compass disetel persis untuk itu, dan pada evaluasi kami sendiri ia mencetak 120 dari 126 pada tes keadaan halaman d1 dengan nol penyelesaian palsu, serta menempatkan 65.5% titiknya dalam jarak 0.05 dari target pada set visual grounding kami. Kami belum menjalankan LFM3-VL-2B pada tes-tes itu, jadi tulisan ini tidak menyelesaikan model mana yang lebih baik di dalam WebBrain.

## Compass juga model keputusan

Perbedaan yang lebih besar ada pada apa yang dilakukan tiap checkpoint. Compass adalah VLD: model yang sama yang membaca screenshot dan memanggil tool juga menjawab pertanyaan-pertanyaan keputusan WebBrain. Ia memberi skor tiap opsi dengan lintasan verifikasi ya/tidak plus probe kecil di atasnya, semuanya di dalam browser.

Liquid memisahkan pekerjaan-pekerjaan ini. LFM3-VL-2B adalah model chat visi-bahasa, dan keputusan datang dari checkpoint terpisah, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), yang dibangun di backbone LFM3-VL-2B yang sama. Ia mengembalikan probabilitas terkalisrasi untuk setiap opsi dalam satu lintasan, tanpa menghasilkan teks. Hari ini tidak ada satu model Liquid pun yang melakukan keduanya.

Kami juga menjalankan d1-2B, melalui endpoint keputusan llama.cpp (`/v1/systemone`, dukungan masih dalam pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), pada empat suite yang bisa diskor BenchKit dalam mode keputusan. Tugas yang sama seperti di atas:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Suite</th><th class="num">d1-2B (keputusan)</th><th class="num">LFM3-VL-2B (chat)</th><th class="num">Compass v5 (chat)</th><th class="num">Galat kalibrasi</th><th class="num">Latensi median</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Skor terbaik di tiap baris ditandai. Di V* Bench, d1-2B dan LFM3-VL-2B berada dalam interval 95% satu sama lain, jadi keduanya ditandai.

Memilih di antara opsi yang terdaftar adalah alasan d1 dibuat, dan itu terlihat. Di BANKING77 model-model chat harus menulis salah satu dari 77 nama intent secara persis, sementara d1 hanya perlu memilih satu. Probabilitasnya terkalisrasi dengan baik, dan satu keputusan butuh 120 hingga 190 milidetik di A4000, sekitar 1.9 detik pada gambar-gambar besar V*. Ia kalah dari LFM3 chat di MMLU-Pro, tempat menuliskan penalaran membantu.

BenchKit tidak bisa menempatkan Compass dalam mode keputusan, karena llama.cpp hanya menyajikan arsitektur keputusan native melalui endpoint itu. Angka-angka keputusan Compass datang dari tes d1 kami sendiri di atas.

## Apa yang kami ambil darinya

LFM3-VL-2B adalah basis yang jelas lebih kuat daripada MiniCPM-V-4.7-1B pada visi dan teks umum, dengan sekitar seperempat lebih banyak parameter dan kira-kira 60% kecepatan decoding. Keunggulan Compass adalah ia sudah menyatukan keputusan ke dalam model yang sama, sesuatu yang tidak dilakukan lini Liquid.

Jadi langkah berikutnya adalah menggabungkan dua ide: **VLD berbasis LFM3**, yaitu LFM3-VL-2B yang di-fine-tune dengan resep Compass (data screenshot kami, rilis teks Compass dan data keputusan d1). Kami akan mempelajarinya, dan jika ia bertahan pada tes keputusan, grounding dan routing kami sendiri serta berjalan cukup cepat di browser, kami berharap menjadikannya model di perangkat default WebBrain setelah di-fine-tune. Liquid sudah menerbitkan build ONNX dari LFM3-VL-2B, yang membantu jalur WebGPU.

Sementara itu, LFM3-VL-2B sudah bekerja di WebBrain sebagai model lokal melalui llama.cpp.

## Lampiran: grafik

<figure class="bench-fig" id="chart-difference">
<h3>A. Selisih per suite</h3>
<figcaption>LFM3-VL-2B dikurangi Compass v5 dalam poin, dengan interval 95% dari selisih per tugas. Kanan nol menguntungkan LFM3. Sebuah suite menang hanya ketika intervalnya tetap di satu sisi nol.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Terlalu tipis untuk dipastikan</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B minus Compass v5 per suite, with 95% intervals</title>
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
<text class="grp" x="0" y="36">Visi</text>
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
<h3>B. Skor per suite</h3>
<figcaption>Akurasi dari 100 untuk kedua model, dengan interval Wilson 95%. Angka-angka di kanan adalah kedua skor itu.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Score per suite for both models, with 95% Wilson intervals</title>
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
<h3>C. Di dalam suite-suite visi</h3>
<figcaption>Kategori-kategori yang dilaporkan OCRBench, ChartQA dan V* Bench, dari 100. Dalam tiap suite, baris tempat Compass paling tertinggal muncul lebih dulu.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Per-category scores inside OCRBench, ChartQA and V* Bench for both models</title>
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
<text class="lab" x="0" y="44.5">Matematika tulisan tangan</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Pertanyaan dokumen</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Ekstraksi informasi kunci</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Teks non-semantik</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Tulisan tangan</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Teks reguler</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Teks tidak beraturan</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Pertanyaan teks pemandangan</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Deretan digit</text>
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
<text class="lab" x="0" y="398.5">Pertanyaan dihasilkan mesin</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Pertanyaan tulisan manusia</text>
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
<text class="lab" x="0" y="521.5">Posisi relatif</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B dalam mode keputusan</h3>
<figcaption>Model keputusan Liquid di sebelah kedua model chat pada tugas yang sama, dari 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (mode keputusan)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode</title>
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
