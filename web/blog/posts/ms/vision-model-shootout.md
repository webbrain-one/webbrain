---
title: >
  Empat model visi, satu tangkapan layar: yang mana benar-benar layak dijalankan secara lokal untuk agen browser?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Kami melakukan benchmark Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, dan Qwen3.6-35B-A3B pada tangkapan layar browser yang sama menggunakan prompt sub-panggilan visi persis milik WebBrain. Inilah wujud angkanya dan mengapa satu model mengubah rekomendasi default kami.
excerpt: >
  Kami memasukkan halaman masuk Google yang sama ke Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, dan Qwen3.6-35B-A3B menggunakan prompt sistem persis yang dibundel oleh sub-panggilan visi WebBrain. Rentang akurasi OCR, latensi, dan biaya token lebih lebar dari yang Anda kira — dan satu model diam-diam mengubah pandangan kami soal arsitektur mana yang perlu dipilih.
titleTag: >
  Empat model visi, satu tangkapan layar: yang mana benar-benar layak dijalankan secara lokal untuk agen browser? - Blog WebBrain
ogTitle: >
  Empat model visi, satu tangkapan layar — benchmark WebBrain
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B pada tangkapan layar browser yang sama, prompt yang sama. OCR, latensi, dan biaya token — apa yang benar-benar penting untuk agen browser.
twitterTitle: >
  Empat model visi, satu tangkapan layar — benchmark WebBrain
twitterDescription: >
  Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B pada prompt visi agen browser.
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  Kami memasukkan halaman masuk Google yang sama ke empat model visi berbobot terbuka menggunakan prompt sistem persis yang dibundel oleh sub-panggilan visi WebBrain. Rentang akurasi OCR, latensi, dan biaya token lebih lebar dari yang Anda kira — dan satu model diam-diam mengubah pandangan kami soal arsitektur mana yang perlu dipilih.
---

## Mengapa ini penting (dan apa yang sebenarnya kami ukur)

WebBrain berjalan sepenuhnya di dalam browser Anda dan mendukung pengaturan visi *split-provider*: perencana cepat Anda (GPT-4o-mini, Sonnet, Qwen lokal, apa saja) menangani panggilan tool, dan model visi terpisah membaca tangkapan layar menjadi teks terstruktur ringkas yang dialirkan kembali ke konteks perencana. Itu lebih murah, berlatensi lebih rendah, dan — yang penting — memungkinkan Anda menjalankan visi secara lokal di perangkat keras sendiri sambil tetap memakai model cloud yang lebih pintar untuk perencana.

Tetapi ini hanya berhasil jika model visi benar-benar bisa *melihat* halaman. Bagi agen browser, itu berarti tiga hal, menurut urutan kepentingan:

1. **OCR verbatim** — bisakah ia mengutip teks tombol/link secara persis? Karena `click({text: "Next"})` hanya terpicu jika keterangan memang menulis "Next", bukan "next step" atau "continue button".
2. **Sinyal status** — bisakah ia mengenali border merah, tombol nonaktif, teks error, modal, CAPTCHA?
3. **Ketidakpastian terkalibrasi** — jika ia tidak bisa membaca sesuatu dengan jelas, apakah ia mengatakannya, atau apakah ia berhalusinasi?

Sistem prompt sub-panggilan visi kami meminta keterangan terstruktur 6 bagian yang mencakup tepat masalah-masalah ini. Kami membangun probe CLI kecil (`test/vision-probe.mjs` di repo) yang mengirim prompt yang sama + gambar yang sama + parameter yang sama dengan yang dipakai ekstensi, sehingga Anda bisa membandingkan model secara setara pada tangkapan layar Anda sendiri.

<div class="callout">
<strong>Gambar uji.</strong> Layar masukan kata sandi Google untuk akun Gmail sungguhan, dengan kolom kata sandi dibiarkan kosong — jadi halaman itu menampilkan border error merah, sebuah ikon, pesan <em>"Enter a password"</em>, dan tautan "Try another way". Ini layar yang realistis dan padat informasi: 12 string terlihat yang berbeda, satu input terfokus, satu checkbox, satu kondisi error, dan chip email kecil dengan affordance dropdown. Mudah dibuatkan keterangannya, sulit dibuatkan keterangan yang tidak melewatkan atau mengarang sesuatu.
</div>

## Empat kandidat

