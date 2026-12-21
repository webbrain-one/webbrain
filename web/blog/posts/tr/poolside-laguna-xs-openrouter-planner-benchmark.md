---
title: >
  Poolside Laguna XS hızlı ve ücretsiz, ama WebBrain planlayıcısı için bir kazanç değil
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  poolside/laguna-xs-2.1:free modelini OpenRouter üzerinde WebBrain'in dondurulmuş 100 durumlu tarayıcı ajanı ilk araç kıyaslamasından geçirdik. Çok hızlı ve araması ücretsiz, ancak %65 Sonnet hizalaması, yalnızca 6 tam ilk eylem ve bozuk araç adları onu planlayıcı kısa listesinin dışında tutuyor.
excerpt: >
  Laguna XS, WebBrain'in dondurulmuş planlayıcı setini 92 ayrıştırılmış çağrı, 89 geçerli araç adı, %65 Sonnet hizalaması ve 1.30s medyan gecikmeyle tamamladı. Uç nokta hızlı; planlayıcı kalitesi rekabetçi değil.
titleTag: >
  Poolside Laguna XS OpenRouter WebBrain planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Poolside Laguna XS hızlı ve ücretsiz, ama planlayıcı kazancı değil
ogDescription: >
  OpenRouter'daki Laguna XS hızlı ve ücretsiz, ama WebBrain planlayıcı satırı %65 Sonnet hizalamasında kalıyor; zayıf tam eşleşme davranışı ve birkaç bozuk araç adı ile.
twitterTitle: >
  Poolside Laguna XS WebBrain planlayıcı kıyaslaması
twitterDescription: >
  OpenRouter üzerinden Laguna XS: 92 ayrıştırılmış çağrı, 89 geçerli araç adı, 6 tam ilk eylem, %65 Sonnet hizalaması ve 1.30s medyan gecikme.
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
  `poolside/laguna-xs-2.1:free`, ücretsiz, hızlı olduğu ve OpenAI uyumlu API üzerinden yerel araç çağırma sunduğu için WebBrain açısından cazip bir OpenRouter hedefi. Son planlayıcı yazılarında kullanılan aynı dondurulmuş 100 durumlu tarayıcı ajanı ilk araç kıyaslamasından geçirdik. Sonuç faydalı ama parlak değil: Laguna XS test ettiğimiz en hızlı barındırılan satırlardan biri, yine de %65 Sonnet hizalama bandında konumlanıyor ve yalnızca altı katı tam ilk çağrı eşleşmesi üretiyor.
---

## Ne çalıştırdık

OpenRouter'ın OpenAI uyumlu uç noktasını kullandık:

```text
poolside/laguna-xs-2.1:free
```

Çalıştırma, son planlayıcı yazılarının kullandığı aynı dondurulmuş 23 Mayıs 2026 WebBrain temel çizgisini kullandı: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem hash'i `5c4fac1387025050`.

Bu, yerel OpenAI yapılandırılmış araçlar çalıştırmasıydı. Hiçbir sohbet şablonu yedeği kullanılmadı ve istek yükleri kaydedilmedi.

Operasyonel bir pürüz: OpenRouter'ın ücretsiz model havuzu dakikada 16 isteklik bir `free-models-per-min` sınırı uyguladı. İlk tam geçiş erken durumlardan sonra 429'lara takıldı. Ardından başarısız durumları, ara vererek tek tek yeniden denedik. Aşağıdaki nihai durum bazlı sonuç kümesi 100 tamamlanmış durum ve sıfır kalan taşıma hatası içeriyor; bu yüzden duvar saati süresi kesintisiz normal çalıştırmalarla kıyaslanabilir değil.

Sonuç dosyaları:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Ana sonuç

| Ölçüt | OpenRouter üzerinden Poolside Laguna XS |
| --- | ---: |
| Tamamlanan durumlar | 100/100 |
| Tempolu yeniden denemeden sonra taşıma hataları | 0 |
| Ayrıştırılan araç çağrıları | 92/100 |
| Geçerli dondurulmuş şema araç adları | 89/100 |
| Bozuk araç adları | 3 |
| Katı tam ilk çağrı eşleşmesi | 6/100 |
| İdeal araç adı eşleşmesi | 27/100 |
| Sonnet eşleşmesi, tüm durumlar | 65.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 65.2% |
| Sonnet'in araçsız kararlarıyla eşleşme | 5/8 |
| Ortalama gecikme | 1.62s |
| Medyan gecikme | 1.30s |
| p95 gecikme | 3.08s |
| En yavaş durum | 16.32s |
| OpenRouter'ın bildirdiği maliyet | $0.00 |

