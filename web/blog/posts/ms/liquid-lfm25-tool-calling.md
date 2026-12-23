---
title: >
  Liquid LFM 2.5-8B-A1B dalam panggilan alat pelayar: di mana MoE dalam-peranti baharu ini sesuai
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Kami menambah LFM 2.5-8B-A1B keluaran Liquid AI (8.3B jumlah / 1.5B aktif, MoE) ke penanda aras panggilan alat ejen pelayar kami. Berbanding Claude Sonnet 4.6, ia mengatasi kedua-dua Qwen kecil tetapi tewas kepada Gemma 4-E2B. Selain itu: ralat herotan skema alat yang mengubah cara kami menilai segala-galanya, dan mengapa ketidakseimbangan lesen (tebing hasil USD 10 juta LFM berbanding Apache 2.0 biasa Gemma 4) memcondongkan keputusan pendestilasian kepada Gemma.
excerpt: >
  LFM 2.5-8B-A1B yang baru dikeluarkan oleh Liquid AI (MoE jarang 8.3B jumlah / 1.5B aktif) menyertai penanda aras ejen pelayar kami. Ia mengatasi kedua-dua Qwen kecil dan berjalan dalam jangkauan Gemma 4-E2B menentang Claude Sonnet 4.6 — tetapi untuk slot pendestilasian model kecil, Apache 2.0 biasa masih menang ke atas lesen LFM dengan tebing hasil USD 10 juta. Juga: ralat herotan skema alat yang kami kesan dan pembetulan beku yang kami hantar.
titleTag: >
  Liquid LFM 2.5-8B-A1B dalam panggilan alat pelayar: MoE dalam-peranti bertemu WebBrain - Blog WebBrain
ogTitle: >
  Liquid LFM 2.5-8B-A1B dalam panggilan alat pelayar: di mana ia sesuai
ogDescription: >
  MoE dalam-peranti 8B/1.5B-aktif keluaran Liquid AI dalam penanda aras ejen pelayar kami — dan ralat metodologi yang ia dedahkan.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B dalam panggilan alat pelayar: di mana ia sesuai
twitterDescription: >
  MoE dalam-peranti 8B/1.5B-aktif vs Sonnet 4.6. Selain itu: ralat herotan skema alat yang mengubah secara retrospektif cara kami menilai setiap penanda aras masa depan.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Kami menambah **LFM 2.5-8B-A1B** keluaran Liquid AI — model Mixture-of-Experts jarang dalam-peranti terbitan baharu mereka — ke penanda aras panggilan alat ejen pelayar kami. Berbanding Claude Sonnet 4.6, ia mengatasi kedua-dua Qwen kecil (0.8B dan 2B) dan mendarat dalam jangkauan Gemma 4-E2B, walaupun hanya mengaktifkan 1.5B parameter setiap token. Larian yang sama juga mendedahkan ralat metodologi yang mengubah secara retrospektif cara kami menilai setiap penanda aras masa depan: apabila skema alat WebBrain herot antara larian, skor "vs Sonnet" menjadi tidak adil. Kami membetulkannya dengan membekukan skema.
---

## Apakah LFM 2.5-8B-A1B?

Liquid AI melancarkan [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) pada 28 Mei 2026 — beberapa hari sebelum penanda aras ini. Ia ialah MoE jarang hibrid yang dibina untuk penggunaan dalam-peranti: **8.3B parameter jumlah, 1.5B aktif setiap token** ("A1B" dalam nama menandakan kira-kira 1B aktif). Seni binanya menggabungkan teras LFM2 Liquid (24 lapisan: 18 blok konvolusi-pendek berpagar "LIV" dan 6 blok perhatian kumpalan-query) dengan FFN MoE jarang setiap lapisan mulai lapisan ke-3 — 32 pakar setiap lapisan dengan laluan top-4 melalui gerbang sigmoid ternormalisasi. Tetingkap konteks ialah 131,072 token. Pra-pelatihan: 38T token, plus pasca-pelatihan RL skala besar yang secara khusus menyasarkan pematuhan arahan, penggunaan alat, matematik, dan penaakulan pengetahuan.

