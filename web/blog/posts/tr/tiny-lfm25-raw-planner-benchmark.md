---
title: >
  WebBrain'in dondurulmuş planlayıcı kıyaslamasında küçük ham LFM 2.5 checkpoint'leri
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  İki küçük ham Liquid LFM 2.5 checkpoint'ini, 230M ve 350M, yerel bir OpenAI uyumlu uç nokta üzerinden WebBrain'in dondurulmuş 100 durumlu tarayıcı ajanı ilk araç kıyaslamasından geçirdik.
excerpt: >
  LFM 2.5 230M ve 350M, dondurulmuş WebBrain planlayıcı çalışmasını taşıma hatası olmadan tamamladı. Bu küçük ham checkpoint'ler henüz iyi tarayıcı planlayıcıları değil, ama hata şekilleri ince ayar verisi olarak faydalı.
titleTag: >
  WebBrain'in dondurulmuş planlayıcı kıyaslamasında küçük ham LFM 2.5 checkpoint'leri - WebBrain Blogu
ogTitle: >
  WebBrain'in planlayıcı kıyaslamasında küçük ham LFM 2.5 checkpoint'leri
ogDescription: >
  WebBrain'in dondurulmuş tarayıcı ajanı ilk araç düzeneğinde LFM 2.5 230M ve 350M: temiz API çalışmaları, zayıf planlayıcı yönlendirmesi, faydalı ince ayar sinyali.
twitterTitle: >
  Küçük ham LFM 2.5 planlayıcı kıyaslaması
twitterDescription: >
  İki küçük ham LFM 2.5 checkpoint'i WebBrain'in dondurulmuş 100 durumlu araç çağırma çalışmasını tamamladı. Sayılar küçük ve asıl mesele büyük ölçüde bu.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  İki küçük ham Liquid LFM 2.5 checkpoint'ini WebBrain'in dondurulmuş tarayıcı ajanı ilk araç kıyaslamasından geçirdik: **lfm2.5-230m** ve **lfm2.5-350m**, yerel olarak `http://localhost:8000` üzerinden sunuldu. Her iki çalışma da 100 durumun tamamını taşıma hatası olmadan tamamladı. Kalite sayıları düşük, ama bu bir sürpriz değil: bunlar küçük ham checkpoint'ler, WebBrain ile ince ayar yapılmış tarayıcı planlayıcıları değil. Faydalı sonuç, hataların şekli.
---

## Ne çalıştırdık

Her iki çalışma, yayınlanan planlayıcı tablosunun kullandığı aynı dondurulmuş 23 Mayıs 2026 WebBrain temel çizgisini kullandı: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem hash'i `5c4fac1387025050`. Uç nokta, `http://localhost:8000` adresindeki yerel bir OpenAI uyumlu sunucuydu.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bir adlandırma notu: ikinci yerel sunucu `lfm2.5-350m` modelini kök olarak `LiquidAI/LFM2.5-350M` ile duyurdu, bu yüzden burada kullanılan etiket bu.

Sonuç dosyaları:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Öne çıkan sonuçlar

| Metrik | LFM 2.5 230M ham | LFM 2.5 350M ham |
| --- | ---: | ---: |
| Tamamlanan durumlar | 100/100 | 100/100 |
| Taşıma hataları | 0 | 0 |
| Ayrıştırılan araç çağrıları | 100/100 | 86/100 |
| Geçerli dondurulmuş şema araç adları | 90/100 | 75/100 |
| Katı birebir ilk çağrı eşleşmesi | 0/100 | 0/100 |
| İdeal araç adı eşleşmesi | 4/100 | 4/100 |
| Sonnet eşleşmesi, tüm durumlar | 19.0% | 25.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 20.7% | 22.8% |
| Medyan gecikme | 1.0s | 1.1s |
| p95 gecikme | 65.5s | 5.3s |
| 16 eşzamanlılıkta toplam duvar süresi | 71s | 12s |

Net olumlu sinyal: her iki model de OpenAI uyumlu API yolu üzerinden kullanılabilir durumdaydı. Hiç istek hatası olmadı ve 230M çalışması her durumda ayrıştırılmış bir araç çağrısı üretti.

Planlayıcı sinyali çok daha zayıf. Hiçbir model kıyaslamanın ideal ilk çağrısıyla birebir eşleşme üretmedi. İkisi de ideal araç adıyla yalnızca dört kez eşleşti. Sonnet 4.6 ilk araç referansına karşı 350M checkpoint'i 230M checkpoint'inden daha iyisini yaptı, ama ikisi de tabloda zaten bulunan küçük, ince ayar yapılmış ve talimat takip eden modellerin çok altında.

## Nasıl başarısız oldular

230M checkpoint'i sözdizimi açısından hevesli ve stratejik olarak dar. Sürekli araç çağırıyor, ama incelemeye doğru çöküyor:

| Araç | LFM 2.5 230M çağrıları |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| diğer tüm ilk araçlar | 12 |

Bu yüzden 100 ayrıştırılmış araç çağrısına sahip ama yalnızca %19 Sonnet ilk araç hizalaması var. Genellikle bir tarayıcı ajanının bir araç kullanması gerektiğini biliyor, ancak hangi ilk eylemin kullanıcının niyetiyle eşleştiğini henüz bilmiyor. Doğrudan gezinme istemleri, tarayıcı içi sayfalar ve arama görevleri sıklıkla genel sayfa incelemesine dönüştü.

350M checkpoint'i daha çeşitli ve Sonnet'e daha yakın, ama şema disiplini daha düşük:

| Araç veya çıktı | LFM 2.5 350M çağrıları |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| araç çağrısı yok | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| diğer tüm ilk araçlar | 18 |

Bu çeşitlilik %25 Sonnet ilk araç hizalamasına ulaşmasına yardım ediyor, ama aynı zamanda daha fazla geçersiz veya dondurulmamış araç adı üretiyor: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha` ve `delete_all_emails` dondurulmuş 41 araçlık şemanın parçası değil. Bir tarayıcı ajanı planlayıcısı için bu, akıl yürütme sorunundan önce bir ince ayar sorunudur.

## Eski LFM ve küçük Qwen satırlarına karşı bağlam

En faydalı karşılaştırma liderlik tablosunun tepesiyle değil. Diğer küçük ya da verimlilik odaklı modellerle.

| Model | Ayrıştırılan çağrılar | Geçerli adlar | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M raw | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M raw | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Önceki LFM 2.5-8B-A1B çalışması, gerçek planlayıcı kullanımı için hâlâ daha iyi bir Liquid karşılaştırma noktası. Tüm durumların %40'ında Sonnet ile eşleşti ve 23 ideal araç adı eşleşmesi vardı. Küçük ham checkpoint'ler bu seviyeye ulaşmıyor.

Qwen 3.5 0.8B daha keskin küçük temel çizgi. Bir milyarın altında parametreye sahip olmasına rağmen, her iki küçük ham LFM çalışmasına göre daha yüksek geçerli araç disiplini ve belirgin şekilde daha iyi Sonnet hizalaması koruyor. Bu, küçük LFM'leri ilginç olmayan kılmıyor. Sadece 230M veya 350M'de ham ölçeğin, göreve özgü eğitim sonrası olmadan tarayıcı planlaması için yeterli olmadığını gösteriyor.

## Bu ne anlama geliyor

Bu çalışmaları "LFM araçlarda kötü" şeklinde okumamak gerekir. Bunlar daha çok ince ayar öncesi bir tanıya benziyor. WebBrain'in kıyaslaması çok spesifik bir ilk tur planlama sorusu soruyor: verilen bir tarayıcı durumu, bir kullanıcı talimatı ve 41 kullanılabilir araçla, ilk aracı ve argümanları seç. Küçük ham modellerden bu politikanın gömülü olması beklenmez.

Gösterdikleri, daha dar bir şekilde cesaret verici:

- Yerel sunum yolu, WebBrain'in OpenAI uyumlu çalıştırıcısıyla temiz biçimde çalışıyor.
- 230M modeli "bir araç çağrısı üret" davranışını güçlü şekilde öğrendi, her ne kadar incelemeyi aşırı kullansa da.
- 350M modelinin eylem kelime dağarcığı daha geniş ve Sonnet hizalaması daha iyi, ama şema kontrolüne ihtiyacı var.
- Her iki çalışma da o kadar küçük ki ince ayar deneyleri ucuz ve hızlı olmalı.

WebBrain için bir sonraki ilginç deney, bu ham checkpoint'leri olduğu gibi kıyaslamaya devam etmek değil. Onları tarayıcı planlayıcı izleriyle ince ayar yapıp aynı dondurulmuş düzeneği yeniden çalıştırmak. Eğer 230M veya 350M modeli `get_accessibility_tree` varsayılanından çıkarılıp güvenilir şema takibine eğitilebilirse, cihaz üzerinde çok daha ilginç bir planlayıcı adayı hâline gelir.

Özet: küçük ham LFM'ler hazır tarayıcı planlayıcıları değil. Bu sorun değil. Bunlar bir planlayıcıya ince ayar yaptığınız model türüdür ve bu çalışma bize kompakt bir önceki görüntü veriyor. Liquid'in yeni [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) modeli bu savı güçlendiriyor: eğer 230M'lik bir model yaklaşık %33 daha küçük olurken 350M checkpoint'i kadar iyi performans gösterebiliyorsa, ince ayar deneyleri için varsayılan küçük LFM hedefi hâline gelmeli. İnce ayarsız, ham küçük model kullanımı içinse Qwen 3.5 0.8B yenilmesi gereken fiili standart olmaya devam ediyor.

Etiketler: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
