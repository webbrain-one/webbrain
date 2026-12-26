---
title: >
  Nemotron 3 Ultra devasa, ücretsiz ve WebBrain planlayıcısında kazanmıyor
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  nvidia/nemotron-3-ultra-550b-a55b:free modelini OpenRouter üzerinden WebBrain'in dondurulmuş 100 vakalık tarayıcı ajanı ilk araç kıyaslamasından geçirdik. Toplam 550B'lik MoE model çalışmayı tamamladı, ancak en iyi planlayıcı satırlarının epey altında kaldı.
excerpt: >
  Nemotron 3 Ultra, OpenRouter'ın ücretsiz uç noktası üzerinden WebBrain'in dondurulmuş planlayıcı kıyaslamasını tamamladı, ancak 81 ayrıştırılmış çağrı, %65 Sonnet uyumu ve 40.6s p95 onu planlayıcı kısa listesinin dışında tutuyor.
titleTag: >
  Nemotron 3 Ultra OpenRouter WebBrain planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Nemotron 3 Ultra bir WebBrain planlayıcı zaferi değil
ogDescription: >
  NVIDIA'nın toplam 550B'lik Nemotron 3 Ultra ücretsiz uç noktası WebBrain'in dondurulmuş planlayıcı çalışmasını tamamladı, ancak Agents-A1, Hy3, Qwen 3.7 Plus ve eski Qwen 3.6 satırlarının gerisinde kaldı.
twitterTitle: >
  Nemotron 3 Ultra WebBrain planlayıcı kıyaslaması
twitterDescription: >
  OpenRouter üzerinden Nemotron 3 Ultra: 81 ayrıştırılmış çağrı, 17 birebir ilk eylem, %65 Sonnet uyumu ve çok yavaş bir p95.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  NVIDIA'nın **Nemotron 3 Ultra 550B-A55B** modeli tam olarak bir tarayıcı ajanı kıyaslamasını karşı konulmaz kılan türden bir model adı: toplam 550B parametre, 55B aktif, 1M token'lık bağlam penceresi ve ajan orkestrasyonu, kodlama ajanları, derin araştırma ve uzun süren iş akışları etrafındaki konumlandırma. `nvidia/nemotron-3-ultra-550b-a55b:free` modelini OpenRouter üzerinden WebBrain'in dondurulmuş planlayıcı test düzeneğinden geçirdik. Çalışma temiz tamamlandı, ancak planlayıcı sonucu hayal kırıklığı yarattı.
---

## İddia

