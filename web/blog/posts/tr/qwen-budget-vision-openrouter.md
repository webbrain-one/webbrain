---
title: >
  Altı uygun fiyatlı Qwen vision modeli, karşılaştırma: OpenRouter'da 600 istek, 54 sent
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  OpenRouter'daki mevcut tüm bir dolar altı Qwen vision modelini WebBrain'in 100 vakalık tarayıcı-vision benchmark'ından geçirdik. Kalitede Qwen3-VL-32B Instruct kazandı, MoE 30B-A3B iki kat hızda ona yetişti ve thinking varyantları neredeyse hiç kazanç olmadan dört-beş kat daha fazla output token faturaladı.
excerpt: >
  Yoğun 32B Instruct 69 sıkı geçişle kalite tacını alıyor. MoE 30B-A3B yarı gecikmeyle bir geçiş geride kalıyor. İki thinking varyantı 4-5 kat daha fazla output token maliyetine rağmen instruct kardeşlerini geçemedi — 8B hariç, orada thinking 13 geçiş değerindeydi.
titleTag: >
  OpenRouter'da altı uygun fiyatlı Qwen vision modeli karşılaştırması - WebBrain Blogu
ogTitle: >
  OpenRouter'da altı uygun fiyatlı Qwen vision modeli karşılaştırması
ogDescription: >
  600 görüntü isteği, sıfır hata, toplam 54 sent. Qwen'in ucuz vision modelleri asıl nerede ayrışıyor: gecikme, output token tüketimi ve 30B altında sert bir uçurum.
twitterTitle: >
  OpenRouter'da altı uygun fiyatlı Qwen vision modeli karşılaştırması
twitterDescription: >
  Qwen3-VL-32B Instruct 100 vakalık tarayıcı benchmark'ımızı tam çalıştırma başına $0.02 ile kazanıyor. Thinking varyantları 4-5 kat token faturalıyor. Tüm tablolar içeride.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Bir tarayıcı ajanına göz vermek için pahalı bir API'ye gerek yok.** OpenRouter'daki Qwen'in mevcut bir dolar altı altı vision destekli modelinin tamamını [100 vakalık tarayıcı-vision benchmark'ımızdan](https://github.com/webbrain-one/webbrain/tree/main/test/vision) geçirdik — aynı ekran görüntüleri, aynı üretim altı bölümlük prompt, WebBrain'in kendi vision alt sisteminde kullandığımız aynı sıkı rubrik. 600 isteğin tamamı tek bir hata olmadan tamamlandı ve tüm tarama **$0.53** tuttu. Yoğun Qwen3-VL-32B Instruct kalitede kazandı. MoE kardeşi iki kat hızda ona yetişti. Ve iki "thinking" varyantı, bir elin parmaklarıyla sayılabilecek bir kazanç için output token'ları dört-beş kat faturaladı.
---

## Kadro

Altı model kimliği, hepsi 22 Ağustos 2026'da aynı OpenRouter hesabı üzerinden sunuldu. Fiyatlar OpenRouter'ın milyon token başına liste fiyatı:

| Model | Mimari | Girdi / 1M tok | Çıktı / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | yoğun VL, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | yoğun VL, 8B + çıkarım | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | MoE VL, ~3B aktif | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | MoE VL, ~3B aktif + çıkarım | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | yoğun VL, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | MoE genelci (metin+görsel+video) | $0.25 | $1.25 |

Bu tabloda olmayan şeye dikkat edin: pahalı bir model. En pahalı satır 1K girdi token'ı başına çeyrek sent ediyor. Bu bütçe segmenti ve soru, burada aşağıda ne kadar yeteneğin ayakta kaldığı.

## Sonuçlar

Her model, WebBrain'in üretim ekran görüntüsü sözleşmesiyle 100 vakanın tamamını gördü: temperature 0, en fazla 800 token, altı zorunlu bölüm, beklenen olgulara karşı sıkı rubrik puanlaması. Sıkı geçiş, eksiksiz sözleşme artı vakanın ağırlıklı olgularının kritik çelişki olmadan geri getirilmesi demek.

| Model | Sıkı geçiş | Ortalama rubrik | Ortalama gecikme | Output token | Maliyet / 100 vakalık çalıştırma |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Üç şey göze çarpıyor.

**Birincilik kılık değiştirmiş bir berabere.** Yoğun 32B, MoE 30B-A3B'nin bir sıkı geçiş ve yarım puan rubrik önünde. Ama MoE 2.2 saniyede cevap veriyor, yoğun model 4.6 istiyor. Kendi ekran görüntülerini izleyen etkileşimli bir tarayıcı ajanı için gecikme görevin her adımında birikiyor; üretim döngüleri için MoE'yi, istek başına azami doğruluk istendiğinde yoğun modeli seçerdik.

**Genelci, uzmanları geçemiyor.** Qwen3.5-35B-A3B amiral gemisi biçimindeki seçenek — daha büyük bağlam sınıfı, video girişi, en yeni nesil. Tarayıcı ekranlarında üçüncü bitirdi, iki adanmış VL kardeşinin gerisinde, üstelik onların output token'larının 2-4 katını yakarak. Yükünüz ekran görüntüleriyse VL ile eğitilmiş satırlar yalnızca daha iyi ve daha ucuz.

**8B instruct ayrı bir ürün.** 48 sıkı geçişle liderlerin yirmi puan gerisinde ve ortalamanın şeklinden çok hata eğrisinin şekli önemli; ona aşağıda geleceğiz.

## Ekstra para ne satın alıyor

Zorluk bandına göre sıkı geçiş oranı (her bantta 20 vaka):

| Bant | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kolay | 60% | 65% | 70% | 65% | 70% | 80% |
| Temel | 65% | 70% | 80% | 80% | 75% | 70% |
| Orta | 50% | 65% | 70% | 65% | 80% | 60% |
| İleri | 35% | 55% | 60% | 50% | 65% | 70% |
| Zor | 30% | 50% | 60% | 50% | 55% | 55% |

8B instruct tam da bir tarayıcı ajanının en çok yardıma ihtiyaç duyduğu yerde uçuruma düşüyor: zor overlay'ler, kapanmış kontroller, belirsiz durumlar. 30B ve üstü her model beş bandın tamamında kabaca 55-70% taban tutuyor. 30B altında o şekli yalnızca thinking varyantı koruyor.

## Thinking: 8B'de değer, 30B'de değil

Bu, setin en temiz deneyi, çünkü her iki boyut da eşleştirilmiş instruct/thinking checkpoint'leriyle geliyor:

- **8B'de:** thinking **+13 sıkı geçiş** ekliyor (61'e karşı 48). Küçük modellerde sıkıştıysanız çıkarım checkpoint'i zor vakaları gerçekten kurtarıyor — ileri bant %35'ten %55'e sıçrıyor.
- **30B'de:** thinking altı geçiş *kaybediyor* (62'ye karşı 68). Ekstra token'ların aldığı şey, kolay ekranlarda aşırı düşünmeyi de alıyor.

