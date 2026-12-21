---
title: >
  WebBrain Compass Tiny'yi tanıtıyoruz: WebBrain için edge boyutunda Compact araç yönlendirme
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1, WebBrain'ın Compact araç döngüsü için inşa edilmiş 2.6B'lık bir modelin özel ön izlemesidir. İlk yönlendirme test setimizde, araç adı uygunluğu açısından Qwen3.6-35B-A3B ile eşleşiyor ve kendisinin eğitildiği yerel LFM2.5 temel modeli sekiz yönlendirme sonucuyla geride bırakıyor; hem de uç noktada dağıtım için tasarlanmış bir boyutta.
excerpt: >
  2.6B'lık bir model genel muhakemede 35B'lık bir modelin yerini almaz. Ancak WebBrain'in dar, üretime göre şekillendirilmiş Compact yönlendirme döngüsünün içinde Compass Tiny v1, Qwen3.6-35B-A3B ile aynı araç adı uygunluğunu yakalıyor ve eşleşen yerel temel modelini sekiz yönlendirme sonucuyla geçiyor.
titleTag: >
  WebBrain Compass Tiny v1'i tanıtıyoruz - WebBrain Blogu
ogTitle: >
  WebBrain Compass Tiny v1: uçta Compact tarayıcı aracı yönlendirme
ogDescription: >
  WebBrain'ın 2.6B Compact model ön izlemesine, araç yönlendirme kıyaslamasına ve açık ağırlık yayınının gerektireceklerine ilk bakış.
twitterTitle: >
  WebBrain Compass Tiny v1: edge boyutunda bir Compact model
twitterDescription: >
  Compass Tiny v1, WebBrain Compact araç adı yönlendirmesinde 35B'lık bir Qwen modeliyle eşleşiyor. Daha fazla test ve v1.1/v2 çalışmaları yolda.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compass Tiny v1, Compact tarayıcı aracı döngüsü için inşa ettiğimiz ilk edge boyutundaki modelimizdir.** 2.6B parametrenin genel muhakemede 35B'lık bir modelle eşleştiğini iddia etmiyoruz. Bu ilk test setinin gösterdiği daha dar bir şey: odaklanmış, temellendirilmiş bir yönlendirme politikası küçük bir modeli gerçek bir tarayıcı ajanının içinde faydalı kılabilir. Compass, beklenen araç adını seçiminde Qwen3.6-35B-A3B ile eşleşiyor ve eğitildiği LFM2.5-2.6B temel modeli sekiz yönlendirme sonucuyla geçiyor. Qwen3.8-27B, maliyeti ve ayak izinin uygun olduğu her yerde hâlâ kalite lideri.
---

## Kısa hali

Compass Tiny v1 bugün özel bir ön izleme. Yayın, kaynaklık ve paketleme ile ilgili kalan kontroller tamamlandığında indirilip yerel olarak çalıştırılabilmesi için bir açık ağırlık yayını hazırlıyoruz. Bu çalışma bitene kadar herkese açık bir indirme değildir ve bu yazı bir yayın duyurusu değildir.

Model, WebBrain'de üç Compact davranış için ayarlanmıştır:

1. Gerekli sonraki adım buysa yanıt vermek ya da netleştirici bir soru sormak.
2. Sayfa bağlamı desteklediğinde temellendirilmiş bir Compact araç çağrısı üretmek.
3. Doğrudan yürütme haklı gösterilemeyecekken çekimser kalmak ya da tırmandırmak.

Bu, "evrensel olarak daha akıllı bir model ol"dan daha dardır ve asıl nokta bu darlıktır. Bir tarayıcı ajanı, bir sonraki eylemini kısıtlı bir araç kümesinden seçmek zorundadır.

## Ne ölçtük

Mevcut Compact Chrome test setini çalıştırdık: 100 ilk eylem vakası ve 100 durumlu senaryo. Senaryoların on biri kasıtlı olarak Compact'in kapsamı dışında, bu yüzden senaryo kalitesi paydasından çıkarılmışlardır. Geriye 89 puanlanan senaryo kalıyor.

Tablo iki farklı sinyali raporluyor. Birebir referans eylem, aracın ve argümanların kanonik sonraki eylemle eşleştiği anlamına gelir. Beklenen araç adı ise argümanlar farklı olsa bile modelin doğru araca yönelmesini ödüllendirir; bu, tamamlanmış bir tarayıcı görevini değil yönlendirmeyi ölçer.

Kanonik sonraki eylem Sonnet tarafından yazılmıştır. Her makul canlı tarayıcı stratejisi için bir kâhin değil, bir regresyon referansı olarak iş görür: dikkatli bir model, bir şeye doğrudan tıklamadan önce onu inceleyebilir. Birebir referans sütununu okurken bunu aklınızda tutun.

