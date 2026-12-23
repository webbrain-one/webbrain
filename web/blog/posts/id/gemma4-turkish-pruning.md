---
title: >
  Memangkas Gemma 4 26B-A4B agar berjalan di GPU kecil
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Run pemangkasan expert Gemma 4 26B-A4B secara praktis: hapus expert dengan aktivasi rendah untuk beban kerja Turki+Inggris, lalu pulihkan kualitas dengan LoRA heal singkat.
excerpt: >
  Router hook + telemetri aktivasi expert + penghapusan long tail secara bedah + LoRA heal singkat. Run awal: 128→101 expert per layer, 26B→21B parameter, ~11 GB pada GGUF 4-bit, dengan kelancaran Turki dan performa kode yang solid.
cardTitle: >
  Memangkas Gemma 4 26B-A4B untuk GPU kecil: operasi MoE yang mengutamakan Turki, bebas bahasa
titleTag: >
  Memangkas Gemma 4 26B-A4B untuk GPU Kecil: Mengutamakan Turki, Bebas Bahasa - Blog WebBrain
ogTitle: >
  Memangkas Gemma 4 26B-A4B untuk GPU Kecil
ogDescription: >
  128→101 expert/layer, 26B→21B parameter, ~11 GB GGUF 4-bit. Router hook + penghapusan expert long tail + LoRA heal singkat.
twitterTitle: >
  Memangkas Gemma 4 26B-A4B untuk GPU Kecil
twitterDescription: >
  PoC yang mengutamakan Turki, metode bebas bahasa: telemetri router, pemangkasan expert secara bedah, pemulihan LoRA singkat.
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
  Saya sedang memangkas Gemma 4 26B-A4B keluaran Google untuk deployment Turki + Inggris. Proof of concept-nya mengutamakan Turki, tetapi metodenya bebas bahasa: ukur expert mana yang benar-benar digunakan, hapus long tail-nya, lalu lakukan LoRA heal singkat untuk pulih dari pemangkasan.
---

## Mengapa ini berhasil pada model MoE

Model MoE mengembangkan spesialisasi implisit. Dalam praktiknya, expert Gemma 4 diam-diam memisahkan diri berdasarkan skrip dan pola: karakter CJK, Sirilik, Devanagari, aksara Arab, Hangul, dan lainnya. Untuk beban kerja Turki + Inggris, sebagian expert yang cukup berarti hampir tidak pernah teraktivasi.

## Metode

- Pasang hook pada router dan kumpulkan statistik aktivasi per-expert pada data Turki + kode + matematika + web-heavy.
- Pangkas expert long tail yang rendah utilitasnya secara bedah di tingkat layer.
- Jalankan LoRA heal singkat pada data instruksi Turki agar model beradaptasi dengan set expert yang berkurang.

## Hasil awal

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> expert per layer</li>
        <li><strong>26B → 21B</strong> parameter (~<strong>21%</strong> lebih kecil)</li>
        <li>Ukuran GGUF 4-bit: ~<strong>11 GB</strong></li>
        <li>Muat di GPU <strong>24 GB</strong>; mungkin di <strong>12 GB</strong> dengan <strong>IQ4_XS</strong></li>
        <li>Kelancaran Turki + kode + pengetahuan umum tetap solid dalam pemeriksaan praktis</li>
      </ul>
</div>

## Mengapa memangkas + memulihkan alih-alih melatih ulang atau finetune biasa?

**Pretraining dari awal** membutuhkan waktu berbulan-bulan dan anggaran besar, serta membuang nilai pretraining Gemma. **Finetuning saja** mempertahankan model penuh yang berat. **Pangkas + pulihkan** mempertahankan basis yang berharga dan menghapus apa yang tidak dipakai deployment ini.

## Mengapa ini penting ke depannya

Bahkan jika VRAM semakin murah, kita tetap menginginkan model-model kecil terspesialisasi yang berjalan berdampingan (planner, vision, coder). Pemangkasan adalah alat operasional yang tepat: mulailah dari basis yang kuat, pertahankan hanya apa yang melayani pekerjaannya.

Tautan model: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Tag: #LLM #MoE #Pruning
