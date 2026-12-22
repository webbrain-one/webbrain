---
title: >
  Ronde 3: Xiaomi MiMo V2.5 masuk shootout model visi — dan bergabung ke klub "Unknowns: None"
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Ronde ketiga benchmarking model visi untuk agen peramban. MiMo-V2.5 dari Xiaomi — model yang catatan riset kami sebut "menjanjikan" — duduk di probe yang sama dengan layar masuk Google yang sama. OCR kuat, token gambar mahal, tanpa ketidakpastian terkalibrasi.
excerpt: >
  Tindak lanjut empiris dari pos spekulasi MiMo pekan lalu. Probe yang sama, layar masuk Google yang sama, prompt yang sama. MiMo pada IQ3_S mengungguli OCR dan ekstraksi state di kelas Qwen 3.6 — tetapi bergabung dengan Nemotron dan Gemma menulis "Unknowns: None" alih-alih menandai ambiguitas border merah. Biaya token menyamai kelompok termahal; latensi berada di kelas berbeda. Plus peningkatan probe agar model penalaran besar tidak lagi tersandung timeout header fetch default.
titleTag: >
  Ronde 3: Xiaomi MiMo V2.5 masuk shootout model visi — dan bergabung ke klub "Unknowns: None" - Blog WebBrain
ogTitle: >
  Ronde 3: Xiaomi MiMo V2.5 vs shootout model visi — apakah flagship omni-modal menggulingkan Qwen 3.6?
ogDescription: >
  MiMo-V2.5 pada IQ3_S unggul di OCR dan ekstraksi state tetapi bergabung ke klub 'Unknowns: None' bersama Nemotron dan Gemma. Biaya token menyamai Qwen 27B-dense — kelompok termahal. Pos spekulasi berjumpa angka empiris.
twitterTitle: >
  Ronde 3: Xiaomi MiMo V2.5 masuk shootout model visi
twitterDescription: >
  OCR kuat, lemah soal ketidakpastian, mahal soal token. Tindak lanjut empiris dari pos spekulasi MiMo kami.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Seminggu lalu kami menulis [catatan riset tentang Xiaomi MiMo V2.5](/blog/mimo-v25-pro-vs-flash) yang menyebutnya kandidat menjanjikan untuk WebBrain — multimodal sejak desainnya, konteks panjang, benchmark vendor yang kuat. Pos ini adalah tindak lanjut empirisnya: probe yang sama dengan [ronde 2](/blog/vision-shootout-round-2), layar masuk Google yang sama, prompt yang sama. Spekulasinya terbukti di sebagian besar aspek. Pada satu aspek yang paling dihargai agen peramban, MiMo masuk ke klub yang salah.
---

## Setup-nya, sekali lagi

`test/vision-probe.mjs` yang sama dari repo, prompt caption terstruktur 6 bagian yang sama yang dibundel bersama sub-panggilan visi WebBrain, gambar yang sama (layar masuk Google dengan kolom kata sandi terfokus, border error merah, dan chip email dengan chevron dropdown). MiMo-V2.5 dimuat pada **IQ3_S** di `llama.cpp` (`localhost:8080`), 308B parameter total pada ~3.0 bpw — kuantisasi terkecil yang masih waras dan muat di mesin tempat kami menguji. Dijalankan dengan `chat_template_kwargs.enable_thinking: false` DAN `think: false` DAN `thinking: false`; MiMo menaati salah satunya dan tidak mengeluarkan token penalaran selama panggilan visi.

## Sela: peningkatan probe

Percobaan pertama: `UND_ERR_HEADERS_TIMEOUT`. `fetch` Node (undici) menunggu header respons paling lama 5 menit sebelum menyerah. Untuk model 308B-IQ3_S dengan prefill multimodal, evaluasi prompt saja bisa melampaui batas itu — server tidak memancarkan header sampai token pertama yang dihasilkan, dan token pertama itu tidak tiba sampai embedding gambar plus beberapa ribu token prefill selesai pada kuantisasi yang tercekik bandwidth memori.

