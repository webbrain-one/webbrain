---
title: >
  13 LLM, 100 tarayıcı görevi, iki temel ölçüt: doğru aracı gerçekte hangi model seçiyor?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  13 yerel ve API LLM'ini, hem fikir birliği oylamasına hem de Claude Sonnet 4.6'ya karşı 100 gerçek tarayıcı ajanı araç çağırma görevinde kıyasladık. Kazanan, hangi soruyu sorduğunuza bağlı.
excerpt: >
  13 yerel ve API modelini, hem fikir birliği oylamasına hem de Claude Sonnet 4.6'ya karşı 100 gerçek tarayıcı ajanı araç çağırma görevinde kıyasladık. Fikir birliği kazananı (Qwen 3.6-35B-A3B, 94%) ile Sonnet eşleşmesi kazananı (Qwen 3.6-27B, 77%) aynı değil — ve bu fark, araç çağırma söz konusu olduğunda “doğru”nun ne anlama geldiği hakkında işe yarar bir şey söylüyor.
titleTag: >
  13 LLM, 100 tarayıcı görevi, iki temel ölçüt: doğru aracı gerçekte hangi model seçiyor? - WebBrain Blogu
ogTitle: >
  13 LLM, 100 tarayıcı görevi: Doğru aracı hangi model seçiyor?
ogDescription: >
  13 modeli gerçek tarayıcı ajanı görevlerinde fikir birliği oylaması ve Claude Sonnet 4.6'ya karşı kıyaslama. Fikir birliği kazananı, Sonnet eşleşmesi kazananı değil.
twitterTitle: >
  13 LLM, 100 tarayıcı görevi: Doğru aracı hangi model seçiyor?
twitterDescription: >
  Fikir birliği kazananı ≠ Sonnet eşleşmesi kazananı. Tam veriler ve etkileşimli gezgin dahil.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Önceki blog yazılarımız görü (vision) üzerineydi — hangi model bir ekran görüntüsünü en iyi okuyor. Bu yazı bir tarayıcı ajanının diğer yarısı hakkında: **araç kullanımı ve akıl yürütme**. 13 modeli 100 gerçek WebBrain isteminden geçirdik ve iki şekilde puanladık: çoğunluk oylaması fikir birliğine ve Claude Sonnet 4.6'ya karşı. Fikir birliği kazananı, Sonnet eşleşmesi kazananı değil — ve bu fark, araç çağırma söz konusu olduğunda “doğru”nun ne anlama geldiği hakkında işe yarar bir şey söylüyor.
---

## Kurulum

WebBrain tarayıcı otomasyonunu araç çağrıları üzerinden yönlendirir — `click`, `type`, `scroll`, `navigate` ve benzeri. Planlayıcı LLM bir sayfa açıklaması ve bir kullanıcı istemi görür, ardından bir araç ve onun argümanlarını seçer. Gerçek oturumlardan 100 temsilci istem topladık ve bunları 13 modelden geçirdik; çoğu llama.cpp ve vLLM ile yerel donanımda self-hosted, ayrıca bir API modeli (OpenRouter üzerinden MiniMax M2.7).

Her model aynı sistem istemini, aynı sayfa bağlamını ve aynı kullanıcı talimatını aldı. İlk araç seçimini, gecikmeyi, token sayılarını ve maliyeti kaydettik.

## Puanlamanın iki yolu

Bu 100 istem için elle etiketlenmiş bir ground truth yok. Bunun yerine iki referans sinyali kullandık:

- **Fikir birliği oylaması** — her istem için, 13 modelin çoğunluğunun seçtiği aracı alın. Sonra her modeli çoğunlukla ne sıklıkta hemfikir olduğuna göre puanlayın.
- **Sonnet 4.6 eşleşmesi** — güçlü bir referans olarak Claude Sonnet 4.6'yı (API üzerinden) kullanın. Her modeli, seçimi Sonnet'in seçimiyle ne sıklıkta eşleştiğine göre puanlayın.

