---
title: >
  Gemma 4 26B-A4B'i küçük GPU'lerde çalıştırmak için budama
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Pratik bir Gemma 4 26B-A4B uzman budama çalışması: Türkçe+İngilizce iş yükleri için düşük aktivasyonlu uzmanları kaldırın, ardından kısa bir LoRA iyileştirmesiyle kaliteyi geri kazanın.
excerpt: >
  Router kancaları + uzman aktivasyon telemetrisi + cerrahi uzun kuyruk temizliği + kısa LoRA iyileştirmesi. Erken çalışma: katman başına 128→101 uzman, 26B→21B parametre, 4-bit GGUF'ta ~11 GB; sağlam Türkçe akıcılık ve kod performansıyla.
cardTitle: >
  Küçük GPU'ler için Gemma 4 26B-A4B budama: önce Türkçe, dilden bağımsız MoE cerrahisi
titleTag: >
  Küçük GPU'ler için Gemma 4 26B-A4B Budama: Önce Türkçe, Dilden Bağımsız - WebBrain Blogu
ogTitle: >
  Küçük GPU'ler için Gemma 4 26B-A4B Budama
ogDescription: >
  Katman başına 128→101 uzman, 26B→21B parametre, ~11 GB 4-bit GGUF. Router kancaları + uzun kuyruk uzman temizliği + kısa LoRA iyileştirmesi.
twitterTitle: >
  Küçük GPU'ler için Gemma 4 26B-A4B Budama
twitterDescription: >
  Önce Türkçe PoC, dilden bağımsız yöntem: router telemetrisi, cerrahi uzman budama, kısa LoRA geri kazanımı.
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
  Google'ın Gemma 4 26B-A4B modelini Türkçe + İngilizce bir dağıtım için buduyorum. Kanıt kavramı önce Türkçe, ancak yöntem dilden bağımsız: hangi uzmanların gerçekten kullanıldığını ölçün, uzun kuyruğu kaldırın, ardından kesintilerden kurtulmak için kısa bir LoRA iyileştirmesi yapın.
---

## MoE modellerde bu neden işe yarar

MoE modeller örtük bir uzmanlaşma geliştirir. Pratikte Gemma 4 uzmanları sessizce alfabeler ve kalıplar arasında ayrışır: CJK karakterleri, Kiril, Devanagari, Arap alfabesi, Hangul ve daha fazlası. Türkçe + İngilizce iş yükleri için uzmanların anlamlı bir alt kümesi neredeyse hiç aktive olmaz.

## Yöntem

- Router'lara kanca takın ve Türkçe + kod + matematik + web ağırlıklı verilerde uzman başına aktivasyon istatistiklerini toplayın.
- Katman düzeyinde düşük yararlı uzun kuyruk uzmanlarını cerrahi şekilde budayın.
- Modelin azaltılmış uzman kümesine uyum sağlaması için Türkçe talimat verileri üzerinde kısa bir LoRA iyileştirmesi çalıştırın.

## Erken sonuçlar

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> katman başına uzman</li>
        <li><strong>26B → 21B</strong> parametre (~<strong>21%</strong> daha küçük)</li>
        <li>4-bit GGUF boyutu: ~<strong>11 GB</strong></li>
        <li><strong>24 GB</strong> GPU'lara sığar; <strong>IQ4_XS</strong> ile <strong>12 GB</strong>'ta mümkün</li>
        <li>Pratik kontrollerde Türkçe akıcılık + kod + genel bilgi sağlam kalıyor</li>
      </ul>
</div>

## Neden yeniden eğitim veya düz fine-tuning yerine budama + iyileştirme?

**Sıfırdan ön eğitim** aylar ve büyük bütçeler ister, Gemma'nın ön eğitim değerini çöpe atar. **Yalnızca fine-tuning** ağır tam modeli olduğu gibi tutar. **Budama + iyileştirme** değerli tabanı korur ve bu dağıtımın kullanmadığı şeyi kaldırır.

## Bundan sonra neden önemli

VRAM ucuzlasa bile, yan yana çalışan özelleşmiş küçük modeller istemeye devam edeceğiz (planlayıcı, vision, kodlayıcı). Budama doğru operasyonel araçtır: güçlü bir tabandan başlayın, yalnızca işe yarayanı tutun.

Model bağlantısı: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Etiketler: #LLM #MoE #Pruning
