---
title: >
  Pusingan 2: Nemotron Omni 30B lwn Qwen 3.6 — adakah token imej lebih murah mengatasi ketidakpastian terkali?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Pusingan kedua penandaan aras model visi untuk agen pelayar. Nemotron Omni 30B-A3B-Reasoning daripada NVIDIA dan Qwen 3.6-27B tumpat kedua-duanya masuk — dan salah satunya 17% lebih murah per imej. Kami mengukur apa yang berubah untuk beban kerja agen pelayar sebenar, dan apa yang tidak.
excerpt: >
  Pusingan kedua penandaan aras model visi untuk agen pelayar. Nemotron Omni 30B-A3B-Reasoning daripada NVIDIA 17% lebih murah per imej dan mengklasifikasikan input dengan lebih baik daripada Qwen 3.6-35B-A3B — tetapi kalah dari segi ketidakpastian terkali, dan hanya bahasa Inggeris. Selain itu, satu pertemuan kepala-ke-kepala dengan Qwen 3.6-27B tumpat yang menjelaskan mengapa MoE ialah seni bina yang betul untuk visi hos-sendiri.
titleTag: >
  Pusingan 2: Nemotron Omni 30B lwn Qwen 3.6 — adakah token imej lebih murah mengatasi ketidakpastian terkali? - Blog WebBrain
ogTitle: >
  Pusingan 2: Nemotron Omni 30B lwn Qwen 3.6 — tembak-menembak visi untuk agen pelayar
ogDescription: >
  Nemotron Omni 30B daripada NVIDIA 17% lebih murah per imej dan mengklasifikasikan input dengan lebih baik — tetapi kalah pada satu paksi yang paling penting untuk agen pelayar. Tambahan pula: model mana yang menang untuk pengguna bukan bahasa Inggeris.
twitterTitle: >
  Pusingan 2: tembak-menembak visi Nemotron Omni 30B lwn Qwen 3.6
twitterDescription: >
  Token imej lebih murah lwn ketidakpastian terkali — dan satu perangkap multibahasa yang menentukan pemenang.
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
  Minggu lalu kami menjalankan [tembak-menembak model visi empat hala](/blog/vision-model-shootout) dan Qwen 3.6 35B-A3B membawa pulang pusingan itu. Dua pencabar baharu muncul sejak itu: **Nemotron Omni 30B-A3B-Reasoning** daripada NVIDIA, dan **Qwen 3.6-27B** tumpat untuk perbandingan epal-ke-MoE dalam keluarga model yang sama. Nemotron mempunyai dua kemenangan tulen ke atas Qwen — dan paksi ketiga di mana ia kalah teruk. Selain itu, satu perangkap multibahasa yang menentukan pusingan ini untuk kebanyakan pembaca tanpa kami menyentuh penandaan aras.
---

## Persediaan, sekali lagi

Probe yang sama (`test/vision-probe.mjs` dalam repo), prompt yang sama (kapsyen berstruktur 6 seksyen yang digunakan oleh sub-panggilan visi WebBrain), imej yang sama (skrin log masuk Google dengan medan kata laluan yang difokuskan, sempadan ralat merah, dan chip e-mel kecil dengan affordance dropdown). Probe menghantar prompt sistem, mesej pengguna, dan parameter yang tepat sama seperti yang dihantar oleh sub-panggilan visi sambungan kami, terhadap sebarang endpoint serasi OpenAI.

Jika anda terlepas pusingan 1: kami menguji Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B, dan Qwen 3.6-35B-A3B. Dapatan utamanya ialah varian MoE Qwen 3.6 mengalahkan 27B tumpat pada setiap paksi — VRAM sama, kualiti lebih baik, latensi lebih rendah. [Pusingan 1 di sini](/blog/vision-model-shootout). Catatan ini menambah dua model lagi.

## Satu lencongan penekanan penalaran, kemudian nombornya

Ujian pertama pada Nemotron: **18.4 detik**. Untuk 30B-A3B dengan 195 token penyelesaian, itu salah. Probe menetapkan `chat_template_kwargs.enable_thinking: false` — gerbang gaya Qwen — tetapi Nemotron menggunakan `think: false` sebaliknya, jadi flag kami diabaikan. Model itu menalar secara senyap sebelum mengeluarkan kapsyen berstruktur.

Menambah kedua-dua kunci (`enable_thinking: false` DAN `think: false` — pelayan mengabaikan kwargs tidak diketahui, jadi memasukkan kedua-duanya tidak berbahaya) menurunkannya kepada **12.0 detik**. Kami juga mencuba `/no_think` sebagai awalan prompt sistem menurut dokumentasi NVIDIA; itu hampir tidak memberi kesan tambahan di atas kwarg itu. Probe dalam repo kini menghantar ketiga-tiga kunci (`enable_thinking`, `think`, `thinking` untuk keluarga DeepSeek) supaya model penalaran masa hadapan lebih mungkin berkelakuan dengan betul tanpa pembedahan manual.