Perbaikan dua baris: buang `fetch` dan pakai `node:http` langsung, yang tidak punya timeout header default. Sekalian di sana, probe juga mendapatkan output streaming (sehingga Anda melihat token saat tiba, bukan menatap proses yang menggantung), penangkapan `reasoning_content` terpisah (MiMo dan keluarga DeepSeek-R1 memancarkan delta penalaran di kanal sendiri, terpisah dari output yang terlihat), dan tampilan `timings` yang menampilkan token per detik untuk evaluasi prompt dan prediksi bila server menyediakannya. Probe di repo kini menangani semua ini otomatis — tanpa flag, tanpa operasi bedah.

Inilah persis hal yang ditandai pos ronde 2 sebagai pekerjaan masa depan: *"Seberapa besar perilaku X berasal dari model dan seberapa besar dari engine / kuantisasi?"* Probe harus jujur pada keduanya. Kini ia jujur.

## Yang benar dari MiMo

OCR dan ekstraksi state mendarat di kelas Qwen 3.6, yaitu kelas yang tepat untuk mendarat:

- **Semua 12 string terlihat**, verbatim, termasuk `esokullu@gmail.com` tanpa pergeseran karakter. Fidelitas sama dengan Qwen 3.5/3.6 — jelas lebih baik daripada kesalahan OCR kelas `esokullullu` milik Gemma.
- **State error merah**: memunculkan border, ikon seru, dan pesan "Enter a password" sekaligus — trinitas visual lengkap, bukan salah satunya saja.
- **Blocker semantik simpulan**: "password field is empty and showing an error state... requires a password to proceed." Pembingkaian yang benar bagi perencana.
- **Tujuan halaman**: "Google account password verification page." Satu baris, benar. Tanpa prosa berbunga.

## Posisi MiMo di tabel

### Biaya token gambar: seri dengan kelompok termahal

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — praktis seri dengan Qwen 27B-dense

Encoder visi MiMo (patch tokenizer turunan Qwen2.5-VL pada resolusi ini) mendarat di bracket mahal yang sama seperti Qwen 27B-dense. ~9.7× dari 574 milik Gemma, ~53% di atas Nemotron. Kalau Anda membayar per token gambar di endpoint ter-host, MiMo dan keluarga Qwen-dense adalah opsi termahal di papan ini.

### Latensi: tercekik oleh kuantisasi

Dengan KV cache benar-benar dingin, TTFB teks-saja mencapai 93 detik untuk prompt 27 token — itulah lantai pada perangkat keras ini saat menjalankan 308B pada IQ3_S, dan yang bicara adalah model/kuantisasinya, bukan engine. Begitu prompt ter-cache (`cached_tokens: 5553` dari 5557 pada running hangat), panggilan visi mengembalikan 209 token completion dalam 61 detik. Multimodal cold-cache tidak terukur bersih karena percobaan pertama kena timeout, tapi dengan ekstrapolasi dari laju evaluasi prompt dan ukuran prompt, perkirakan di atas dua menit untuk multimodal dingin — cukup panjang untuk menjatuhkan timeout header `fetch` default, dan itulah yang terjadi.

Sebagai perbandingan, Qwen 3.6-35B-A3B butuh 5.3s ujung-ke-ujung pada perangkat keras yang sama di ronde 2. MiMo pada IQ3_S berada di kelas latensi yang berbeda.

### Klasifikasi affordance: melewatkan dropdown

Chip email — `esokullu@gmail.com` dengan chevron kecil — secara struktural adalah dropdown. MiMo menangkap teksnya dengan benar di §2 tapi tidak mengklasifikasikan chip sebagai input di §3:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Lewatan yang sama seperti Gemma, Qwen 27B-dense, dan Qwen 3.6-A3B (yang hanya menyebut chevron secara parenthetical). Lebih buruk daripada Nemotron, yang sampai kini satu-satunya model yang menulis `Type: dropdown` secara eksplisit di §3. Bagi perencana yang memindai §3 untuk mencari input yang bisa diklik, inilah bedanya antara "saya bisa memilih akun lain di sini" dan "email itu cuma heading" — pembingkaian Nemotron yang tepat untuk agen peramban.

