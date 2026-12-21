---
title: >
  Empat model visi, satu tangkapan skrin: yang mana sebenarnya berbaloi dijalankan secara setempat untuk agen pelayar?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Kami membuat penanda aras Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, dan Qwen3.6-35B-A3B pada tangkapan skrin pelayar yang sama menggunakan prompt sub-panggilan visi tepat WebBrain. Inilah rupa nombor-nombornya dan mengapa satu model mengubah cadangan lalai kami.
excerpt: >
  Kami suapkan halaman log masuk Google yang sama kepada Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, dan Qwen3.6-35B-A3B menggunakan prompt sistem tepat yang disertakan dengan sub-panggilan visi WebBrain. Julat ketepatan OCR, kependaman, dan kos token lebih luas daripada yang anda jangka — dan satu model senyap-senyap mengubah fikiran kami tentang seni bina mana yang perlu dicapai.
titleTag: >
  Empat model visi, satu tangkapan skrin - Blog WebBrain
ogTitle: >
  Empat model visi, satu tangkapan skrin — penanda aras WebBrain
ogDescription: >
  Gemma 4-E2B lwn Gemma 4-31B lwn Qwen3.5-27B lwn Qwen3.6-35B-A3B pada tangkapan skrin pelayar yang sama, prompt yang sama. OCR, kependaman, dan kos token — apa yang sebenarnya penting untuk agen pelayar.
twitterTitle: >
  Empat model visi, satu tangkapan skrin — penanda aras WebBrain
twitterDescription: >
  Gemma 4 lwn Qwen3.5 lwn Qwen3.6-A3B pada prompt visi agen pelayar.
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
  Kami suapkan halaman log masuk Google yang sama kepada empat model visi berwibawa terbuka menggunakan prompt sistem tepat yang disertakan dengan sub-panggilan visi WebBrain. Julat ketepatan OCR, kependaman, dan kos token lebih luas daripada yang anda jangka — dan satu model senyap-senyap mengubah fikiran kami tentang seni bina mana yang perlu dicapai.
---

## Mengapa ini penting (dan apa yang sebenarnya kami ukur)

WebBrain berjalan sepenuhnya di dalam pelayar anda dan menyokong setup visi *pembekal berasingan*: perancang pantas anda (GPT-4o-mini, Sonnet, Qwen setempat, apa sahaja) mengendalikan panggilan alat, dan satu model visi berasingan membaca tangkapan skrin menjadi teks terstruktur ringkas yang ditenun kembali ke dalam konteks perancang. Itu lebih murah, kependaman lebih rendah, dan — yang penting — membolehkan anda menjalankan visi secara setempat pada perkakasan anda sendiri sambil mengekalkan perancang pada model awan yang lebih pintar.

Tetapi ia hanya berfungsi jika model visi benar-benar boleh *melihat* halaman. Bagi agen pelayar, itu bermakna tiga perkara, dalam tertib kepentingan:

1. **OCR verbatim** — bolehkah ia memetik teks butang/pautan dengan tepat? Kerana `click({text: "Next"})` hanya mencetus jika kapsyen berkata "Next", bukan "next step" atau "continue button".
2. **Isyarat keadaan** — bolehkah ia mengesan sempadan merah, butang dilumpuhkan, teks ralat, modal, CAPTCHA?
3. **Ketidakpastian yang dikalibrasi** — jika ia tidak dapat membaca sesuatu dengan jelas, adakah ia menyebutnya, atau adakah ia berhalusinasi?

Prompt sistem sub-panggilan visi kami meminta kapsyen terstruktur 6 bahagian yang merangkumi tepat kebimbangan ini. Kami membina satu probe CLI kecil (`test/vision-probe.mjs` dalam repo) yang menghantar prompt yang sama + imej yang sama + parameter yang sama yang digunakan sambungan, jadi anda boleh membandingkan model secara setara pada tangkapan skrin anda sendiri.

<div class="callout">
<strong>Imej ujian.</strong> Skrin kemas masuk kata laluan Google untuk akaun Gmail sebenar, dengan medan kata laluan dibiarkan kosong — jadi halaman menunjukkan sempadan ralat merah, satu ikon, mesej <em>"Enter a password"</em>, dan pautan "Try another way". Ia skrin realistik yang padat maklumat: 12 rentetan kelihatan yang berbeza, input terfokus, satu kotak semak, satu keadaan ralat, dan satu cip e-mel kecil dengan affordance dropdown. Mudah menghasilkan kapsyen untuknya, sukar menghasilkan kapsyen yang tidak terlepas atau berhalusinasi.
</div>

## Empat calon