Makmal ini terhasil daripada penyelidikan rangkaian-neural-cair MIT dan telah membina siri LFM sekitar kecekapan di hujung — telefon, komputer riba, NPU — dan bukan mengejar ketepatan skala frontier. Varian 8B-A1B juga secara jelas model *penaakulan*: ia menghasilkan rantaian pemikiran eksplisit sebelum jawapan akhirnya. Butiran ini ternyata penting bagi cara model berkelakuan pada tugas pelayar. Bobot terbuka ada di [Hugging Face](https://huggingface.co/LiquidAI). Kami menguji melalui pakej Ollama `maternion/lfm2.5` pada `localhost:11434` — harness yang sama dengan bakinya dalam penanda aras kami.

Yang menarik perhatian kami: Liquid AI mendakwa barisan 2.5 mendahului model kecil sezatnya pada IFEval dan IFBench, dan mereka menonjolkan penggunaan alat sebagai objektif latihan RL kelas satu. Panggilan alat pelayar ialah ujian yang lebih ketat — model mesti memilih alat yang betul daripada skema besar dan meluluskan hujah yang sah. Kami ingin melihat sama ada dakwaan latihan penggunaan alat itu kekal teguh apabila skemanya ialah alat WebBrain sebenar.

## Ralat yang kami kesan (dan apa yang kami ubah)

Larian LFM 2.5 pertama kelihatan teruk — 34% padanan dengan Sonnet, di tangga terbawah antara 14 model. Kami hampir menulisnya apabila kami perasan sesuatu yang mencurigakan: prompt sistem dan senarai alat yang dilihat LFM 2.5 bukan sama dengan yang dilihat Sonnet seminggu sebelumnya.

Skema alat WebBrain berada dalam `src/chrome/src/agent/tools.js` dan berevolusi antara keluaran. Antara larian asas 23 Mei (yang ditakrifkan Sonnet) dan larian LFM 30 Mei, dua alat telah dibuang (`execute_js`, `download_file`) dan tiga ditambah (`drag_drop`, `hover`, `wait_for_stable`). Prompt sistem juga berubah. Jadi 8 daripada 100 pilihan Sonnet ialah alat yang LFM 2.5 tidak pun ada aksesnya. Menilai "padanan dengan Sonnet" terhadap skema berbeza adalah tidak sah.

Kami membetulkan ini dengan menambah mod **asas dibekukan** kepada pelari penanda aras: snapshot prompt sistem dan array alat daripada larian Sonnet, dimainkan semula verbatim untuk setiap perbandingan. Pelari kini menerima `--freeze freeze/baseline-2026-05-23.json` dan memincinkan skema. Menjalankan semula LFM 2.5 di bawah asas beku:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>Pembekuan itu bukan kosmetik.</strong> Menambahnya menaikkan LFM 2.5 daripada <strong>34% → 40%</strong> padanan dengan Sonnet. Enam mata peratus kembali hanya dengan memberi model senarai alat dan prompt sistem yang sama yang dilihat rujukan. Itu saiz kesilapan metodologi yang kami jalankan sebelum ini, dan ia akan terbaked dalam mana-mana perbandingan masa depan juga. Setiap penanda aras kami terbitkan mulai kini menggunakan asas beku.
</div>

## Bagaimana LFM 2.5 dibandingkan

Di bawah asas beku, LFM 2.5 berada pada 40% padanan dengan Sonnet, 38% pada metrik yang lebih ketat "padanan apabila Sonnet memilih alat" (yang mengecualikan 8 kes Sonnet tidak mengembalikan alat), dan 83% kadar panggilan alat. Ini tempatnya dalam papan pendahulu:

| # | Model | Padanan vs Sonnet | Padanan (alat sahaja) | Kadar panggilan alat | Kelas |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">rujukan</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B padat |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B padat |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B-aktif |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B-aktif |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B padat |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B efektif |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B efektif |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B-aktif |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">baharu</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B-aktif** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B padat |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B padat |

## Perbandingan yang betul: mengikut compute aktif / efektif

Kedudukan mentah (12 daripada 14) mengelirukan kerana lajur "parameter jumlah" melakukan perkara yang sangat berbeza merentasi model-model ini. LFM 2.5-8B-A1B mempunyai 8.3B bobot tersimpan tetapi hanya 1.5B menyala setiap token. Siri E Gemma 4 menggunakan MatFormer + Per-Layer Embeddings sehingga "2.3B efektif" memang kos masa larian walaupun jejak tersimpan lebih besar. Model kecil Qwen 3.5 ialah padat biasa. Perbandingan jujur ialah mengikut *parameter aktif atau efektif pada masa inferens*:

| Model | Aktif / efektif | Tersimpan | Padanan vs Sonnet | Kadar panggilan alat |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B efektif | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (padat) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B aktif | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (padat) | 0.8B | 0.8B | 37.0% | 90% |

Dalam jalur 1–2.5B parameter aktif, Gemma 4-E2B kekal juara ejen pelayar yang jelas pada 63% — tiada apa dalam kelas bobot ini menghampirinya. LFM 2.5 berada kedua antaranya pada 40%, mengatasi kedua-dua Qwen kecil dengan 3–4 mata dengan compute aktif setanding. Patut dicatat: LFM 2.5 mempunyai jejak *tersimpan* tertinggi dalam kumpulan ini (8.3 GB bobot pada fp16, atau kira-kira 4.6 GB pada int4), jadi ia kecil pada masa larian tetapi tidak kecil pada cakera — pertukaran MoE.

Dakwaan Liquid AI bahawa barisan 2.5 disetel untuk penggunaan alat disokong sebahagian oleh data. Kadar panggilan alat pada 83% berada antara Qwen kecil "yakin-alat-tapi-salah" (89–90%) dan 92% Sonnet yang lebih terkawal. Model telah belajar untuk *meraih* alat pada kadar yang betul. Kelemahannya ialah dalam *pemilihan* alat — memilih alat yang betul untuk tugas DOM tertentu. Kami syak sebahagian ini disebabkan latihan penaakulan-sahaja: model CoT-dulu membakar token berdeliberasi sebelum bertindak, yang boleh kelihatan seperti "tiada panggilan alat" pada penanda aras satu-syot walaupun keputusan asas akan betul pada pusingan kedua.

## Di mana LFM 2.5 tidak sependapat dengan Sonnet

Melihat pecahan setiap tugas, percanggahan itu sistematik, bukan rawak. LFM 2.5 mempunyai bias keutamaan alat yang jelas berbanding Sonnet:

- **Kurang menggunakan `get_accessibility_tree`:** 18 pilihan vs 32 Sonnet. Pokok kebolehaksesan ialah alat kanonik "lihat struktur halaman sebelum bertindak", dan Sonnet meraihnya lebih daripada alat lain.
- **Kurang menggunakan `navigate`:** 14 vs 23 Sonnet. LFM 2.5 kadang-kadang pergi ke `new_tab` atau `research_url` di mana Sonnet hanya menavigasi tab semasa.
- **Lebih menggunakan `read_page` dan `research_url`:** 13 + 9 vs 5 + 0 Sonnet. Sonnet tidak pernah memilih `research_url` dalam 100 kes ini. LFM 2.5 meraih alat pembacaan kandungan sebagai respons lalai.
- **Mengembalikan tiada-alat lebih kerap:** 17 kes di mana LFM 2.5 mengeluarkan teks sahaja, vs 8 Sonnet. Tiga belas daripadanya bertindih dengan kes di mana Sonnet memilih alat sebenar.

Ini terbaca kurang seperti "model tidak boleh menaakul tindakan pelayar" dan lebih seperti "model mempunyai teori berbeza tentang apa perlu dibuat dahulu." Nalurinya ialah membaca kandungan sebelum bertindak ke atasnya; naluri Sonnet ialah memeriksa struktur halaman dahulu. Kedua-dua strategi yang koheren. Ia cuma berbeza.

## Di mana LFM 2.5 sesuai untuk WebBrain

Dengan 1.5B parameter aktif setiap token, LFM 2.5-8B-A1B berada dalam ceruk berguna untuk inferens dalam-peranti: kos masa larian setanding Gemma 4-E2B (2.3B efektif), bobot terbuka, direka sejak hari pertama untuk komputer riba dan NPU, dan disetel untuk penggunaan alat. Kami telah [menulis sebelum ini](/blog/llm-tool-calling-benchmark) tentang mahu menghantar inferens dalam-pelayar dalam keluaran WebBrain akan datang melalui WebGPU, dan masalah pemilihan model untuk laluan itu berbeza secara fundamental daripada soalan "model terbaik pada GPU hebat". Anda mahukan sesuatu yang *compute setiap token*-nya kekal rendah, muat dalam belanjawan memori pelayar yang ada, dan merosot dengan anggun apabila mesin pengguna di bawah beban. Melalui lensa itu, MoE yang mengaktifkan hanya 1.5B pada satu masa ialah tepat seni bina yang anda mahu — anda bayar sekali kos muat bobot, kemudian lari murah.

Untuk penghalaan alat tulen pada tugas pelayar hari ini, Gemma 4-E2B masih pilihan model kecil pada 63%. LFM 2.5 ialah naib juara dalam kelas compute-nya pada 40%, dan model ini baharu sepenuhnya — ini ukuran WebBrain pertama kami mengenainya. Fokus Liquid AI pada penggunaan dalam-peranti juga bermakna cerita inferens (kuantisasi, jalur NPU mudah alih, latensi deterministik) diambil lebih serius oleh mereka daripada makmal yang menyasarkan perkhidmatan skala awan. Itu penting untuk kes penggunaan kami.

Dua perkara konkrit yang kami akan cuba seterusnya: (1) melaraskan prompt sistem WebBrain untuk menolak pemilihan alat ke arah periksa-dahulu dan bukan baca-dahulu — perubahan itu sahaja mungkin memulihkan beberapa mata tanpa melatih semula apa-apa; (2) menjalankan semula dengan gelung ejen berbilang pusingan dan bukan penilaian satu-syot, kerana model penaakulan CoT mungkin kurang diberi kredit oleh evaluasi "panggilan-alat-pertama".

## Kesimpulan: masih Gemma 4-E2B untuk pendestilasian

Bagi sesiapa memilih model kecil untuk *dibina atasnya* — didestilasi, disetel halus, dihantar dalam sambungan atau aplikasi — keputusannya sekarang tidak rapat. Gemma 4-E2B ialah pilihan lebih baik, dan bukan hanya untuk jurang 23 mata panggilan alat pelayar (63% vs 40% menentang Sonnet).

Pelesenan juga penting. Gemma 4 dihantar di bawah [Apache 2.0 biasa](https://ai.google.dev/gemma/terms) — perubahan sebenar daripada generasi Gemma terdahulu, yang membawa lesen terkekang tersuai. Tiada ambang hasil, tiada kaveat penggunaan, tiada kewajiban untuk kembali dan merunding semula. Anda boleh setel halus Gemma 4, edar semula terbitan secara komersial, dan bahkan bersaing dengan produk Google sendiri tanpa bertanya sesiapa.

LFM 2.5 dihantar di bawah [LFM Open License v1.0](https://www.liquid.ai/lfm-license), yang berasal daripada Apache-2.0 tetapi menambah satu klausa berakibat: penggunaan komersial percuma *hanya sementara hasil tahunan anda di bawah USD 10 juta*. Rentasi ambang dan geran komersial tamat — anda perlu menghubungi `sales@liquid.ai` untuk lesen berbayar. Ini masuk akal sepenuhnya dari sisi Liquid. Mereka tiada belanjawan penyelidikan-sebagai-loss-leader Google, dan lantai USD 10 juta dikalibrasi untuk membolehkan peminat, penyelidik, dan startup prahasil menggunakan model secara bebas sambil memonetkan ekor perusahaan. Ia model perniagaan yang munasabah untuk makmal muda.

Tetapi jika anda startup atau projek sumber terbuka yang memutuskan model mana untuk didestilasi ke sasaran perkakasan anda sendiri, tebing USD 10 juta itu ialah masalah diri-masa-depan yang patut dipikirkan. Jika projek anda berjaya dan merentasi ambang tiga tahun dari sekarang, anda akan berada dalam posisi merunding semula di tengah penerbangan atau menulis semula stack anda ke atas asas berbeza. Gemma 4 tiada risiko itu — lesen anda mula ialah lesen anda kekalkan.

Jadi: LFM 2.5 ialah seni bina dalam-peranti yang menarik daripada makmal yang patut dipantau, dan kami akan menguji semula barisan ini apabila ia berevolusi. Untuk slot model kecil WebBrain hari ini, kami kekal dengan Gemma 4-E2B.

## Kebolehulangan

Asas beku (prompt sistem + array alat daripada larian 23 Mei Sonnet, 41 alat, hash sistem `5c4fac1387025050`) dan tampalan pelari ada dalam repo. Untuk menghasilkan semula keputusan LFM 2.5 ini terhadap instans Ollama anda sendiri:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Anda patut melihat banner seperti:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Jika anda tidak melihat banner itu, larian itu berada pada skema langsung (herot) dan nombor-nombor tidak boleh dibandingkan.

Semua data dan peneroka interaktif:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — hamparan dan matriks HTML setiap tugas
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — snapshot yang pelari memincin kepadanya

Tags: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI
