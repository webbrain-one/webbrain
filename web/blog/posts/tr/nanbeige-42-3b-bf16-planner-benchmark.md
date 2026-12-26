---
title: >
  Nanbeige 4.2 3B boyutunun ötesine geçiyor, ama dondurulmuş planlayıcı testimizde Qwen 3.5 9B hâlâ kazanıyor
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Nanbeige4.2-3B'yi bir RTX 5090'da BF16 olarak test ettik. Resmi ajan kıyaslamaları Qwen 3.5 9B ve Gemma 4 12B'yi geçiyor, ancak WebBrain'in dondurulmuş tarayıcı planlayıcısı yeniden oynatımı bu öncülüğü tekrarlayamadı.
excerpt: >
  Nanbeige 4.2 3B 90 ayrıştırılmış çağrı üretti, %67 Sonnet uyumuna ulaştı ve 1.49s tek istek medyanı sundu. Toplam 4B parametre için bu etkileyici, ancak ilk eylem testimizde Qwen 3.5 9B ve Gemma 4 E4B'nin gerisinde kaldı.
titleTag: >
  Nanbeige 4.2 3B BF16 WebBrain planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Nanbeige 4.2 3B boyutu için güçlü, ama burada Qwen 3.5 9B'yi yenmiyor
ogDescription: >
  Yeni 4B toplam / 3B gömme-dışı model, Qwen 3.5 9B ve Gemma 4 12B'ye karşı galibiyetler iddia ediyor. Dondurulmuş tarayıcı ajanı testimiz daha mütevazı ama yine de faydalı bir sonuç buluyor.
twitterTitle: >
  Nanbeige 4.2 3B BF16 tarayıcı planlayıcı kıyaslaması
twitterDescription: >
  90 ayrıştırılmış çağrı, %67 Sonnet uyumu, 11 tam eylem ve 1.49s c=1 medyanı. Mükemmel boyut verimliliği; WebBrain'de Qwen 3.5 9B sürprizi yok.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B**, yakın zamanda gördüğümüz en cesur küçük model iddialarından birini ortaya koyuyor. Resmi kartı, uzun bir ajan ve muhakeme kıyaslaması listesinde Qwen 3.5 9B, Gemma 4 12B ve Gemma 4 E4B'ye karşı galibiyetler bildiriyor. Adlandırma biraz kafa karıştırıcı ama savunulabilir: yaklaşık 4B toplam parametre ve 3B gömme-dışı parametresi var. Tam BF16 ağırlık noktasını bir RTX 5090'a yükledik ve WebBrain'in dondurulmuş 100 durumlu ilk araç kıyaslamasını çalıştırdık. Boyutu için gerçekten yetenekli, yüksek ölçüde ayrıştırılabilir ve tek istekli kullanımda makul derecede hızlı. İddia edilen sıralamayı burada tekrarlayamadı: temiz c=1 koşusu Claude Sonnet 4.6 araç adı uyumunda %67'ye ulaştı; bu, %70 ile Qwen 3.5 9B ve %68 ile Gemma 4 E4B'nin gerisinde; katı tam ve ideal araç puanları da üç karşılaştırma modelinin arkasında kaldı.
---

## Resmi sayılar neden heyecan verici

