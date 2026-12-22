---
title: >
  MiniMax M3 ve WebBrain Compass 1.0, dondurulmuş WebBrain planlayıcı kıyaslamasına giriyor
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  MiniMax M3'ü OpenRouter üzerinden, WebBrain Compass 1.0'ı api.webbrain.one üzerinden WebBrain'in dondurulmuş 100 vakalık browser ajanı ilk araç kıyaslamasında çalıştırdık, ardından Sonnet 4.6 karşılaştırma tablosunu güncelledik.
excerpt: >
  MiniMax M3, daha eski MiniMax M2.7 çalışmasının altında kalarak %75 Sonnet ilk araç uyumuna ulaştı. WebBrain Compass 1.0, çok daha düşük çalışma maliyetiyle %73 uyuma ulaştı, ancak bu test yolunda daha yüksek gecikme gösterdi.
titleTag: >
  MiniMax M3 ve WebBrain Compass 1.0 WebBrain planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  WebBrain'in dondurulmuş planlayıcı testinde MiniMax M3 ve WebBrain Compass 1.0
ogDescription: >
  İki yeni barındırılan OpenAI uyumlu çalışma WebBrain ilk araç kıyaslamasına katılıyor: OpenRouter üzerinden MiniMax M3 ve api.webbrain.one üzerinden WebBrain Compass 1.0.
twitterTitle: >
  MiniMax M3 ve WebBrain Compass 1.0 planlayıcı kıyaslaması
twitterDescription: >
  MiniMax M3: %75 Sonnet uyumu. WebBrain Compass 1.0: %73. Aynı dondurulmuş 41 araçlı WebBrain düzeneği.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  WebBrain'in dondurulmuş ilk araç kıyaslamasına iki barındırılan OpenAI uyumlu planlayıcı çalışması ekledik: OpenRouter üzerinden **minimax/minimax-m3** ve `https://api.webbrain.one/v1` üzerinden **webbrain-cloud 1.0**. Şaşırtıcı olan, MiniMax M3'ün bu düzenekte daha eski MiniMax M2.7 sonucunu geçememesi. WebBrain Compass, Sonnet uyumunda M3'ün hemen arkasında yer alıyor, yeniden çalıştırma için çok daha ucuza mal oluyor ama bu uç nokta yolunda çok daha yavaştı.
---

## Ne çalıştırdık

Her iki çalışma da aynı 100 tek turluk browser ajanı istemini ve karşılaştırılabilir planlayıcı sonuçları için kullandığımız aynı dondurulmuş taban çizgisini kullandı:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Uyumluluk çıpası, dondurulmuş 23 Mayıs 2026 Sonnet 4.6 WebBrain istemi ve 41 araç şemasıdır; sistem karması `5c4fac1387025050`. Bu barındırılan uç noktaların ikisi de OpenAI yapılandırılmış araçlarının yerel halini desteklediğinden, yayımlanan çalışmalar eski dondurulmuş araç setini yerel `tools` olarak kullandı; yerel sohbet şablonu uyumluluk denemeleri için kullanılan metin çağrısı yedek yolunu değil.

Sonuç dosyaları:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Öne çıkan sonuçlar

| Metrik | OpenRouter üzerinden MiniMax M3 | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Tamamlanan vakalar | 100/100 | 100/100 |
| Taşıma hataları | 0 | 0 |
| Ayrıştırılan araç çağrıları | 85/100 | 90/100 |
| Katı birebir ilk çağrı eşleşmesi | 17/100 | 16/100 |
| Aracı adı eşleşmesi, ideale göre | 32/100 | 35/100 |
| Sonnet eşleşmesi, tüm vakalar | 75.0% | 73.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 73.9% | 72.8% |
| Medyan gecikme | 3.1s | 8.8s |
| p95 gecikme | 8.2s | 47.1s |
| Toplam duvar süresi | eşzamanlılık 2 iken 214s | eşzamanlılık 1 iken 1,388s |
| Bildirilen çalışma maliyeti | $1.06 | $0.12 |

Temiz okuma şu: MiniMax M3 sağlam bir barındırılan planlayıcı, ama bu belirli ilk araç kıyaslaması için kayıtlı MiniMax M2.7 sonucumuzun üstüne çıkan bir iyileştirme değil. WebBrain Compass 1.0, Sonnet uyumunda biraz daha zayıf, ancak bildirilen kullanım alanlarında daha ucuz ve daha fazla ayrıştırılmış araç çağrısı üretti.

Gecikme bir çekince gerektiriyor. MiniMax M3, daha eski OpenRouter tarzı çalışmaya uygun biçimde eşzamanlılık 2 ile çalıştı. WebBrain Compass eşzamanlılık 1 ile çalışmak zorunda kaldı; eşzamanlılık 2 denemesi bu ortamda taşıma hataları üretti. Bu yüzden vaka başı medyan gecikmeyi doğrudan karşılaştırın, ama duvar süresini uç nokta yoluna özgü kabul edin.

## MiniMax M3 vs MiniMax M2.7

En çok önemsediğim karşılaştırma bu.