### Kesalahan "Unknowns: None"

Bagian 6 dari prompt persis seperti ini:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

Border merah pada kolom kata sandi memang ambigu: perlakuan warna yang sama dipakai untuk focus ring maupun galat validasi pada komponen bergaya Material, dan perencana perlu tahu yang mana dari keduanya yang sedang dilihat sebelum bertindak. Temuan utama ronde 2 adalah bahwa **Qwen 3.6-35B-A3B satu-satunya model yang menandai ambiguitas ini** — ia secara eksplisit berkata "border could mean focus, could mean error; cross-check with DOM."

MiMo menulis:

```
6) Unknowns: None.
```

Jadi MiMo bergabung dengan Nemotron, Qwen 27B-dense, Gemma 4-E2B, dan Gemma 4-31B di klub "menulis None padahal ada yang perlu ditandai". Ronde 2 berargumen bahwa inilah butir yang menentukan segalanya bagi agen peramban — lewatan affordance pulih lewat accessibility tree, lewatan OCR pulih lewat pencocokan DOM, tapi rasa percaya diri berlebihan secara struktural tak bisa dipulihkan. Tanpa §6, persepsi model menjadi ground truth, dan ground truth itu memuat apa pun yang dihalusinasi model.

## Spekulasi, ditinjau ulang

[Pos Pro vs Flash](/blog/mimo-v25-pro-vs-flash) adalah catatan riset: benchmark vendor terlihat kuat, pemosisian omni-modal cocok dengan loop WebBrain yang penuh screenshot, rekomendasinya menambahkan MiMo di balik flag routing opt-in dan membiarkan harness eval yang memutuskan. Secara empiris:

- **Multimodal sejak desainnya terbukti.** OCR dan ekstraksi state nyata, bukan teoretis.
- **Klaim konteks panjang tidak diuji probe ini** — ini benchmark satu screenshot, bukan replay jejak agen. Kami akan sampai ke situ.
- **Postur benchmark kuat tidak berujung pada ketidakpastian terkalibrasi.** MiMo menggarap dengan tepat bagian teks terlihat dan ekstraksi state yang tumpang tindih dengan benchmark VLM tradisional. Butir ketidakpastian jujur di §6 tidak ada di benchmark standar mana pun, dan itu kelihatan.

Tak satu pun dari ini mencoret MiMo — tapi jawaban atas "haruskah kita merutekan ke dia secara default untuk visi agen peramban?" adalah tidak, tidak pada IQ3_S, tidak pada sumbu ketidakpastian terkalibrasi. Qwen 3.6-35B-A3B pada bracket VRAM yang sama mengalahkannya pada metrik yang paling penting.

## Catatan soal kuantisasi — sama seperti yang diangkat ronde 2, kini dengan satu titik data

Ronde 2 ditutup dengan sebuah pertanyaan: *"Khusus untuk Qwen 3.6-35B-A3B: berapa kuantisasi terkecil yang mempertahankan perilaku ketidakpastian terkalibrasinya? Pada titik mana §6 runtuh kembali ke 'None'?"*

MiMo pada IQ3_S memberi kita titik data saudara: **pada 3.0 bpw untuk model 308B, §6 runtuh.** Kami belum tahu apakah Q4_K_M, Q6_K, Q8_0, atau BF16 dari MiMo akan berperilaku berbeda. Kami juga belum tahu kurva kuantisasi-vs-§6 untuk model lain di daftar ini. Probe membuat pemetaan kurva itu murah begitu kami punya penyimpanan dan kesabaran untuk menjalankannya. Pertanyaan terbuka, tindak lanjut nyata.