- **Gemma 4-E2B-It** — model 2B parameter berkesan Google, pilihan visi paling kecil yang munasabah.
- **Gemma 4-31B-It** — keluarga sama, 31B parameter tumpat, kuant throughput tinggi.
- **Qwen3.5-27B** — multimodal tumpat 27B Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B jumlah, ~3B diaktifkan setiap token.

Keempat-empatnya dihidangkan secara setempat melalui llama.cpp, hujung sama, keluarga kuantisasi sama. Prompt tepat sama, suhu sama (0), max_tokens sama (800), `chat_template_kwargs.enable_thinking: false` sama.

## Keputusan

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Kependaman | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Token penyelesaian | 187 | 183 | 262 | 311 |
| Token prompt (imej) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR cip e-mel | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">betul</span> | <span class="win">betul</span> |
| Semua 12 rentetan kelihatan | <span class="lose">5 daripada 12</span> | <span class="win">12 daripada 12</span> | <span class="win">12 daripada 12</span> | <span class="win">12 daripada 12</span> |
| Keadaan ralat merah muncul | <span class="lose">tidak</span> | teks sahaja | teks + ikon | <span class="win">sempadan + ikon + teks</span> |
| Menganggap halangan semantik | tidak | tidak | ya (1) | <span class="win">ya (2)</span> |
| Bahagian Unknowns yang jujur | tidak | tidak | tidak | <span class="win">ya</span> |

## Apa yang nombor-nombor ini bermakna

### Gemma 4-E2B bukan model visi untuk kerja ini

Ia pantas — 1.5 saat — dan murah — 574 token prompt setiap imej — tetapi ia berhalusinasi e-mel (`emreillu@gmail.com` dan bukannya `esokullu@gmail.com`), mereka butang "I agree" yang tidak wujud, terlepas kebanyakan teks kelihatan, dan memanggil log masuk halaman penuh sebagai "modal dialog". Itu bukan kekurangan OCR; itu kegagalan yang meracuni perancang. Agen pelayar yang disuapkan kapsyen ini akan menalar tentang skrin yang tidak wujud.

### Gemma 4-31B boleh guna tetapi mempunyai kelemahan sempit

Kesemua 12 rentetan disenaraikan, medan dan ralat dikenal pasti dengan betul, tiada label direka-reka. Tetapi ia terus tersalah membaca cip e-mel — sekali sebagai `ecookullu@gmail.com`, sekali sebagai `esokullullu@gmail.com`. Kesilapan berbeza, isu struktural sama: fon kecil cip ditambah buih avatar bersebelahan ditambah anak panah dropdown nampaknya mengelirukan lintasan OCR, dan model tidak menanda ketidakpastian dalam bahagian 6. Bagi kebanyakan tugas tindakan (klik butang, taip dalam medan) ini tidak mengapa, kerana `verify_form` berasaskan DOM memang kebenaran asas. Tetapi jika perancang membaca kembali kapsyen itu kepada anda (*"Saya telah melog masuk anda sebagai ecookullu@gmail.com"*) atau menggunakannya untuk menyemak silang medan yang baru ditaipnya, anda mempunyai masalah kerosakan senyap. Harga kemasukan: hanya 574 token imej dan kurang 5 saat.

### Qwen3.5-27B kukuh tetapi dikalahkan oleh penggantinya sendiri

E-mel betul, 12 daripada 12 rentetan, pecahan ralat betul, malah menganggap butang *Next* mungkin akan gagal penghantaran. Pertukarannya: 4374 token imej (7.6× kadar Gemma kerana resolusi jubin pengekod visi Qwen) dan 7.9 saat kependaman. Kualiti baik, tetapi kita akan lihat sebentar lagi mengapa anda mungkin mahukan A3B sebaliknya.

### Qwen3.6-35B-A3B ialah pemenang senyap

Ini model yang mengubah fikiran kami. Seni bina MoE (35B parameter jumlah, ~3B diaktifkan setiap token) menyampaikan:

- **Lebih pantas daripada 27B tumpat** — 5.3s lwn 7.9s — kerana lintasan ke hadapan hanya menyentuh pakar aktif.
- **Kualiti kapsyen lebih baik daripada 27B tumpat**, bukan lebih buruk. Ia *satu-satunya* model dalam pertarungan ini yang: perasan affordance anak panah dropdown pada cip e-mel, menghuraikan kekaburan sempadan merah antara "medan difokuskan" dan "medan dalam ralat" dan bukannya mengikat pada satu bacaan, sebenarnya menggunakan bahagian 6 (*Unknowns*) seperti prompt kami minta — untuk menanda perkara yang tidak dapat disahkannya daripada piksel sahaja — dan bukannya berconfabulasi dan mendakwa "None".
- **Kos token prompt sama seperti 27B tumpat** (4374 token imej), kerana pengekodan visi berlaku sebelum timbunan bahasa.