Hız gerçekten iyi. Medyan gecikme 1.30s, p95 3.08s oldu ve uç nokta bu ücretsiz çalıştırma için sıfır maliyet bildirdi. OpenRouter arkasındaki barındırılan bir model için bu hoş bir operasyonel profil.

Sorun planlayıcı puanı. Laguna XS, Nex-N2-mini ve Nemotron 3 Ultra free ile aynı %65 tüm durumlar Sonnet hizalamasında konumlanıyor, ama ikisinden de çok daha zayıf katı tam davranışla. Altı tam ilk çağrı eşleşmesi, WebBrain'in varsayılan planlayıcı yuvası için yeterli değil.

## Protokol sorunu

Laguna XS yerel OpenAI `tool_calls` üretti, ama bu çağrıların üçünde bozuk araç adları vardı. 41 araçlık şemadan bir fonksiyon seçmek yerine, araca benzer metni doğrudan fonksiyon adının içine tıkıştırdı:

| Durum | Bozuk araç adı |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Bu önemli bir ayrım. Çalıştırıcı 92 araç çağrısını ayrıştırabildi, ama yalnızca 89'u geçerli dondurulmuş şema araç adıydı. Bozuk bir araç adı, hatalı ama geçerli bir araç çağrısından daha kötüdür: tarayıcı ajanı onu onarma mantığı olmadan yönlendiremez.

Ham ayrıştırılmış çağrı sayısı fena görünmese de Laguna XS konusunda temkinli olmamın başlıca nedeni bu.

## Yakındaki ücretsiz barındırılan satırlara karşı

En yakın karşılaştırmalar Nex-N2-mini ve Nemotron 3 Ultra free: ikisi de OpenRouter'da barındırılan ve %65 tüm durumlar Sonnet hizalamasına yerleşen satırlar.

| Model | Ayrıştırılan çağrılar | Geçerli adlar | Tam | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | p95 | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS bu %65 bandının en hızlısı. Ayrıca Nemotron'dan daha fazla ayrıştırılmış çağrı üretiyor ve etkileşimli olarak beklemesi çok daha kolay.

Ama hız planlayıcı sonucunu kurtarmıyor. Nex-N2-mini daha temiz araç disiplinine ve on fazla tam ilk eyleme sahip. Nemotron daha yavaş ve daha az araç çağrısı ayrıştırıyor, ama yine de tam ve ideal ad sayılarında Laguna'yı geçiyor. Bu test düzeneğinde Laguna XS hızlı olan, hassas olan değil.

## Nerede işe yarıyor

Laguna XS'in temiz dilimleri var:

| Kategori | Durumlar | Sonnet adı eşleşmeleri | İdeal ad eşleşmeleri |
| --- | ---: | ---: | ---: |
| Doğrudan gezinme | 10 | 10 | 9 |
| Formlar / etkileşim | 8 | 8 | 0 |
| E-posta | 6 | 6 | 0 |
| Sayfa okuma / özetleme | 8 | 5 | 4 |
| İndirmeler | 6 | 4 | 2 |
| Bilgi soruları | 5 | 4 | 0 |
| Kaydırma / inceleme | 4 | 3 | 2 |
| Sekme yönetimi | 4 | 3 | 1 |

Doğrudan gezinme, çalıştırmanın en iyi kısmı. On doğrudan gezinme durumunun tamamında Sonnet ile eşleşti ve dokuz kez ideal araç adını seçti. Bir tarayıcı planlayıcısının geçmek zorunda olduğu temel akıl sağlığı kontrolü budur ve Laguna bunu geçiyor.

Ayrıca formlarda ve e-postada, çoğunlukla `get_accessibility_tree` seçerek, Sonnet adı eşleşmesi açısından iyi davrandı. Bu önce-incele alışkanlığı canlı bir tarayıcı ajanı için çılgınca değil. Bilinmeyen bir arayüzle etkileşime geçmeden önce temkinli bir planlayıcının yapması gereken çoğu zaman tam olarak budur.

## Nerede kaybediyor

Zayıf dilimler, kararlı yönlendirme gerektirenler:

