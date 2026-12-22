---
title: >
  GLM-5.2 henüz WebBrain'in yeni planlayıcı referansı değil
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  z-ai/glm-5.2'yi NVIDIA üzerinde WebBrain'in dondurulmuş, tam, orta ve kompakt browser-agent ilk-araç planlayıcı süitlerinden geçirdik. Eski Sonnet referansına kıyasla daha güçlü bir açık sınır-model adayı olmalı, ama bu dar planlayıcı sonucu daha temkinli.
excerpt: >
  GLM-5.2, devam edilen çalıştırmalardan sonra sıfır transport hatasıyla dört 100 vakalık WebBrain planlayıcı süitini tamamladı. Dondurulmuş satır %69 Sonnet hizalanması, 21 birebir ilk çağrı ve 36 ideal araç adı eşleşmesinde konumlanıyor.
titleTag: >
  GLM-5.2 henüz WebBrain'in yeni planlayıcı referansı değil - WebBrain Blogu
ogTitle: >
  GLM-5.2 henüz WebBrain'in yeni planlayıcı referansı değil
ogDescription: >
  z-ai/glm-5.2, NVIDIA üzerinde WebBrain'in dondurulmuş, tam, orta ve kompakt planlayıcı süitlerini tamamladı, ama ilk-araç sonuçları onu henüz yeni bir WebBrain referans noktası yapmıyor.
twitterTitle: >
  GLM-5.2 WebBrain planlayıcı benchmark'ı
twitterDescription: >
  NVIDIA üzerinden GLM-5.2: dondurulmuş/tam/orta/kompakt WebBrain ilk-araç planlayıcı sonuçları, %69 dondurulmuş Sonnet hizalanmasıyla ve serving-hızı iddiası olmadan.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2`, WebBrain'in dikkatini çekmesi gereken türden bir açık sınır-model adayı. Onu dondurulmuş WebBrain planlayıcı setinden ve NVIDIA'nın OpenAI-uyumlu chat-completions uç noktasını kullanarak mevcut Full, Mid ve Compact prompt katmanlarından geçirdik. Önceki beklenti yüksekti: bu sınıf bir model birçok genel bağlamda eski Sonnet referansından iyi olmalı. Ne var ki WebBrain'in ilk-araç browser planlayıcı harness'inde sonuç faydalı ama referans belirleyici değil.
---

## Bu çalıştırma neden önemli

[NVIDIA'nın API referansı `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) modelini, chat-completions API'si üzerinden kullanılabilir bir Large Language Model olarak listeliyor. Bu da onu bir WebBrain planlayıcı kontrolü için kolay bir hedef yaptı: aynı runner, aynı ilk-araç puanlama merceği, ancak istikrarlı referans çizgisi olarak kullandığımız eski Sonnet anlık görüntüsüne kıyasla sınıra daha yakın olması gereken bir model.

Bu son cümle önemli. "Sonnet eşleşmesi"ni evrensel bir zekâ skoru olarak **okumuyoruz**. Bu gönderilerde daha dar bir anlama geliyor: model, 23 Mayıs 2026 tarihli kaydedilmiş Claude Sonnet 4.6 satırının seçtiğiyle aynı ilk araç adını seçti mi? Bu Sonnet satırı, sabit ve gerçek bir browser-agent davranış izi verdiği için faydalı. Kutsal değil.

Buradaki soru basitti: GLM-5.2 daha iyi bir WebBrain planlayıcı referans noktası olabilir mi, ya da en azından eski Sonnet biçimli taban çizgisini açıkça geride bırakabilir mi?

Bu çalıştırmadan hayır.

## Ne çalıştırdık

Dondurulmuş çalıştırma, son planlayıcı gönderilerinin kullandığı aynı 23 Mayıs 2026 WebBrain taban çizgisini kullandı: Claude Sonnet 4.6'nın system prompt'u ve 41 araçlık şeması, system hash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ardından mevcut araç şemalarıyla mevcut WebBrain Act prompt katmanlarını çalıştırdık:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Bu, OpenAI structured-tools'un yerel bir çalıştırmasıydı. Hiçbir chat-template yedeği kullanılmadı ve istek payload'ları kaydedilmedi.

Bir operasyonel not: NVIDIA'nın ücretsiz katmanını kullandık, bu yüzden tüm set uzun sürdü ve yeniden devam edilen geçişler gerekti. Bu çalıştırmayı bir serving-performansı iddiası için kullanmazdım.

Depodaki sonuç dosyaları:

| Suite | Result directory |
| --- | --- |
| Dondurulmuş | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Tam | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Orta | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Kompakt | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Sonuçlar

| Süit | Vaka | Ayrıştırılan / geçerli | Birebir ilk çağrı | İdeal araç adı | Sonnet eşleşmesi | Sonnet araç kullandığında Sonnet eşleşmesi |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Dondurulmuş | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Tam | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Orta | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Kompakt | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

Sonucun en sağlıklı kısmı güvenilirlik: dahil edilen dört süitin tamamı 100/100 vakada bitti ve ayrıştırılan her ilk araç çağrısı o süitin şeması için geçerli bir araç adı kullandı.

Planlayıcı kalitesi okuması daha karışık. Dondurulmuş satır, eski Sonnet izine karşı en temiz elma-elma karşılaştırması ve 69/100 Sonnet-adı hizalanmasında konumlanıyor. Bu saygıdeğer, ancak GLM-5.2'yi bu benchmark'ın yeni çıpası yapmaya yetmez. Mevcut Tam, Orta ve Kompakt katmanlarının hepsi kabaca aynı bantta kalıyor; bu faydalı, çünkü sonucun yalnızca bir dondurulmuş-prompt artefaktı olmadığını düşündürüyor.

Birebir ve ideal-ad skorları da temkinli. GLM-5.2 makul browser araçları seçebiliyor, ama bu dondurulmuş vakalarda WebBrain'in kanonik ilk eyleminde tutarlı biçimde karar kılmıyor.

## Değerlendirme

Benim okumam şu: GLM-5.2, WebBrain matrisinde tutulmaya devam edilmesi gereken önemli bir model, ama bu sonuç eski Sonnet referansının yerini almıyor. Daha geniş model yetkinliği açısından o eski Sonnet anlık görüntüsünden güçlü olmalı; bu harness yalnızca farklı ve daha dar bir soru soruyor.

Bundan sonraki daha iyi karşılaştırma muhtemelen başka bir eski Sonnet satırı değil. Bir sonraki sınır partisi: ChatGPT 5.6 Sol, Claude Fable 5 ve aynı süitten geçirmenin pratik hale gelmesiyle diğer yeni üst seviye sistemler. Ayrıca GLM-5.2'yi operasyonel kısıtların daha temiz olduğu ücretsiz katmanın dışında da yeniden çalıştırabiliriz.

Şimdilik muhafazakâr sonuç şu:

> GLM-5.2 ciddi bir WebBrain planlayıcı adayı, ama henüz WebBrain'in yeni planlayıcı referans noktası değil.
