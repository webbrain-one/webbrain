---
title: >
  Gemma 4 31B QAT sessizce test ettiğimiz en iyi yerel Gemma planlayıcısı oluyor
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  google/gemma-4-31B-it-qat-w4a16-ct modelini vLLM üzerinden WebBrain'in dondurulmuş ilk-araç-çağrısı tarayıcı ajanı harness'ında test ettik. Eski Gemma 4 31B int4 çalışmasının üzerine çıkıyor ve çok daha hızlı çalışırken katı ilk-eylem kalitesinde Qwen 3.6 27B'yi kıl payı geçiyor.
excerpt: >
  Gemma 4 31B QAT yeni bir nesil gibi markalanmadı, ama WebBrain'in yerel planlayıcı bancında anlamlı bir yükseltme gibi davranıyor: 95/100 ayrıştırılmış çağrı, 19% birebir eşleşme, 37% araç adı eşleşmesi ve 0.55s medyan gecikme.
titleTag: >
  Gemma 4 31B QAT WebBrain planlayıcı benchmarkı - WebBrain Blogu
ogTitle: >
  Gemma 4 31B QAT test ettiğimiz en iyi yerel Gemma planlayıcısı oluyor
ogDescription: >
  QAT w4a16 Gemma 4 31B çalışması, eski Gemma 31B int4 sonucunun üzerine çıkıyor ve katı ilk-eylem kalitesinde Qwen 3.6 27B'yi kıl payı yeniyor.
twitterTitle: >
  Gemma 4 31B QAT WebBrain planlayıcı benchmarkı
twitterDescription: >
  QAT, Gemma 4 31B'yi daha güçlü ve daha hızlı bir yerel tarayıcı ajanı planlayıcısına dönüştürüyor.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  **google/gemma-4-31B-it-qat-w4a16-ct** modelini, yerel planlayıcı karşılaştırmalarında kullandığımız aynı dondurulmuş WebBrain ilk-araç-çağrısı harness'ında çalıştırdık. Sonuç markada küçük, pratikte büyük: QAT derlemesi eski Gemma 4 31B int4 sonucunun üzerine çıkıyor, katı ilk-eylem kalitesinde Qwen 3.6 27B'yi kıl payı geçiyor ve bunu saniyenin altındaki medyan gecikmeyle yapıyor.
---

## Ne çalıştırdık

Uç nokta, şunları sunan yerel bir vLLM sunucusuydu:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

En son yerel model yazısındaki aynı dondurulmuş eski planlayıcı harness'ını kullandık:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Bu şu anlama geliyor: 100 tek turluk tarayıcı ajanı istemi, 23 Mayıs Claude Sonnet 4.6 WebBrain sistem istemi ve 41 araçlık şema, eski metin-çağrısı uyumluluğu, OpenAI'nin yerel `tools` alanı yok ve aynı anda tek aktif istek.

Sonuç dosyaları şurada:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## Sonuç

| Metrik | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Tamamlanan vakalar | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılan çağrılar | 95/100 |
| Birebir ilk çağrı eşleşmesi | 19/100 |
| Araç adı eşleşmesi | 37/100 |
| Ortalama gecikme | 0.67s |
| Medyan gecikme | 0.55s |
| p95 gecikme | 1.07s |
| En yavaş vaka | 5.01s |
| Gözlemlenen GPU belleği | RTX 5090 üzerinde ~30.1 GB kullanım |

Bu, şimdiye kadar kaydettiğimiz en iyi Gemma ailesi yerel planlayıcı sonucu.

Eski Gemma 4 31B int4 AutoRound çalışması zaten kullanışlıydı, ama QAT derlemesi burada önem taşıyan her ilk-eylem metriğini iyileştiriyor:

| Model | Ayrıştırılan çağrılar | Birebir | Ad | Medyan | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

İyileştirme yalnızca bir biçim temizliği değil. QAT modeli araçsız yanıtları 12'den 5'e indirdi, birebir ilk çağrı eşleşmelerini 5 puan artırdı ve aşırı temkinli `get_accessibility_tree` alışkanlığını 45 çağrıdan 41'e hafifçe düşürdü. Hâlâ sayfaları sık inceliyor, ama kullanılabilir bir ilk hamle yapmadan önce tıkanma olasılığı daha düşük.

## Qwen 3.6 27B karşılaştırması

Bu çalışmayı Gemma ailesinin ötesinde ilginç kılan kısım bu.

| Model | Ayrıştırılan çağrılar | Birebir | Ad | Medyan gecikme |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Evet: bu katı ilk-eylem tekrarında Gemma 4 31B QAT kalitede Qwen 3.6 27B'yi kıl payı yeniyor. Ezici bir fark değil. +3 ayrıştırılan çağrı, +1 birebir puan ve eşit araç adı skoru. Ama gecikme farkı hiç de dar değil: 0.55s medyan karşılığında 10.2s.

Bu ona, alışıldık "daha büyük yerel model daha zeki ama daha yavaştır" ödunlaşımından çok farklı bir profil veriyor. Burada, bu vLLM kurulumunda QAT Gemma çalışması hem biraz daha iyi hem de dramatik biçimde daha hızlı.

