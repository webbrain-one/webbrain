---
title: >
  Ronde 4: Qwen 3.5-9B-int4 memukul di atas kelasnya — ketika 9B int4 mengalahkan 308B IQ3_S dalam affordance
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Ronde 4 shootout model visi untuk agen browser. Model Qwen 3.5 9B int4 mengklasifikasi dropdown chip email secara eksplisit — sesuatu yang dilewatkan MiMo IQ3_S 308B maupun Qwen 3.6-A3B yang lebih besar. Token gambar termurah setelah Gemma. Tangkapannya: ia kehilangan isyarat visual border merah dan masuk klub 'Unknowns: None'.
excerpt: >
  Qwen 3.5 9B int4 di vLLM mengklasifikasi dropdown chip email secara eksplisit — sesuatu yang dilewatkan MiMo V2.5 308B pada IQ3_S dan Qwen 3.6-35B-A3B yang lebih besar. Token gambar termurah setelah Gemma. Tangkapannya: ia kehilangan isyarat visual border merah dan masuk klub "Unknowns: None". Tiba-tiba jadi opsi paling menarik untuk VRAM ≤8 GB. Plus tabel kebijakan routing yang diperbarui per kelas VRAM.
titleTag: >
  Ronde 4: Qwen 3.5-9B-int4 memukul di atas kelasnya — ketika 9B int4 mengalahkan 308B IQ3_S dalam affordance - Blog WebBrain
ogTitle: >
  Ronde 4: Qwen 3.5-9B-int4 memukul di atas kelasnya — affordance tidak naik mengikuti ukuran
ogDescription: >
  Model 9B int4 mengklasifikasi dropdown secara eksplisit sementara 308B IQ3_S melewatkannya. Apa sebenarnya yang dibeli kecil + lama + int4 di layar browser.
twitterTitle: >
  Ronde 4: Qwen 3.5-9B-int4 memukul di atas kelasnya
twitterDescription: >
  9B int4 mengalahkan 308B IQ3_S dalam klasifikasi affordance. Lensa ukuran-vs-kemampuan untuk visi agen browser.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  Probe yang sama, layar yang sama, prompt yang sama seperti [ronde 3](/blog/vision-shootout-round-3). Kali ini: `Intel/Qwen3.5-9B-int4-AutoRound` di vLLM. Generasi lebih tua dari pemenang ronde 1, empat kali lebih kecil, dan dikuantisasi agresif ke int4 — namun ia mengklasifikasi dropdown chip email secara eksplisit, sesuatu yang dilewatkan MiMo V2.5 pada IQ3_S (308B parameter!) dan bahkan Qwen 3.6-35B-A3B. Keputusan affordance tidak naik mengikuti ukuran. Ekstraksi isyarat visual naik.
---

## Setup-nya, sekali lagi

`test/vision-probe.mjs` yang sama, screenshot login Google yang sama di `test/fixtures/google-signin-password-error.jpg`, prompt caption terstruktur 6 bagian yang sama. Kali ini diarahkan ke vLLM di `localhost:8000` yang menyajikan `Intel/Qwen3.5-9B-int4-AutoRound` — kuantisasi int4 dari Intel atas Qwen 3.5-9B-VL dense via AutoRound. Pembingkaian penting untuk apa yang mengikuti:

- **Lebih lama.** Pemenang utama ronde 1 adalah Qwen 3.6-35B-A3B. Ini generasi sebelumnya, 3.5 bukan 3.6.
- **Lebih kecil.** 9B dense vs 35B-A3B (~3B aktif). Sekitar 4× lebih sedikit parameter.
- **Presisi lebih rendah.** int4 AutoRound — jauh lebih agresif daripada varian GGUF Q4_K_M / FP16 dari model yang lebih besar.
- **Engine berbeda.** vLLM vs llama.cpp.

Menurut prior mana pun bahwa 'ukuran + kebaruan + presisi = kemampuan', ini seharusnya mendarat di dasar tabel di sebelah Gemma 4-E2B. Tidak.

## Kejutannya: ia mengklasifikasi dropdown

Chip email `esokullu@gmail.com` dengan chevron kecil secara struktural adalah dropdown — klik, Anda dapat account picker. Di antara delapan model yang telah kita uji, hanya tiga menangkap ini dan menaruhnya di §3 sebagai input terstruktur yang bisa ditindaklanjuti planner:

- Nemotron Omni 30B-A3B (ronde 2)
- Qwen 3.6-35B-A3B (ronde 1, tapi hanya sebagai anotasi dalam kurung di §2 — bukan entri §3 sungguhan)
- **Qwen 3.5-9B-int4 (ronde ini)**

Entri §3 Qwen 3.5-9B-int4, apa adanya:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Pembingkaian struktural yang sama seperti Nemotron. Dan ini model 9B int4. Hal yang dilewatkan MiMo 308B pada IQ3_S. Hal yang hanya ditandai dalam kurung oleh Qwen 3.6 35B-A3B.