| Model | Ayrıştırılan çağrılar | Birebir | Ad | Sonnet tümü | Sonnet araçlı | Medyan | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 felaket düzeyinde gerilemedi. Hâlâ yerel çalışmaların çoğundan daha iyi biçimde Sonnet'i takip ediyor. Ama daha eski M2.7 sonucu, burada yayımladığımız her kalite metriğinde daha güçlü kalmaya devam ediyor: daha fazla ayrıştırılmış araç çağrısı, daha fazla birebir ilk eylem, daha yüksek araç adı uyumu ve daha iyi Sonnet uyumu. M3 ayrıca bu yeniden çalıştırma için çok daha yüksek maliyet bildirdi.

Bu, M3'ün genel olarak daha zayıf model olduğu anlamına gelmiyor. Bu, eski bir WebBrain şemasına dondurulmuş dar bir ilk araç browser ajanı yönlendirme düzenekidir. Anlamı şu ki, yalnızca model adı daha yeni diye planlayıcı tablosunda M2.7'yi sessizce M3 ile değiştirmemeliyiz.

## WebBrain Compass 1.0

WebBrain Compass 1.0, Sonnet uyumunda MiniMax M3'ün hemen altında kaldı:

| Model | Ayrıştırılan çağrılar | Birebir | Ad | Sonnet tümü | Sonnet araçlı | Medyan | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

Profil farklı. WebBrain Compass, M3'e göre daha fazla araç çağrısı ve biraz daha iyi ideal araç adı skoru üretti, ama Sonnet'in ilk araç seçimleriyle daha az sıklıkta uyum sağladı ve bu çalışmada çok daha yüksek gecikme yaşadı. Ayrıca 100 vakalık yeniden çalıştırma için çok daha düşük maliyet bildirdi.

Ürün kullanımı için bu makul bir varsayılan bulut profili: ucuz, OpenAI uyumlu, yerel araç yetenekli ve faydalı olacak kadar üst barındırılan planlayıcı seviyesine yakın. Kıyaslama sıralamasında, tüm vaka Sonnet skorunda MiniMax M3'ün altında ve Qwen 3.5 4B satırının üstünde yer alıyor.

## Güncellenmiş Sonnet 4.6 karşılaştırması

Bu tablo ilk araç referansı olarak kayıtlı Claude Sonnet 4.6 çalışmasını kullanıyor. "Tümünde eşleşme" 100 istemin tamamını sayar. "Sonnet araç kullandığında eşleşme" yalnızca Sonnet'in bir araç çağrısı ürettiği 92 istemi sayar. "Birebir" ve "Ad", Sonnet referansına değil `expected/NNN.json` dosyasına karşı yapılan daha sıkı yeniden çalıştırmadır.

| # | Model | Tümünde eşleşme | Sonnet araç kullandığında eşleşme | Araç çağırma oranı | Geçerli ad oranı | Birebir | Ad | Medyan |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

Tablonun üst kısmı kalabalıklaşıyor ama sonuç değişmedi. En iyi kayıtlı Sonnet uyumu sonucu hâlâ Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7 kümesi. MiniMax M3 bu kümenin hemen altına katılıyor. M3 yaklaşık olarak M2.7'nin iki katı boyutunda olduğundan, bu iş için bu sonucu savunmak zor: dondurulmuş planlayıcı çalışmasında daha büyük, daha pahalı ve daha zayıf olmak değerli bir takas değil.

WebBrain Compass 1.0 bir satır aşağıda oturuyor, ama burada daha faydalı ürün hikâyesi o. Ücretsiz katmanı olan iyi bir yeni katılımcı ve insanlar hazır bir yerel LLM'e sahip olmadığında çalışan bir WebBrain yolu sunuyor. Barındırılan rota çevresindeki tarayıcı tarafı optimizasyonları ayarladıkça gelişmeye de devam etmeli.

## Neyi değiştiriyor

Barındırılan planlayıcı yönlendirme için, M3 daha yeni bir istem veya farklı bir araç biçimiyle yapılacak yeniden çalıştırmada kazanana kadar tabloda MiniMax M2.7'yi MiniMax M3'ün önünde tutardım. M3 iyi, ama dondurulmuş WebBrain sonucu varsayılan model değişikliğini haklı çıkarmıyor; özellikle de yeni model yaklaşık iki kat büyüklükteyken.

WebBrain Compass için sonuç sıralamadan çok ürüne dönük. Eski yapılandırılmış araç arayüzünü temiz geçti, son çalışmada taşıma hatası olmadan 100 vakanın tümünü tamamladı ve Sonnet uyumunda barındırılan MiniMax seviyesine yakın kaldı. Gecikmenin uç nokta tarafında iş gerektirdiğini biliyoruz, ama kalite/maliyet şekli kullanılabilir durumda ve ücretsiz katman, yerel bir model kurmadan önce WebBrain'i denemek isteyen herkes için pratik bir varsayılan yapıyor.

Sıradaki adil test, 23 Mayıs'ta dondurulan değil, şu anki üretim istemi ve araç şemasıdır. Dondurulmuş çalışma "tarihsel satırlarımızla nasıl karşılaştırılır?" sorusuna cevap verir. Canlı şemalı çalışma "WebBrain bugün neye yönlendirmeli?" sorusuna cevap verir.

Tags: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
