---
title: >
  Compact araç yönlendirme karşılaştırması: 2B'den 35B'ye 10 model
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Compass Tiny'yi Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige ve LFM2.5 taban modeliyle karşılaştıran güncellenmiş WebBrain Compact benchmark tablosu.
excerpt: >
  Altı yeni yerel çalıştırma Compact karşılaştırmasını genişletiyor. Qwen3.8-27B katı birebir eylem doğruluğunda önde giderken, daha gevşek yalnız-ad içeren bir metrik farklı bir sıralama üretiyor.
titleTag: >
  Compact araç yönlendirme karşılaştırması: 2B'den 35B'ye 10 model - WebBrain Blogu
ogTitle: >
  Compact araç yönlendirme: 10 model karşılaştırıldı
ogDescription: >
  Compass Tiny, Gemma 4, Qwen, Nanbeige ve LFM2.5 için en güncel WebBrain Compact yönlendirme sonuçları.
twitterTitle: >
  Compact araç yönlendirme: güncellenen WebBrain tablosu
twitterDescription: >
  2B'den 35B'ye on model, aynı Compact tarayıcı-aracı setinde ölçüldü.
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compact yönlendirme benchmark'ına altı yerel model ekledik.** Güncellenen tablo artık 2B'den 35B'ye 10 modeli kapsıyor. Qwen3.8-27B katı birebir eylem doğruluğunda ve ilk tur yapılandırılmış çağrı kapsamında önde gidiyor. Ayrı, daha gevşek bir araç-ailesi ölçümü farklı bir sıralama üretiyor, ancak uçtan uca senaryo başarısı olarak okunmamalı.
------

## Güncellenen sonuçlar

Set, 100 ilk tur istemi ve 100 durumlu senaryo içeriyor. On bir senaryo bilinçli olarak Compact modunun dışında bırakılıyor ve 89 puanlanan senaryo kalıyor. **Katı birebir eylem**, hem başvuru aracının adının hem de argümanlarının eşleşmesini gerektirir. **Gevşek araç-ailesi eşleşmesi** yalnız-ad eşleşmelerine ve beklenen araç ailesine eşlenen terminal düz metnine de puan verir; bu tanısal bir ölçümdür, görev başarısı skoru değil.

| Model | Parametreler | İlk tur yapılandırılmış çağrılar | **Katı birebir eylem (/89)** | Gevşek araç-ailesi eşleşmesi (/89) | Gevşek eşleşme oranı |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B bildirilen | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## Öne çıkanlar

- Qwen3.8-27B, en güçlü katı birebir eylem sonucuna ve ilk tur yapılandırılmış çağrı oranının en yükseğine sahip.
- Gemma 4 E2B yalnızca gevşek ölçümde zirvede: 45 puanlanan sonucunun 8'i birebir, 37'si ise yalnız-ad veya eşdeğer düz metin puanı. Qwen3.8 17 birebir sonuç ve 22 ek gevşek eşleşme kaydediyor.
- Yalnızca model boyutu hikâye değil, ama gevşek sıralama da değil. Katı ve gevşek sütunlar farklı davranışları ölçer ve birlikte okunmalıdır.

## Notlar

Altı yeni satır — Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B ve Qwen3.5-2B — LM Studio üzerinden 4-bit modeller olarak yerel çalıştırıldı. Eşzamanlılık birden dörde kadar değişti, dolayısıyla bu bir kalite tablosudur, hız karşılaştırması değil. Gösterilen E4B satırı onun ikinci concurrency-2 çalıştırmasıdır; ilki 13 birebir ve 42 gevşek eşleşme üreterek çalıştırmalar arası mütevazı değişkenliği gösteriyor.

Çalıştırıcı, tarayıcı eylemini gerçekleştirmeden modelin bir sonraki yanıtını kaydeder. Bunlar yönlendirme sonuçlarıdır, uçtan uca görev tamamlama oranları değil. Sonnet tarafından yazılan başvuru eylemi bir oracle değil, regresyon hedefidir: temkinli bir model eylemden önce inceleme yapabilir. Eşleştirilmiş E2B/Qwen3.8 karşılaştırmasında, yalnızca E2B'ye puanlanan 19 senaryonun tamamı gevşek `ideal_name` sonuçlarıydı, eylem-ve-argüman birebir eşleşmesi değildi.

Etiketler: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
