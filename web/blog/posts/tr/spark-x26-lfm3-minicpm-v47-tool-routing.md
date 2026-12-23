---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 ve WebBrain VLD Modelleri: NVIDIA RTX 5060 Üzerinde Kompakt Ajan Yönlendirmesi
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 ve LFM3-VLD-2B modellerini çift NVIDIA RTX 5060 Ti GPU üzerinde yerel olarak karşılaştıran dondurulmuş kompakt ajan kıyaslaması.
excerpt: >
  Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5 ve LFM3-VLD-2B modellerinin WebBrain'in dondurulmuş tarayıcı kıyaslamasındaki resmî Q4 GGUF çalıştırmaları; çift RTX 5060 Ti GPU üzerinde paralel yürütme ve genişletilmiş 20 modellerlik tarihsel sıralama tablosu öne çıkıyor.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 ve LFM3-VLD-2B** modellerini, revizyonu sabitlenmiş resmî Q4_K_M GGUF checkpoint'lerini kullanarak çift NVIDIA GeForce RTX 5060 Ti GPU üzerinde yerel olarak değerlendirdik. Kıyaslama, 100 ilk tur yönlendirme istemi ve 100 tohumlanmış çok turlu senaryo üzerinde WebBrain'in 7 Eylül tarihli dondurulmuş Compact sözleşmesini yürüttü.

Kesin eylem eşleştirmede Spark-X2.6-4B, **11/89 (12.4%)** ile değerlendirilen modellerin önünde. Daha gevşek araç ailesi eşleştirmede ise **webbrain-compass-vld-tiny-v5 ve lfm3-vld-2b**, **32/89 (36.0%)** ile önde.

## Karşılaştırma: yeni değerlendirilen modeller

Paket 100 ilk tur istemi ve 100 tohumlanmış senaryo içeriyor. On bir Dev senaryosu Compact modunun dışında kaldığı için **89 senaryo puanlanıyor**. Kesin (strict) demek, modelin bir sonraki araç çağrısının referans araç adıyla **ve argümanlarıyla** eşleşmesi demek. Gevşek eşleştirme ayrıca argümanları farklılaşan araç adı eşleşmelerine ve gereksiz araçlar çağırmadan kullanıcı sorusunu yanıtlayan terminal düz metnine puan verir. Yapılandırılmış çağrı kapsamı, modelin geçerli JSON araç çağrıları üretip üretmediğini ölçer.