Titik ketiga itu lebih penting daripada kedengarannya. "Ketidakpastian jujur" ialah butir dalam prompt visi kami yang paling kurang dihormati merentas setiap model yang kami uji. Mendapat kapsyen yang berkata *"Sama ada medan kata laluan sedang difokuskan (ditunjukkan secara visual oleh sempadan merah, tetapi tidak disahkan melalui DOM)"* adalah tepat apa yang perancang mahu — ia kini boleh memutuskan untuk membaca semula DOM dan bukannya bertindak atas salah persepsi. Setiap model lain sama ada mengabaikan bahagian 6 atau menulis "None" walaupun mempunyai sebab kelihatan untuk tidak pasti.

## Pengajaran MoE untuk visi setempat

Jika anda memilih model visi mengikut bilangan parameter tumpat — "27B lebih kecil daripada 35B, jadi ia lebih murah dijalankan" — pertarungan ini peringatan bahawa MoE menjungkirkan heuristik itu. Bagi VRAM yang lebih kurang sama (kuant 4-bit keluarga sama mendarat dalam julat 18–22 GB untuk kedua-duanya), varian A3B mengatasi 27B tumpat pada *setiap* paksi: kependaman, kualiti kapsyen, dan ketidakpastian yang dikalibrasi. Anda membayar untuk 35B parameter pada masa muat dan mendapat kependaman bernilai ~3B setiap token semasa inferens.

Tangkapan skrin agen pelayar mencetus dengan kerap — sekali selepas setiap panggilan alat yang mengubah keadaan dalam mod `state_change` WebBrain — jadi kependaman setiap imej menyatu dengan cepat. Lima saat setiap auto-tangkapan skrin lwn lapan ialah perbezaan UX yang bermakna merentas tugas 10 langkah.

## Apa yang ini ubah dalam WebBrain

Tiada apa dalam kod, tetapi sesuatu dalam konfigurasi disyorkan. Jika anda menyediakan model visi khusus dalam **Settings → Models → Vision**:

- **Jika anda mempunyai VRAM (~20 GB untuk kuant yang layak):** Qwen3.6-35B-A3B ialah cadangan lalai baharu.
- **Jika anda terhad VRAM atau sensitif kependaman:** Gemma 4-31B pada 574 token prompt setiap imej menarik, tetapi anda mungkin mahu mengetatkan perwordingan bahagian 6 prompt — meningkatkannya daripada *"say so"* kepada arahan eksplisit "jika mana-mana teks ialah nama pengguna, e-mel, jumlah dolar, tarikh, atau ID dan anda sedikit tidak pasti walaupun satu aksara, senaraikannya dalam Unknowns secara verbatim dan keluarkan dari bahagian 2" — supaya mod kegagalan OCR pengenalinya menanda dirinya sendiri dan bukannya berconfabulasi.
- **Jangan guna Qwen3.5-27B melainkan anda tidak boleh menjalankan A3B.** Kos sama, kualiti lebih buruk, lebih lambat.
- **Gemma 4-E2B bukan pilihan serius** untuk kerja ini. Guna ia untuk penguraian spekulatif, bukan untuk pemahaman halaman.

## Menghasilkan semula ini

Probe itu ialah `test/vision-probe.mjs` dalam repo. Ia menghantar prompt sistem, teks pengguna, dan parameter yang sama yang digunakan sambungan, terhadap mana-mana hujung serasi OpenAI:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Arahkannya ke tangkapan skrin anda sendiri. Jika kapsyen memparafrasakan teks butang, mereka label, atau menulis "Unknowns: None" untuk imej penuh tipografi kecil, anda baru sahaja menghasilkan semula tepat apa yang perancang akan kerjakan. Itu ujiannya.

<div class="callout">
<strong>Peringatan.</strong> Satu tangkapan skrin ialah satu titik data. Kelemahan OCR e-mel dalam Gemma mungkin khusus kepada membaca glif (cip itu mempunyai jenis kecil hampir italik dan buih avatar menyesakkannya). Kelemahan lain akan muncul pada skrin lain. Metodologi — prompt sama, parameter sama, imej sama — ialah apa yang boleh dipindahkan. Jalankannya terhadap halaman yang <em>anda</em> sebenarnya mahu agen kendalikan sebelum mengikat pada satu model.
</div>
