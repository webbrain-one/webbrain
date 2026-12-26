---
title: >
  Empat model visi, satu tangkapan layar: mana yang benar-benar layak dijalankan secara lokal untuk agen peramban?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Kami membenchmark Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, dan Qwen3.6-35B-A3B pada tangkapan layar browser yang sama menggunakan prompt sub-panggilan visi persis seperti bawaan WebBrain. Inilah bagaimana angkanya terlihat dan mengapa satu model mengubah rekomendasi default kami.
excerpt: >
  Kami menyuguhkan halaman masuk Google yang sama ke Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, dan Qwen3.6-35B-A3B dengan system prompt persis yang dipakai sub-panggilan visi WebBrain. Rentang akurasi OCR, latensi, dan biaya token lebih lebar dari yang Anda kira — dan satu model diam-diam mengubah pandangan kami soal arsitektur mana yang harus diincar.
titleTag: >
  Empat model visi, satu tangkapan layar - Blog WebBrain
ogTitle: >
  Empat model visi, satu tangkapan layar — benchmark WebBrain
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B pada tangkapan layar browser yang sama, prompt yang sama. OCR, latensi, dan biaya token — yang benar-benar penting bagi agen peramban.
twitterTitle: >
  Empat model visi, satu tangkapan layar — benchmark WebBrain
twitterDescription: >
  Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B pada prompt visi agen peramban.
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
  Kami menyuguhkan halaman masuk Google yang sama ke empat model visi berbuka bobot dengan system prompt persis yang dipakai sub-panggilan visi WebBrain. Rentang akurasi OCR, latensi, dan biaya token lebih lebar dari yang Anda kira — dan satu model diam-diam mengubah pandangan kami soal arsitektur mana yang harus diincar.
---

## Mengapa ini penting (dan apa yang sebenarnya kami ukur)

WebBrain berjalan sepenuhnya di dalam browser Anda dan mendukung pengaturan visi dengan *pemisahan penyedia*: planner cepat Anda (GPT-4o-mini, Sonnet, Qwen lokal, apa pun) menangani panggilan alat, dan model visi terpisah membaca tangkapan layar menjadi teks terstruktur ringkas yang disuntikkan kembali ke konteks planner. Itu lebih murah, berlatensi lebih rendah, dan — yang penting — memungkinkan Anda menjalankan visi secara lokal di perangkat sendiri sambil tetap memakai model cloud yang lebih pintar untuk planner.

Tapi ini hanya berhasil jika model visi benar-benar bisa *melihat* halaman. Bagi agen peramban, itu berarti tiga hal, berurutan menurut pentingnya:

1. **OCR verbatim** — bisakah ia mengutip teks tombol/tautan secara persis? Karena `click({text: "Next"})` hanya terpicu jika keterangan menulis "Next", bukan "next step" atau "continue button".
2. **Sinyal state** — bisakah ia melihat border merah, tombol nonaktif, teks error, modal, CAPTCHA?
3. **Ketidakpastian terkalibrasi** — jika ada yang tidak terbaca jelas, apakah ia mengatakannya, atau berhalusinasi?

System prompt sub-panggilan visi kami meminta keterangan terstruktur 6 bagian yang mencakup tepat concern ini. Kami membuat probe CLI mungil (`test/vision-probe.mjs` di repo) yang mengirim prompt + gambar + parameter yang sama persis dengan yang dipakai ekstensi, sehingga Anda bisa membandingkan model secara setara pada tangkapan layar Anda sendiri.

<div class="callout">
<strong>Gambar uji.</strong> Layar input kata sandi Google untuk akun Gmail sungguhan, dengan kolom kata sandi dibiarkan kosong — jadi halaman menampilkan border error merah, sebuah ikon, pesan <em>"Enter a password"</em>, dan tautan "Try another way". Ini layar yang realistis dan padat informasi: 12 string terlihat yang berbeda, input terfokus, sebuah checkbox, state error, dan chip email kecil dengan affordance dropdown. Mudah dibuatkan keterangannya, sulit dibuatkan keterangan yang tidak melewatkan atau mengarang sesuatu.
</div>

## Empat kandidat

