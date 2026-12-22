---
title: >
  Gemma 4 12B QAT WebBrain için yeterince hızlı, ancak Qwen 3.5 9B hâlâ biraz daha iyi yönlendiriyor
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  google/gemma-4-12B-it-qat-w4a16-ct modelini vLLM üzerinden, eşzamanlılık 8'de WebBrain'in dondurulmuş ilk araç çağrısı tarayıcı ajanı harness'ında test ettik, ardından önceki yerel model yazılarında kullanılan aynı görüş probe'unu çalıştırdık.
excerpt: >
  Gemma 4 12B QAT çok hızlı bir yerel WebBrain planlayıcısı olarak öne çıkıyor: 92/100 ayrıştırılmış çağrı, %14 birebir eşleşme, %33 araç adı eşleşmesi, istek başına 0.43s medyan ve çalışan ama kusursuz olmayan bir görüş probe'u.
titleTag: >
  Gemma 4 12B QAT WebBrain planlayıcı benchmark - WebBrain Blogu
ogTitle: >
  Gemma 4 12B QAT hızlı bir yerel WebBrain planlayıcısı
ogDescription: >
  12B QAT Gemma çalışması eski Gemma 4 12B Coder Fable5 Composer 2.5 sonucunu geride bırakıyor, ancak Qwen 3.5 9B yönlendirme kalitesinde hâlâ küçük bir avantaja sahip.
twitterTitle: >
  Gemma 4 12B QAT WebBrain planlayıcı benchmark
twitterDescription: >
  vLLM üzerinde Gemma 4 12B QAT için 92 ayrıştırılmış çağrı, 14 birebir ilk eylem, 0.43s medyan ve karışık bir görüş probe'u.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  **google/gemma-4-12B-it-qat-w4a16-ct** modelini, 8000 portunda çalışan yerel vLLM sunucusunda WebBrain'in dondurulmuş ilk araç çağrısı planlayıcı harness'ında çalıştırdık. Sonuç kullanışlı bir orta kademe: eski Gemma 4 12B Coder Fable5 Composer 2.5 çalışmasından çok daha hızlı ve yönlendirmede daha güçlü, ama katı ilk eylem kalitesinde Qwen 3.5 9B'nin hâlâ bir adım gerisinde.
---

## Ne çalıştırdık

Canlı vLLM sunucusu şunu bildirdi:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Planlayıcı komutu, yakın zamandaki Gemma 4 31B QAT yazısında kullanılan aynı dondurulmuş eski harness'tı; tek önemli operasyonel farkla: bu çalışma eşzamanlılık 8 kullandı, çünkü bu vLLM örneği şu anda sekiz paralel isteğe izin verecek şekilde yapılandırılmış.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Bu, 100 tek turluk tarayıcı ajanı istemi, 23 Mayıs Claude Sonnet 4.6 WebBrain system prompt'u ve 41 araçlık şema, eski metin çağrısı uyumluluğu, yerel OpenAI `tools` alanı yok ve aynı anda sekize kadar aktif istek anlamına geliyor.

Temiz yeniden çalıştırma, 7.7 saniyelik duvar süresinde tüm 100 vakayı taşıma hatası olmadan tamamladı. Aşağıdaki gecikme sayıları yine vaka başına yanıt gecikmeleridir, duvar süresinin 100'e bölünmüş hali değil.

Sonuç dosyaları:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## Sonuç

| Metrik | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılmış çağrı | 92/100 |
| Birebir ilk çağrı eşleşmesi | 14/100 |
| Araç adı eşleşmesi | 33/100 |
| Ortalama gecikme | 0.52s |
| Medyan gecikme | 0.43s |
| p95 gecikme | 0.73s |
| En yavaş vaka | 2.70s |
| Benchmark duvar süresi | eşzamanlılık 8'de 7.7s |

Model kararlı: son çalışmada yalnızca sekiz araçsız yanıt ve hiç istek hatası yok. Yine de eyleme geçmeden önce sayfayı aşırı okuma alışkanlığına sahip, ki bu yerel planlayıcılarda tanıdık: 43 vakada ilk araç `get_accessibility_tree` oldu.

## Yakındaki yerel model tablosu

Bu, 12B QAT çalışması için en kullanışlı karşılaştırma kademesi. Tablo, önceki QAT benchmark'ıyla aynı katı `idealFirstToolCall` puanlamasını, ayrıca eski yerel sıralama tablosunun kullandığı Sonnet referanslı araç adı hizalamasını kullanıyor.

| Model | Sunum yolu | Ayrıştırılmış çağrı | Birebir | Ad | Sonnet eşleşmesi | Sonnet araçlı | Medyan | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