Dugaan terbaik alasannya: keputusan affordance tampaknya bergantung pada keluarga vision encoder dan granularitas tile yang ditetapkannya, bukan pada jumlah parameter kepala LLM. Qwen 3.5-9B-VL dan Qwen 3.6 berbagi silsilah di sana; apa pun di encoder yang melihat 'chevron di samping teks → combobox' bertahan dari kuantisasi int4 pada model yang lebih kecil. Sementara encoder MiMo menghasilkan 5557 prompt token untuk gambar yang sama dan tetap tidak menaruh chip di §3 — encoder bekerja lebih keras dan menghasilkan pembacaan struktural yang lebih buruk. Kemampuannya tidak berada di tempat yang Anda duga dari jumlah parameter saja.

## Hal lain yang benar

- **Semua 12 string yang terlihat**, apa adanya, termasuk `esokullu@gmail.com`.
- **Tujuan halaman**: "Layar entri kata sandi akun Google." Singkat, benar.
- **Semantic blocker yang disimpulkan**: "bidang kata sandi kosong dan ditandai wajib." Pembingkaian yang benar untuk planner.

## Tempat ia terpeleset: isyarat visual border merah

Ini tempat biaya kecil + int4 muncul. §4 Qwen 3.5-9B-int4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Tak ada penyebutan border merah pada bidang kata sandi. Tak ada penyebutan ikon seru merah kecil. Teks pesan error tertangkap, tapi perlakuan visual yang membuat error terlihat sekilas — cincin border berwarna di sekeliling input — sepenuhnya terlewat.

Bandingkan entri **Qwen 3.5-27B** ronde 1, yang mendapat border + ikon + teks. Keluarga model yang sama, tiga kali jumlah parameter, dan isyarat visualnya kembali. Ini data point yang bersih: **ekstraksi state visual naik mengikuti ukuran dan kuantisasi**, bahkan ketika klasifikasi affordance tidak. 9B-int4 membaca strukturnya dengan benar tapi melewatkan arti warna.

Bagi agen browser ini bisa dipulihkan — pemeriksaan silang DOM mengonfirmasi state validasi — tapi ini celah nyata. Kalau Anda mengandalkan sub-panggilan visi untuk menandai 'form ini punya error' tanpa bolak-balik lewat accessibility tree, model yang lebih kecil tidak akan memberi tahu.

## Hasil §6 yang mungkin bisa Anda tebak

Seksi 6 prompt:

> Kalau ada yang tidak bisa dibaca dengan jelas, katakan begitu. Jangan menebak angka, nama, atau identifier.

Qwen 3.5-9B-int4 menulis:

```
6) Unknowns:
- None.
```

Gabung klub. Sekarang sudah lima model di ember 'menulis None padahal ada yang perlu ditandai' (ambiguitas border merah tepat ada di sana untuk ditunjukkan — dipakai untuk fokus dan error pada input bergaya Material dan planner perlu tahu yang mana). Di antara **tujuh varian model dari lima keluarga pada tiga engine pada tiga level kuantisasi**, hanya Qwen 3.6-35B-A3B melakukan §6 dengan jujur. Itu bukan lagi keganjilan — itu temuan inti dari seri shootout ini.

## Angkanya

- **Token gambar: 3379** — termurah setelah 574 milik Gemma. Mengalahkan 3636 milik Nemotron, jauh di bawah 4374 milik Qwen 3.6-A3B, ~40% di bawah 5557 milik MiMo IQ3_S.
- **Latensi: 10.3 s end-to-end** untuk 252 completion token, di mana ~8 detik adalah prompt-eval / TTFT dan ~2.3 detik decode pada ~110 tok/s. Lebih lambat dari 5.3 s Qwen 3.6-A3B di ronde 2, tapi di kelas VRAM berbeda.
- **VRAM: ~6 GB** pada int4 — model paling ramah konsumen di tabel ini, jauh di atas yang lain. Muat di perangkat keras yang tak bisa disentuh kandidat kuat lainnya.
- **Headers: 615 ms.** Penanganan request vLLM terasa jauh lebih gesit daripada llama.cpp pada model kecil — tidak relevan untuk latensi total tapi menyenangkan untuk penggunaan interaktif.

## Tabel lengkap, diperbarui

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arsitektur | Dense ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif | MoE 308B (omni) | Dense 9B |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Latensi | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Prompt token (gambar) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| OCR chip email | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Semua 12 string terlihat | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (email dipindah ke §3)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">lewat</span> | <span class="lose">lewat</span> | <span class="lose">lewat</span> | <span class="meh">dalam kurung</span> | <span class="win">eksplisit</span> | <span class="lose">lewat</span> | <span class="win">eksplisit</span> |
| State error merah | <span class="lose">lewat</span> | hanya teks | <span class="win">border + ikon + teks</span> | <span class="win">border + ikon + teks + penanda</span> | <span class="win">border + ikon + teks</span> | <span class="win">border + ikon + teks</span> | <span class="meh">hanya teks</span> |
| Blocker yang disimpulkan | <span class="lose">tidak</span> | tidak | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> |
| "Unknowns" jujur §6 | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="win">YA — satu-satunya model</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> |
| Multibahasa | lemah | sebagian | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">hanya Inggris</span> | <span class="win">native (belum diuji)</span> | <span class="win">native (belum diuji)</span> |
| Kelas VRAM | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Yang mulai jelas soal ukuran, kuantisasi, dan kemampuan