- **Gemma 4-E2B-It** — model 2 miliar parameter efektif dari Google, opsi visi terkecil yang masuk akal.
- **Gemma 4-31B-It** — keluarga yang sama, 31B parameter dense, kuantisasi throughput tinggi.
- **Qwen3.5-27B** — multimodal dense 27B dari Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B total, ~3B aktif per token.

Keempatnya disajikan lokal via llama.cpp, endpoint yang sama, keluarga kuantisasi yang sama. Prompt yang sama persis, suhu yang sama (0), max_tokens yang sama (800), dan `chat_template_kwargs.enable_thinking: false` yang sama.

## Hasil

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Latensi | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Token completion | 187 | 183 | 262 | 311 |
| Token prompt (gambar) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR chip email | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">benar</span> | <span class="win">benar</span> |
| Semua 12 string terlihat | <span class="lose">5 dari 12</span> | <span class="win">12 dari 12</span> | <span class="win">12 dari 12</span> | <span class="win">12 dari 12</span> |
| State error merah muncul | <span class="lose">tidak</span> | hanya teks | teks + ikon | <span class="win">border + ikon + teks</span> |
| Menyimpulkan blocker semantik | tidak | tidak | ya (1) | <span class="win">ya (2)</span> |
| Bagian Unknowns yang jujur | tidak | tidak | tidak | <span class="win">ya</span> |

## Arti angka-angkanya

### Gemma 4-E2B bukan model visi untuk pekerjaan ini

Ia cepat — 1.5 detik — dan murah — 574 token prompt per gambar — tetapi ia berhalusinasi pada email (`emreillu@gmail.com` alih-alih `esokullu@gmail.com`), mengarang tombol "I agree" yang tidak ada, melewatkan sebagian besar teks yang terlihat, dan menyebut login satu halaman penuh sebagai "modal dialog". Itu bukan kekurangan OCR; itu kegagalan yang meracuni planner. Agen peramban yang diberi keterangan ini akan menalar tentang layar yang tidak ada.

### Gemma 4-31B bisa dipakai tapi punya satu kelemahan sempit

Ke-12 string didaftar, kolom dan error dikenali dengan benar, tanpa label karangan. Tetapi ia terus salah membaca chip email — sekali sebagai `ecookullu@gmail.com`, sekali sebagai `esokullullu@gmail.com`. Kesalahannya berbeda, masalah strukturalnya sama: font kecil chip plus gelembung avatar di sebelahnya plus panah dropdown tampaknya mengacaukan pass OCR, dan model tidak menandai ketidakpastian di bagian 6. Untuk sebagian besar tugas aksi (mengklik tombol, mengetik di kolom) ini tidak masalah, karena `verify_form` berbasis DOM tetap menjadi ground truth. Tetapi jika planner sewaktu-waktu membacakan keterangan itu kembali kepada Anda (*"I've signed you in as ecookullu@gmail.com"*) atau memakainya untuk memeriksa silang kolom yang baru ia isi, Anda punya masalah korupsi senyap. Harga masuknya cuma 574 token gambar dan di bawah 5 detik.

### Qwen3.5-27B solid tapi dikalahkan penerusnya sendiri

Email benar, 12 dari 12 string, uraian error benar, bahkan menyimpulkan bahwa tombol *Next* kemungkinan akan gagal saat submit. Komprominya: 4374 token gambar (7.6× laju Gemma karena resolusi tile encoder visi Qwen) dan 7.9 detik latensi. Kualitas bagus, tapi sebentar lagi kita lihat mengapa Anda mungkin lebih baik memakai A3B.

### Qwen3.6-35B-A3B adalah pemenang senyap

Inilah model yang mengubah pikiran kami. Arsitektur MoE (35B parameter total, ~3B aktif per token) menghasilkan:

- **Lebih cepat dari 27B dense** — 5.3s vs 7.9s — karena forward pass hanya menyentuh expert aktif.
- **Kualitas keterangan lebih baik dari 27B dense**, bukan lebih buruk. Ia satu-satunya model dalam adu ini yang: menyadari affordance panah dropdown pada chip email, mendeskripsikan ambiguitas border merah antara "kolom terfokus" dan "kolom dalam state error" alih-alih memilih satu pembacaan, dan benar-benar memakai bagian 6 (*Unknowns*) seperti prompt kami minta — untuk menandai hal yang tak bisa diverifikasi dari piksel saja — alih-alih mengarang dan mengklaim "None".
- **Biaya token prompt sama dengan 27B dense** (4374 token gambar), karena encoding visi terjadi sebelum stack bahasa.

Poin ketiga lebih penting daripada kedengarannya. "Ketidakpastian jujur" adalah butir dalam prompt visi kami yang paling jarang dihormati di semua model yang kami uji. Mendapat keterangan yang berbunyi *"Whether the password field is currently focused (visually indicated by red border, but not confirmed via DOM)"* adalah tepat yang planner inginkan — kini ia bisa memutuskan membaca ulang DOM alih-alih bertindak di atas mispersepsi. Semua model lain mengabaikan bagian 6 atau menulis "None" bahkan ketika ada alasan terlihat untuk tidak yakin.

## Pelajaran MoE untuk visi lokal

Jika Anda selama ini memilih model visi berdasarkan jumlah parameter dense — "27B lebih kecil dari 35B, jadi lebih murah dijalankan" — adu ini pengingat bahwa MoE membalik heuristik itu. Dengan VRAM yang kira-kira sama (kuantisasi 4-bit satu keluarga jatuh di kisaran 18–22 GB untuk keduanya), varian A3B mengungguli 27B dense di *setiap* sumbu: latensi, kualitas keterangan, dan ketidakpastian terkalibrasi. Anda membayar 35B parameter saat load dan mendapat latensi setara ~3B per token saat inferensi.

Tangkapan layar agen peramban ditembakkan sering — sekali setelah setiap panggilan alat yang mengubah state dalam mode `state_change` WebBrain — sehingga latensi per gambar berlipat cepat. Lima detik per auto-screenshot versus delapan adalah perbedaan UX yang berarti sepanjang tugas 10 langkah.

## Apa yang berubah di WebBrain

Tidak ada di kode, tapi sesuatu di konfigurasi yang direkomendasikan. Jika Anda menyiapkan model visi khusus di **Settings → Models → Vision**:

- **Jika VRAM Anda cukup (~20 GB untuk kuantisasi yang layak):** Qwen3.6-35B-A3B adalah rekomendasi default baru.
- **Jika VRAM terbatas atau sensitif latensi:** Gemma 4-31B dengan 574 token prompt per gambar menarik, tapi Anda mungkin perlu memperketat wording bagian 6 prompt — menaikkan dari *"say so"* menjadi "jika ada teks berupa username, email, jumlah dolar, tanggal, atau ID dan Anda sedikit saja tidak yakin pada satu karakter, daftarkan di Unknowns secara verbatim dan keluarkan dari bagian 2" — agar mode kegagalan OCR identifier menandai dirinya sendiri alih-alih mengarang.
- **Jangan pakai Qwen3.5-27B kecuali tidak bisa menjalankan A3B.** Biayanya sama, kualitas lebih buruk, lebih lambat.
- **Gemma 4-E2B bukan opsi serius** untuk pekerjaan ini. Pakai untuk speculative decoding, bukan untuk memahami halaman.

## Cara mereproduksi

Probenya adalah `test/vision-probe.mjs` di repo. Ia mengirim system prompt, teks user, dan parameter yang sama dengan yang dipakai ekstensi, ke endpoint mana pun yang kompatibel OpenAI:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Arahkan ke tangkapan layar Anda sendiri. Jika keterangannya memparafrase teks tombol, mengarang label, atau menulis "Unknowns: None" untuk gambar yang penuh tipografi kecil, Anda baru saja mereproduksi persis apa yang akan dipakai planner. Itulah tesnya.

<div class="callout">
<strong>Catatan.</strong> Satu tangkapan layar adalah satu titik data. Kelemahan OCR email pada Gemma mungkin spesifik pada glif tertentu (chip memakai type kecil agak miring dan menyesakkan gelembung avatar di sebelahnya). Kelemahan lain akan muncul di layar lain. Yang bisa dialihkan adalah metodologinya — prompt yang sama, parameter yang sama, gambar yang sama. Jalankan pada halaman yang *Anda* benar-benar ingin ditangani agen sebelum memutuskan model.
</div>
