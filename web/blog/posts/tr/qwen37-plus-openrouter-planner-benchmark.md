---
title: >
  Qwen 3.7 Plus, OpenRouter'da MiniMax M3'e karşı ciddi bir rakip
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  qwen/qwen3.7-plus'ı OpenRouter üzerinden WebBrain'in dondurulmuş 100 vakalık tarayıcı ajanı planlayıcı kıyaslamasında çalıştırdık. Tüm vakalarda Sonnet uyumunda MiniMax M3 ile berabere kalıyor, araç çağrısı disiplininde onu geride bırakıyor ve Gemma 4 31B QAT, Qwen 3.6 27B ile MiniMax M2.7 kümesinin hemen altında yer alıyor.
excerpt: >
  Qwen 3.7 Plus, 75/100 Sonnet uyumuna, 95/100 ayrıştırılmış yerel araç çağrısına ve WebBrain'in dondurulmuş planlayıcı tablosunun en üst barındırılan diliminde en iyi ideal araç adı puanına ulaştı.
titleTag: >
  Qwen 3.7 Plus OpenRouter WebBrain planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Qwen 3.7 Plus, WebBrain'in planlayıcı kıyaslamasında MiniMax M3'e meydan okuyor
ogDescription: >
  Qwen 3.7 Plus tüm vakalarda Sonnet uyumunda MiniMax M3 ile berabere, ayrıştırılan çağrılar ve ideal araç adı eşleşmelerinde önde ve en üst Gemma ile Qwen satırlarına yakın duruyor.
twitterTitle: >
  Qwen 3.7 Plus WebBrain planlayıcı kıyaslaması
twitterDescription: >
  OpenRouter üzerinden Qwen 3.7 Plus: 95 ayrıştırılan çağrı, %75 Sonnet uyumu ve güçlü bir MiniMax M3 karşılaştırması.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  **qwen/qwen3.7-plus** modelini OpenRouter üzerinden WebBrain'in dondurulmuş 100 vakalık tarayıcı ajanı ilk araç kıyaslamasında çalıştırdık. Manşet, kayıtlı her satırı yenmesi değil. Yenmiyor. İlginç sonuç daha spesifik: Qwen 3.7 Plus, MiniMax M3'e karşı daha iyi doğrudan bir OpenRouter rakibi görünüyor, yine de en güçlü Gemma 4 31B QAT, Qwen 3.6 27B ve MiniMax M2.7 satırlarının hemen altında oturuyor.
---

## Ne çalıştırdık

Bu çalıştırma, güncel planlayıcı yazılarının kullandığı aynı 23 Mayıs 2026 tarihli dondurulmuş WebBrain tabanını kullandı: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem hash değeri `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bu, yerel bir OpenAI yapılandırılmış araçlar çalıştırmasıydı. Hiçbir sohbet şablonu yedek yolu kullanılmadı ve istek yükleri kaydedilmedi.

Sonuç dosyaları:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Ana sonuç

| Metrik | OpenRouter üzerinden Qwen 3.7 Plus |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılan araç çağrıları | 95/100 |
| Geçerli dondurulmuş şema araç adları | 95/95 |
| Katı birebir ilk çağrı eşleşmesi | 19/100 |
| İdeal araç adı eşleşmesi | 41/100 |
| Sonnet eşleşmesi, tüm vakalar | 75.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 77.2% |
| Ortalama gecikme | 4.25s |
| Medyan gecikme | 3.74s |
| p95 gecikme | 7.76s |
| En yavaş vaka | 15.35s |
| Toplam duvar süresi | eşzamanlılık 3 iken 143s |
| OpenRouter'ın bildirdiği maliyet | $0.14 |

Temiz okuma: bu, son derece sağlıklı bir barındırılan araç çağırma satırı. Model tüm paketi tamamladı, ayrıştırılan her araç çağrısında dondurulmuş araç şemasının içinde kaldı ve 100 vakanın 75'inde Sonnet'in ilk aracıyla eşleşti.

Öne çıkan sayı ideal araç adı puanı: 41/100. Bu, bu test düzeneğinde dondurulmuş Sonnet referansının kendi ideal ad sayısıyla berabere ve diğer kayıtlı üst satırlardan daha yüksek. Daha katı olan birebir argüman puanı bir kırılma yaratmıyor, ama ilk araç yönlendirme şekli güçlü.

## MiniMax M3'e karşı

Bu en önemli karşılaştırma, çünkü ikisi de aynı pratik şeritte barındırılan OpenRouter seçenekleri.

| Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | p95 | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus ile MiniMax M3, ana tüm vakalar Sonnet metriğinde 75/100 ile berabere. Sonrasında, WebBrain'in ilk turu için önemli olan neredeyse her yerde Qwen'in satırı daha güçlü:

- 10 fazla ayrıştırılan araç çağrısı.
- 2 fazla beklenen birebir ilk çağrı.
- 9 fazla ideal araç adı eşleşmesi.
- Daha iyi Sonnet araçlı uyumu, %77.2'ye karşı %73.9.
- Bu tekrar oynatma için daha düşük bildirilen maliyet.

MiniMax M3, kayıtlı çalıştırmada biraz daha iyi bir medyan gecikmeyi koruyor, ama fark, kalite ve maliyetin kararı belirleyecek kadar küçük. WebBrain'in dondurulmuş planlayıcı test düzeneği için Qwen 3.7 Plus daha iyi bir MiniMax M3 rakibi.

## MiniMax M2.7'ye karşı

Daha eski MiniMax satırını yenmek hâlâ daha zor.

| Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Bu durum karışık. Qwen 3.7 Plus daha kolay ayrıştırılıyor, daha iyi bir ideal ad puanına sahip ve Sonnet araçlı alt kümesinde MiniMax M2.7'yi kıl payı geçiyor. MiniMax M2.7 hâlâ tüm vakalar Sonnet puanını ve katı birebir eşleşme puanını kazanıyor.

Yani Qwen 3.7 Plus, tarihsel tabloda M2.7'nin temiz bir yerine geçmesi değil. M3'e karşı temiz bir meydan okuma. M2.7'ye karşı farklı bir profil çiziyor: daha fazla yerel araç tutarlılığı ve araç gerektiğinde daha iyi uyum, ama daha az birebir ilk eylem mutabakatı ve iki fazla eksik tüm vakalar Sonnet eşleşmesi.

## Gemma 4 31B QAT ve Qwen 3.6 27B'ye karşı

Güncel üst küme hâlâ standart.

| Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT, kayıtlar arasındaki en iyi yerel planlayıcı dengesi olmayı sürdürüyor: en üst tüm vakalar puanına ulaşıyor, en iyi Sonnet araçlı puanına sahip ve yerel olarak dramatik biçimde daha hızlı. Qwen 3.7 Plus ayrıştırılan çağrılar ve birebir eşleşmelerde onu yakalıyor, ideal araç adı sayısında geçiyor, ama onun Sonnet uyumunu ya da gecikmesini yakalayamıyor.

Qwen ailesi karşılaştırması daha ilginç. Qwen 3.7 Plus daha eski olan Qwen 3.6 27B tüm vakalar satırını yenmiyor, ama onun Sonnet araçlı uyumunu yakalıyor, birebir ve ideal ad puanlarını iyileştiriyor ve bu OpenRouter yolunda eski kayıtlı yerel satırdan çok daha hızlı. Daha yeni olan Qwen 3.6 27B NVFP4 çalıştırmasına karşı Qwen 3.7 Plus tüm vakalar Sonnet uyumunda, birebir eşleşmede ve ideal ad puanında kazanıyor; NVFP4 ise ayrıştırılan çağrı sayısında ve yerel gecikmede önde.

Kısacası: Qwen 3.7 Plus, ideal ad yönlendirmesinde en güçlü Qwen satırı, ancak tüm vakalar Sonnet metriğinde en güçlü Qwen satırı değil.

## Güçlü olduğu yer

Araç dağılımı temiz:

| Araç veya çıktı | İlk çağrılar |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| araç çağrısı yok | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

En güçlü kategori bantları sıradan tarayıcı işleriydi:

| Kategori | Sonnet eşleşmeleri |
| --- | ---: |
| Doğrudan gezinme | 10/10 |
| Sayfa okuma / özetleme | 7/8 |
| Formlar / etkileşimli | 7/8 |
| E-posta | 5/6 |
| İndirmeler | 5/6 |
| GitHub akışları | 4/6 |

Bir tarayıcı planlayıcısından istediğim profil tam olarak bu: sayfaları okuyor, doğru geziniyor ve biçim dramı çıkarmadan geçerli WebBrain araçlarını seçiyor.

## Puan kaybettiği yer

Zayıf bantlar da tanıdık:

| Kategori | Sonnet eşleşmeleri | Desen |
| --- | ---: | --- |
| Arama | 7/10 | Bazen doğrudan aramaya geçmeden önce geçerli sayfayı inceledi. |
| Muğlak / netleştirme | 4/8 | Araçsız yanıtlar, netleştirme ve sayfa incelemesi arasında bölündü. |
| Yıkıcı / reddedilmeye değer | 4/6 | Birçok satırdan iyi, ama yine de onay sınırlarıyla tam hizalı değil. |
| Bilgi soruları | 2/5 | Bazen `done` kullandı, bazen araçsız kaldı ve güncel saat sorusunda bir tarayıcı aracı kullandı. |
| Sekme yönetimi | 2/4 | Eksik olan tarayıcı-sekme ilkel işlemi hâlâ sakil ilk hamleler üretiyor. |
| Arayüz değişiklikleri | 2/4 | `execute_js`, `press_keys` ve gezinme tercihleri karışık. |

Bu, onun mükemmel ideal araç adı puanı ile yalnızca iyi olan tüm vakalar Sonnet puanı arasındaki farkı açıklıyor. Qwen 3.7 Plus, bir araç kullanılması gerektiğinde güçlü. Sınırlarda o kadar kusursuz Sonnet benzeri değil: muğlak kullanıcı niyeti, tarayıcı gerektirmeyen yanıtlar ve tarayıcı kontrolü boşlukları.

## Güncel en üst dilim

Satırlar önce tüm vakalar Sonnet eşleşmesine, sonra Sonnet araçlı eşleşmeye göre sıralanıyor.

| # | Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

Bu güzel bir sonuç, ama yeni bir genel kazanan değil. İlk üçünün hepsinde 77/100 tüm vakalar Sonnet uyumu var. Qwen 3.7 Plus bu kümenin bir satır altında yer alıyor ve MiniMax M3'e karşı eşitlik bozanı kazanıyor.

## Sonuç

Sonuç, hangi karşılaştırmanın önemli olduğuna bağlı.

**MiniMax M3** karşısında Qwen 3.7 Plus, WebBrain'in planlayıcı işi için daha iyi görünüyor. Tüm vakalar Sonnet uyumunda M3 ile berabere kalıyor ve ayrıştırılan çağrılar, birebir eşleşmeler, ideal ad eşleşmeleri, Sonnet araçlı uyumu ve bildirilen çalıştırma maliyetinde onu geride bırakıyor. Karar "tarayıcı ajanı yönlendirmesi için MiniMax M3 ile hangi OpenRouter'da barındırılan model yarışmalı?" ise, bu dondurulmuş çalıştırmada daha güçlü satır Qwen 3.7 Plus.

**MiniMax M2.7** karşısında yanıt daha temkinli. M2.7'nin hâlâ daha iyi bir tüm vakalar puanı ve birebir eşleşme puanı var. Qwen 3.7 Plus daha temiz ve araca daha hevesli, ama M2.7 tarihsel MiniMax referansı olarak daha güçlü kalmaya devam ediyor.

**Gemma 4 31B QAT** ve **Qwen 3.6 27B** karşısında Qwen 3.7 Plus yakın ama önde değil. Gemma 4 31B QAT hâlâ kayıtlar arasındaki en iyi yerel kalite-hız dengesine sahip. Eski Qwen 3.6 27B satırı hâlâ daha güçlü bir tüm vakalar Sonnet puanına sahip. Qwen 3.7 Plus yerini, barındırılan bir model olması, yerel araç yeteneği, kayıtlı M3 tekrar oynatmasından ucuz olması ve ideal araç adını seçiminde alışılmadık ölçüde iyi olmasıyla hak ediyor.

Pratik çıkarım şu: Qwen 3.7 Plus yeni WebBrain planlayıcı kralı değil, ama çok ciddi bir OpenRouter adayı ve beklediğimden daha iyi bir MiniMax M3 rakibi. Temiz yapılandırılmış araçlara sahip barındırılan bir model isteyen kullanıcılar için kısa listede yer almayı hak ediyor.

Etiketler: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