- **Gemma 4-E2B-It** — model 2B parameter efektif Google, opsi visi terkecil yang masuk akal.
- **Gemma 4-31B-It** — keluarga yang sama, 31B parameter dense, kuantisasi throughput tinggi.
- **Qwen3.5-27B** — multimodal dense 27B dari Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B total, ~3B diaktifkan per token.

Keempatnya disajikan secara lokal via llama.cpp, endpoint yang sama, keluarga kuantisasi yang sama. Prompt persis sama, suhu sama (0), max_tokens sama (800), `chat_template_kwargs.enable_thinking: false` yang sama.

## Hasil

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Latensi | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Token completion | 187 | 183 | 262 | 311 |
| Token prompt (gambar) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR chip email | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">benar</span> | <span class="win">benar</span> |
| Semua 12 string terlihat | <span class="lose">5 dari 12</span> | <span class="win">12 dari 12</span> | <span class="win">12 dari 12</span> | <span class="win">12 dari 12</span> |
| Kondisi error merah terangkat | <span class="lose">tidak</span> | hanya teks | teks + ikon | <span class="win">border + ikon + teks</span> |
| Mendeduksi blocker semantik | tidak | tidak | ya (1) | <span class="win">ya (2)</span> |
| Bagian Unknowns yang jujur | tidak | tidak | tidak | <span class="win">ya</span> |

## Arti angka-angka ini

### Gemma 4-E2B bukan model visi untuk pekerjaan ini

Ia cepat — 1.5 detik — dan murah — 574 token prompt per gambar — tetapi ia mengarang email (`emreillu@gmail.com`, bukan `esokullu@gmail.com`), mengarang tombol "I agree" yang tidak ada, melewatkan sebagian besar teks yang terlihat, dan menyebut login seluruh halaman sebagai "modal dialog". Itu bukan kekurangan OCR; itu kegagalan yang meracuni perencana. Agen browser yang menerima keterangan ini akan bernalar tentang layar yang tidak ada.

### Gemma 4-31B bisa dipakai tetapi punya satu kelemahan sempit

Semua 12 string didaftar, kolom dan error dikenali dengan benar, tanpa label yang dikarang. Tetapi ia terus salah membaca chip email — sekali sebagai `ecookullu@gmail.com`, sekali sebagai `esokullullu@gmail.com`. Kesalahan yang berbeda, masalah struktural yang sama: font kecil chip ditambah gelembung avatar di sebelahnya ditambah panah dropdown tampaknya mengacaukan proses OCR, dan model tidak menandai ketidakpastian di bagian 6. Untuk sebagian besar tugas aksi (mengklik tombol, mengetik di kolom) ini tidak masalah, karena `verify_form` berbasis DOM tetap menjadi kebenaran dasar. Tetapi jika perencana pernah membacakan keterangan itu kembali kepada Anda (*"Saya sudah memasukkan Anda sebagai ecookullu@gmail.com"*) atau memakainya untuk memeriksa silang kolom yang baru ia ketik, Anda punya masalah korupsi senyap. Harga masuknya: hanya 574 token gambar dan di bawah 5 detik.

### Qwen3.5-27B solid tetapi kalah oleh penerusnya sendiri

Email benar, 12 dari 12 string, uraian error yang benar, bahkan mendeduksi bahwa tombol *Next* kemungkinan akan gagal mengirim. Komprominya: 4374 token gambar (7.6× laju Gemma karena resolusi tile encoder visi Qwen) dan latensi 7.9 detik. Kualitas bagus, tetapi kita akan lihat sebentar lagi mengapa Anda mungkin lebih baik memakai A3B.

### Qwen3.6-35B-A3B adalah pemenang senyap

Inilah model yang mengubah pandangan kami. Arsitektur MoE (35B parameter total, ~3B diaktifkan per token) menghasilkan:

- **Lebih cepat dari 27B dense** — 5.3s vs 7.9s — karena forward pass hanya menyentuh expert aktif.
- **Kualitas keterangan lebih baik dari 27B dense**, bukan lebih buruk. Ia *satu-satunya* model dalam shootout ini yang: memperhatikan affordance panah dropdown pada chip email, mendeskripsikan ambiguitas border merah antara "kolom sedang terfokus" dan "kolom sedang dalam kondisi error" alih-alih memilih satu pembacaan, benar-benar memakai bagian 6 (*Unknowns*) seperti yang prompt kami minta — untuk menandai hal-hal yang tidak bisa diverifikasi dari piksel semata — alih-alih mengarang dan mengklaim "None".
- **Biaya token prompt yang sama dengan 27B dense** (4374 token gambar), karena penyandian visi terjadi sebelum stack bahasa.