| Model | Parametre | İlk tur yapılandırılmış çağrılar (/100) | Kesin eylem (/89) | Gevşek araç ailesi eşleşmesi (/89) | Gevşek oran |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (yeni Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (yeni Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (yeni Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (yeni Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (yeni Q4)** | 2B | 87 | 1 | 32 | 36.0% |

Tüm modeller aynı dondurulmuş girdileri, aynı nicelleştirmeyi (Q4_K_M), aynı deterministik örnekleme tohumlarını (3407) ve ayrılmış RTX 5060 Ti donanımında concurrency=1 kullandı. MiniCPM-V-4.7-1B ve Liquid AI LFM3-1.7B mevcut iki RTX 5060 Ti GPU üzerinde paralel çalıştırıldı, ardından Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 ve LFM3-VLD-2B CUDA2 üzerinde çalıştırıldı. Çıkarım öncesinde SHA-256 özetleri doğrulandı.

## Yanıtlar ne gösteriyor

### Araç çağırma ve inceleme tercihleri

**Spark-X2.6-4B** ve **LFM3-1.7B**, ilk tur yönlendirmede **100/100** yapılandırılmış araç çağrısı geçerliliğine ulaştı ve OpenAI function calling şemalarına güçlü bağlılık gösterdi. **WebBrain-Compass-VLD-Tiny-v5** ve **MiniCPM-V-4.7-1B** **97/100** elde etti ve üç sohbet sorgusunu gereksiz araçlar çağırmadan doğrudan yanıtladı; **LFM3-VLD-2B** ise **87/100** elde etti ve 13 sohbet sorgusunu doğrudan terminal metniyle çözdü.

Önceki kompakt model testlerinde gözlemlendiği gibi, küçük modeller web gezinme görevleriyle karşılaştıklarında ağaç incelemeye ağır bir eğilim gösteriyor:

| Model | İlk tur kesin referans (/100) | İlk tur ağaç çağrıları (/100) | Senaryo anti-pattern'leri (/89) | Taşıma / Sunucu hataları | Çıktı uzunluğu sınırları |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B**, 100 ilk tur isteminin 75'inde `get_accessibility_tree` çağırdı; bu, Spark-X2.5-4B'deki 78/100'den düşük. 89 kesin eylemden 11'ini ve 89 gevşek eylemden 29'unu eşleştirdi; selefinin kesin puanını korurken sağlam bir anti-pattern direnci gösterdi (yalnızca 2 anti-pattern kararı).
- **LFM3-1.7B**, LFM 2.5 nesline göre belirgin bir iyileşme gösterdi: kesin puanı **10/89**'a fırladı (LFM2.5-2.6B'nin 4/89'una karşılık), ilk tur gezinme çağrıları 27/100'e ulaştı ve tüm senaryo paketinde yalnızca 1 anti-pattern görüldü. RTX 5060 Ti üzerinde adım başına ortalama 190ms gecikmeyle kadronun en hızlı modeliydi.
- **MiniCPM-V-4.7-1B**, ilk araç seçiminde daha yüksek çeşitlilik gösterdi (fetch_url, click, read_page ve inspect_viewport çağrıları) ve **27/89 (30.3%)** gevşek araç ailesi eşleşmesine ulaştı, ancak argüman farklılıkları nedeniyle yalnızca 2 kesin eşleşme elde etti; buna ek olarak 4 anti-pattern ve 1 bağlam uzunluğu hatası var.
- **WebBrain-Compass-VLD-Tiny-v5**, **en yüksek gevşek eşleşme puanı olan 32/89 (36.0%)**'a ulaşarak Spark-X2.6-4B'yi (29/89) ve taban MiniCPM-V-4.7-1B'yi (27/89) geride bıraktı. Ayrıca **8/100** ile ilk tur kesin referans eşleşmesinde tüm modellerin önünde yer aldı ve en düşük ağaç sorgulama bağımlılığını (50/100) gösterdi. Tarayıcı GUI yerleştirme ve karar yönlendirme için özel olarak ince ayarlanan model, 7 kesin senaryo eşleşmesi üretti (taban MiniCPM-V'nin 2'sinin üç katından fazla) ve edilgen ağaç sorgulamaya kıyasla doğrudan gezinmeyi, form girişi (`type_ax`) ve tıklamaları tercih etti.
- **LFM3-VLD-2B**, WebBrain-Compass-VLD-Tiny-v5 ile eşitlenen **ortak en yüksek gevşek eşleşme puanı 32/89 (36.0%)**'a ulaştı. Liquid AI'ın hibrit konvolüsyon/dikkat omurgası üzerine Pegasus VLD yöntemiyle ince ayarlanan model, neredeyse kusursuz anti-pattern kaçınması (tüm senaryo paketinde yalnızca 2/89) ve 0 hata sergileyerek göreve özgü karar yerleştirmenin Liquid AI'ın kompakt yönlendirme yeteneğini önemli ölçüde yükselttiğini (19/89'dan 32/89'a) gösterdi.

## Nesiller arası ilerleme: Spark, LFM, MiniCPM ve WebBrain VLD

Yeni sürümlerin WebBrain'in dondurulmuş kıyaslamasında doğrudan selefleriyle karşılaştırılması dikkat çekici mimari iyileştirmeleri ortaya koyuyor:

1. **Spark-X2.6 ve Spark-X2.5**: Spark-X2.6-4B, birinci sınıf kesin yürütmeyi (11/89) ve temiz %100 yapılandırılmış çağrı sadakatini koruyor; ağaç inceleme eğilimi azalmış ve modern Ada/Blackwell tensör çekirdeklerinde istem değerlendirme verimi iyileşmiş.
2. **Liquid AI LFM3 ve LFM2.5**: LFM3-1.7B, LFM2.5-2.6B'nin kesin puanını ikiye katlayacak şekilde artırıyor (10/89'a karşı 4/89) ve %35 daha az parametre gerektirirken llama.cpp içinde toplam neredeyse 500 tokens/sec verimle çalışıyor.
3. **WebBrain-Compass-VLD-Tiny-v5 ve taban MiniCPM-V 4.7**: İkisi de aynı kompakt 1B mimariyi ve 672MB Q4_K_M ağırlıkları paylaşırken, WebBrain'in göreve hizalı VLD ince ayarı araç hassasiyetini dramatik biçimde iyileştiriyor: kesin eşleştirme 2/89'dan 7/89'a çıkıyor ve gevşek eşleştirme 32/89'a ulaşıyor.
4. **LFM3-VLD-2B ve taban LFM3-1.7B**: WebBrain'in VLD karar eğitimini Liquid AI'ın 2B hibrit mimarisine uygulamak, gevşek araç eşleştirmeyi +14.7 yüzde puanı artırıyor (36.0%'a karşı 21.3%) ve son derece temiz bir yürütme profili korunuyor (2 anti-pattern, 0 hata). Her iki WebBrain VLD ince ayarı artık araç ailesi yönlendirmede değerlendirilen tüm kompakt modeller arasında birinciliği paylaşıyor.

## Tarihsel kompakt modellerle tam karşılaştırma

Aşağıdaki tablo, WebBrain'in Compact dondurulmuş sözleşmesinde değerlendirilen tüm modelleri kesin puana, ardından gevşek puana göre sıralanmış halde derliyor:

| Model | Parametre | İlk tur yapılandırılmış çağrılar (/100) | Kesin eylem (/89) | Gevşek araç ailesi eşleşmesi (/89) | Gevşek oran |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B reported | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (yeni Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (yeni Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (yeni Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (yeni Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (yeni Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## Donanım kurulumu ve yöntem

Çalıştırmalar, çift **NVIDIA GeForce RTX 5060 Ti** GPU (her biri 16GB VRAM) ile Ubuntu 24.04 üzerinde yerel olarak yapıldı. MiniCPM-V-4.7-1B CUDA2'de (port 18080) ve LFM3-1.7B CUDA1'de (port 18081) eşzamanlı çalıştı, ardından Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 ve LFM3-VLD-2B CUDA2 üzerinde çalıştı.

Servis altyapısı, CUDA hızlandırmalı ve Flash Attention etkin `llama.cpp` b11960 derlemesiydi; örnekleme tohumu 3407, Act sıcaklığı 0.15, Ask sıcaklığı 0.3, top-p 1, top-k 0, min-p 0 ve tekrar cezası 1. Temel ajan yönlendirmesini kıyaslamak için yerel Jinja sohbet şablonları kullanıldı ve çıkarım/düşünme devre dışı bırakıldı.

| Model | Resmî GGUF deposu | Sabitlenmiş revizyon | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Tam [karşılaştırma verilerini](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json) indirin. Ham vaka bazlı izler, günlükler ve kanıt denetimleri `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/` altında saklanıyor.
