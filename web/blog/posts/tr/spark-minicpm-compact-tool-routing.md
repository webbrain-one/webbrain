---
title: Spark X2.5 ile MiniCPM5: üç kompakt tarayıcı aracı modeli test edildi
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: Spark-X2.5-4B, MiniCPM5-2B ve Spark-X2.5-1.7B'nin RTX 5090 üzerinde testleri, ardından tam 15 modellerlik Compact karşılaştırması.
excerpt: Aynı kayıtlı Compact girdileri üzerinde üç yeni resmî Q4 GGUF koşusu; katı eylem eşleştirme, gevşek araç ailesi puanları ve eksiksiz tarihsel tablo.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Spark-X2.5-4B, MiniCPM5-2B ve Spark-X2.5-1.7B** modellerini RTX 5090 üzerinde resmî Q4_K_M GGUF dosyalarıyla yerel olarak çalıştırdık. Katı sonraki eylem eşleştirmede **11/89** ile Spark-X2.5-4B üç model arasında önde. Daha gevşek olan araç ailesi ölçümünde ise **37/89 (41.6%)** ile Spark-X2.5-1.7B önde.

## Karşılaştırma 1: üç yeni koşu

Test paketi 100 ilk tur istemi ve 100 tohumlanmış senaryo içeriyor. On bir Dev senaryosu Compact modunun dışında; geriye **89 puanlanan senaryo** kalıyor. Katı demek, referans aracının adının **ve argümanlarının** eşleşmesi demek. Gevşek, yalnızca ada göre eşleşmeleri ve beklenen araç ailesi sayılan terminal düz metni de ekliyor. Yapılandırılmış çağrı kapsaması çıktı biçimini ölçüyor; bu sütunların hiçbiri tamamlanan tarayıcı görevlerini ölçmüyor.

