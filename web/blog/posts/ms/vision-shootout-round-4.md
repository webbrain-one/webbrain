---
title: >
  Pusingan 4: Qwen 3.5-9B-int4 melebihi jangkaan — apabila 9B int4 menewaskan 308B IQ3_S dari segi affordance
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Pusingan 4 shootout model visi untuk ejen pelayar. Model Qwen 3.5 9B int4 mengklasifikasikan dropdown chip e-mel secara eksplisit — sesuatu yang terlepas oleh MiMo IQ3_S 308B dan juga Qwen 3.6-A3B yang lebih besar. Token imej paling murah selepas Gemma. Caranya: ia kehilangan isyarat visual sempadan merah dan menyertai kelab 'Unknowns: None'.
excerpt: >
  Qwen 3.5 9B int4 pada vLLM mengklasifikasikan dropdown chip e-mel secara eksplisit — sesuatu yang terlepas oleh MiMo V2.5 308B pada IQ3_S dan Qwen 3.6-35B-A3B yang lebih besar. Token imej paling murah selepas Gemma. Caranya: ia kehilangan isyarat visual sempadan merah dan menyertai kelab "Unknowns: None". Tiba-tiba pilihan paling menarik untuk ≤8 GB VRAM. Plus jadual dasar penghalaan dikemas kini ikut bracket VRAM.
titleTag: >
  Pusingan 4: Qwen 3.5-9B-int4 melebihi jangkaan — apabila 9B int4 menewaskan 308B IQ3_S dari segi affordance - Blog WebBrain
ogTitle: >
  Pusingan 4: Qwen 3.5-9B-int4 melebihi jangkaan — affordance tidak berskala dengan saiz
ogDescription: >
  Model 9B int4 mengklasifikasikan dropdown secara eksplisit sementara 308B IQ3_S terlepasnya. Apa yang kecil + lama + int4 benar-benar beli pada skrin pelayar.
twitterTitle: >
  Pusingan 4: Qwen 3.5-9B-int4 melebihi jangkaan
twitterDescription: >
  9B int4 menewaskan 308B IQ3_S dalam klasifikasi affordance. Kanta saiz-lawan-keupayaan untuk visi ejen pelayar.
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
  Probe sama, skrin sama, prompt sama seperti [pusingan 3](/blog/vision-shootout-round-3). Kali ini: `Intel/Qwen3.5-9B-int4-AutoRound` pada vLLM. Generasi lebih lama daripada juara pusingan 1, empat kali lebih kecil, dan dikuantisasi secara agresif kepada int4 — namun ia mengklasifikasikan secara eksplisit dropdown chip e-mel yang terlepas oleh MiMo V2.5 pada IQ3_S (308B parameter!) dan bahkan Qwen 3.6-35B-A3B. Panggilan affordance tidak berskala dengan saiz. Pengekstrakan isyarat visual memang berskala.
---

## Persiapan yang sama lagi

Sama `test/vision-probe.mjs`, sama tangkapan layar log masuk Google pada `test/fixtures/google-signin-password-error.jpg`, sama prompt kapsyen berstruktur 6 seksyen. Kali ini diarahkan ke vLLM pada `localhost:8000` yang menghidangkan `Intel/Qwen3.5-9B-int4-AutoRound` — kuantisasi int4 Intel bagi Qwen 3.5-9B-VL dense melalui AutoRound. Kerangka penting untuk apa yang berikut:

- **Lebih lama.** Juara utama pusingan 1 ialah Qwen 3.6-35B-A3B. Ini generasi sebelumnya, 3.5 bukan 3.6.
- **Lebih kecil.** 9B dense berbanding 35B-A3B (~3B aktif). Kira-kira 4× lebih sedikit parameter.
- **Kepersisan lebih rendah.** int4 AutoRound — jauh lebih agresif daripada varian GGUF Q4_K_M / FP16 model yang lebih besar.
- **Enjin berbeza.** vLLM berbanding llama.cpp.

Mengikut andaian "saiz + kekiniannya + kepersisan = keupayaan" mana-mana sekalipun, ia sepatutnya mendarat di dasar jadual bersebelahan Gemma 4-E2B. Tidak.