Adlandırma da ferahlatıcı derecede düz. Bu, sıradan bir checkpoint yenilemesi olarak yayımlansaydı insanların "Gemma 4.1 31B" diyebileceği türden bir iyileştirme gibi hissettiriyor. Google bunun yerine mekanizmayı adlandırdı: QAT. Muhtemelen daha dürüst olan da bu. Model yeni bir nesil olduğunu iddia etmiyor; kuantalama farkındalıklı, sunuma yönelik bir varyant olup gerçek bir planlayıcı yükseltmesi gibi davranıyor.

Qwen 3.5'ten Qwen 3.6'ya sıçramayla kurulan benzetme faydalı, ama bir çekinceyle: bu WebBrain sonuç kümesinde kayıtlı bir Qwen 3.5 27B çalışmamız yok. Dolayısıyla bu ölçülmüş bir Qwen tarzı önce/sonra değil. Bu davranışsal bir benzetme: aynı temel aile, konuşlandırılan varyantın pratik kalite-hız sınırını değiştirmesi sayesinde ajan yönlendirmesi için birden daha kullanışlı hissettiriyor.

## Referans olarak Sonnet 4.6

Katı ideal-ilk-çağrı tekrarı faydalı, ama eski WebBrain benchmarkı farklı bir referans kullanıyordu: Claude Sonnet 4.6'yı doğruluk kabul et ve her modelin ne sıklıkla aynı ilk aracı seçtiğini sor.

İşte daha yeni çalışmalarla güncellenmiş o görünüm. Orijinal Mayıs satırları yayımlanmış Sonnet dışa aktarımından geliyor. Yeni satırlar o dışa aktarımdaki aynı 100 Sonnet araç adı seçimine karşı puanlandı, yani bu tablo ilk araç hizalanmasıyla ilgili, argüman eşitliğiyle değil.

| # | Model | Tümünde eşleşme | Sonnet araç çağırdığında eşleşme | Araç çağırma oranı | Geçerli ad oranı | Medyan |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

Bu, QAT sonucunun en güçlü hali. Sonnet referans tablosunda Gemma 4 31B QAT, önceki benchmarkın en iyi tüm-vaka skoruna ortak oluyor ve Sonnet'in gerçekten bir araç çağırdığı 92 istemde beraberliği bozuyor. Bu yalnızca küçük bir kalite üstünlüğü, ama devasa bir gecikme farkıyla geliyor: QAT için 0.55s medyan, Qwen 3.6 27B için 10.2s.

Yeni küçük ve uzman çalışmalar da bu mercekte daha anlamlı hale geliyor. DiffusionGemma hız hikâyesi olarak kalıyor, üst sıralarda bir Sonnet hizalanması hikâyesi değil. Gemma 4 12B Coder ve North yüksek ayrıştırılabilirliğe sahip ama ilk araç seçiminde Sonnet'e daha az benziyor. VibeThinker listenin dibinde kalıyor; bu da kendi model kartındaki araç çağırma ve otonom ajan uyarısıyla örtüşüyor. Molmo2 8B bu harness'ta fiilen metin tabanlı bir araç-çağırma planlayıcısı değil.

## Görü yoklaması

Görü yoklaması da geçti.

Google parola doğrulama ekran görüntüsüne karşı Gemma 4 31B QAT şunları doğru tanımladı:

- Google hesabı parola doğrulama sayfası,
- görünen hesap metni,
- parola alanı ve boş değeri,
- "Show password" onay kutusu,
- "Enter a password" hata durumu.

Zamanlama da iyiydi:

| Görü yoklaması metriği | Değer |
| --- | ---: |
| TTFT | 1.31s |
| Toplam süre | 3.50s |
| İstem tokenları | 595 |
| Tamamlama tokenları | 152 |

Küçük bir eksik: model, bir kimlik doğrulama isteminin devam etmek için bariz bir engel olmasına rağmen "Blockers: None" yazdı. WebBrain için bu, sonraki bir istem ayarının genellikle sıkılaştırabileceği türden bir ayrıntı. Önemli olan, uç noktanın görüntü girdisini kabul etmesi ve planlayıcı tarafından kullanılabilir yapılandırılmış bir açıklama üretmesi.

## Bu neyi değiştiriyor

Güncel WebBrain yerel planlayıcı tablosu için Gemma 4 31B QAT artık eski Gemma 31B int4 çalışmasının ve katı ilk-eylem kalitesinde Qwen 3.6 27B'nin hemen üzerinde yer alıyor.

Geniş skor tablosunda hâlâ daha güçlü eylem yönlendiriciler var. MiniMax M2.7, Sonnet 4.6 ve Qwen 3.6 35B-A3B, kayıtlı çalışmalarda birebir veya yalnızca ad eşleştirmede onu yenmeye devam ediyor. Ama Gemma 4 31B QAT, bir yerel Gemma'da gördüğümüz en iyi dengeye sahip: yüksek ayrıştırılabilirlik, rekabetçi ilk-eylem seçimi, çalışan görü ve tarayıcı döngüsünü etkileşimde tutan gecikme.

Net çıkarım: bu yalnızca daha küçük bir dosya ya da daha hızlı bir sunum hilesi değil. Bu harness'ta QAT, Gemma 4 31B'yi daha iyi bir tarayıcı ajanı planlayıcısı yaptı.