Setelah gerbang ditetapkan dengan betul, perbandingan berhenti menjadi soal menunggu dan mula menjadi soal kualiti kapsyen. Di situ ia menjadi menarik.

## Dua perkara yang Nemotron lakukan dengan lebih baik

### 1. Ia 17% lebih murah per imej daripada Qwen 3.6-A3B

Skrin shot yang sama, bilangan token prompt:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (+20% berbanding Nemotron)
- Qwen 3.6-27B dense: **5570** (+53% berbanding Nemotron)

Keluarga pengekod visi yang sama sekali berbeza — Nemotron-3-Nano mempunyai belanjakan jubin yang lebih ketat daripada Qwen2.5-VL. Tidak menjadi masalah jika anda menjalankannya secara tempatan pada 5090 (anda membayar dengan masa evaluasi prompt, bukan wang). Menjadi masalah besar jika anda menghala model visi khusus ke endpoint berbayar — Nemotron 17–53% lebih murah daripada varian Qwen untuk input yang tepat sama.

### 2. Ia benar-benar mengklasifikasikan chip e-mel sebagai dropdown

Chip e-mel dalam imej ujian — `esokullu@gmail.com` dengan chevron kecil di sebelahnya — secara visual ialah affordance dropdown. Klik ia, anda mendapat pemilih akaun. Ia bukan tajuk, pautan, butang, tab, atau item menu, walaupun kandungan utamanya teks.

Nemotron mengklasifikasikannya dengan cara yang betul:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B memperhatikani affordance yang sama, tetapi sebagai *metadata dalam kurungan* di bawah "visible text" dan bukan sebagai input berstruktur:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Bagi model perancangan yang perlu memutuskan sama ada untuk `click({text: "esokullu@gmail.com"})` (kerangka Qwen → "klik teks yang kelihatan" → tiada kelakuan terdefinisi) berbanding `click_ax({ref_id: "..."})` pada peranan combobox (kerangka Nemotron → klik untuk toggle pemilih), pembacaan Nemotron ialah yang betul. Ia mengekod affordance itu secara langsung di tempat perancang mencari elemen yang boleh ditindak.

Ada kos sebenar untuk ini: dengan mengklasifikasikan chip sebagai input, Nemotron *secara teknikal melanggar seksyen 2 prompt* ("senaraikan rentetan TEPAT pada butang, pautan, tajuk, tab, dan item menu"). Ia menggugurkan e-mel daripada senarai teks kelihatan kerana ia memutuskan chip itu bukan salah satu daripada perkara itu. Pembacaan yang boleh dipertahankan — tetapi jika kod hiliran melakukan semakan `.includes("@")` pada §2 untuk mencari alamat e-mel, Nemotron akan terlepasinya secara senyap. Sama ada anda memanggil ini kemenangan bergantung pada sama ada anda mempercayai prompt anda atau model anda.

## Satu perkara yang Nemotron lakukan dengan lebih buruk — dan mengapa ia penting

Seksyen 6 prompt visi kami meminta senarai "Unknowns" — teks yang model tidak dapat baca dengan jelas, keadaan kabur, apa sahaja yang tidak pasti. Arahan itu adalah verbatim:

> Jika anda tidak dapat membaca sesuatu dengan jelas, nyatakan begitu. Jangan teka nombor, nama, atau pengenal.

Merentasi setiap model yang kami uji, ini ialah bullet yang paling kurang dihormati. Kebanyakan model menulis "None" secara lalai walaupun mereka mempunyai sebab yang kelihatan untuk tidak pasti. Dapatan utama Pusingan 1 ialah **Qwen 3.6-35B-A3B adalah satu-satunya model yang benar-benar menggunakan seksyen 6 dengan jujur** — ia menanda sempadan merah pada medan kata laluan sebagai kabur (boleh bermaksud fokus, boleh bermaksud ralat), dan mencatat bahawa tafsiran itu perlu disilangperiksa dengan DOM.

Nemotron juga menulis "Unknowns: None" — walaupun ia mempunyai kekaburan sempadan merah yang sama untuk ditanda. Begitu juga Qwen 3.6-27B dense.

Bagi agen pelayar, ini ialah bullet yang menentukan segalanya yang lain. Salah klasifikasi affordance boleh dipulihkan — perancang mempunyai `get_accessibility_tree` untuk menyilangperiksa sama ada sesuatu benar-benar combobox. Salah baca OCR boleh dipulihkan juga — `verify_form` membaca DOM, bukan piksel. Tetapi **keyakinan berlebihan tidak boleh dipulihkan.** Jika model visi berkomitmen kepada "ini penunjuk fokus, bukan ralat" dan perancang mengambilnya sebagai kebenaran ground, anda berakhir bertindak atas keadaan berhalusinasi tanpa isyarat bahawa ada sesuatu yang salah. Seksyen "Unknowns" ialah lubang pelarian perancang — tanpanya, persepsi model menjadi kebenaran ground.

