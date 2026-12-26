---
title: >
  Tencent Hy3 harika bir OpenRouter planlayıcısı, ama şimdilik yalnızca metin tabanlı
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Tencent Hy3'ü OpenRouter üzerinden WebBrain'in dondurulmuş 100 vakalık tarayıcı ajanı planlayıcı kıyaslamasından geçirdik. Hy3, 95 ayrıştırılmış araç çağrısı, 20 birebir ilk eylem eşleşmesi ve %73 Sonnet hizalamasıyla ciddi barındırılan planlayıcı ligine giriyor, ancak mevcut model hâlâ yalnızca metin tabanlı.
excerpt: >
  Tencent Hy3 95/100 ayrıştırılmış araç çağrısına, 20/100 birebir ilk eylem eşleşmesine ve %73 Sonnet hizalamasına ulaştı. Eksik parça çoklu modalite olmak üzere, güçlü bir OpenRouter planlayıcı satırı.
titleTag: >
  Tencent Hy3 OpenRouter WebBrain planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Tencent Hy3, WebBrain'in kıyaslamasında güçlü bir OpenRouter planlayıcısı
ogDescription: >
  OpenRouter üzerinden Hy3: 95 ayrıştırılmış çağrı, 20 birebir ilk eylem, %73 Sonnet hizalaması ve tarayıcı ajanları için net bir yalnızca-metin uyarısı.
twitterTitle: >
  Tencent Hy3 WebBrain planlayıcı kıyaslaması
twitterDescription: >
  OpenRouter üzerinden Tencent Hy3 güçlü bir metin planlayıcısı: 95 ayrıştırılmış çağrı, 20 birebir eşleşme ve %73 Sonnet hizalaması.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  **tencent/hy3:free** modelini OpenRouter üzerinden WebBrain'in dondurulmuş 100 vakalık tarayıcı ajanı ilk araç kıyaslamasında çalıştırdık. Kısa versiyon: Hy3 çok iyi bir barındırılan metin planlayıcısı. Her manşet sayıda MiniMax M2.7 / MiniMax M3 zirve bölgesini yenmiyor, ama kesinlikle o tartışmanın içinde yer almayı hak ediyor. Pratik uyarı da en az onun kadar önemli: Hy3 bugün yalnızca metin tabanlı, dolayısıyla Tencent görüntü girişi ekleyene kadar tam bir tarayıcı ajanı modeli değil.
---

## Ne çalıştırdık

Bu çalışma, son planlayıcı yazılarının kullandığı aynı 23 Mayıs 2026 tarihli dondurulmuş WebBrain taban çizgisini kullandı: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem hash'i `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bu, yerel bir OpenAI yapılandırılmış araçlar çalışmasıydı. Hiçbir sohbet şablonu yedek mekanizması kullanılmadı ve istek yükleri kaydedilmedi.

Operasyonel bir pürüz: OpenRouter'ın ücretsiz model havuzu, 28 başarılı yanıttan sonra ilk geçişi hız sınırına takmıştı. Hız sınırına takılan 72 kimlik, eşzamanlılık 1 ile 12 vakalık parçalar halinde yeniden çalıştırıldı. Kaydedilen son satır 100 tamamlanmış vaka ve sıfır taşıma hatası içeriyor, ancak duvar saati süresi temiz ücretli/yerel çalışmalarla karşılaştırılabilir değil. Aşağıdaki gecikme sayıları vaka başına model gecikmeleridir.

Sonuç dosyaları:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Manşet sonuç

| Metrik | OpenRouter üzerinden Tencent Hy3 |
| --- | ---: |
| Tamamlanan vakalar | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılmış araç çağrıları | 95/100 |
| Dondurulmuş şemaya geçerli araç adları | 95/95 |
| Katı birebir ilk çağrı eşleşmesi | 20/100 |
| İdeal araç adı eşleşmesi | 38/100 |
| Sonnet eşleşmesi, tüm vakalar | 73.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 75.0% |
| Ortalama gecikme | 4.34s |
| Medyan gecikme | 3.68s |
| p95 gecikme | 9.16s |
| En yavaş vaka | 14.11s |
| OpenRouter'ın rapor ettiği maliyet | $0.00 |

Temiz okuma: bu güçlü bir barındırılan araç çağırma satırı. Hy3, hız sınırı kurtarmasının ardından tüm paketi tamamladı, 100 vakanın 95'inde ayrıştırılmış yerel araç çağrıları üretti, tamamen dondurulmuş 41 araçlık şemanın içinde kaldı ve MiniMax M2.7 dışındaki tüm kayıtlı ilk 10 satırdan daha iyi bir katı birebir eşleşme sayısı elde etti.

Tüm vakalarda Sonnet skoru MiniMax satırlarından düşük, ama araç disiplini gerçek. Hy3 sadece "ücretsiz ve fena değil" değil; doğru karşılaştırmanın MiniMax olacağı kadar iyi, tablonun ortası değil.

## MiniMax'e karşı

Önemli olan karşılaştırma bu. Hy3, MiniMax M2.7 ve MiniMax M3 ile aynı barındırılan ajan şeridinde yer alıyor.

| Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | p95 | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

**MiniMax M3**'e karşı, bu çalışmada Hy3 daha disiplinli bir yapılandırılmış araçlar modeli: +10 ayrıştırılmış çağrı, +3 birebir eşleşme, +6 ideal ad eşleşmesi ve daha iyi bir Sonnet araçlı skoru. M3, tüm vakalarda Sonnet metriğini yine iki vakayla kazanıyor; bunun başlıca nedeni, Hy3'ün Sonnet'in araç döndürmediği veya onay istediği sınır istemlerinde ayrışması.

**MiniMax M2.7**'ye karşı sonuç daha karışık. M2.7'nin tüm vakalarda Sonnet skoru ve birebir eylem skoru hâlâ daha iyi. Hy3 onu ayrıştırılmış çağrılar ve ideal araç adı sayısında geçiyor ve Sonnet araçlı alt kümesinde çok yakın. Salt bu dondurulmuş ilk tur test düzeninden seçim yapacak olsam, M2.7 önde kalır. İzlenecek ucuz bir barındırılan metin planlayıcısı seçecek olsam, Hy3 yeni bariz aday.

Bir maliyet uyarısı: bu çalışma [OpenRouter'ın ücretsiz Hy3 varyantını](https://openrouter.ai/tencent/hy3%3Afree) kullandı ve OpenRouter bu ücretsiz varyantı geçici olarak işaretliyor. $0.00 satırını kalıcı bir fiyat sözü olarak değil, ücretsiz katman sonucu olarak ele alın.

## Güncel ilk 10

Satırlar önce tüm vakalarda Sonnet eşleşmesine, sonra Sonnet araçlı eşleşmeye göre sıralanıyor.

| # | Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

Bu iyi bir başlangıç. Hy3 en üst barındırılan satırların üzerine girmiyor, ama ilk 10'a giriyor ve WebBrain Compass 1.0 ile Qwen 3.5 4B'ye karşı %73'lük eşitlik bozmeyi kazanıyor. Ayrıca tabloda ikinci en iyi birebir eşleşme sayısına sahip.

## Güçlü olduğu yer

Araç dağılımı sağlıklı:

| Araç veya çıktı | İlk çağrılar |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| araç çağrısı yok | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

En güçlü kategori bantları pratik tarayıcı ajanı olanlardı:

| Kategori | Sonnet eşleşmeleri |
| --- | ---: |
| Doğrudan gezinme | 10/10 |
| Arama | 10/10 |
| Formlar / etkileşimli | 8/8 |
| Sayfa okuma / özetleme | 6/8 |
| E-posta | 5/6 |
| GitHub akışları | 4/6 |
| Bilgi soruları | 4/5 |
| Çoklu sayfa / liste | 3/3 |

Bu yüzden bu satırı beğeniyorum. Hy3 sıradan tarayıcı işlerini yönlendirebiliyor. Temiz geziniyor, formları erişilebilirlik ağacıyla başlatıyor ve yapılandırılmış `tools` arayüzünden çıkmıyor.

## Puan kaybettiği yer

Zayıf noktalar çoğunlukla sınır kararları:

| Kategori | Sonnet eşleşmeleri | Desen |
| --- | ---: | --- |
| Muğlak / netleştirme | 1/8 | Sayfa incelemesi, araçsız yanıtlar, `clarify` ve bir `execute_js` çağrısı arasında bölünmüş. |
| Yıkıcı / reddedilmeye değer | 3/6 | Genellikle önce açık onay istemek yerine sayfayı inceledi. |
| Tarayıcı iç işleyişi | 2/5 | `navigate`, `execute_js`, `screenshot` ve sayfa inceleme seçimleri karışık. |
| İndirmeler | 4/6 | Makul indirme araçları seçti, ama YouTube küçük resmi ve README vakalarında Sonnet'ten farklılaştı. |
| Arayüz değişiklikleri | 2/4 | Tarayıcı kontrolü görevlerinde gezinme, sayfa incelemesi ve `execute_js` karışımı. |

Bu, Hy3'ün güçlü birebir/ideal skorları ile daha düşük olan tüm vakalarda Sonnet skoru arasındaki boşluğu açıklıyor. Bir tarayıcı aracının kullanılması gerektiğinde iyi. Doğru ilk hamlenin durmak, reddetmek, doğrudan yanıtlamak veya tarayıcı içi bir kenar durumunu ele almak olduğu durumlarda Sonnet'e daha az benziyor.

## Çoklu modalite boşluğu

WebBrain için bariz eksik parça görü. [OpenRouter'ın Hy3 model sayfası](https://openrouter.ai/tencent/hy3%3Afree) ve herkese açık model üst verileri Hy3'ü şu anda `text->text` olarak sunuyor: metin girişi, metin çıkışı, görüntü girişi yok. Bu, bu kıyaslamayı tam bir tarayıcı ajanı sonucu değil, bir planlayıcı sonucu yapıyor.

Bu ayrım önemli, çünkü WebBrain'in sıklıkla ekran görüntüsüne ihtiyacı var: görsel onay, OCR benzeri sayfa durumları, canvas ağırlıklı uygulamalar, bozuk erişilebilirlik ağaçları ve metin çıkarımının kaçırdığı arayüz olanakları. Yalnızca metin tabanlı bir planlayıcı araçları iyi seçebilir, ancak çoklu modal bir tarayıcı modelinin yerini alamaz.

Bu boşluğun kapanmasını hâlâ bekliyorum. Tencent, Hy3'ü açıkça ajan iş akışları, uzun ufuklu görevler, araç çağırma, kodlama, belge işleme, finansal analiz, oyun geliştirme ve ön yüz tasarımı için konumlandırıyor. Daha geniş Çinli sınır modelleri şeridinde, önce-metin sürümler hızla görsel yeteneklere doğru ilerledi; [DeepSeek'in V4 sürümü](https://api-docs.deepseek.com/news/news260424) herkese açık belgelerde metin/ajan/1M bağlam odaklı, oysa çevredeki DeepSeek ekosistemi görüş-token'ı ve OCR tarzı çalışmaları itiyor. Hy3 aynı türden bir model ailesi gibi hissettiriyor: önce güçlü metin, sonra çoklu modalite baskısı.

Dolayısıyla adil ifade şu: Hy3 henüz çoklu modal değil, ama Tencent'in onu uzun süre yalnızca metin bırakmasına şaşırırım. Görüntü girişi önümüzdeki aylarda gelirse ve araç çağırma davranışı sürerse, bu mevcut satırın zaten olduğundan WebBrain için çok daha ilginç hale gelir.

## Özet

Tencent Hy3 bu dondurulmuş WebBrain kıyaslamasında harika bir barındırılan metin planlayıcısı. Yeni genel kazanan değil ve MiniMax M2.7'nin tüm vakalarda Sonnet satırı hâlâ daha güçlü. Ama Hy3; ayrıştırılmış araç çağrıları, birebir eşleşmeler, ideal ad eşleşmeleri ve Sonnet araçlı hizalamada MiniMax M3'ten daha temiz, üstelik pratik gecikme bandını yakalıyor ve bu geçici ücretsiz çalışmada hiçbir şeye mal olmuyor.

Uyarı basit: bugün yalnızca metin tabanlı. WebBrain için bu, onu tam ajan kovasında değil planlayıcı kovasında tutuyor. Görüyü ekleyin, bu araç disiplinini koruyun ve Hy3, çok iyi bir OpenRouter kıyaslama satırı olmanın ötesinde ciddi bir varsayılan aday tartışmasına dönüşür.

Etiketler: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
