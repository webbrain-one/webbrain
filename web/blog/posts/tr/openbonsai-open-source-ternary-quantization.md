---
title: >
  OpenBonsai'yi Tanıtıyoruz: küçük cihaz üstü modeller için açık kaynak üçlü niceleme
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai, üçlü niceleme için Apache-2.0 lisanslı açık kaynaklı bir çerçevedir ve Qwen3.5-9B gibi 9B modelleri tek bir RTX 5090 üzerinde 18 GB'tan ~2 GB'a sıkıştırır.
excerpt: >
  Prism ML, üçlü ağırlıklarla 9B modellerin 2 GB'a sığabildiğini gösterdi, ancak sıkıştırma hattı kapalı kaldı. OpenBonsai, kendi modellerinizi ve fine-tune'larınızı üçlüye dönüştürmek için bir Apache-2.0 tarifi.
titleTag: >
  OpenBonsai'yi Tanıtıyoruz: Açık Kaynak Üçlü Niceleme - WebBrain Blogu
ogTitle: >
  OpenBonsai'yi Tanıtıyoruz: cihaz üstü modeller için açık kaynak üçlü niceleme
ogDescription: >
  OpenBonsai açık üçlü nicelemeyi yerel AI'ye getiriyor: Qwen3.5-9B'yi tek bir RTX 5090 üzerinde 5 saatte ~18 GB'tan ~2 GB'a sıkıştırın.
twitterTitle: >
  OpenBonsai'yi Tanıtıyoruz: açık kaynak üçlü niceleme
twitterDescription: >
  Açık üçlü niceleme ile 9B modelleri ~2 GB'a sıkıştırın. OpenBonsai, Prism ML uyumluluğuyla kendi modellerinizi ve fine-tune'larınızı üçlüye dönüştürmenizi sağlar.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain için uzun vadeli hedefimiz, tarayıcı ajanının çekirdeğinde çalışan cihaz üstü bir WebGPU modelidir.** Görü-dil ve karar modellerinin birleşimiyle yapılan son deneyler — [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) ve [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) dahil — kompakt mimarilerin yaklaştığını gösteriyor. Ancak küçük modelleri sıfırdan eğitmek tek yol değil: yetkin temel modelleri üçlü niceleme ile küçültmek tamamen başka bir yol açıyor.
---

## Üçlü tarifin eksik yarısı

Prism ML, Ternary Bonsai sürümleriyle üçlü nicelemenin neler yapabildiğini gösterdi: ağırlıkları `{-1, 0, +1}` üçlü değerleriyle kısıtlayarak 9B'lık bir modeli kabaca 2 GB belleğe sığdırmak.

Ağırlıklar açıkça yayınlandı, ancak sıkıştırma hattı kapıların ardında kaldı. Mevcut bir üçlü checkpoint'i fine-tune edebilirdiniz, ama kendi BF16 modelinizi ya da özelleştirilmiş bir fine-tune'unuzu eğittiyseniz, onu aynı formata sıkıştıracak kamuya açık bir araç yoktu. Tam hassasiyetten üçlü ağırlıklara geçiş, tescilli bir kara kutu olarak kaldı.

Kapatmak için yola çıktığımız boşluk buydu.

## Akıl yürütme izlerine göre kalibrasyon

Intel Labs China'dan (Wang et al., *"Attend to Your Own Thoughts"*) yakın tarihli bir makale kilit içgörüyü sağladı.

Geleneksel eğitim sonrası niceleme, ağırlık önemini genel metin derlemleri üzerinde değerlendirir. Ancak bir model üçlü hassasiyete kadar sıkıştırıldığında, genel kalibrasyon adım adım akıl yürütmeyi yöneten nüanslı aktivasyon yollarını siler. Wang et al. farklı bir yaklaşım önerdi: sıkıştırmayı modelin kendi akıl yürütme izleriyle kalibre etmek.

Niceleyiciyi gerçek problem çözümü sırasında üretilen iç aktivasyonlara koşullandırmak, hattın karar verme ve planlamayı sürükleyen ağırlıkları korumasını sağlar.

Bu yaklaşımı laboratuvarımızda uyguladık ve yineledik; deneysel döngüyü hızlandırmak için otonom ajan iş akışlarını kullandık.

## OpenBonsai ne sunuyor

Sonuç, herhangi bir BF16 modeli ve fine-tune'u Prism ML'in çalışma zamanıyla uyumlu üçlü ağırlıklara sıkıştıran Apache-2.0 bir çerçeve olan **OpenBonsai**'dir.

Tüketici donanımındaki ilk sonuçlar:

- **Qwen3.5-9B:** ~18 GB (BF16), üçlü formatta ~2 GB'a sıkıştırıldı.
- **Çalışma zamanı:** Prism ML'in `llama.cpp` forkuyla doğrudan drop-in uyumluluk.
- **Donanım ayak izi:** Uçtan uca sıkıştırma tek bir NVIDIA GeForce RTX 5090 üzerinde ~5 saat sürüyor.
- **Taşınabilirlik:** Aynı hat, mimariye özel kod değişikliği yapmadan Qwen3-8B'yi de sıkıştırdı.

## Bir araştırma önizlemesi

Bu bitmiş bir ürün değil, bir araştırma önizlemesidir. Sıkıştırılmış modeller bellek ayak izinin küçük bir bölümünde tutarlı çıktılar üretse de, sıkıştırılmamış temel modeller ve Prism ML'in tescilli sürümleriyle karşılaştırıldığında ölçülebilir bir kalite farkı kalıyor.

Her benchmark çözülene kadar hattı gizli tutmak yerine kodu, ilk checkpoint'i ve hata günlüklerimizi yayınlıyoruz. Depo, benchmark'larımızı, bilinen hata modlarını ve sonuç vermeyen kalibrasyon deneylerini belgeleyerek topluluğa üzerine inşa edilecek somut bir temel sunuyor.

## Kaynaklar ve checkpoint'ler

Çerçeve ve ilk checkpoint'ler bugün erişime açık:

- 🤗 **Model checkpoint'i:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Kod ve hat:** [GitHub'da esokullu/openbonsai](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Proje belgeleri:** [openbonsai.org](https://openbonsai.org)

Aşırı nicelemeyi araştırıyorsanız veya uç donanımda ajan çalıştırıyorsanız bir deneyin. Pull request'ler ve tekrar üretim raporları memnuniyetle karşılanır.

Etiketler: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
