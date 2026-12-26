---
title: >
  WebBrain'in dondurulmuş planlayıcı kıyaslamasında küçük ham LFM 2.5 denetim noktaları
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  İki küçük ham Liquid LFM 2.5 denetim noktasını, 230M ve 350M'yi, yerel bir OpenAI uyumlu uç noktada WebBrain'in dondurulmuş 100 durumlu tarayıcı ajanı ilk araç kıyaslamasından geçirdik.
excerpt: >
  LFM 2.5 230M ve 350M'nin ikisi de WebBrain'in dondurulmuş planlayıcı çalıştırmasını aktarım hatası olmadan tamamladı. Ham küçük denetim noktaları henüz iyi tarayıcı planlayıcıları değil, ama hata biçimleri ince ayar için yararlı veri.
titleTag: >
  Küçük ham LFM 2.5 planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  WebBrain'in planlayıcı kıyaslamasında küçük ham LFM 2.5 denetim noktaları
ogDescription: >
  WebBrain'in dondurulmuş tarayıcı ajanı ilk araç düzeneğinde LFM 2.5 230M ve 350M: temiz API çalıştırmaları, zayıf planlayıcı yönlendirmesi, yararlı ince ayar sinyali.
twitterTitle: >
  Küçük ham LFM 2.5 planlayıcı kıyaslaması
twitterDescription: >
  İki ham küçük LFM 2.5 denetim noktası WebBrain'in dondurulmuş 100 durumlu araç çağırma çalıştırmasını tamamladı. Sayılar küçük ve asıl mesele büyük ölçüde bu.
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
  İki küçük ham Liquid LFM 2.5 denetim noktasını WebBrain'in dondurulmuş tarayıcı ajanı ilk araç kıyaslamasından geçirdik: **lfm2.5-230m** ve **lfm2.5-350m**, yerel olarak `http://localhost:8000` adresinden sunuldu. İki çalıştırma da tüm 100 durumu aktarım hatası olmadan tamamladı. Kalite sayıları düşük, ama bu sürpriz değil: bunlar WebBrain'e göre ayarlanmış tarayıcı planlayıcıları değil, küçük ham denetim noktaları. Yararlı sonuç, hataların biçimi.
---

## Ne çalıştırdık

Her iki çalıştırma da yayınlanmış planlayıcı tablosunun kullandığı aynı dondurulmuş 23 Mayıs 2026 WebBrain temel çizgisini kullandı: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem karması `5c4fac1387025050`. Uç nokta `http://localhost:8000` adresinde yerel bir OpenAI uyumlu sunucuydu.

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

Bir adlandırma notu: ikinci yerel sunucu `lfm2.5-350m`'yi kök `LiquidAI/LFM2.5-350M` ile duyurdu, bu yüzden burada kullanılan etiket bu.

Sonuç dosyaları:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Öne çıkan sonuçlar

| Metrik | LFM 2.5 230M ham | LFM 2.5 350M ham |
| --- | ---: | ---: |
| Tamamlanan durumlar | 100/100 | 100/100 |
| Aktarım hataları | 0 | 0 |
| Ayrıştırılan araç çağrıları | 100/100 | 86/100 |
| Geçerli dondurulmuş şema araç adları | 90/100 | 75/100 |
| Katı birebir ilk çağrı eşleşmesi | 0/100 | 0/100 |
| İdeal araç adı eşleşmesi | 4/100 | 4/100 |
| Sonnet eşleşmesi, tüm durumlar | 19.0% | 25.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 20.7% | 22.8% |
| Medyan gecikme | 1.0s | 1.1s |
| p95 gecikme | 65.5s | 5.3s |
| 16 eşzamanlılıkta toplam duvar süresi | 71s | 12s |

Temiz olumlu sinyal: her iki model de OpenAI uyumlu API yolu üzerinden kullanılabilir durumdaydı. Hiç istek hatası olmadı ve 230M çalıştırması her durumda ayrıştırılmış bir araç çağrısı üretti.

Planlayıcı sinyali çok daha zayıf. Hiçbir model kıyaslamanın ideal ilk çağrısıyla birebir eşleşme üretmedi. İkisi de ideal araç adını yalnızca dört kez eşleştirdi. Sonnet 4.6 ilk araç referansına karşı 350M denetim noktası 230M'den daha iyisini yaptı, ama ikisi de tabloda zaten bulunan küçük, ayarlanmış ve talimat izleyen modellerin çok altında.

## Nasıl başarısız oldular

230M denetim noktası sözdizimsel olarak hevesli ama stratejik olarak dar. Sürekli araç çağırıyor, ama incelemeye doğru çöküyor:

| Araç | LFM 2.5 230M çağrıları |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| diğer tüm ilk araçlar | 12 |

Bu yüzden 100 ayrıştırılmış araç çağrısı var ama yalnızca %19 Sonnet ilk araç hizalanması var. Genellikle bir tarayıcı ajanının bir araç kullanması gerektiğini biliyor, ama hangi ilk eylemin kullanıcının niyetiyle eşleştiğini henüz bilmiyor. Doğrudan gezinme istemleri, tarayıcı içi sayfalar ve arama görevleri sıklıkla genel sayfa incelemesine dönüştü.

350M denetim noktası daha çeşitli ve Sonnet'e daha yakın, ama şema disiplini daha düşük:

| Araç veya çıktı | LFM 2.5 350M çağrıları |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| araç çağrısı yok | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| diğer tüm ilk araçlar | 18 |

Bu çeşitlilik %25 Sonnet ilk araç hizalanmasına ulaşmasına yardım ediyor, ama aynı zamanda daha fazla geçersiz veya dondurulmamış araç adı üretiyor: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha` ve `delete_all_emails` dondurulmuş 41 araçlık şemanın parçası değil. Bir tarayıcı ajanı planlayıcısı için bu, bir akıl yürütme probleminden önce bir ince ayar problemidir.

## Eski LFM ve küçük Qwen satırlarına karşı bağlam

En yararlı karşılaştırma liderlik tablosunun zirvesiyle değil. Diğer küçük ya da verimlilik odaklı modellerle.

| Model | Ayrıştırılan çağrılar | Geçerli adlar | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M ham | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M ham | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Önceki LFM 2.5-8B-A1B çalıştırması, gerçek planlayıcı kullanımı için hâlâ daha iyi bir Liquid karşılaştırma noktası. Tüm durumların %40'ında Sonnet ile eşleşti ve 23 ideal araç adı eşleşmesi vardı. Küçük ham denetim noktaları o seviyeye ulaşmıyor.

Qwen 3.5 0.8B daha keskin küçük temel çizgi. Bir milyardan az parametreye rağmen, herhangi bir ham küçük LFM çalıştırmasına kıyasla daha yüksek geçerli araç disiplini ve belirgin şekilde daha iyi Sonnet hizalanması koruyor. Bu, küçük LFM'leri ilginç olmayan kılmıyor. Sadece 230M veya 350M'de ham ölçeğin, göreve özel sonraki eğitim olmadan tarayıcı planlaması için yeterli olmadığını gösteriyor.

## Bu ne anlama geliyor

Bu çalıştırmalar "LFM araçlarda kötü" diye okunmamalı. Bunlar daha çok bir ince ayar öncesi tanı koyma çalışması. WebBrain'in kıyaslaması çok spesifik bir ilk tur planlama sorusu soruyor: bir tarayıcı durumu, bir kullanıcı talimatı ve 41 kullanılabilir araç verildiğinde, ilk aracı ve argümanları seç. Küçük ham modellerde bu ilkenin yerleşik olması beklenmez.

Ne yaptıkları daha dar bir ölçekte cesaret verici:

- Yerel sunum yolu, WebBrain'in OpenAI uyumlu çalıştırıcısıyla temiz biçimde çalışıyor.
- 230M modeli "bir araç çağrısı üret" davranışını güçlü biçimde öğrendi, her ne kadar incelemeyi aşırı kullansa da.
- 350M modelinin eylem sözcük dağarcığı daha geniş ve Sonnet hizalanması daha iyi, ama şema kontrolüne ihtiyacı var.
- Her iki çalıştırma da ince ayar deneylerinin ucuz ve hızlı olması için yeterince küçük.

WebBrain için bir sonraki ilginç deney, bu ham denetim noktalarını olduğu gibi kıyaslamaya devam etmek değil. Onları tarayıcı planlayıcı izleri üzerinde ayarlamak ve aynı dondurulmuş düzeneği yeniden çalıştırmak. Eğer 230M veya 350M bir model `get_accessibility_tree` varsayılanından çıkarılıp güvenilir şema takibine eğitilebilirse, cihaz üzerinde çok daha ilginç bir planlayıcı adayı haline gelir.

Özet: ham küçük LFM'ler hazır tarayıcı planlayıcıları değil. Bu sorun değil. Bunlar, bir planlayıcıya dönüştürmek için ince ayar yaptığınız model türü ve bu çalıştırma bize kompakt bir "önce" görüntüsü veriyor. Liquid'in yeni [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m)'si bu iddiayı güçlendiriyor: eğer 230M bir model yaklaşık %33 daha küçük olmasına rağmen 350M denetim noktası kadar iyi performans gösterebiliyorsa, ince ayar deneyleri için varsayılan küçük LFM hedefi olmalı. İnce ayarsız, ham küçük model kullanımı içinse Qwen 3.5 0.8B yenilmesi gereken fiili standart olmaya devam ediyor.

Etiketler: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
