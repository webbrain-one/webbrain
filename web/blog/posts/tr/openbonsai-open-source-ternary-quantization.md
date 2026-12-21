---
title: >
  OpenBonsai'yi tanıtıyoruz: küçük cihaz üstü modeller için açık kaynak üçlü nicemleme
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai, üçlü nicemleme için açık kaynak bir Apache-2.0 çatısı; Qwen3.5-9B gibi 9B modelleri tek bir RTX 5090 üzerinde 18 GB'tan ~2 GB'a sıkıştırıyor.
excerpt: >
  Prism ML, üçlü ağırlıklarla 9B modellerin 2 GB'a sığabildiğini gösterdi, ancak sıkıştırma hattı kapalı kaldı. OpenBonsai, kendi modellerinizi ve fine-tune'larınızı üçlü hale getirmeniz için bir Apache-2.0 tarifi.
titleTag: >
  OpenBonsai'yi tanıtıyoruz: küçük cihaz üstü modeller için açık kaynak üçlü nicemleme - WebBrain Blogu
ogTitle: >
  OpenBonsai'yi tanıtıyoruz: cihaz üstü modeller için açık kaynak üçlü nicemleme
ogDescription: >
  OpenBonsai açık üçlü nicemlemeyi yerel AI'ye getiriyor: Qwen3.5-9B'yi tek bir RTX 5090 üzerinde 5 saatte ~18 GB'tan ~2 GB'a sıkıştırın.
twitterTitle: >
  OpenBonsai'yi tanıtıyoruz: açık kaynak üçlü nicemleme
twitterDescription: >
  Açık üçlü nicemleme ile 9B modelleri ~2 GB'a sıkıştırın. OpenBonsai, Prism ML uyumluluğuyla kendi modellerinizi ve fine-tune'larınızı üçlü hale getirmenizi sağlar.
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
  **WebBrain için uzun vadeli hedefimiz, tarayıcı ajanının çekirdeğinde çalışan cihaz üstü bir WebGPU modeli.** Vizyon-dil ve karar modellerinin birleşimiyle yapılan son deneyler — [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) ve [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) dahil — kompakt mimarilerin yaklaştığını gösteriyor. Ancak küçük modelleri sıfırdan eğitmek tek yol değil: yetenekli temel modelleri üçlü nicemlemeyle küçültmek tamamen başka bir yol açıyor.
---

## Üçlü tarifin eksik yarısı

Prism ML, Ternary Bonsai sürümleriyle üçlü nicemlemenin neler yapabileceğini gösterdi: ağırlıkları `{-1, 0, +1}` üçlü değerleriyle kısıtlayarak 9B'lık bir modeli yaklaşık 2 GB belleğe sığdırmak.

Ağırlıklar açıkça yayınlandı, ancak sıkıştırma hattı kapıların ardında kaldı. Mevcut bir üçlü checkpoint'i fine-tune edebiliyordunuz, ancak kendi BF16 modelinizi veya özelleştirilmiş bir fine-tune'unuzu eğittiyseniz, onu aynı formata sıkıştıracak kamuya açık bir araç yoktu. Tam hassasiyetten üçlü ağırlıklara geçiş, tescilli bir kara kutu olarak kaldı.

Kapatmak için yola çıktığımız boşluk buydu.

## Akıl yürütme izlerine göre kalibrasyon

Intel Labs China'dan yakın tarihli bir makale (Wang et al., *"Attend to Your Own Thoughts"*) kilit içgörüyü sağladı.

Geleneksel eğitim sonrası nicemleme, ağırlıkların önemini genel metin derlemeleri üzerinden değerlendirir. Ancak bir model üçlü hassasiyete kadar sıkıştırıldığında, genel kalibrasyon adım adım akıl yürütmeyi yöneten nüanslı aktivasyon yollarını siler. Wang et al. farklı bir yaklaşım önerdi: sıkıştırmayı modelin kendi akıl yürütme izleriyle kalibre etmek.

Niceleyiciyi gerçek problem çözme sırasında üretilen iç aktivasyonlara koşullandırarak hat, karar verme ve planlamayı sürükleyen ağırlıkları korur.

Bu yaklaşımı laboratuvarımızda uyguladık ve yineledik; deneysel döngüyü hızlandırmak için otonom ajan iş akışlarını kullandık.

## OpenBonsai neler sunuyor

Ortaya çıkan sonuç, herhangi bir BF16 modelini ve fine-tune'u Prism ML'in çalışma zamanıyla uyumlu üçlü ağırlıklara sıkıştıran Apache-2.0 çatısı **OpenBonsai**.

Tüketici donanımında ilk sonuçlar:

- **Qwen3.5-9B:** ~18 GB (BF16), üçlü formatta ~2 GB'a sıkıştırıldı.
- **Çalışma zamanı:** Prism ML'in `llama.cpp` forkuyla doğrudan drop-in uyumluluk.
- **Donanım ayak izi:** Uçtan uca sıkıştırma tek bir NVIDIA GeForce RTX 5090 üzerinde ~5 saat sürüyor.
- **Taşınabilirlik:** Tamamen aynı hat, mimariye özel kod değişikliği olmadan Qwen3-8B'yi de sıkıştırdı.

## Bir araştırma önizlemesi

Bu bir araştırma önizlemesi, bitmiş bir ürün değil. Sıkıştırılmış modeller bellek ayak izinin çok küçük bir bölümünde tutarlı üretimler oluştursa da, sıkıştırılmamış temel modeller ve Prism ML'in tescilli sürümleriyle karşılaştırıldığında ölçülebilir bir kalite farkı kalıyor.

Hatti her benchmark çözülene kadar gizli tutmak yerine kodu, ilk checkpoint'i ve hata günlüklerimizi yayınlıyoruz. Depo; benchmark'larımızı, bilinen hata modlarını ve sonuç vermeyen kalibrasyon deneylerini belgeliyor ve topluluğa üzerine inşa edilecek somut bir temel sunuyor.

## Kaynaklar ve checkpoint'ler

Çatı ve ilk checkpoint'ler bugün itibarıyla erişilebilir:

- 🤗 **Model checkpoint'i:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Kod ve hat:** [GitHub'da esokullu/openbonsai](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Proje belgeleri:** [openbonsai.org](https://openbonsai.org)

Aşırı nicemleme araştırıyorsanız veya uç donanımda ajan çalıştırıyorsanız bir deneyin. Pull request'ler ve yeniden üretim raporları memnuniyetle karşılanır.

Etiketler: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