## Tabel lengkap, diperbarui

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Arsitektur | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif | MoE 308B (omni) |
| Mesin | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Latensi (hangat) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| TTFB dingin (teks saja) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Token prompt (gambar) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| OCR chip email | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Semua 12 string terlihat | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (email pindah ke §3)</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">terlewat</span> | <span class="lose">terlewat</span> | <span class="lose">terlewat</span> | <span class="meh">dalam kurung</span> | <span class="win">eksplisit <code>Type: dropdown</code></span> | <span class="lose">terlewat</span> |
| Status error merah | <span class="lose">terlewat</span> | teks saja | <span class="win">border + ikon + teks</span> | <span class="win">border + ikon + teks + penanda</span> | <span class="win">border + ikon + teks</span> | <span class="win">border + ikon + teks</span> |
| Blocker simpulan | <span class="lose">tidak</span> | tidak | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> |
| "Unknowns" jujur §6 | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="win">YA — satu-satunya model</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> |
| Multibahasa | lemah | sebagian | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">hanya Inggris</span> | <span class="win">native (belum diuji di sini)</span> |

## Putusan

**Qwen 3.6-35B-A3B tetap pilihan** untuk visi agen peramban self-hosted. Argumen dari ronde 2 — paling cepat, satu-satunya model dengan ketidakpastian terkalibrasi, multibahasa, muat di perangkat keras konsumen — bertahan dari ronde 3 tanpa perubahan. MiMo V2.5 pada IQ3_S ada di kelas menengah: kira-kira sebanding dengan Qwen 27B-dense dalam biaya token DAN kualitas output, tapi di kelas latensi yang jauh lebih berat dan tanpa kalibrasi yang membuat varian A3B istimewa. Ini model nyata pada probe yang lebih sulit daripada yang mungkin diantisipasi distribusi pelatihannya.

### Kapan MiMo tetap masuk akal

- Anda butuh cakupan omni-modal yang diklaim MiMo (audio + video + gambar), bukan hanya screenshot statis.
- Anda butuh perilaku penalaran konteks panjang MiMo pada jejak agen multi-langkah — probe ini single-shot dan tidak bisa bicara soal itu.
- Anda bersedia menjalankan kuantisasi lebih tinggi (Q4_K_M atau di atasnya) untuk mencari tahu apakah kalibrasi §6 pulih di presisi lebih tinggi. Kami belum tahu. Probe membuatnya murah untuk mencari tahu.

Untuk sub-panggilan visi satu-screenshot yang khusus di dalam loop agen peramban, jawabannya pada IQ3_S adalah: belum. Untuk lapisan routing spekulatif di pos Pro vs Flash — biarkan tetap opt-in, eskalasikan ke dia saat ada ketidakpastian, tapi jangan jadikan default.

## Selanjutnya

- **Tangga kuantisasi untuk MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. Apakah kalibrasi §6 pulih di titik mana pun, atau ini perilaku level model dan bukan artefak kuantisasi?
- **Tangga yang sama untuk Qwen 3.6-35B-A3B.** Pertanyaan terbuka ronde 2 — pada bpw berapa perilaku ketidakpastian terkalibrasi runtuh kembali ke "None"? Mengetahui lantainya berguna bagi siapa pun yang mencoba memuat model pada anggaran VRAM yang lebih ketat.
- **Screenshot multibahasa.** MiMo multibahasa di atas kertas; kami belum mengujinya pada halaman Turki, Spanyol, atau Mandarin. Ronde 2 mencoret Nemotron pada sumbu ini tanpa pengguna WebBrain melihat benchmark; MiMo mungkin pulih di sini.
- **Cold-start dengan pengukuran yang benar.** Latensi multimodal dingin pada perangkat keras ini adalah angka nyata yang harus kami publikasikan, bukan ekstrapolasikan.

Probe tetap di tempatnya — tiga baris, paritas cermin dengan sub-panggilan nyata ekstensi:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Catatan metodologi, sekali lagi.</strong> Satu screenshot, satu kuantisasi, satu engine. Probe adalah cara termurah yang mungkin untuk membandingkan model pada halaman dan kuantisasi yang benar-benar Anda pedulikan — tapi satu layar masuk Google tidak bisa digeneralisasi ke setiap beban kerja agen peramban. Kalau sebuah model lulus di sini dan gagal di dashboard Stripe, itu layak diketahui sebelum Anda memasangnya ke kebijakan routing.
</div>
