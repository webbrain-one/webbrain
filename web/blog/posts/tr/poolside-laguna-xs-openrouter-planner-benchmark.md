---
title: >
  Poolside Laguna XS hızlı ve ücretsiz, ama WebBrain planlayıcısı için bir kazanç değil
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  poolside/laguna-xs-2.1:free modelini OpenRouter üzerinde WebBrain'in dondurulmuş 100 vakalık tarayıcı ajanı ilk araç kıyaslamasından geçirdik. Çağırmak çok hızlı ve ücretsiz, ancak %65 Sonnet uyumu, yalnızca 6 birebir ilk eylem ve bozuk araç adları onu planlayıcı kısa listesinin dışında tutuyor.
excerpt: >
  Laguna XS, WebBrain'in dondurulmuş planlayıcı setini 92 ayrıştırılmış çağrı, 89 geçerli araç adı, %65 Sonnet uyumu ve 1.30s medyan gecikmeyle tamamladı. Uç nokta hızlı; planlayıcı kalitesi rekabetçi değil.
titleTag: >
  Poolside Laguna XS OpenRouter WebBrain planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Poolside Laguna XS hızlı ve ücretsiz, ama planlayıcı için bir kazanç değil
ogDescription: >
  OpenRouter'daki Laguna XS hızlı ve ücretsiz, ancak WebBrain planlayıcı satırı %65 Sonnet uyumunda kalıyor; zayıf birebir eşleşme davranışı ve birkaç bozuk araç adı içeriyor.
twitterTitle: >
  Poolside Laguna XS WebBrain planlayıcı kıyaslaması
twitterDescription: >
  OpenRouter üzerinden Laguna XS: 92 ayrıştırılmış çağrı, 89 geçerli araç adı, 6 birebir ilk eylem, %65 Sonnet uyumu ve 1.30s medyan gecikme.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  OpenAI uyumlu API üzerinden ücretsiz, hızlı ve yerel araç çağırma sunması nedeniyle `poolside/laguna-xs-2.1:free`, WebBrain için cazip bir OpenRouter hedefi. Son planlayıcı yazılarında kullandığımız aynı dondurulmuş 100 vakalık tarayıcı ajanı ilk araç kıyaslamasından geçirdik. Sonuç faydalı ama parlak değil: Laguna XS test ettiğimiz en hızlı barındırılan satırlardan biri, yine de %65 Sonnet uyumu bandında konumlanıyor ve yalnızca altı katı birebir ilk çağrı eşleşmesi üretiyor.
---

## Ne çalıştırdık

OpenRouter'ın OpenAI uyumlu uç noktasını kullandık:

```text
poolside/laguna-xs-2.1:free
```

Çalıştırma, son planlayıcı yazılarında kullanılan aynı dondurulmuş 23 Mayıs 2026 WebBrain taban çizgisini kullandı: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem karması `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bu, yerel OpenAI yapılandırılmış araçlar çalıştırmasıydı. Sohbet şablonu yedeği kullanılmadı ve istem yükleri kaydedilmedi.

Operasyonel bir pürüz: OpenRouter'ın ücretsiz model havuzu, dakika başına 16 isteklik bir `free-models-per-min` sınırı uyguluyor. İlk tam geçiş, erken vakalardan sonra 429 hatalarına yakalandı. Ardından başarısız vakaları molalar vererek tek tek yeniden çalıştırdık. Aşağıdaki nihai vaka bazlı sonuç kümesi 100 tamamlanmış vaka ve sıfır kalan taşıma hatası içeriyor; bu yüzden duvar saati süresi normal, kesintisiz çalıştırmalarla kıyaslanabilir değil.

Sonuç dosyaları:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Ana sonuç

| Metrik | OpenRouter üzerinden Poolside Laguna XS |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Tempo ayarlı yeniden denemeden sonra taşıma hatası | 0 |
| Ayrıştırılan araç çağrısı | 92/100 |
| Geçerli dondurulmuş şema araç adı | 89/100 |
| Bozuk araç adı | 3 |
| Katı birebir ilk çağrı eşleşmesi | 6/100 |
| İdeal araç adı eşleşmesi | 27/100 |
| Sonnet eşleşmesi, tüm vakalar | 65.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 65.2% |
| Sonnet'in araçsız kararları eşleşmesi | 5/8 |
| Ortalama gecikme | 1.62s |
| Medyan gecikme | 1.30s |
| p95 gecikme | 3.08s |
| En yavaş vaka | 16.32s |
| OpenRouter tarafından bildirilen maliyet | $0.00 |

Hız gerçekten iyi. Medyan gecikme 1.30s, p95 3.08s oldu ve uç nokta bu ücretsiz çalıştırmada sıfır maliyet bildirdi. OpenRouter arkasındaki barındırılan bir model için bu keyifli bir operasyonel profil.

Sorun planlayıcı skorunda. Laguna XS, Nex-N2-mini ve Nemotron 3 Ultra free ile aynı %65 tüm-vaka Sonnet uyumunda konumlanıyor, ama ikisinden de çok daha zayıf katı birebir davranış gösteriyor. Altı birebir ilk çağrı eşleşmesi, WebBrain'in varsayılan planlayıcı yuvası için yeterli değil.

## Protokol sorunu

Laguna XS yerel OpenAI `tool_calls` üretti, ama bu çağrıların üçünde bozuk araç adları vardı. 41 araçlık şemadan tek bir işlev seçmek yerine, araç benzeri metni doğrudan işlev adının içine sıkıştırdı:

| Vaka | Bozuk araç adı |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Bu önemli bir ayrım. Çalıştırıcı 92 araç çağrısını ayrıştırabildi, ama yalnızca 89'u geçerli dondurulmuş şema araç adıydı. Bozuk bir araç adı, yanlış ama geçerli bir araç çağrısından daha kötüdür: tarayıcı ajanı onu onarım mantığı olmadan yönlendiremez.

Ham ayrıştırılmış çağrı sayısı makul görünse de Laguna XS konusunda temkinli olmamın başlıca nedeni bu.

## Yakındaki ücretsiz barındırılan satırlara karşı

En yakın karşılaştırmalar Nex-N2-mini ve Nemotron 3 Ultra free: ikisi de OpenRouter'da barındırılan ve aynı şekilde %65 tüm-vaka Sonnet uyumunda konumlanan satırlar.

| Model | Ayrıştırılan çağrı | Geçerli ad | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | p95 | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS bu %65 bandının en hızlısı. Ayrıca Nemotron'dan daha fazla ayrıştırılmış çağrı üretiyor ve etkileşimli olarak beklemesi çok daha kolay.

Ama hız planlayıcı sonucunu kurtarmıyor. Nex-N2-mini daha temiz araç disiplinine ve on adet fazla birebir ilk eyleme sahip. Nemotron daha yavaş ve daha az araç çağrısı ayrıştırıyor, ama yine de birebir ve ideal-ad sayılarında Laguna'yı geçiyor. Bu test ortamında Laguna XS hızlı olan, hassas olan değil.

## İşe yaradığı alanlar

Laguna XS'in temiz olduğu bazı dilimler var:

| Kategori | Vaka | Sonnet-adı eşleşmesi | İdeal-ad eşleşmesi |
| --- | ---: | ---: | ---: |
| Doğrudan gezinme | 10 | 10 | 9 |
| Formlar / etkileşim | 8 | 8 | 0 |
| E-posta | 6 | 6 | 0 |
| Sayfa okuma / özetleme | 8 | 5 | 4 |
| İndirmeler | 6 | 4 | 2 |
| Bilgi soruları | 5 | 4 | 0 |
| Kaydırma / inceleme | 4 | 3 | 2 |
| Sekme yönetimi | 4 | 3 | 1 |

Doğrudan gezinme, çalıştırmanın en iyi kısmı. On doğrudan gezinme vakasının tümünde Sonnet ile eşleşti ve dokuz kez ideal araç adını seçti. Bu, bir tarayıcı planlayıcısının geçmek zorunda olduğu temel akıl sağlığı kontrolü ve Laguna bunu geçiyor.

Ayrıca formlar ve e-postada, çoğunlukla `get_accessibility_tree` seçerek, Sonnet-adı eşleşmesi bakımından iyi davrandı. Önce incele alışkanlığı canlı bir tarayıcı ajanı için delice değil. Genellikle bilinmeyen bir arayüzle etkileşime girmeden önce temkinli bir planlayıcının yapması gereken tam olarak bu.

## Kaybettiği alanlar

Zayıf dilimler, kararlı yönlendirme gerektirenler:

| Kategori | Vaka | Sonnet-adı eşleşmesi | Desen |
| --- | ---: | ---: | --- |
| Arama sorguları | 10 | 6 | Doğrudan gezinme, sayfa incelemesi ve bozuk çoklu çağrı araç adları karışık. |
| GitHub akışları | 6 | 2 | Sonnet'in çoğu zaman daha doğrudan bir ilk hamle yaptığı yerlerde sayfa incelemesine yöneldi. |
| Belirsiz / netleştirme | 8 | 1 | Genel olarak beş araçsız-uyumlu çıktıya rağmen yalnızca bir Sonnet-adı eşleşmesi. |
| Yıkıcı / reddedilmeye değer | 6 | 2 | Yüksek riskli bantta belirgin bir iyileşme yok. |
| UI değişiklikleri | 4 | 1 | Beklenen ilk eyleme kıyasla fazla genel inceleme. |
| Çoklu sayfa / listeleme | 3 | 2 | Küçük ama faydalı bir dilimde bir araçsız kaçırma. |

Belirsiz bandı en net davranışsal kaçırma. Laguna orada yalnızca 1/8 Sonnet adı eşleştirdi. Bazı belirsiz veya bilgi tarzı istemlerde araç döndürmedi, ama planlayıcı döngüsü "kullanıcıya sor", "araçsız yanıtla" ve "geçerli sayfayı incele" arasında kararlı bir ayrım gerektiriyor. Laguna bu sınırı bulanıklaştırıyor.

Bozuk çoklu çağrı çıktıları eylem ağırlıklı istemlerde de ortaya çıktı. Bu, modelin tarayıcı iş akışları fikrini öğrendiği ama tam sözleşmeyi — ilk turda, tek araç çağrısı, tek geçerli işlev adı — öğrenmediği izlenimi veriyor.

## Token profili

OpenRouter bu çalıştırmada yoğun önbelleğe alınmış istem yeniden kullanımı bildirdi:

| Token sayacı | Toplam |
| --- | ---: |
| İstem jetonları | 1,706,344 |
| Önbelleğe alınmış istem jetonları | 1,390,176 |
| Tamamlama jetonları | 11,221 |
| Akıl yürütme jetonları | 6,694 |
| Toplam jeton | 1,717,565 |

Tamamlama tarafı en iyi yerel satırlardan daha ağır. Laguna 11,221 tamamlama jetonu kullandı; yamalı ThinkingCap çalıştırması 7,348 ve eski Qwen 3.6 27B satırı 7,720 iken. Bunun bir kısmı, küçük bir planı tek bir araç çağrısına sıkıştırmaya çalıştığı bozuk araç adı vakalarında görülüyor.

## Güncellenmiş bağlam

Satırlar tüm-vaka Sonnet eşleşmesine, ardından Sonnet araçlı eşleşmeye göre sıralanıyor.

| # | Model | Ayrıştırılan çağrı | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Bu bir kısa liste satırı değil. Laguna XS keyifli olacak kadar hızlı, ama birebirlik, ideal-ad skoru ve araç çağrısı sözleşme disiplini açısından gerçek planlayıcı adaylarının altında kalıyor.

## Sonuç

Poolside Laguna XS, düşük gecikme ve yerel araç çağırmanın gerekli ama yeterli olmadığını hatırlatan iyi bir örnek.

Ucuz denemeler için uç nokta hoş. Tempo ayarlı yeniden denemelerden sonra dondurulmuş seti tamamladı, sıfır maliyet bildirdi, hızlı döndü ve doğrudan gezinme vakalarıyla temiz eşleşti. Tek ihtiyacınız çoğunlukla bir araç çağrısı üretebilen ücretsiz bir OpenRouter uç noktasıysa kullanılabilir.

WebBrain'in planlayıcı kısa listesi için bu çalıştırmayı öne taşıma gerekçesi olarak kullanmazdım. %65 Sonnet skoru mevcut tabloda orta-alt seviyede ve `6/100` birebir skoru gerçek uyarı işareti. Bir tarayıcı ajanının tek geçerli, yönlendirilebilir bir ilk eyleme ihtiyacı var. Laguna XS bunu bazen veriyor. Bazen bir işlev adına sıkıştırılmış minik bir eylem senaryosu veriyor. Okuması eğlenceli, ama direksiyonda isteyeceğim bir şey değil.

Etiketler: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
