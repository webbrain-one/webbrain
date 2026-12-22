---
title: >
  Babak ke-2: Nemotron Omni 30B vs Qwen 3.6 — apakah token gambar yang lebih murah mengalahkan ketidakpastian terkalibrasi?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Ronde kedua benchmark model visi untuk agen peramban. Nemotron Omni 30B-A3B-Reasoning dari NVIDIA dan Qwen 3.6-27B dense sama-sama ikut — dan salah satunya 17% lebih murah per gambar. Kami mengukur apa yang berubah untuk beban kerja agen peramban sungguhan, dan apa yang tidak.
excerpt: >
  Ronde kedua benchmark model visi untuk agen peramban. Nemotron Omni 30B-A3B-Reasoning dari NVIDIA 17% lebih murah per gambar dan mengklasifikasikan input lebih baik daripada Qwen 3.6-35B-A3B — tetapi kalah dalam ketidakpastian terkalibrasi, dan hanya berbahasa Inggris. Plus head-to-head dengan Qwen 3.6-27B dense yang menjelaskan mengapa MoE adalah arsitektur yang tepat untuk visi self-hosted.
titleTag: >
  Babak ke-2: Nemotron Omni 30B vs Qwen 3.6 — apakah token gambar yang lebih murah mengalahkan ketidakpastian terkalibrasi? - Blog WebBrain
ogTitle: >
  Babak ke-2: Nemotron Omni 30B vs Qwen 3.6 — shootout visi untuk agen peramban
ogDescription: >
  Nemotron Omni 30B dari NVIDIA 17% lebih murah per gambar dan mengklasifikasikan input lebih baik — tetapi kalah pada satu sumbu yang paling penting bagi agen peramban. Plus: model mana yang menang untuk pengguna non-Inggris.
twitterTitle: >
  Babak ke-2: shootout visi Nemotron Omni 30B vs Qwen 3.6
twitterDescription: >
  Token gambar lebih murah vs ketidakpastian terkalibrasi — dan jebakan multibahasa yang menentukan pemenangnya.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  Minggu lalu kami menjalankan [duel model visi empat arah](/blog/vision-model-shootout) dan Qwen 3.6 35B-A3B memenangkan babaknya. Sejak itu muncul dua penantang baru: **Nemotron Omni 30B-A3B-Reasoning** dari NVIDIA, dan **Qwen 3.6-27B** dense untuk perbandingan apel-vs-MoE dalam keluarga model yang sama. Nemotron punya dua kemenangan nyata atas Qwen — dan sumbu ketiga tempat ia kalah telak. Ditambah jebakan multibahasa yang menentukan babak ini bagi kebanyakan pembaca tanpa kami menyentuh benchmark.
----

## Setup-nya, sekali lagi

Probe yang sama (`test/vision-probe.mjs` di repo), prompt yang sama (caption terstruktur 6 bagian yang digunakan sub-call visi WebBrain), gambar yang sama (layar masuk Google dengan kolom kata sandi yang terfokus, batas kesalahan merah, dan chip email kecil dengan affordance dropdown). Probe mengirim system prompt, pesan pengguna, dan parameter persis seperti yang dikirim sub-call visi ekstensi kami, ke endpoint apa pun yang kompatibel dengan OpenAI.

Jika Anda melewatkan babak 1: kami menguji Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B, dan Qwen 3.6-35B-A3B. Temuan utamanya adalah varian MoE Qwen 3.6 mengalahkan 27B dense di setiap sumbu — VRAM sama, kualitas lebih baik, latensi lebih rendah. [Babak 1 di sini](/blog/vision-model-shootout). Tulisan ini menambahkan dua model lagi.

## Jalan memutar soal penekanan reasoning, lalu angka-angkanya

Tes pertama pada Nemotron: **18.4 detik**. Untuk 30B-A3B dengan 195 completion token, itu tidak wajar. Probe mengatur `chat_template_kwargs.enable_thinking: false` — gerbang ala Qwen — tetapi Nemotron memakai `think: false`, sehingga flag kami diabaikan. Model tersebut melakukan reasoning secara diam-diam sebelum mengeluarkan caption terstruktur.

Menambahkan kedua key (`enable_thinking: false` DAN `think: false` — server mengabaikan kwargs yang tidak dikenal, jadi memasukkan keduanya tidak berbahaya) menurunkannya menjadi **12.0 detik**. Kami juga mencoba `/no_think` sebagai awalan system-prompt sesuai dokumentasi NVIDIA; itu praktis tidak berpengaruh tambahan di atas kwarg tersebut. Probe di repo kini mengirim ketiga key (`enable_thinking`, `think`, `thinking` untuk keluarga DeepSeek) sehingga model reasoning masa depan cenderung berperilaku benar tanpa operasi manual.

Setelah gerbang diatur dengan benar, perbandingan bukan lagi soal menunggu, melainkan soal kualitas caption. Di situlah menjadi menarik.

## Dua hal yang dilakukan Nemotron dengan lebih baik

### 1. Harganya 17% lebih murah per gambar daripada Qwen 3.6-A3B

Screenshot yang sama, jumlah prompt-token:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (+20% dibanding Nemotron)
- Qwen 3.6-27B dense: **5570** (+53% dibanding Nemotron)

Keluarga vision encoder yang sepenuhnya berbeda — Nemotron-3-Nano punya anggaran tile yang lebih ketat daripada Qwen2.5-VL. Tidak masalah jika Anda menjalankannya secara lokal di 5090 (Anda membayar dengan waktu-evaluasi prompt, bukan uang). Sangat penting jika Anda mengarahkan model visi khusus ke endpoint berbayar — Nemotron 17–53% lebih murah daripada varian Qwen untuk input yang persis sama.

### 2. Ia benar-benar mengklasifikasikan chip email sebagai dropdown

Chip email pada gambar uji — `esokullu@gmail.com` dengan chevron kecil di sebelahnya — secara visual adalah affordance dropdown. Klik, Anda mendapat pemilih akun. Itu bukan heading, tautan, tombol, tab, atau item menu, meskipun isi utamanya berupa teks.

Nemotron mengklasifikasikannya dengan benar:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B mencatat affordance yang sama, tetapi sebagai *metadata dalam tanda kurung* di bawah "visible text", bukan sebagai input terstruktur:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Bagi model perencanaan yang harus memutuskan apakah akan memakai `click({text: "esokullu@gmail.com"})` (pembingkaian Qwen → "klik teks yang terlihat" → tidak ada perilaku terdefinisi) versus `click_ax({ref_id: "..."})` pada role combobox (pembingkaian Nemotron → klik-untuk-membuka picker), pembacaan Nemotron yang tepat. Ia mengodekan affordance langsung di tempat planner mencari elemen yang dapat ditindaklanjuti.

Namun ada harga nyata untuk ini: dengan mengklasifikasikan chip sebagai input, Nemotron *secara teknis melanggar bagian 2 prompt* ("cantumkan string PERSIS pada tombol, tautan, heading, tab, dan item menu"). Ia menghilangkan email dari daftar teks-yang-terlihat karena memutuskan chip itu bukan salah satu dari hal tersebut. Pembacaan yang bisa dipertahankan — tetapi jika kode hilir melakukan pemeriksaan `.includes("@")` pada §2 untuk menemukan alamat email, Nemotron akan melewatkannya tanpa suara-suara. Apakah Anda menyebut ini kemenangan bergantung pada apakah Anda mempercayai prompt Anda atau model Anda.

## Satu hal yang dilakukan Nemotron lebih buruk — dan mengapa itu penting

Bagian 6 dari prompt visi kami meminta daftar "Unknowns" — teks yang tidak bisa dibaca jelas oleh model, state yang ambigu, apa pun yang tidak diyakininya. Instruksinya persis sebagai berikut:

> Jika Anda tidak dapat membaca sesuatu dengan jelas, katakanlah begitu. Jangan menebak angka, nama, atau identifier.

Di setiap model yang telah kami uji, ini adalah bullet yang paling jarang dihormati. Sebagian besar model menulis "None" secara default bahkan ketika ada alasan yang terlihat untuk tidak yakin. Temuan utama babak 1 adalah bahwa **Qwen 3.6-35B-A3B adalah satu-satunya model yang benar-benar menggunakan bagian 6 dengan jujur** — ia menandai batas merah pada kolom kata sandi sebagai ambigu (bisa berarti fokus, bisa berarti kesalahan), dan mencatat bahwa interpretasi itu harus dicek silang dengan DOM.

Nemotron juga menulis "Unknowns: None" — meskipun ia memiliki ambiguitas batas merah yang sama untuk ditandai. Begitu juga Qwen 3.6-27B dense.

Bagi agen peramban, ini adalah bullet yang menentukan segalanya yang lain. Salah klasifikasi affordance dapat dipulihkan — planner punya `get_accessibility_tree` untuk mengecek silang apakah sesuatu benar-benar combobox. Salah baca OCR juga dapat dipulihkan — `verify_form` membaca DOM, bukan piksel. Tetapi **keyakinan berlebihan tidak dapat dipulihkan.** Jika model visi berkomitmen pada "ini indikator fokus, bukan kesalahan" dan planner mengambilnya sebagai ground truth, Anda berakhir bertindak berdasarkan state berhalusinasi tanpa sinyal bahwa ada yang salah. Bagian "Unknowns" adalah jalan keluar planner — tanpanya, persepsi model menjadi ground truth.