| Model | Parametre | İlk tur yapılandırılmış çağrılar | Birebir referans eylem (89 üzerinden) | Beklenen araç adı (89 üzerinden) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B temel (yerel) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Yani Compass, katı referansta 35B'lık modeli geçmiyor. Bu Compact test setinde araç adı yönlendirmesinde onunla eşleşiyor. Ayrıca beklenen araç adı sonuçlarında 9B'lık Qwen'in 30, yerel LFM temel modelinin sekiz üzerinde yer alıyor. Boyut, VRAM, gecikme ve kontrol edilebilirliğin ham genel yetenek kadar önemli olduğu, ürünün ucuna yakın çalışması amaçlanan bir model için bu iyi bir başlangıç konumu.

## Kontrollü temel model karşılaştırması

Temel model satırı en çok önemsediğimiz karşılaştırma. Compass için kullandığımız aynı vLLM sürümü, LFM2 ayrıştırıcısı, tokenizer, BF16 hassasiyeti, 32K bağlam penceresi, Compact istemi, araçlar ve kıyaslama düzeneği üzerinden sabitlenmiş `LiquidAI/LFM2.5-2.6B` temel sürümünü yerel olarak servis ettik.

Temel model 80 ilk tur yapılandırılmış çağrı, dört birebir referans senaryo eylemi ve 34 beklenen araç adı sonucu üretti. Compass 81, dört ve 42 üretti. Kasıtlı olarak dar tutulmuş bu ölçümde ince ayar, birebir referans sayısını olduğu yerde bırakıyor ve sekiz beklenen Compact yönlendirme sonucu ekliyor.

Bu sınırlı bir sonuç ve biz de öyle raporlamayı tercih ederiz. Compass, temel modelinin üzerinde geniş bir genel zekâ sıçraması yapmıyor. WebBrain'e özgü eğitim, sonraki eylem yönlendirme politikasını istediğimiz yöne taşıdı ve modeli hiç büyütmedi.

## Büyük modellerin hâlâ kazandığı yerler

Qwen3.8-27B, bütçesi ve dağıtım ayak izi kabul edilebilirse bu karşılaştırmanın en iyi modeli. En yüksek birebir referans puanına sahip, neredeyse her seferinde ilk tur araç çağrısı üretiyor ve bu çalışmada senaryoları hızla tamamladı.

Compass bu sınıfın yerine geçen bir model olarak konumlanmıyor. İddia daha küçük: 2.6B'lık bir uzman, iyi çerçevelenmiş bir WebBrain Compact kararını zaten ele alabiliyor; böylece düşük riskli her tarayıcı adımı çok daha büyük bir planlayıcıdan geçmek zorunda kalmıyor.

Qwen3.6-35B-A3B de önemli bir referans noktası ve Compass ile beklenen araç adındaki eşitliği, eşit genel zekâ olarak fazla yorumlanmamalı. Bu, görev uzmanlığının bir kanıtı. Geniş muhakeme, kodlama, bilgi, çok dillilik ya da uzun vadeli tarayıcı güvenilirliği hakkında hiçbir şey söylemiyor.

## Sırada ne var

Değerlendirme daha yeni başlıyor. Daha fazla tarayıcı yüzeyi, daha uzun yörüngeler, araç sonucu kurtarma, kalibre edilmiş tırmandırma davranışı ve daha geniş çok dilli vakalar ekliyoruz.

Çalışma yol haritasında Compass v1.1 ve nihayetinde v2 var; daha fazla veri, daha hedefli değerlendirmeler ve daha net yayın artefaktlarıyla. Bu çalışma meyvesini verirse, bu özel ön izleme; her eylemi büyük bir bulut modelinden geçirmek istemeyen, WebBrain'e özgü Compact davranışı isteyen ekipler için bir açık ağırlık seçeneğine dönüşecek.

## Yinelenebilirlik notları

Tablodaki her model, aynı Compact Chrome düzeneğine ve aynı yapılandırılmış araç şemalarına karşı çalıştı. Çalıştırıcı sonraki yanıtı yakalar ve tarayıcı eylemini yürütmez, bu yüzden bu rakamlar uçtan uca başarı oranları değil yönlendirme metrikleridir. Sağlayıcı yönlendirmeleri, örnekleme davranışı ve model sürümleri zaman içinde değişir; bu yüzden bunu kalıcı bir sıralama tablosu değil, tarihli bir kıyaslama anlık görüntüsü olarak okuyun.

Etiketler: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