Jadi walaupun Nemotron mempunyai token imej lebih murah DAN klasifikasi affordance lebih baik, ia kalah pada satu paksi yang paling dihargai agen pelayar. Dua kemenangan, satu kekalahan — tetapi kekalahan itu struktural, kemenangan itu nice-to-have.

## Kekurangan Nemotron yang menentukan pusingan ini untuk kebanyakan pembaca

**Nemotron Omni 30B hanya bahasa Inggeris.**

Pengguna WebBrain dalam bahasa Sepanyol, Perancis, Turki, Cina, Jerman, Arab, Jepun, Korea, Rusia — sesiapa yang menjalankan agen pada halaman dalam bahasa mereka sendiri — akan mendapat kapsyen yang tidak boleh digunakan daripada Nemotron. Teks halaman kembali bercelaru, separuh diterjemah, atau ditransliterasi. Keluarga Qwen 3.x adalah multibahasa secara reka bentuk dan mengendalikan teks halaman bukan bahasa Inggeris secara natif.

Bagi agen berbahasa Inggeris pada halaman berbahasa Inggeris dengan endpoint visi berbayar, diskaun token 17% Nemotron ialah argumen sebenar. Bagi semua orang lain, ia bukan pilihan sebenar, tanpa mengira berapa murah ia per imej.

## Jadual penuh

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Seni bina | Tumpat, ~2B berkesan | Tumpat 31B | Tumpat 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif, penalaran |
| Enjin diuji | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Latensi | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (selepas pembaikan penalaran) |
| Token prompt (imej) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| OCR chip e-mel | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Semua 12 rentetan kelihatan | <span class="lose">5 daripada 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 dalam §2 (e-mel dipindahkan ke §3 sebagai input)</span> |
| Klasifikasi affordance (chip e-mel = dropdown) | <span class="lose">terlepas</span> | <span class="lose">terlepas</span> | <span class="lose">terlepas</span> | <span class="meh">dicatat dalam kurungan</span> | <span class="win">eksplisit <code>Type: dropdown</code></span> |
| Keadaan ralat merah muncul | <span class="lose">terlepas</span> | teks sahaja | <span class="win">sempadan + ikon + teks</span> | <span class="win">sempadan + ikon + teks + flag kekaburan</span> | <span class="win">sempadan + ikon + teks</span> |
| Penghalang semantik disimpulkan | <span class="lose">tidak</span> | tidak | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> |
| Seksyen "Unknowns" jujur | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="win">YA — satu-satunya model yang melakukannya</span> | <span class="lose">tidak</span> |
| Multibahasa | lemah | separa | <span class="win">natif</span> | <span class="win">natif</span> | <span class="lose">hanya bahasa Inggeris</span> |

## Kepala-ke-kepala: Qwen 3.6-35B-A3B lwn Nemotron Omni 30B-A3B

Bagi dua MoE A3B yang realistiknya bersaing untuk slot model visi khusus:

| Paksi | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| Kesetiaan OCR (e-mel, dll.) | seri | seri — kedua-duanya betul |
| Pengekstrakan keadaan (sempadan merah, ralat, fokus) | seri | seri |
| Klasifikasi affordance (chip e-mel = dropdown?) | anotasi dalam kurungan | <span class="win">eksplisit <code>Type: dropdown</code> dalam §3 ← Nemotron mendahului</span> |
| Ketidakpastian terkali (§6 Unknowns) | <span class="win">✓ ditanda kekaburan sempadan merah ← Qwen mendahului</span> | ❌ "None" |
| Kos token imej | 4374 | <span class="win">3636 (-17%) ← Nemotron mendahului</span> |
| Latensi (selepas pembaikan penalaran) | <span class="win">5.3s ← Qwen mendahului</span> | 12.0s |
| Teks halaman multibahasa | <span class="win">natif ← Qwen mendahului</span> | Hanya bahasa Inggeris |

## Keputusan untuk peranti pengguna

**Qwen 3.6-35B-A3B masih pilihan terbaik**, dan pusingan 2 menjadikan kes ini lebih kuat, bukan lebih lemah:

- **Ia lebih cepat.** 5.3s berbanding 12s Nemotron, walaupun selepas membaiki gerbang penalaran Nemotron.
- **Ia lebih cepat daripada adik tumpatnya sendiri.** Qwen 3.6-27B dense ialah 5.9s — lebih perlahan daripada 35B-A3B yang lebih besar kerana MoE hanya mengaktifkan ~3B parameter per token. Bracket VRAM sama apabila kedua-duanya dikuantisasi secara sebanding, tetapi MoE menang dari segi kos inferens.
- **Ia satu-satunya model yang menanda ketidakpastian**, yang dihargai agen pelayar lebih daripada mana-mana nice-to-have Nemotron.
- **Ia multibahasa.** WebBrain mempunyai pengguna dalam bahasa Sepanyol, Turki, Perancis, Cina — siling hanya bahasa Inggeris Nemotron menyingkirkan model ini untuk mana-mana daripada mereka, tanpa mengira berapa murah ia per imej.

Penalaran + visual + lebih cepat daripada 27B tumpat + multibahasa ialah gabungan yang menakjubkan pada satu 35B-A3B yang muat pada perkakasan pengguna. 5090 yang kami uji boleh menjalankannya dengan selesa; 4090 juga boleh dengan kuantisasi yang betul. Untuk visi agen pelayar hos-sendiri, ini ialah model yang perlu dikalahkan.

### Di mana Nemotron masuk akal juga

Jika anda menandakan semua ini:

- Anda beroperasi dalam bahasa Inggeris pada halaman bahasa Inggeris secara eksklusif.
- Anda membayar API visi berbayar per token imej (diskaun 17% itu benar-benar muncul pada bil).
- Anda sanggup melepaskan lubang pelarian ketidakpastian terkali.
- Anda boleh merekayasa kecenderungan Nemotron untuk menolak elemen interaktif keluar dari §2 ke §3.

Maka Nemotron ialah argumen sebenar. Jika tidak, ia satu titik data yang menarik — bukan lalai.

## Di mana Gemma 4 mendarat

Pusingan 1 sudah pun tidak baik kepada Gemma. Pusingan 2 tidak mengubah itu — kedua-dua Gemma 4-E2B dan Gemma 4-31B jelas di belakang setiap varian Qwen dan Nemotron pada metrik yang penting untuk agen pelayar. Tarikan utama Gemma ialah bilangan token imej 574 (jauh lebih murah daripada julat 3636–5570 Qwen / Nemotron), tetapi OCR terus merosakkan pengenal (`esokullu` → `esokullullu`, `emreillu`, dll.) dan seksyen 6 sentiasa "None". Bagi agen pelayar yang perlu bertindak atas apa yang dibacanya, itu bukan pertukaran — itu bukan pilihan langsung. Gemma okay untuk pengesanan tujuan halaman pada peringkat sangat tinggi jika anda tidak memerlukan ketepatan pada nama, ID, atau jumlah dolar. Bagi agen yang melakukan pengisian borang sebenar atau pengendalian skrin log masuk, tiada varian yang kompetitif.

## Apa seterusnya

Kami akan terus menjalankan probe ini terhadap model baharu apabila ia muncul — memberi tumpuan khusus pada apa yang muat pada GPU pengguna (8–32 GB VRAM) pada latensi boleh guna. Jurang antara Gemma dan yang lain sudah cukup lebar sehingga kami mungkin berhenti menyertakan Gemma dalam jadual utama melainkan sesuatu yang besar berubah di situ.

Dimensi lain yang kami mahu tetapkan: **kesan kuantisasi dan enjin inferens.** Beberapa soalan yang belum kami jawab dengan bersih:

- Adakah model yang sama pada llama.cpp lwn vLLM lwn LM Studio menghasilkan kualiti kapsyen yang sama pada bilangan token prompt yang sama? Atau adakah enjin memproses awal imej secara berbeza dan mengubah kos?
- Berapa banyak kegagalan `esokullullu` Gemma ialah salah model dan berapa banyak ialah salah kuantisasi? Adakah Q8 membaikinya? Adakah FP16 membaikinya?
- Untuk Qwen 3.6-35B-A3B secara khusus: apakah kuantisasi terkecil yang mengekalkan kelakuan ketidakpastian terkalinya? Pada titik mana §6 runtuh kembali kepada "None"?
- Adakah NVFP4 benar-benar lebih cepat daripada int4 AutoRound pada 5090, atau seri / ketinggalan dalam amalan?

Itulah catatan seterusnya. Probe kekal di tempatnya — kecil, boleh direproduksi, prompt yang sama setiap kali. Jika anda ingin menjalankan perbandingan anda sendiri, ia tiga baris:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Peringatan metodologi.</strong> Satu skrin shot ialah satu titik data — peringatan yang sama seperti pusingan 1. Halaman berbeza akan memunculkan kelemahan model yang berbeza. Probe ini ialah cara paling murah untuk membandingkan model pada halaman yang benar-benar anda pedulikan; jika model calon lulus pada skrin log masuk Google tetapi gagal pada papan pemuka Stripe, itu bernilai diketahui sebelum anda memasangnya. Jalankan ia pada skrin anda sendiri sebelum membuat komitmen.
</div>