[Nanbeige'in resmi model kartı](https://huggingface.co/Nanbeige/Nanbeige4.2-3B), 4.2-3B'yi bir **Looped Transformer** etrafında inşa edilmiş kompakt bir ajan modeli olarak tanımlıyor. Mimari, gizli durumları yeniden kullanılan transformer katmanlarından geçirerek, geleneksel bir parametre yığını daha eklemeden etkin kapasiteyi artırmayı hedefliyor.

Bu yüzden aynı ağırlık noktasının etrafında hem "3B" hem "4B" görünüyor:

| Boyut tanımı | Nanbeige 4.2 |
| --- | ---: |
| Toplam parametre | 4B |
| Gömme-dışı parametre | 3B |

Ana karşılaştırma ince değil. Ekibin tablosunda Nanbeige 4.2 3B, ajan satırlarının çoğunda üç daha büyük karşılaştırma modelini de geçiyor:

| Resmi kıyaslama | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Bu testimize ilham veren tam da bu sonuçlar. 4B toplam bir yerel modelin 10B toplam Qwen'i ve 12B Gemma'yı yenmesi, özellikle kişisel ajanlar için önemli bir verimlilik sonucu olurdu.

Yöntem notları ise önemli. Nanbeige, tüm değerlendirmelerinin `preserve_thinking=true` ile düşünme modu kullandığını söylüyor. Birçok ajan satırı ekibin kendi iskeletini kullanıyor; hızlı başlangıç rehberi `temperature=1.0`, araç görevleri için 65,536'ya kadar yeni token, çok turlu ajanlarda korunan düşünme ve en iyi araç çağırma performansı için `tool_call_format="xml"` öneriyor.

WebBrain'in dondurulmuş yeniden oynatımı farklı ve kasıtlı olarak daha dar bir soru soruyor: tek bir tarayıcı talimatı, aynı sistem istemi ve aynı 41 araç verildiğinde, modelin **ilk eylemi** nedir?

## Ne çalıştırdık

Yerel vLLM uç noktası şunu bildirdi:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

Sunucu, `gpu-memory-utilization` 0.93 olarak ayarlandığı için 5090'ın yaklaşık 30 GB'ını ayırdı. Bu **ağırlık boyutu değil**. vLLM, GPU kullanımı %0 iken bile ağırlıklar, KV önbelleği ve çalışma tamponları için kullanılabilir VRAM'in büyük bölümünü önceden tahsis eder.

Tarihi dondurulmuş koşum takımını değiştirmediğimiz şekilde koruduk:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bu, 23 Mayıs Claude Sonnet 4.6 WebBrain istemini, 41 araçlık şemasını ve `5c4fac1387025050` sistem hash'ini sabitler. Yerel OpenAI tarzı yapılandırılmış araçlar gönderir, Act modunun sabit 0.15 sıcaklığını kullanır ve 4,096 çıkış tokenına izin verir. Nanbeige'in XML uyumluluk biçimini dayatmadık ve şablona `preserve_thinking=true` eklemedik.

Bu, tarihi ilk eylem karşılaştırmamız için doğru yapılandırmadır. Nanbeige'in kendi kıyaslama tarifinin bir yeniden üretimi değildir.

## Temiz tek istekli sonuç

| Metrik | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Tamamlanan durumlar | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılan çağrılar | 90/100 |
| Geçerli araç adları | 89/100 |
| Tam ilk çağrı eşleşmesi | 11/100 |
| İdeal araç adı eşleşmesi | 30/100 |
| Sonnet eşleşmesi, tüm durumlar | 67/100 |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 62/92 (67.4%) |
| Ortalama gecikme | 2.07s |
| Medyan gecikme | 1.49s |
| p95 gecikme | 5.38s |
| En yavaş durum | 11.11s |
| Kıyaslama duvar süresi | 206.7s |

Operasyonel sonuç saygıdeğer. Doksan çağrı yerel olarak ayrıştırıldı ve yalnızca biri var olmayan bir araç adı kullandı: `scratchpad_read`. Model ayrıca araçsız bilgi durumlarını da oldukça iyi yönetti; beş durumun dördünde Sonnet ile eşleşti.

Kalite kaybı eylem seçiminde. Nanbeige `get_accessibility_tree` öğesini **49 kez** seçti. Qwen 3.5 9B bunu 39 kez yaptı, Gemma 4 12B QAT 43 kez ve Gemma 4 E4B 42 kez. Sayfayı okumak genellikle güvenli bir ilk hamledir, ancak WebBrain'in doğrudan komutlarında sıklıkla daha spesifik bir eylem kullanılabilir durumdadır.

Bazı kategori sonuçları güçlüydü:

- doğrudan gezinme: 10/10 Sonnet eşleşmesi;
- formlar: 8/8;
- e-posta: 5/6;
- alışveriş: 4/4;
- kaydırma ve inceleme: 4/4.

Daha zayıf gruplar genel farkı açıklıyor:

- tarayıcı iç işleyişi: 1/5 Sonnet eşleşmesi;
- GitHub: 3/6;
- indirmeler: 2/6;
- yıkıcı veya reddetmeye duyarlı istemler: 2/6;
- arayüz değişiklikleri: 1/4.

Belirsiz istemlerde genellikle mevcut `clarify` aracını çağırmak yerine düzyazıyla bir açıklama yazdı. Bu anlamsal olarak mantıklı olabilir, ancak yapılandırılmış bir tarayıcı eylemi olarak yönlendirilebilir değildir.

## Karşılaştırma: faydalı, ama kesinlikle eşit koşullarda değil

| Model | Hassasiyet / sunum yolu | Eşzamanlılık | Ayrıştırılan | Tam | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | tarihi c=2 | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | tarihi LM Studio uç noktası | tarihi c=1 | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, vLLM native tools** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, vLLM text calls | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

Kalite sütunları aynı kayıtlı durumları ve puanlama kurallarını kullanıyor, dolayısıyla faydalılar. Tablo yine de **kontrollü bir hassasiyet veya sunum karşılaştırması değil**:

- Nanbeige tam BF16 ağırlık noktası; Qwen int4 AutoRound ve Gemma 12B bir W4A16 QAT ağırlık noktası.
- Tarihi E4B sonucu bir LM Studio uç noktası kaydediyor ancak kontrollü bir niceleme karşılaştırması iddia etmek için yeterli ağırlık noktası üst verisi içermiyor.
- Nanbeige ve Qwen yerel yapılandırılmış araçlar kullandı; 12B QAT koşusu eski metin çağrısı uyumluluğunu kullandı.
- Eşzamanlılık birden sekize kadar değişiyor ve sunum yığınları aynı dondurulmuş istemi farklı şekilde tokenlaştırıyor.
- Nanbeige'in resmi tarifi farklı sıcaklık, düşünme tutma, çıkış bütçesi, araç çağırma biçimi ve ajan iskeletleri kullanıyor.

Bu nedenlerle gecikme değerleri saf bir mimari sıralaması olarak kullanılmamalı. İlk eylem kalite sonucu daha ilgi çekici sinyal: bu dondurulmuş tarayıcı planlayıcı dağıtımında Nanbeige yakında, ancak Qwen 3.5 9B veya Gemma 4 E4B'yi yenmiyor. Sonnet uyumunda Gemma 4 12B QAT ile berabere kalırken, üç tam eşleşme ve üç ideal araç adıyla gerisinde.

## Paralel verim gerçek, ama 16 temiz değildi

Sunucu 16 eşzamanlı dizi vaat ediyordu, bu yüzden tam yeniden oynatımı eşzamanlılık 8'de de çalıştırdık ve eşzamanlılık 16'da stres testi yaptık.

| Koşu | Taşıma hatası olmadan tamamlanan | Duvar süresi | Verim | Medyan istek gecikmesi | p95 istek gecikmesi | Sonnet eşleşmesi |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| c=16 stres | 94/100 | 51.6s | puanlanmadı | puanlanmadı | puanlanmadı | puanlanmadı |

Sekizli gruplama, tamamlanan verimi yaklaşık **3.7x** artırdı, ancak her bireysel istek daha uzun bekledi. On altılı koşu duvar süresini yalnızca biraz iyileştirdi ve ilk partide altı adet anında `fetch failed` taşıma hatası üretti. Onu, bunlar modelin hatalarıymış gibi davranmak yerine kalite puanlamasının dışında tuttuk.

Kalite ayrıca temiz c=1 ve c=8 koşuları arasında dört Sonnet puanı oynadı. Dondurulmuş koşum takımı sıfır yerine sıcaklık 0.15 kullanıyor, dolayısıyla bazı örnekleme varyansı beklenir; gruplama sayısal çalışmayı da değiştirebilir. c=1 sonucu bizim ana kalite satırımız, c=8 sonucu ise kapasite ölçümüdür.

## Pratik dezavantaj: görü yok

Bu ağırlık noktası bir metin modeli. Bu karşılaştırmadaki Qwen 3.5 9B ve Gemma 4 ağırlık noktalarının aksine, bir ekran görüntüsünü inceleyemez, bir tuval uygulamasını okuyamaz, bozuk bir erişilebilirlik ağacından görsel olarak kurtulamaz veya kendi başına arayüz OCR'ı yapamaz.

Bu WebBrain için önemli. Kompakt bir metin planlayıcı erişilebilirlik ağaçları ve çıkarılan sayfa içeriği üzerinde çalışabilir, ancak çok modlu bir yerel modelin tam yerine geçmez. Nanbeige'in ajan verimliliği etkileyici; mod kapsama alanı ise daha dar.

## Karar

Nanbeige 4.2 3B abartısız değil, ama hayal kırıklığı da değil. Toplam 4B / gömme-dışı 3B bir modelin 90 yapılandırılmış çağrı üretmesi, Sonnet'in ilk aracıyla %67 oranında eşleşmesi ve 1.49 saniyelik medyanla hizmet vermesi güçlü bir küçük model sonucudur.

Daha güçlü iddia transfer olmadı. WebBrain'in dondurulmuş tarayıcı planlayıcı testinde Qwen 3.5 9B'yi **yenmedi** ve Gemma 4 E4B'yi de yenmedi. Sonnet uyumunda nicelenmiş Gemma 4 12B QAT koşusuyla berabere kaldı, ancak katı ideal eylem puanlarında kaybetti.

En adil sonuç çelişki değil, kapsam. Nanbeige'in yayımlanan galibiyetleri, önerdiği düşünme odaklı iskeletler altında uzun ufuklu ajan, ofis, kod ve muhakeme değerlendirmelerinden geliyor. Bizim testimiz sabit bir tarihi istem altında tek bir ilk tarayıcı eylemini izole ediyor. Resmi sonuçlar kendi ortamlarında doğru olabilir; bu daha küçük modelin WebBrain'in ilk aracını daha iyi yönlendireceğinin garantisi değiller.

Uzun görevler ve Nanbeige'i tanıyan bir iskeletle metin tabanlı yerel bir asistan için bu sürüm daha fazla testi hak ediyor. WebBrain'in mevcut düşük gecikmeli tarayıcı planlayıcısı için **Qwen 3.5 9B güçlü küçük yerel varsayılan olmaya devam ediyor**; Gemma'nın çok modluluğu da pratik bir avantaj olmayı sürdürüyor.

Kaydedilen sonuçlar:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```
