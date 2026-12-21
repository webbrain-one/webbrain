---
title: >
  Memangkas Gemma 4 26B-A4B untuk berjalan pada GPU kecil
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Larian pemangkasan pakar Gemma 4 26B-A4B secara praktikal: buang pakar beraktiviti rendah untuk beban kerja Turki+Inggeris, kemudian pulihkan kualiti dengan penyembuhan LoRA ringkas.
excerpt: >
  Cangkuk router + telemetri aktivasi pakar + pembuangan long tail secara pembedahan + penyembuhan LoRA ringkas. Larian awal: 128→101 pakar/setiap lapisan, 26B→21B parameter, ~11 GB pada GGUF 4-bit, dengan kelancaran Turki dan prestasi kod yang kukuh.
cardTitle: >
  Memangkas Gemma 4 26B-A4B untuk GPU kecil: pembedahan MoE berbahasa Turki dahulu, bebas bahasa
titleTag: >
  Memangkas Gemma 4 26B-A4B untuk GPU Kecil: Berbahasa Turki Dahulu, Bebas Bahasa - Blog WebBrain
ogTitle: >
  Memangkas Gemma 4 26B-A4B untuk GPU Kecil
ogDescription: >
  128→101 pakar/lapisan, 26B→21B parameter, ~11 GB GGUF 4-bit. Cangkuk router + pembuangan pakar long tail + penyembuhan LoRA ringkas.
twitterTitle: >
  Memangkas Gemma 4 26B-A4B untuk GPU Kecil
twitterDescription: >
  PoC berbahasa Turki dahulu, kaedah bebas bahasa: telemetri router, pemangkasan pakar secara pembedahan, pemulihan LoRA ringkas.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  Saya sedang memangkas Gemma 4 26B-A4B keluaran Google untuk penerapan Turki + Inggeris. Bukti konsep adalah berbahasa Turki dahulu, tetapi kaedahnya bebas bahasa: ukur pakar mana yang benar-benar digunakan, buang long tail, kemudian lakukan penyembuhan LoRA ringkas untuk pulih daripada potongan tersebut.
---

## Mengapa ini berjaya pada model MoE

Model MoE mengembangkan pengkhususan implisit. Dalam amalan, pakar Gemma 4 berpisah secara senyap mengikut skrip dan corak: aksara CJK, Kiril, Devanagari, tulisan Arab, Hangul, dan banyak lagi. Untuk beban kerja Turki + Inggeris, sebilangan pakar yang bermakna hampir tidak pernah aktif.

## Kaedah

- Cangkuk router dan kumpulkan statistik aktivasi setiap pakar pada data Turki + kod + matematik + web-heavy.
- Pangkas pakar long tail yang berguna rendah secara pembedahan pada peringkat lapisan.
- Jalankan penyembuhan LoRA ringkas pada data arahan Turki supaya model menyesuaikan diri dengan set pakar yang dikurangkan.

## Hasil awal

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> pakar setiap lapisan</li>
        <li><strong>26B → 21B</strong> parameter (~<strong>21%</strong> lebih kecil)</li>
        <li>Saiz GGUF 4-bit: ~<strong>11 GB</strong></li>
        <li>Muat pada GPU <strong>24 GB</strong>; mungkin pada <strong>12 GB</strong> dengan <strong>IQ4_XS</strong></li>
        <li>Kelancaran Turki + kod + pengetahuan umum kekal kukuh dalam pemeriksaan praktikal</li>
      </ul>
</div>

## Mengapa pangkas + sembuh berbanding melatih semula atau finetune biasa?

**Pralatihan dari awal** mengambil masa berbulan-bulan dan bajet besar, serta membuang nilai pralatihan Gemma. **Finetune sahaja** mengekalkan model penuh yang berat. **Pangkas + sembuh** mengekalkan asas yang bernilai dan membuang apa yang tidak digunakan oleh penerapan ini.

## Mengapa ini penting seterusnya

Walaupun VRAM menjadi lebih murah, kita masih mahu model kecil khusus berjalan bersebelahan (perancang, visi, pengkod). Pemangkasan ialah alat operasi yang betul: mulakan daripada asas yang kuat, kekalkan hanya apa yang menyokong tugas.

Pautan model: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Tag: #LLM #MoE #Pruning