## Kejutan: ia mengklasifikasikan dropdown

Chip e-mel `esokullu@gmail.com` dengan chevron kecil secara struktur ialah dropdown — kliknya, anda dapat pemilih akaun. Merentas lapan model yang telah kita uji, hanya tiga menangkap ini dan meletakkannya dalam §3 sebagai input berstruktur yang boleh ditindak oleh perancang:

- Nemotron Omni 30B-A3B (pusingan 2)
- Qwen 3.6-35B-A3B (pusingan 1, tetapi hanya sebagai anotasi dalam kurungan di bawah §2 — bukan entri §3 sebenar)
- **Qwen 3.5-9B-int4 (pusingan ini)**

Entri §3 Qwen 3.5-9B-int4, kata demi kata:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Kerangka struktur yang sama digunakan Nemotron. Dan ini model 9B int4. Perkara yang terlepas oleh MiMo 308B pada IQ3_S. Perkara yang hanya ditanda dalam kurungan oleh Qwen 3.6 35B-A3B.

Sangkaan terbaik mengapa: panggilan affordance nampaknya bergantung pada keluarga pengekod visi dan granulariti jubin yang diterapkannya, bukan pada bilangan parameter kepala LLM. Qwen 3.5-9B-VL dan Qwen 3.6 berkongsi silsilah di situ; apa sahaja dalam pengekod yang melihat "chevron bersebelahan teks → combobox" kekal melalui kuant int4 pada model yang lebih kecil. Sementara itu pengekod MiMo menghasilkan 5557 token prompt untuk imej yang sama dan masih tidak meletakkan chip dalam §3 — pengekod itu bekerja lebih keras tetapi menghasilkan bacaan struktur yang lebih buruk. Keupayaan itu bukan di tempat yang anda jangkakan daripada bilangan parameter sahaja.

## Apa lagi yang betul

- **Semua 12 rentetan yang kelihatan**, kata demi kata, termasuk `esokullu@gmail.com`.
- **Tujuan halaman**: "Skrin kemasukan kata laluan akaun Google." Ringkas, betul.
- **Penghalang semantik disimpulkan**: "medan kata laluan kosong dan ditanda sebagai wajib." Kerangka betul untuk perancang.

## Tempat ia tergelincir: isyarat visual sempadan merah

Di sinilah kos kecil + int4 muncul. §4 Qwen 3.5-9B-int4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Tiada sebutan sempadan merah pada medan kata laluan. Tiada sebutan ikon seru merah kecil. Teks mesej ralat dirakam, tetapi rawatan visual yang menjadikan ralat kelihatan sekilas pandang — cincin sempadan berwarna di sekeliling input — terlepas sepenuhnya.

Bandingkan entri **Qwen 3.5-27B** pusingan 1, yang mendapat sempadan + ikon + teks. Keluarga model yang sama, tiga kali bilangan parameter, dan isyarat visual kembali. Ini satu titik data yang bersih: **pengekstrakan keadaan visual memang berskala dengan saiz dan kuant**, walaupun klasifikasi affordance tidak. 9B-int4 membaca struktur dengan betul tetapi terlepas apa yang warna itu maksudkan.

Bagi ejen pelayar ini boleh dipulihkan — silang-semak DOM mengesahkan keadaan pengesahan — tetapi ia jurang sebenar. Jika anda bergantung pada sub-panggilan visi untuk menanda "borang ini ada ralat" tanpa pusingan melalui pokok kebolehaksesan, model yang lebih kecil tidak akan memberitahu anda.

## Hasil §6 yang anda mungkin boleh teka

Seksyen 6 prompt:

> Jika anda tidak dapat membaca sesuatu dengan jelas, nyatakan begitu. Jangan teka nombor, nama, atau pengenal.

Qwen 3.5-9B-int4 menulis:

```
6) Unknowns:
- None.
```

Menyertai kelab. Kita kini pada lima model dalam bakul "menulis None walaupun ada sesuatu untuk ditanda" — kekaburan sempadan merah ada di situ untuk diseru; ia digunakan untuk kedua-dua fokus dan ralat pada input gaya Material dan perancang perlu tahu yang mana. Merentas **tujuh varian model daripada lima keluarga pada tiga enjin pada tiga tahap kuant**, hanya Qwen 3.6-35B-A3B melakukan §6 dengan jujur. Itu bukan lagi keganjilan — ia penemuan utama siri shootout ini.

## Nombor-nombor

- **Token imej: 3379** — paling murah selepas 574 Gemma. Menewaskan 3636 Nemotron, jauh di bawah 4374 Qwen 3.6-A3B, ~40% lebih rendah daripada 5557 MiMo IQ3_S.
- **Latensi: 10.3s hujung ke hujung** untuk 252 token penyelesaian, yang ~8 detik ialah penilaian prompt / TTFT dan ~2.3 detik ialah decode pada ~110 tok/s. Lebih perlahan daripada 5.3s Qwen 3.6-A3B dalam pusingan 2, tetapi dalam bracket VRAM berbeza.
- **VRAM: ~6 GB** pada int4 — jauh yang paling mesra pengguna awam pada jadual ini. Muat pada perkakasan yang tiada pesaing kuat lain boleh sentuh.
- **Headers: 615 ms.** Pemprosesan permintaan vLLM lebih lincah berbanding llama.cpp pada model kecil — tidak relevan untuk latensi jumlah tetapi menyenangkan untuk penggunaan interaktif.

## Jadual penuh, dikemas kini

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Seni bina | Dense ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif | MoE 308B (omni) | Dense 9B |
| Enjin | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Latensi | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Token prompt (imej) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| OCR chip e-mel | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Semua 12 rentetan kelihatan | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-mel dipindah ke §3)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">terlepas</span> | <span class="lose">terlepas</span> | <span class="lose">terlepas</span> | <span class="meh">dalam kurungan</span> | <span class="win">eksplisit</span> | <span class="lose">terlepas</span> | <span class="win">eksplisit</span> |
| Keadaan ralat merah | <span class="lose">terlepas</span> | teks sahaja | <span class="win">sempadan + ikon + teks</span> | <span class="win">sempadan + ikon + teks + penanda</span> | <span class="win">sempadan + ikon + teks</span> | <span class="win">sempadan + ikon + teks</span> | <span class="meh">teks sahaja</span> |
| Penghalang disimpulkan | <span class="lose">tidak</span> | tidak | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> |
| "Unknowns" §6 yang jujur | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="win">YA — satu-satunya model</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> |
| Pelbagai bahasa | lemah | separa | <span class="win">asli</span> | <span class="win">asli</span> | <span class="lose">bahasa Inggeris sahaja</span> | <span class="win">asli (tidak diuji)</span> | <span class="win">asli (tidak diuji)</span> |
| Bracket VRAM | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Apa yang pusingan ini lengkapkan tentang saiz, kuant, dan keupayaan

Empat pusingan, paksi keupayaan mula berpisah dengan bersih:

- **Klasifikasi affordance (chip = dropdown) didorong oleh pengekod, bukan oleh saiz.** Tiga daripada lapan varian model mendapatnya. Mereka merentang 9B–308B parameter, tiga keluarga, tiga enjin, tiga kuant. Faktor bersama bukan saiz — ia lebih kelihatan seperti sifat bagaimana tokenizer / pengekod visi melayan sub-komponen UI kecil seperti chevron-berteks.
- **Pengekstrakan keadaan visual (sempadan merah, cincin fokus, ikon ralat) memang berskala dengan saiz dan kuant.** 9B-int4 membaca struktur borang dengan betul tetapi kehilangan isyarat berwarna; keluarga yang sama pada 27B mendapatnya kembali. Ini penting untuk pengesanan ralat permukaan — walaupun boleh dipulihkan daripada DOM.
- **Kesetiaan OCR berskala secara kasar.** Di atas ~9B, setiap model kini membaca e-mel dengan betul. Di bawah itu, Gemma 4-E2B merosakkan pengenal. Ada lutut di suatu tempat sekitar 7-9B; di bawahnya, anda tidak boleh percaya model pada nama, ID, atau jumlah.
- **Ketidakpastian terkalibrasi (§6) ialah tingkah laku peringkat model, bukan artifak saiz atau kuant.** Lapan varian diuji, tepat satu melakukannya. Sehingga dibuktikan sebaliknya, ini intrinsik kepada campuran post-training Qwen 3.6-A3B — bukan sesuatu yang anda dapat secara percuma dengan menjadi lebih besar.