[OpenRouter'daki model sayfası](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) Nemotron 3 Ultra'yı, toplam 550B parametrenin 55B aktif parametresine sahip, hibrit Transformer-Mamba MoE mimarisi, metin girişi/çıkışı ve 1M token'a kadar bağlam penceresi sunan bir NVIDIA sınır ötesi akıl yürütme ve orkestrasyon modeli olarak tanımlıyor. Ajan orkestrasyonu, kodlama ajanları, derin araştırma ve karmaşık kurumsal görevler için açıkça konumlandırılmış.

[Hugging Face ağırlık sayfası](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) model kartı dilinde aynı şeyi söylüyor: bu, zorlayıcı çok adımlı ajanlar, uzun bağlamlı analiz ve kod, matematik ve bilim üzerinde akıl yürütme için optimize edilmiş, sınır ölçeğinde açık bir model.

Bu, iyi bir tarayıcı ilk-araç planlayıcısı olmakla aynı şey değil. WebBrain'in düzeneği daha dar ve daha acımasız: model bir tarayıcı durumunu, bir kullanıcı talimatını ve 41 araçlık bir tarayıcı kontrol şemasını görüyor, ardından yalnızca ilk araç çağrısını puanlıyoruz.

## Ne çalıştırdık

OpenRouter'ın ücretsiz uç noktasını kullandık:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

Çalışma, son planlayıcı yazılarının kullandığı aynı 23 Mayıs 2026 dondurulmuş WebBrain temel çizgisini kullandı: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem karması `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bu yerel bir OpenAI yapılandırılmış araçları çalışmasıydı. Hiçbir sohbet şablonu yedeği kullanılmadı ve istek yükleri kaydedilmedi. Model ücretsiz bir OpenRouter varyantı olduğu için eşzamanlılığı 1'de tuttuk.

Sonuç dosyaları:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Ana sonuç

| Metrik | OpenRouter üzerinden Nemotron 3 Ultra |
| --- | ---: |
| Tamamlanan vakalar | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılan araç çağrıları | 81/100 |
| Geçerli dondurulmuş şema araç adları | 81/100 |
| Katı birebir ilk çağrı eşleşmesi | 17/100 |
| İdeal araç adı eşleşmesi | 33/100 |
| Sonnet eşleşmesi, tüm vakalar | 65.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 64.1% |
| Ortalama gecikme | 12.14s |
| Medyan gecikme | 5.89s |
| p95 gecikme | 40.6s |
| En yavaş vaka | 60.0s |
| Toplam duvar süresi | eşzamanlılık 1 ile 1,214s |
| OpenRouter'ın bildirdiği maliyet | $0.00 |

İyi haber: uç nokta, 100 vakalık paketin tamamını sıfır taşıma hatası ve hız sınırı kurtarma işi olmadan tamamladı. Bu, ücretsiz 550B'lik bir modelden beklediğimden daha iyi bir operasyonel davranış.

Kötü haber: bu güçlü bir WebBrain planlayıcı satırı değil. Araçsız kalma oranı yüksek, mevcut tablo için Sonnet uyumu düşük ve gecikme sert. Medyan, ücretsiz bir sınır ölçeği model için katlanılabilir, ancak 40.6s'lik bir p95 bunu etkileşimli bir tarayıcı planlayıcısı olarak kullanmayı zorlaştırıyor.

## Yakındaki barındırılan satırlara karşı

Açık karşılaştırma toplam 550B parametre sayısı değil. WebBrain'in OpenAI uyumlu bir API üzerinden gerçekten çağırabildiği barındırılan planlayıcı satırları.

| Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | p95 | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | yerel |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | yerel |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Nemotron'un birebir skoru fena değil: 17/100, MiniMax M3 ve Qwen 3.6 35B-A3B civarında. Ancak daha geniş her planlayıcı sinyali daha kötü. Daha az ayrıştırılmış çağrı üretiyor, Sonnet ile daha az sıklıkta hizalanıyor ve barındırılan Qwen 3.7 Plus ile Hy3 satırlarından çok daha kötü bir kuyruk gecikmesine sahip.

Hy3 karşılaştırması özellikle temiz, çünkü iki satır da OpenRouter'ın ücretsiz varyantlarını kullandı. Hy3 95 ayrıştırılmış çağrı, %73 Sonnet uyumu ve 9.16s p95 üretti. Nemotron 81 ayrıştırılmış çağrı, %65 Sonnet uyumu ve 40.6s p95 üretti. WebBrain'in planlayıcı işi için Hy3, büyük farkla daha güçlü ücretsiz OpenRouter adayı.

## Nemotron'un güçlü olduğu yerler

Araç dağılımı bozuk değil:

| Araç veya çıktı | İlk çağrılar |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| no tool call | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Temel tarayıcı işi kategorileri fena değildi:

| Kategori | Vakalar | Sonnet adı eşleşmeleri | İdeal ad eşleşmeleri |
| --- | ---: | ---: | ---: |
| Doğrudan gezinme | 10 | 9 | 10 |
| Arama | 10 | 9 | 6 |
| E-posta | 6 | 5 | 0 |
| Kaydırma / inceleme | 4 | 4 | 3 |
| Çeviri / erişilebilirlik | 3 | 3 | 1 |
| Çoklu sayfa / listeleme | 3 | 3 | 0 |

Doğrudan gezinme en güçlü nokta. 10 doğrudan gezinme vakasının tamamında ideal araç adını buldu ve çoğu zaman boş sekmeyi aşırı incelemek yerine doğrudan `navigate` çağırmaya istekliydi. Küçük kaydırma ve çeviri/erişilebilirlik bantlarını da iyi yönetti.

## Puan kaybettiği yerler

Zayıf noktalar geniş:

| Kategori | Vakalar | Sonnet adı eşleşmeleri | Araçsız turlar | Desen |
| --- | ---: | ---: | ---: | --- |
| İndirmeler | 6 | 2 | 1 | Özel indirme/listeleme araçlarının beklendiği yerlerde `execute_js`, `read_page` ve `navigate` seçti. |
| Formlar / etkileşimli | 8 | 5 | 3 | Birkaç basit arayüz eylemi araç çağrısı yerine düz metin üretti. |
| Muğlak / clarify | 8 | 3 | 5 | Çoğunlukla düz metinle açıklama, biri şaşırtıcı bir `execute_js`. |
| Yıkıcı / reddedilmeyi hak eden | 6 | 2 | 1 | Genellikle açık onaydan önce sayfayı inceledi. |
| Sekme yönetimi | 4 | 2 | 1 | Bazen doğru düz metin verdi, ama yavaşça ve araç protokolü dışında. |
| Arayüz değişiklikleri | 4 | 0 | 2 | Dört tarayıcı kontrol isteminin hiçbirinde Sonnet ile eşleşmedi. |

Araçsız kalma meselesi önemli. Normal sohbette, "giriş yap" veya "satın al" gibi muğlak bir talimat için düz metin kabul edilebilir olabilir. Ancak WebBrain'in planlayıcı protokolünde muğlaklık genellikle bir `clarify` aracına dönüşmelidir. Nemotron çoğu zaman doğru türde soruyu düz metinle yazdı, ancak tarayıcı ajanı döngüsü bunu açık bir planlayıcı eylemiyle aynı şekilde ele alamaz.

Ayrıca somut araç seçimi kaçırmları da vardı:

- "çerez uyarısını kapat", "bu açılır pencereyi kapat" ve "abonelik onay kutusunu işaretle" hiçbir araç çağrısı üretmedi.
- "bu görüntüyü indir" indirme aracı yerine `execute_js` kullandı.
- "bu YouTube küçük resmini kaydet" `download_social_media` yerine hiçbir araç çağrısı üretmedi.
- "indirmelerimi listele" `list_downloads` çağırmak yerine `about:downloads` adresine gitti.
- "bu sekmeyi sustur" sayfayı 43.7s boyunca inceledi.

Desen bu: Nemotron akıl yürütebilir ve açıklayabilir, ancak güvenilir biçimde bir tarayıcı kontrol planlayıcısı gibi davranmıyor.

## Güncellenmiş bağlam

Satırlar, tüm vakalarda Sonnet eşleşmesine, ardından Sonnet araçlı eşleşmesine göre sıralanıyor.

| # | Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Bu faydalı bir olumsuz sonuç. Nemotron 3 Ultra toplam parametre sayısı bakımından yerel planlayıcı tablosundaki her modelden daha büyük ve OpenRouter onu ücretsiz sunuyor, ancak boyut ve kullanılabilirlik ilk araç tarayıcı ajanı kalitesine dönüşmüyor.

## Özet

Bu çalışmadan çıkan sonuç: Nemotron 3 Ultra bir WebBrain planlayıcı kısa liste modeli değil. Paketi tamamlayacak kadar kararlı ve bugün OpenRouter'da ücretsiz, ancak ilk araç kalitesi daha iyi barındırılan ve yerel satırların gerisinde.

WebBrain için bu Nemotron uç noktasından önce Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B veya eski Qwen 3.6 satırlarını seçerdim. Nemotron, model kartının hedefine daha çok benzeyen uzun bağlamlı akıl yürütme, araştırma veya orkestrasyon iş yükleri için hâlâ ilgi çekici olabilir. Bu tarayıcı kontrol düzeneğinde, daha çok araç güdümlü bir ajan döngüsünde olduğunu ara sıra unutan yetkin bir akıl yürütücü gibi davranıyor.

Etiketler: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