Net okuma:

- **Qwen 3.5 9B**'ye karşı Gemma 4 12B QAT daha hızlı ve iki ayrıştırılmış çağrı fazla, ama katı eylem kalitesinde Qwen küçük bir farkla önde: +1 birebir eşleşme, +2 araç adı eşleşmesi ve +3 Sonnet referans puanı.
- **Gemma 4 12B Coder Fable5 Composer 2.5**'e karşı QAT modeli daha iyi bir tarayıcı ajanı planlayıcısı: +5 birebir eşleşme, +7 araç adı eşleşmesi, +6 Sonnet referans puanı ve yaklaşık 4.4x daha düşük medyan gecikme.
- **Gemma 4 31B QAT**'e karşı 12B model açıkça daha küçük kademe. Bu eşzamanlılık-8 çalışmasında daha hızlı, ama 31B modelin hâlâ gerçek bir kalite avantajı var: +5 birebir eşleşme, +4 araç adı eşleşmesi ve +10 Sonnet referans puanı.

Yani 12B QAT checkpoint'i yeni yerel yönlendirme lideri değil. Daha iyi küçük Gemma planlayıcısı.

## Eşzamanlılık 8 neyi değiştirir

Çalışma kasten doyuruldu. `--concurrency 8` ile harness uçuşta sekize kadar chat-completion isteği tutuyor; bu yüzden 100 vakalık tekrarın tamamı 7.7 saniyede bitti ve bu yüzden GPU kullanımı normal bir WebBrain tarayıcı döngüsünden daha yüksek görünüyor.

Bu, throughput testi için kullanışlı, ama tek bir etkileşimli uzantı sekmesinin genellikle davranışı böyle değil. Ürün hissi için vaka başına medyan gecikme daha önemli: burada 0.43s rahatça etkileşimli. Sunucu boyutlandırması için duvar süresi önemli: vLLM, paralel istemleri toplu işlerken dondurulmuş tekrarı çok hızlı tüketebiliyor.

## Görüş probe'u

Aynı sabit Google şifre doğrulama ekran görüntüsü `test/vision-probe.mjs` üzerinden gönderildi:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Zamanlama:

| Görüş probe'u metriği | Değer |
| --- | ---: |
| TTFT | 1.90s |
| Toplam süre | 3.49s |
| Prompt token'ları | 595 |
| Tamamlama token'ları | 176 |

Doğru yaptığı:

- Google hesabı şifre doğrulama sayfası,
- şifre alanı ve boş değeri,
- "Show password" onay kutusu,
- "Try another way" ve "Next" eylemleri,
- kırmızı şifre hatası durumu ve "Enter a password" metni.

Kaçırdığı:

- `esokullu@gmail.com` adresini `ewakullu@gmail.com` olarak yanlış okudu.
- Doğrulama ekranında boş bir şifre alanı ilerlemeyi açıkça engelliyor olsa da yine de `Blockers: None` yazdı.

Bu, görüş sonucunu sayfa durumu farkındalığı için kullanılabilir kılıyor, ancak tanımlayıcıya duyarlı yönlendirme için yeterince temiz değil. Qwen 3.5 9B'nin önceki görüş çalışmasıyla karşılaştırıldığında, Gemma 12B QAT endpoint'i görüntü token'larında çok daha ucuz ve uçtan uca daha hızlı, ama Qwen'in arayüz OCR'ı ve hesap çipi sınıflandırması hâlâ daha güçlü. Gemma 4 31B QAT ile karşılaştırıldığında toplam süre neredeyse aynı, ama 12B model hesap dizesini kaybediyor.

## Bu neyi değiştirir

Gemma 4 12B QAT, artık 31B model çok büyük olduğunda ve eski 12B Coder build'i alternatifken kullanacağım yerel Gemma sonucu. İlk eylem yönlendirmesi için o Coder çalışmasından belirgin şekilde daha iyi ve tarayıcı döngüsünün anlık hissedilmesi için yeterince hızlı.

Daha temiz yönlendirme profiline sahip küçük yerel planlayıcı olarak Qwen 3.5 9B'nin yerini almıyor. Kaydedilmiş bu tekrarında Qwen hâlâ biraz daha iyi ilk araç seçimleri yapıyor. Gemma 4 12B QAT'ı seçme nedeni hız, Gemma ailesi tutarlılığı ve çalışan düşük token'lı bir görüş yolu. Qwen 3.5 9B'yi seçme nedeni ise daha iyi affordance/OCR davranışı ve ilk eylem kalitesinde küçük ama gerçek bir avantaj.