## Verdict untuk operator bajet VRAM

**Jika anda mempunyai ≤8 GB VRAM** dan memerlukan sub-panggilan visi host kendiri untuk ejen pelayar, Qwen 3.5-9B-int4 pada vLLM tiba-tiba menjadi pilihan paling menarik dalam senarai ini. Ia tepat pada apa yang paling penting untuk navigasi borang pelayar — cari dropdown, OCR rentetan, kenal pasti penghalang — sambil mengorbankan apa yang paling kurang penting: kemunculan isyarat visual yang tepat, yang boleh dipulihkan daripada DOM. **Ia tidak menggantikan Qwen 3.6-35B-A3B** untuk pengguna dengan ruang VRAM — kalibrasi §6 ialah perbezaannya, dan ia perbezaan paling penting pada jadual untuk kebolehpercayaan ejen pelayar — tetapi pada GPU 6-8 GB, ini model jauh lebih mampu daripada spesifikasinya mencadangkan.

Untuk dasar penghalaan, bentuk kasarnya kini:

- **≥22 GB VRAM**: Qwen 3.6-35B-A3B. Menang pada kalibrasi §6, laju, pelbagai bahasa.
- **~16 GB**: Qwen 3.6-27B dense. Menukar §6 demi lebih sedikit parameter; masih mendapat isyarat visual.
- **~6-8 GB**: Qwen 3.5-9B-int4 pada vLLM. Cukup mampu secara mengejutkan pada struktur / OCR / penghalang; kehilangan isyarat berwarna.
- **Dihostkan, bahasa Inggeris sahaja, bayar per token**: Nemotron Omni 30B paling murah dengan affordance kuat. [Pusingan 2](/blog/vision-shootout-round-2) meliputi pertukarannya.
- **Perlukan spekulatif / liputan omni-modal**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) di sebalik flag ciri, tetapi bukan sebagai lalai — lihat [pusingan 3](/blog/vision-shootout-round-3).

## Seterusnya

- **Tangga kuant untuk Qwen 3.5-9B.** int4 AutoRound vs Q4_K_M GGUF vs Q6_K vs Q8_0 vs FP16. Adakah terlepas sempadan merah pulih pada kepersisan lebih tinggi, atau ini jurang keupayaan 9B-vs-27B? Ini eksperimen terkawal paling bersih yang boleh kita jalankan pada papan ini.
- **Tangkapan layar pelbagai bahasa.** Qwen 3.5 pelbagai bahasa atas kertas; belum ada ujian pada papan ini yang menggunakan UI bukan Inggeris.
- Tindak lanjut yang sudah dijanjikan dalam [pusingan 3](/blog/vision-shootout-round-3) masih berdiri: tangga kuant MiMo, ambang keruntuhan §6 Qwen 3.6-A3B, pengukuran mula sejuk.

Probe tidak berubah daripada pusingan 3 (dan tidak berubah daripada pusingan 1-2 dalam segala yang menjejaskan tingkah laku model — sama prompt, sama suhu, sama token maks). Tiga baris:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Penafian metodologi, sekali lagi.</strong> Masih satu tangkapan layar, masih satu fixture, kini lapan varian model. Sebab skrin log masuk Google yang sama terus berguna semasa kita menambah model ialah ia memunculkan setiap paksi yang kita pedulikan: pengenal OCR, affordance berstruktur, isyarat keadaan visual, kekaburan. Halaman berbeza akan memunculkan kelemahan berbeza; jika model lulus di sini dan gagal pada papan pemuka Stripe, itu patut diketahui sebelum anda memasangnya.
</div>