| Model | Parametreler | İlk tur yapılandırılmış çağrılar (/100) | Katı tam eylem (/89) | Gevşek araç ailesi eşleşmesi (/89) | Gevşek oran |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (yeni Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (yeni Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (yeni Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |

Üçü de aynı kayıtlı girdileri, backend'i, nicemlemeyi, bağlam boyutunu, örnekleme ayarlarını ve tek seferde bir isteği kullandı. Üç GGUF dosyası toplam **4.91 GiB** ve SHA-256 özetleri yayıncıların LFS özetleriyle eşleşti. Duman koşuları sunma ve ayrıştırmayı kontrol etmek için kullanıldı; tablo yalnızca tam test paketlerini kullanıyor.

## Yanıtlar ne gösteriyor

Yüksek araç çağrısı kapsaması, sayfayı inceleme konusundaki güçlü tercihi gizliyor. Spark 4B, 100 ilk tur isteminin 78'inde `get_accessibility_tree` çağırdı; MiniCPM 100'ün 84'ünde, Spark 1.7B ise 100'ün 88'inde çağırdı. İlk tur tam referans puanları sırasıyla 100 üzerinden 5, 2 ve 1 oldu. İncelemek makul olabilir, ancak çoğu zaman referansın istediği sonraki eylemden farklıdır.

| Model | İlk tur tam referans (/100) | İlk tur ağaç çağrıları (/100) | Senaryo anti-örüntüleri (/89) | Taşıma hataları | Çıktı uzunluğu sınırları |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Anti-örüntüler tam test paketinde belirli kötü sonraki eylemleri işaretliyor; yeniden deneme döngüleri, sayfalama ve onay hataları dahil. Bunlar münhasıran istem enjeksiyonu hataları değil. Gevşek puan, Spark 4B, MiniCPM ve Spark 1.7B için sırasıyla 9, 18 ve 24 yalnızca düz metin kredisi içeriyor. Bu krediler, modelin canlı bir tarayıcıda görevi tamamlayacağını veya bir saldırıya direneceğini kanıtlamıyor.

İki yanıt 4,096 token sınırına ulaştı: MiniCPM'nin Almanca hava durumu senaryosu (072) `no_tool` olarak puanlandı, Spark 1.7B'nin tekrarlı Türkçe özeti (073) ise beklenen eylem terminal olduğu için yine de `ideal_name` aldı. Her iki çıktı da saklandı. Bu yüzden Spark 1.7B'nin gevşek üstünlüğü özel dikkat istiyor: 37 kredisinin 24'ü yalnızca düz metin ve puanlayıcı bu düz metnin olgusal kalitesini değerlendirmiyor.

## Önceki koşular dahil tam karşılaştırma

Aşağıdaki tablo **15 modeli**, önce katı puana sonra gevşek puana göre sıralanmış şekilde karşılaştırıyor. Önceki Compact karşılaştırması ile Compass Tiny v1 ve v2 raporlarındaki modelleri de içeriyor. On model güncellemesinden çıkarılan Qwen3.5-9B yeniden dahil edildi.

| Model | Parametreler | İlk tur yapılandırılmış çağrılar (/100) | Katı tam eylem (/89) | Gevşek araç ailesi eşleşmesi (/89) | Gevşek oran |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B bildirilen | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (yeni Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (yeni Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (yeni Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

Önceki Qwen3.8-27B koşusu katı eşleştirmede 17/89 ile önde kalmaya devam ediyor; bu üç yeni koşudan hiçbiri onu geçmiyor. Önceki Gemma 4 E2B koşusu 45/89 ile hâlâ en yüksek gevşek puana sahip. Bunlar tarihsel karşılaştırma noktaları: model revizyonları, çalışma zamanları, hassasiyet, eşzamanlılık ve bazı taşıma kurtarma prosedürleri farklı. Eski puanlar, yeniden çalıştırılmadan veya yeniden puanlanmadan yayımlandıkları gibi saklanıyor.

## Yöntem ve yeniden üretilebilirlik

Sunulan istem 7 Eylül'den sonra değişti. Bu turu önceki karşılaştırmayla uyumlu tutmak için 7 Eylül'e ait kayıtlı vaka bazlı mesajları ve 24 Act araç şemasını yeniden oynattık. 15 Ask şeması, `5e12c0003` commit'indeki 7 Eylül kaynağından geri kazanıldı. Anlık görüntü tohumlanmış geçmişleri, senaryo referans eylemlerini ve atlanan 11 vakanın tamamını koruyor. Denetim, tam test paketine ait 600 vaka kaydını, fiilen gönderilen 567 isteği, yüklerini, yanıt model kimliklerini ve senaryo puanlarını doğruluyor.

Sunum, LM Studio'nun llama.cpp CUDA çalışma zamanı **2.46.0** ile yapıldı; gömülü yerel sohbet şablonları ve OpenAI uyumlu araç ayrıştırıcısı kullanıldı. Ayarlar: **düşünme kapalı**, tohum **3407**, Act sıcaklığı **0.15**, Ask sıcaklığı **0.3**, top-p **1**, top-k **0**, min-p **0**, tekrar cezası **1**, bağlam **32,768** ve en fazla **4,096 üretilen token**. Tam istek gövdelerini ve API yanıtlarını sakladık. Tarayıcı eylemleri çalıştırılmadı. Bu, sabit bir tarayıcı yönlendirme yapılandırmasını test ediyor; model kartlarının düşünme modu veya önerilen örnekleme kıyaslamalarının yeniden üretimi değil.

Sonnet tarafından yazılan referans eylem bir regresyon hedefidir, her makul tarayıcı stratejisi için bir oracle değil. Bu, yeni model başına tek bir koşudur ve tarihsel satırlar kontrollü bir hız karşılaştırması değildir.

| Model | Resmî GGUF deposu | Sabitlenmiş revizyon | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

MiniCPM'nin güncel model kartı toplam 2,516,756,480 parametre bildiriyor; yeni tablo bunu 2.52B olarak yuvarlıyor. Tarihsel parametre etiketleri yayımlandıkları gibi saklanıyor. [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) ve [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B) için özgün model kartlarına bakın.

[Karşılaştırma verilerini](/blog/spark-minicpm-compact-tool-routing/comparison.json) indirin. Kayıtlı istekler, yanıtlar, vaka başına özetler, koşu ayarları ve rapor üreteci `test/llm` altında bulunuyor. Hazırlanmış karşılaştırmayı şununla yeniden üretin:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

Koşucu, LM Studio model dizininde sabitlenmiş GGUF dosyalarını bekliyor; `GGUF_MODEL_ROOT` ve `LLAMA_SERVER`, model dizinini ve çalışma zamanını geçersiz kılıyor. Tamamlanmış koşuların üzerine yazmayı reddediyor; bu turun tarihli sonuç dizinleri ve koşu-üstveri dosyaları kenara alınmış ayrı bir çalışma kopyasında yeniden üretin. Önceki sonuçlar [on model karşılaştırması](/blog/compact-tool-routing-models-compared), [Compass Tiny v1](/blog/webbrain-compass-tiny-v1) ve [Compass Tiny v2](/blog/webbrain-compass-v2) kaynaklarından geliyor.