Poin ketiga itu lebih penting dari kedengarannya. "Ketidakpastian jujur" adalah butir dalam prompt visi kami yang paling sedikit dihormati di semua model yang kami uji. Mendapat keterangan yang berbunyi *"Whether the password field is currently focused (visually indicated by red border, but not confirmed via DOM)"* persis yang diinginkan perencana — kini ia bisa memutuskan membaca ulang DOM alih-alih bertindak berdasarkan salah persepsi. Semua model lain mengabaikan bagian 6 atau menulis "None" bahkan ketika ada alasan terlihat untuk tidak yakin.

## Pelajaran MoE untuk visi lokal

Jika Anda selama ini memilih model visi berdasarkan jumlah parameter dense — "27B lebih kecil dari 35B, jadi lebih murah dijalankan" — shootout ini pengingat bahwa MoE membalikkan heuristik itu. Untuk VRAM yang kira-kira sama (kuantisasi 4-bit keluarga yang sama berada di kisaran 18–22 GB untuk keduanya), varian A3B mengungguli 27B dense di *setiap* sumbu: latensi, kualitas keterangan, dan ketidakpastian terkalibrasi. Anda membayar 35B parameter saat pemuatan dan mendapat latensi seukuran ~3B per token saat inferensi.

Tangkapan layar agen browser ditembakkan sering — sekali setelah setiap panggilan tool yang mengubah status dalam mode `state_change` WebBrain — sehingga latensi per gambar menumpuk cepat. Lima detik per auto-screenshot vs delapan adalah perbedaan UX yang berarti sepanjang tugas 10 langkah.

## Apa yang ini ubah di WebBrain

Tidak ada yang berubah di kode, tetapi sesuatu berubah di konfigurasi rekomendasi. Jika Anda menyiapkan model visi khusus di **Settings → Models → Vision**:

- **Jika Anda punya VRAM-nya (~20 GB untuk kuantisasi yang layak):** Qwen3.6-35B-A3B adalah rekomendasi default baru.
- **Jika VRAM Anda terbatas atau sensitif latensi:** Gemma 4-31B dengan 574 token prompt per gambar menarik, tetapi Anda mungkin perlu memperketat wording bagian 6 prompt — meningkatkannya dari *"say so"* menjadi aturan eksplisit "jika ada teks berupa username, email, jumlah dolar, tanggal, atau ID dan Anda sedikit pun tidak yakin pada satu karakter, daftarkan di Unknowns secara verbatim dan keluarkan dari bagian 2" — sehingga mode kegagalan OCR-nya pada identifier menandai dirinya sendiri alih-alih mengarang.
- **Jangan pakai Qwen3.5-27B kecuali Anda tidak bisa menjalankan A3B.** Biaya sama, kualitas lebih buruk, lebih lambat.
- **Gemma 4-E2B bukan opsi serius** untuk pekerjaan ini. Pakai untuk speculative decoding, bukan untuk memahami halaman.

## Mereproduksi ini

Probe-nya adalah `test/vision-probe.mjs` di repo. Ia mengirim prompt sistem, teks pengguna, dan parameter yang sama dengan yang dipakai ekstensi, ke endpoint mana pun yang kompatibel OpenAI:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Arahkan ke tangkapan layar Anda sendiri. Jika keterangan memparafrase teks tombol, mengarang label, atau menulis "Unknowns: None" untuk gambar yang penuh tipografi kecil, Anda baru saja mereproduksi persis apa yang akan dipakai perencana. Itulah ujiannya.

<div class="callout">
<strong>Catatan.</strong> Satu tangkapan layar adalah satu titik data. Kelemahan OCR email pada Gemma mungkin spesifik pada glif pembacaan (chip punya tipe kecil agak miring dan gelembung avatar yang menyesakinya). Kelemahan lain akan muncul di layar lain. Metodologinya — prompt yang sama, parameter yang sama, gambar yang sama — itulah yang bisa ditransfer. Jalankan terhadap halaman yang <em>Anda</em> benar-benar ingin agen tangani sebelum berkomitmen pada satu model.
</div>