Her iki durumda da bedelini ödüyorsunuz: thinking varyantları instruct kardeşlerinin **4-5 katı tamamlama token'ı** üretti (8B'de 75.5K'ya karşı 14.9K; 30B'de 68.5K'ya karşı 17.1K), yaklaşık üç kat yavaş çalıştı ve liste fiyatlarıyla çalıştırma başına kabaca sekiz kat daha pahalıya geldi.

Bunu tekrarlamak isteyenler için bir ölçüm uyarısı: bizim harness'imiz OpenAI tarzı `reasoning_content` kaydediyor, oysa OpenRouter çıkarımı kendi `reasoning` alanı üzerinden akıtıyor; bu yüzden yakaladığımız çıkarım metni boş, halbuki token kullanımı çıkarımın yapıldığını ve faturalandığını açıkça gösteriyor. Puanlar yalnızca nihai içerik üzerinden hesaplandı, bu adil — ama commit edilmiş sonuçlarda "reasoning chars" alanlarımızı gözleme değil, teamüle dayalı sıfır sayın.

## Hepsi nerede kırılıyor

Kategori düzeyindeki sıkı geçiş oranları, bu segmentte parametre sayısı ne olursa olsun düzeltilemeyen ortak körlükleri ortaya koyuyor:

| Kategori | Altısının en iyisi | Altısının en kötüsü |
| --- | ---: | ---: |
| form-validation | 20% (iki model) | 0% (dört model) |
| modal-overlay | 20% (iki model) | 0% (dört model) |
| multilingual-OCR | 40% (35B genelci) | 0% (üç model) |
| calendar | 100% | 20% (8B instruct) |
| checkout | 80% | 20% (8B instruct) |
| consent-banner | 100% | 0% (8B instruct) |

Form doğrulama ve modal overlay'ler her yerde acımasız — tam da bir otomasyon ajanının güvenilir görmeye en çok ihtiyaç duyduğu durumlar bunlar ve tüm bütçe segmenti büyük ölçüde kaçırıyor. Buna karşılık toast bildirimleri, veri tabloları ve grafik okuma neredeyse her yerde %100 ile bedava kazanımlar.

100 vakanın on sekizi **altı modelde de** başarısız oldu. Bugün bu fiyat aralığının dürüst tabanı bu ve [450M'lik tarayıcıya özel modelimiz](/blog/tiny-vision-models-compared-ii) gibi fine-tune'lar için kullanışlı bir hedef listesi.

Son bir not: 001 numaralı vakada — sıradan bir giriş ekranı — tam puan alan *tek* model, genel olarak en kötü performans gösteren 8B instruct oldu. Ondan büyük her kardeş ayrıntıları kaçırdı. Küçük modeller güvenilmez; sıralamalar da öyle.

## Hangisini aramalısınız

- **Üretim tarayıcı ajanı:** Qwen3-VL-30B-A3B Instruct — 2.2 s medyan ve bin ekran görüntüsü başına ~$0.24 ile 90. persentil doğruluk.
- **İstek başına azami doğruluk:** Qwen3-VL-32B Instruct, bir geçiş daha iyi, iki kat yavaş.
- **10B altında sıkıştıysanız:** thinking varyantını vicdan azabı olmadan alın — burada zor sayfalarda çökmeyen tek küçük model o.
- **Vision iş yükleri için atlayın:** Qwen3.5-35B-A3B (iyi model, yanlış alet) ve 30B üstünde iki thinking varyantı (daha az puan için daha çok ödeme).

Tam harness — ekran görüntüleri, beklenen olgular, puanlama kodu ve commit edilmiş altı sonuç dizini — GitHub'da [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) konumunda.