Jadi meskipun Nemotron punya token gambar lebih murah DAN klasifikasi affordance yang lebih baik, ia kalah pada satu sumbu yang paling dihargai agen peramban. Dua kemenangan, satu kekalahan — tetapi kekalahannya struktural, kemenangannya hanya nice-to-have.

## Sisi negatif Nemotron yang menentukan babak bagi kebanyakan pembaca

**Nemotron Omni 30B hanya berbahasa Inggris.**

Pengguna WebBrain dalam bahasa Spanyol, Prancis, Turki, Tionghoa, Jerman, Arab, Jepang, Korea, Rusia — siapa pun yang menjalankan agen di halaman berbahasa mereka sendiri — akan mendapat caption yang tidak bisa dipakai dari Nemotron. Teks halaman kembali teracak, setengah diterjemahkan, atau ditransliterasi. Keluarga Qwen 3.x dirancang multibahasa dan menangani teks halaman non-Inggris secara native.

Untuk agen berbahasa Inggris di halaman berbahasa Inggris dengan endpoint visi berbayar, diskon token 17% Nemotron adalah argumen yang nyata. Bagi semua orang lainnya, itu bukan pilihan yang nyata, seberapa pun murahnya per gambar.

## Tabel lengkap

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Arsitektur | Dense, ~2B efektif | Dense 31B | Dense 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif, reasoning |
| Engine diuji | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Latensi | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (setelah perbaikan reasoning) |
| Prompt token (gambar) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| OCR chip email | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Semua 12 string yang terlihat | <span class="lose">5 dari 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 di §2 (email dipindah ke §3 sebagai input)</span> |
| Klasifikasi affordance (chip email = dropdown) | <span class="lose">terlewat</span> | <span class="lose">terlewat</span> | <span class="lose">terlewat</span> | <span class="meh">dicatat dalam kurung</span> | <span class="win">eksplisit <code>Type: dropdown</code></span> |
| State kesalahan merah dimunculkan | <span class="lose">terlewat</span> | hanya teks | <span class="win">batas + ikon + teks</span> | <span class="win">batas + ikon + teks + penanda ambiguitas</span> | <span class="win">batas + ikon + teks</span> |
| Blocker semantik yang disimpulkan | <span class="lose">tidak</span> | tidak | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> |
| Bagian "Unknowns" yang jujur | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="win">YA — satu-satunya model yang melakukannya</span> | <span class="lose">tidak</span> |
| Multibahasa | lemah | sebagian | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">hanya bahasa Inggris</span> |

## Head-to-head: Qwen 3.6-35B-A3B vs Nemotron Omni 30B-A3B

Untuk dua MoE A3B yang secara realistis bersaing untuk slot model visi khusus:

| Sumbu | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| Fidelitas OCR (email, dll.) | seri | seri — keduanya benar |
| Ekstraksi state (batas merah, kesalahan, fokus) | seri | seri |
| Klasifikasi affordance (chip email = dropdown?) | anotasi dalam kurung | <span class="win">eksplisit <code>Type: dropdown</code> di §3 ← Nemotron unggul</span> |
| Ketidakpastian terkalibrasi (§6 Unknowns) | <span class="win">✓ menandai ambiguitas batas merah ← Qwen unggul</span> | ❌ "None" |
| Biaya token gambar | 4374 | <span class="win">3636 (-17%) ← Nemotron unggul</span> |
| Latensi (setelah perbaikan reasoning) | <span class="win">5.3s ← Qwen unggul</span> | 12.0s |
| Teks halaman multibahasa | <span class="win">native ← Qwen unggul</span> | hanya bahasa Inggris |

## Putusan untuk perangkat konsumen

**Qwen 3.6-35B-A3B tetap pilihan kami**, dan babak 2 memperkuat kasusnya, bukan melemahkannya:

- **Lebih cepat.** 5.3s vs 12s Nemotron, bahkan setelah memperbaiki gerbang reasoning Nemotron.
- **Lebih cepat daripada saudara dense-nya sendiri.** Qwen 3.6-27B dense adalah 5.9s — lebih lambat dari 35B-A3B yang lebih besar karena MoE hanya mengaktifkan ~3B parameter per token. Rentang VRAM sama ketika keduanya dikuantisasi secara setara, tetapi MoE menang dalam biaya inferensi.
- **Satu-satunya model yang menandai ketidakpastian**, yang lebih dihargai agen peramban daripada semua nice-to-have Nemotron.
- **Multibahasa.** WebBrain punya pengguna berbahasa Spanyol, Turki, Prancis, Tionghoa — batas hanya-bahasa-Inggris Nemotron menyingkirkannya bagi siapa pun dari mereka, seberapa pun murahnya per gambar.

Reasoning + visual + lebih cepat dari 27B dense + multibahasa adalah kombinasi luar biasa pada satu 35B-A3B yang muat di perangkat keras konsumen. 5090 yang kami pakai untuk pengujian dapat menjalankannya dengan nyaman; begitu juga 4090 dengan quant yang tepat. Untuk visi agen peramban self-hosted, inilah model yang harus dikalahkan.

### Kapan Nemotron tetap masuk akal

Jika semua ini terpenuhi pada Anda:

- Anda beroperasi sepenuhnya dalam bahasa Inggris di halaman berbahasa Inggris.
- Anda membayar API visi berbayar per token gambar (diskon 17% benar-benar terlihat di tagihan).
- Anda rela melepaskan jalan keluar ketidakpastian terkalibrasi.
- Anda bisa merekayasa di sekitar kecenderungan Nemotron mendorong elemen interaktif keluar dari §2 ke §3.

Maka Nemotron adalah argumen yang nyata. Jika tidak, ini hanya titik data yang menarik — bukan pilihan default.

## Posisi Gemma 4

Babak 1 memang sudah tidak ramah kepada Gemma. Babak 2 tidak mengubah itu — baik Gemma 4-E2B maupun Gemma 4-31B jelas tertinggal dari setiap varian Qwen dan Nemotron pada metrik yang penting bagi agen peramban. Daya tarik utama Gemma adalah jumlah token gambar 574 (jauh lebih murah daripada rentang 3636–5570 milik Qwen / Nemotron), tetapi OCR terus merusak identifier (`esokullu` → `esokullullu`, `emreillu`, dll.) dan bagian 6 selalu "None". Bagi agen peramban yang harus bertindak berdasarkan apa yang dibacanya, itu bukan tradeoff — itu non-starter. Gemma cocok untuk deteksi tujuan halaman yang sangat umum jika Anda tidak butuh presisi pada nama, ID, atau jumlah dolar. Untuk agen yang melakukan pengisian formulir sungguhan atau penanganan layar login, kedua varian tidak kompetitif.

## Apa selanjutnya

Kami akan terus menjalankan probe ini terhadap model-model baru saat muncul — dengan fokus khusus pada apa yang muat di GPU konsumen (8–32 GB VRAM) pada latensi yang bisa dipakai. Jarak antara Gemma dan sisanya kini cukup lebar sehingga kami mungkin akan berhenti menyertakan Gemma di tabel utama kecuali ada perubahan besar di sana.

Dimensi lain yang ingin kami pastikan: **efek kuantisasi dan engine inferensi.** Beberapa pertanyaan yang belum kami jawab dengan bersih:

- Apakah model yang sama di llama.cpp vs vLLM vs LM Studio menghasilkan kualitas caption yang sama pada jumlah prompt-token yang sama? Atau apakah engine memproses awal gambar secara berbeda dan menggeser biaya?
- Seberapa besar kegagalan `esokullullu` Gemma berasal dari model dan seberapa besar dari quant? Apakah Q8 memperbaikinya? Apakah FP16 memperbaikinya?
- Khusus untuk Qwen 3.6-35B-A3B: quant terkecil mana yang mempertahankan perilaku ketidakpastian terkalibrasinya? Pada titik mana §6 runtuh kembali menjadi "None"?
- Apakah NVFP4 benar-benar lebih cepat dari int4 AutoRound di 5090, atau seri / tertinggal dalam praktik?

Itulah tulisan-tulisan berikutnya. Probe tetap di tempatnya — kecil, dapat direproduksi, prompt yang sama setiap kali. Jika Anda ingin menjalankan perbandingan sendiri, cukup tiga baris:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Catatan metodologi.</strong> Satu screenshot adalah satu titik data — catatan yang sama seperti babak 1. Halaman berbeda akan memunculkan kelemahan model yang berbeda. Probe ini adalah cara termurah yang mungkin untuk membandingkan model di halaman apa pun yang benar-benar Anda pedulikan; jika model kandidat lolos di layar login Google tetapi gagal di dashboard Stripe, itu layak diketahui sebelum Anda memasangnya. Jalankan di layar Anda sendiri sebelum berkomitmen.
</div>