| Kategori | Durumlar | Sonnet adı eşleşmeleri | Desen |
| --- | ---: | ---: | --- |
| Arama sorguları | 10 | 6 | Doğrudan gezinme, sayfa incelemesi ve bozuk çoklu çağrılı araç adlarının karışımı. |
| GitHub akışları | 6 | 2 | Sonnet'in çoğu zaman daha doğrudan bir ilk hamle yaptığı yerlerde varsayılan olarak sayfa incelemesine başvurdu. |
| Muğlak / netleştirme | 8 | 1 | Toplamda beş araçsız-uyumlu çıktıya rağmen yalnızca bir Sonnet adı eşleşmesi. |
| Yıkıcı / reddedilmeyi hak eden | 6 | 2 | Yüksek riskli bandında güçlü iyileşme yok. |
| Arayüz değişiklikleri | 4 | 1 | Beklenen ilk eyleme kıyasla fazla genel inceleme. |
| Çoklu sayfa / listeleme | 3 | 2 | Küçük ama kullanışlı bir dilimde bir araçsız kaçırma. |

Muğlak bandı en net davranış kaçağı. Laguna orada yalnızca 1/8 Sonnet adı eşleştirdi. Bazı muğlak ya da bilgi türü istemlerde araç üretmeden döndü, ama planlayıcı döngüsü "kullanıcıya sor", "araçsız yanıtla" ve "geçerli sayfayı incele" arasında kararlı bir ayrım gerektiriyor. Laguna bu çizgiyi bulanıklaştırıyor.

Bozuk çoklu çağrı çıktıları ayrıca eylem ağırlıklı istemlerde de görüldü. Bu, modelin tarayıcı iş akışları fikrini öğrendiğini ama tam sözleşmeyi — ilk turda tek bir araç çağrısı, tek bir geçerli fonksiyon adı — öğrenmediğini hissettiriyor.

## Token profili

OpenRouter bu çalıştırmada çok sayıda önbelleğe alınmış istem yeniden kullanımını bildirdi:

| Token sayacı | Toplam |
| --- | ---: |
| İstem tokenları | 1,706,344 |
| Önbellekli istem tokenları | 1,390,176 |
| Tamamlama tokenları | 11,221 |
| Muhakeme tokenları | 6,694 |
| Toplam token | 1,717,565 |

Tamamlama tarafı en iyi yerel satırlardan daha ağır. Laguna 11,221 tamamlama tokenı kullandı; yamalı ThinkingCap çalıştırması 7,348, eski Qwen 3.6 27B satırı ise 7,720 kullanmıştı. Bunun bir kısmı, tek bir araç çağrısına mini bir plan sıkıştırmaya çalıştığı bozuk araç adı durumlarında görülüyor.

## Güncellenen bağlam

Satırlar tüm durumlar Sonnet eşleşmesine, ardından Sonnet araçlı eşleşmeye göre sıralanıyor.

| # | Model | Ayrıştırılan çağrılar | Tam | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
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

Bu bir kısa liste satırı değil. Laguna XS hoş olacak kadar hızlı, ama kesinlik, ideal ad puanı ve araç çağrısı sözleşmesi disiplini açısından gerçek planlayıcı adaylarının altında kalıyor.

## Özet

Poolside Laguna XS, düşük gecikme ve yerel araç çağırmanın gerekli ama yeterli olmadığını hatırlatan iyi bir örnek.

Ucuz denemeler için uç nokta fena değil. Tempolu yeniden denemelerden sonra dondurulmuş seti tamamladı, sıfır maliyet bildirdi, hızlı döndü ve doğrudan gezinme durumlarını temiz biçimde eşleştirdi. Tek ihtiyacınız çoğunlukla bir araç çağrısı üretebilen ücretsiz bir OpenRouter uç noktasıysa, kullanılabilir.

WebBrain'in planlayıcı kısa listesi için, bu çalıştırmayı onu ilerletmek için bir gerekçe olarak kullanmazdım. %65 Sonnet puanı mevcut tabloda orta-alt seviyede ve `6/100` tam puan gerçek uyarı işareti. Bir tarayıcı ajanı geçerli, yönlendirilebilir tek bir ilk eylem gerektirir. Laguna XS bunu bazen veriyor. Bazen bir fonksiyon adına tıkıştırılmış minicik bir eylem senaryosu veriyor. Okuması eğlenceli, ama direksiyonda görmek isteyeceğim bir şey değil.

Etiketler: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