Empat ronde berjalan, sumbu-sumbu kemampuan mulai terpisah bersih:

- **Klasifikasi affordance (chip = dropdown) digerakkan encoder, bukan ukuran.** Tiga dari delapan varian model mendapatkannya. Mereka membentang 9B–308B parameter, tiga keluarga, tiga engine, tiga kuantisasi. Faktor bersama bukan ukuran — lebih mirip properti dari cara vision tokenizer / encoder memperlakukan sub-komponen UI kecil seperti chevron dengan teks.
- **Ekstraksi state visual (border merah, cincin fokus, ikon error) memang naik mengikuti ukuran dan kuantisasi.** 9B-int4 membaca struktur form dengan benar tapi kehilangan isyarat berwarna; keluarga yang sama di 27B mengembalikannya. Ini penting untuk deteksi error permukaan — meski bisa dipulihkan dari DOM.
- **Fidelitas OCR naik secara kasar.** Di atas ~9B, semua model kini membaca email dengan benar. Di bawah itu, Gemma 4-E2B merusak identifier. Ada lutut di suatu tempat sekitar 7-9B; di bawahnya, Anda tidak bisa memercayai model pada nama, ID, atau jumlah.
- **Ketidakpastian terkalibrasi (§6) adalah perilaku level model, bukan artefak ukuran atau kuantisasi.** Delapan varian diuji, tepat satu melakukannya. Sampai terbukti lain, ini intrinsik pada campuran post-training Qwen 3.6-A3B — bukan sesuatu yang Anda dapat gratis dengan pergi lebih besar.

## Vonis untuk operator dengan anggaran VRAM

**Kalau VRAM Anda ≤8 GB** dan butuh sub-panggilan visi self-hosted untuk agen browser, Qwen 3.5-9B-int4 di vLLM tiba-tiba jadi opsi paling menarik di daftar ini. Ia menancapkan apa yang paling penting untuk menavigasi form browser — temukan dropdown, OCR string, identifikasi blocker — sambil mengorbankan yang paling tidak penting: kemunculan isyarat visual yang presisi, yang bisa dipulihkan dari DOM. **Ia tidak menggantikan Qwen 3.6-35B-A3B** bagi pengguna dengan kelonggaran VRAM — kalibrasi §6 adalah bedanya, dan itu perbedaan paling penting di seluruh tabel ini untuk keandalan agen browser — tapi di GPU 6-8 GB, ini model jauh lebih mampu daripada spesifikasinya.

Untuk kebijakan routing, bentuk kasarnya sekarang:

- **VRAM ≥22 GB**: Qwen 3.6-35B-A3B. Menang di kalibrasi §6, cepat, multibahasa.
- **~16 GB**: Qwen 3.6-27B dense. Menukar §6 demi lebih sedikit parameter; tetap dapat isyarat visual.
- **~6-8 GB**: Qwen 3.5-9B-int4 di vLLM. Mengejutkan kompeten di struktur / OCR / blocker; kehilangan isyarat berwarna.
- **Di-host, hanya Inggris, bayar per token**: Nemotron Omni 30B paling murah dengan affordance kuat. [Ronde 2](/blog/vision-shootout-round-2) membahas tradeoff-nya.
- **Butuh cakupan spekulatif / omni-modal**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) di balik feature flag, tapi bukan sebagai default — lihat [ronde 3](/blog/vision-shootout-round-3).

## Selanjutnya

- **Tangga kuantisasi untuk Qwen 3.5-9B.** int4 AutoRound vs Q4_K_M GGUF vs Q6_K vs Q8_0 vs FP16. Apakah kelewatan border merah pulih di presisi lebih tinggi, atau ini kesenjangan kemampuan 9B-vs-27B? Ini eksperimen terkontrol paling bersih yang bisa kita jalankan di papan ini.
- **Screenshot multibahasa.** Qwen 3.5 multibahasa di atas kertas; belum ada uji di papan ini yang memakai UI non-Inggris.
- Tindak lanjut yang sudah dijanjikan di [ronde 3](/blog/vision-shootout-round-3) tetap berlaku: tangga kuantisasi MiMo, ambang keruntuhan §6 Qwen 3.6-A3B, pengukuran cold-start.

Probe tidak berubah dari ronde 3 (dan tidak berubah dari ronde 1-2 dalam segala hal yang memengaruhi perilaku model — prompt sama, temperature sama, max token sama). Tiga baris:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Catatan metodologi, lagi.</strong> Masih satu screenshot, masih satu fixture, kini delapan varian model. Alasan layar login Google yang sama terus bekerja berguna seiring kita menambah model adalah bahwa ia memunculkan setiap sumbu yang kita pedulikan: identifier OCR, affordance terstruktur, isyarat state visual, ambiguitas. Halaman berbeda akan memunculkan kelemahan berbeda; kalau sebuah model lulus di sini dan gagal di dashboard Stripe, itu layak diketahui sebelum Anda memasangnya.
</div>