İkisi de kusursuz değil. Fikir birliği doğruluğu değil popülerliği ödüllendirir — çoğu model aynı hatayı yaparsa fikir birliği yanlıştır. Sonnet güçlü bir model ama yanılmaz değil, ve eşit derecede geçerli alternatiflerden farklı stilistik tercihleri olabilir. İki temel ölçütü birden kullanmak, *sağlam* (kalabalıkla hemfikir) modelleri, *güçlü bir referansla hizalı* (Sonnet'in yargısını izleyen) modellere karşı görünür kılar.

## Sonuçlar: fikir birliği sıralaması

| # | Model | Hemfikirlik | Araç çağırma oranı | Geçerli araç oranı |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**İki Qwen 3.6 modeli de burada mükemmel.** 35B-A3B MoE, 94% ile fikir birliğine hükmediyor ve yoğun (dense) 27B, 87% ile hemen arkasında. MoE mimarisi dağıtım açısından önemli: toplam 35B ama yalnızca 3B aktif, böylece mütevazı donanımda çalışırken çok daha büyük bir parametre havuzundan yararlanıyor. Intel'in Gemma 4 int4 nicemlemesi de üst seviyede yer alıyor. Bunun altında modeller çoğunlukla 78–86% aralığında kümeleniyor. 4B altı modeller (0.8B ve 2B) çöküyor — hâlâ yüksek oranlarda araç *çağırıyorlar*, ama neredeyse yarı yarıya yanlış aracı seçiyorlar.

## Sonuçlar: Sonnet 4.6 eşleşmesi

| # | Model | Eşleşme (tümü) | Eşleşme (yalnızca araç) | Araç çağırma oranı |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referans</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Burada sıralama yeniden şekilleniyor. **Qwen 3.6-27B** (MoE değil, yoğun model) 77% eşleşme ile birinciliği alıyor ve MiniMax ile eşit — bu da bir uç (frontier) referansa karşı ölçüldüğünde iki Qwen modelinin daha doğrusunun 27B yaptığı anlamına geliyor. Fikir birliği şampiyonu Qwen 3.6-35B-A3B ise 70% ile 6. sıraya düşüyor.

## İlginç fark

Aynı model fikir birliğinde 1., Sonnet eşleşmesinde 6. olabilir. Ne oluyor?

Qwen 3.6-35B-A3B, diğer modellerin en çok hemfikir olduğu model — fikir birliğinin çıpası. Ama Sonnet 4.6 çoğu zaman 35B MoE'nin izlemediği *farklı* seçimler yapıyor. Yoğun 27B, Sonnet'i daha yakından izliyor; bunun nedeni muhtemelen Sonnet'in de yoğun bir model olması ve ikisinin belirsiz durumlarda benzer akıl yürütme kalıpları paylaşması.

<div class="callout">
<strong>Bunun pratikte anlamı:</strong> kendi barındırdığınız bir tarayıcı ajanı geliştiriyorsanız ve en güvenli, en öngörülebilir seçimleri yapan modeli istiyorsanız, Qwen 3.6-35B-A3B en iyi tercihiniz — herkesin hemfikir olduğu model o. Yargısı bir uç API modeline en çok benzeyen modeli istiyorsanız, yoğun Qwen 3.6-27B Sonnet'in akıl yürütmesine daha yakın. İkisi de geçerli stratejiler. Fikir birliği güvenliğine mi yoksa uç modelle hizalanmaya mı değer verdiğinize göre seçin.
</div>

## Diğer bulgular

### 4B altı Qwen modelleri araç çağırmaya hazır değil

Qwen 3.5-0.8B ve 3.5-2B, 82% üzerinde araç çağırma oranlarını koruyor — araç çağırmaya *çalışıyorlar*. Ama zamanın 43–53%'ünde yanlış olanı seçiyorlar. Yüksek araç çağırma oranıyla düşük doğruluk, hiç çağırmamaktan daha kötü, çünkü ajan yanlış eylemden emin bir şekilde hareket ediyor.

### Gemma 4 yıldırım hızında

Gemma 4 modelleri gecikmenin açık ara kazananı. llama.cpp üzerinde medyan yanıt süreleri 450–630 ms civarında — tüm testteki en hızlısı. Qwen modelleri belirgin şekilde daha yavaş; ~10.3 saniye ile yoğun 27B açık ara en yavaş. Qwen modellerine hiçbir çıkarım optimizasyonu (spekülatif kod çözme, sürekli batchleme, nicemleme ayarı) uygulamadık, dolayısıyla bu farkı kapatmak için alan var. Ama kutudan çıktığı haliyle, saniyenin altında araç yönlendirmesi gerekiyorsa cevap Gemma 4.

### MiniMax M2.7: güçlü ama ödünleşimlerle

MiniMax M2.7, Sonnet eşleşmesinde 77% ile birinciliği paylaşıyor ve fikir birliğinde iyi puan alıyor. Gerçekten iyi bir araç çağırma modeli. Ama görü (vision) yeteneği yok ve parametre açısından çok daha büyük bir model — onu tüketici donanımında kendi barındıramazsınız. Hem araç yönlendirmesine *hem* ekran görüntüsü anlamaya ihtiyaç duyan bir tarayıcı ajanı için MiniMax bu rollerden yalnızca birini doldurabilir. OpenRouter üzerinden 100 istemlik tam çalıştırma $0.16 tuttu; bu bir API için ucuz ama $0 maliyetli self-hosted modellerden sonsuz kat fazla.

### Nemotron Omni 30B sağlam

NVIDIA'nın Nemotron Omni 30B-A3B modeli burada hiçbir sıralamanın tepesine çıkmıyor, ama 53% fikir birliği ve 66% Sonnet eşleşmesiyle güvenilir bir orta segment tercihi. Daha düşük araç çağırma oranı (76%), yönlendirmede daha temkinli davrandığı anlamına geliyor — yanlış tahmin etmek yerine bazen araç seçmekten vazgeçiyor. Yanlış pozitiflerin pahalıya mal olduğu kullanım senaryolarında bu ihtiyatın değeri var.

### Qwen 3.5-4B: benchmarktaki en büyük sürpriz

Bu, bizi gerçekten şaşırtan sonuç. Yalnızca 4B parametreyle Qwen 3.5-4B, 86% fikir birliği uyumu ve 73% Sonnet eşleşmesi yakalıyor — kendisinin 7 katı büyüklüğündeki modellerle boy ölçüşüyor. Her iki ölçütte de 9B Qwen'i geride bırakıyor. Fikir birliğinde tüm Gemma 4 varyantlarını geçiyor. Sonnet eşleşmesinde MiniMax'i bile kıl payı solluyor. Kullandığı VRAM miktarı (≤8 GB) göz önüne alındığında, araç çağırma kalitesi dikkat çekici. Kısıtlı donanımda bir tarayıcı ajanı geliştiriyorsanız, bu minik model ciddi şekilde değerlendirilmeyi hak ediyor.

### 2B altı: küçüklerin en iyisi Gemma 4-E2B

En küçük sıklet sınıfında (2B parametrenin altında) Gemma 4-E2B, hem Qwen 3.5-0.8B hem de 3.5-2B'yi açıkça geçiyor. İki Qwen 2B altı modelinin yalnızca 43–49% yapabildiği yerde 82% fikir birliği uyumuna ulaşıyor. E2B ayrıca tüm benchmarktaki en hızlı gecikmeye sahip. Gözetimsiz güvenecek kadar doğru değil, ama son derece sınırlı donanımda ön filtreleme veya spekülatif yönlendirme için minik bir modele ihtiyacınız varsa, değerlendirilmeye değer tek 2B altı seçenek Gemma 4-E2B.

## Ham verileri keşfedin

Tüm benchmark verileri açık. Depo hem hesap tablosu dosyaları hem de görev bazındaki farklara inmenizi sağlayan etkileşimli bir HTML gezgini içeriyor:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Dahil dosyalar:

- `llm_browser_agent_vs_consensus.xlsx` — görev bazlı dökümlerle tam fikir birliği benchmarku
- `llm_browser_agent_vs_sonnet.xlsx` — görev bazlı dökümlerle Sonnet 4.6 karşılaştırması
- `llm_browser_agent_vs_sonnet_simple.html` — etkileşimli sıralama ve görev bazlı matris (tarayıcıda yerel olarak açın)

## Bunu ne yapıyoruz

WebBrain, kendi barındırdığı dağıtımlarda varsayılan planlayıcı olarak zaten Qwen 3.6-35B-A3B kullanıyor. Bu benchmark, fikir birliği açısından güvenli yönlendirme için bu tercihi doğruluyor. Ayrıca hibrit bir yaklaşım deniyoruz: net istemlerde hızlı yönlendirme için MoE'yi kullanmak, hızdan çok uç model yargısının önemli olduğu belirsiz durumlarda ise yoğun 27B'ye (veya Sonnet'e API çağrısına) geri dönmek.

Görev bazlı veriler, tüm yerel modellerin Sonnet'ten saptığı belirli istem kategorilerini de ortaya çıkardı — bunlar, araç çağırma hattında geliştirilmiş sistem istemleri veya few-shot örnekler için adaylar.

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent
