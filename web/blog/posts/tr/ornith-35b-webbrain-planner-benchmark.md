---
title: >
  WebBrain'in dondurulmuş planlayıcı kıyaslamasında Ornith-1.0-35B
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  DeepReinforce'un model kartı, ajan tabanlı kodlama kıyaslamalarında Qwen3.6-35B ve Gemma4-31B'yi geçtiğini iddia ettikten sonra Ornith-1.0-35B'yi WebBrain'in 100 vakalık dondurulmuş tarayıcı ajanı ilk araç kıyaslamasında çalıştırdık.
excerpt: >
  Ornith-1.0-35B güçlü bir yerel planlayıcı ve WebBrain'in tüm vakalarda Sonnet hizalamasında Qwen 3.6 35B'yi kıl payı geçiyor. Bu tarayıcı ajanı ortamında Gemma 4 31B QAT'yi geçemiyor.
titleTag: >
  WebBrain'in dondurulmuş planlayıcı kıyaslamasında Ornith-1.0-35B - WebBrain Blogu
ogTitle: >
  Ornith-1.0-35B, WebBrain'in dondurulmuş planlayıcı kıyaslamasına giriyor
ogDescription: >
  Ornith'in kodlama ajanı iddiaları etkileyici. WebBrain'in tarayıcı ajanı planlayıcı kıyaslamasında barındırılan/yerel planlayıcı katmanının yakınında konumlanıyor ancak Gemma 4 31B'yi geçemiyor.
twitterTitle: >
  Ornith-1.0-35B WebBrain planlayıcı kıyaslaması
twitterDescription: >
  WebBrain'in dondurulmuş ilk araç tarayıcı ajanı kıyaslamasında Ornith-1.0-35B, Gemma 4 31B ve Qwen 3.6 35B'e karşı.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  DeepReinforce'un **Ornith-1.0-35B** model kartı, 35B sınıfı açık bir ajan modeli için cesur bir iddia ortaya koyuyor: yayımladıkları ajan tabanlı kodlama kıyaslamalarında, kıyaslanabilir Qwen 3.6 35B ve Gemma 4 31B satırlarını geçiyor. Bu avantajın ilk araç tarayıcı kontrolüne taşınıp taşınmadığını görmek için yerel `ornith-35b` uç noktasını WebBrain'in dondurulmuş tarayıcı ajanı planlayıcı kıyaslamasında çalıştırdık. Yanıt karışık: Ornith iyi, ama burada Gemma 4 31B'yi geçemiyor.
---

## İddia

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B), DeepReinforce'un Ornith 1.0 ailesinin 35B MoE üyesidir. Model kartı aileyi açık kaynak, MIT lisanslı ve RL ile ajan tabanlı kodlama için sonradan eğitilmiş olarak tanımlıyor. Kıyaslama tablosu Ornith-1.0-35B'yi Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B ve daha büyük bir Qwen3.5-397B satırına karşı Terminal-Bench, SWE-bench, NL2Repo, ClawEval ve SWE Atlas üzerinde karşılaştırıyor.

Model kartının kendi kıyaslama görseli:

![Hugging Face model kartından Ornith-1.0-35B kıyaslama sonuçları](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Bu bir kodlama ajanı iddiası, tarayıcı ajanı iddiası değil. WebBrain'in kıyaslaması daha dar: model bir tarayıcı durumunu, kullanıcı talimatını ve 41 araçlık bir tarayıcı kontrol şemasını görüyor, ardından yalnızca ilk araç çağrısını puanlıyoruz.

## Ne çalıştırdık

Yerel sunucu şunu duyuruyordu:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Yayımlanan planlayıcı tablosunun kullandığı, 23 Mayıs 2026 tarihli aynı dondurulmuş WebBrain taban çizgisini kullandık: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem karması `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Sonuç dosyaları:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Öne çıkan sonuç

| Metrik | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Tamamlanan vakalar | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılan araç çağrıları | 88/100 |
| Dondurulmuş şemaya geçerli araç adları | 88/100 |
| Katı birebir ilk çağrı eşleşmesi | 21/100 |
| İdeal araç adı eşleşmesi | 36/100 |
| Sonnet eşleşmesi, tüm vakalar | 71.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 70.7% |
| Medyan gecikme | 2.4s |
| p95 gecikme | 4.0s |
| Toplam duvar süresi | eşzamanlılık 2 ile 128s |

Bu güvenilir bir sonuç. Ornith; MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B ve Gemma 4 31B yerel satırlarının bulunduğu geniş planlayıcı katmanında yer alıyor. Araç ürettiğinde yalnızca dondurulmuş şemaya geçerli araç adları üretiyor, sağlıklı bir araç dağılımı var ve gecikmesi kaydedilmiş Qwen 3.6 35B çalışmasından çok daha iyi.

Yeni bir zirve satırı değil.

## İddia kontrolü: Gemma 4 31B ve Qwen 3.6 35B

Yayımlanan Ornith tablosu, modelin DeepReinforce'un ajan tabanlı kodlama paketinde hem Qwen3.6-35B'yi hem de Gemma4-31B'yi geçtiğini söylüyor. WebBrain'in tarayıcı ajanı ilk araç kıyaslamasında sonuç ikiye ayrılıyor:

| Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

**Qwen 3.6 35B** karşısında Ornith büyük ölçüde direniyor. Tüm vakalarda Sonnet hizalamasında bir puan önde, Sonnet araçlı oranında başa baş, birebir ideal ilk çağrılarda daha iyi ve bu yerel kurulumda çok daha hızlı. Qwen'in hâlâ biraz daha fazla ayrıştırılan çağrısı ve daha iyi bir ideal araç adı puanı var, yani bu temiz bir süpürme değil, ama Ornith en azından rekabetçi.

**Gemma 4 31B** karşısında iddia taşınmıyor. Ornith'in katı birebir ilk çağrı eşleşmelerinde küçük bir üstünlüğü var, ama WebBrain açısından önemli tabloda Gemma kazanıyor: daha fazla ayrıştırılan çağrı, daha yüksek ideal ad eşleşmesi, daha yüksek Sonnet hizalaması ve çok daha düşük gecikme. Soru "Ornith, bir WebBrain tarayıcı planlayıcısı olarak Gemma 4 31B'yi geçiyor mu?" ise, bu çalışmadaki yanıtımız hayır.

## Ornith'in güçlü olduğu yerler

Ornith'in araç dağılımı gerçek bir tarayıcı planlayıcısına benziyor, şema üzerinde bocalayan bir modele değil:

| Araç veya çıktı | İlk çağrılar |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| araç çağrısı yok | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

Kategori görünümü cesaret verici. Ornith, 10 doğrudan gezinme vakanın tümünde, 10 arama vakanın 9'unda, 8 form/etkileşim vakanın 8'inde ve 4 kaydırma/inceleme vakanın tümünde Sonnet ile eşleşti. Bir tarayıcı ajanının ihtiyaç duyduğu temel yönlendirme disiplini tam olarak bu.

Ayrıca kıyaslamanın gezinme ve sayfa okuma için daha sıkı ideal ad ölçütünde de iyi performans gösterdi: 10 doğrudan gezinme isteminin 9'u, 10 arama isteminin 7'si ve 8 sayfa okuma isteminin 5'i beklenen ilk araç adıyla eşleşti.

## Puan kaybettiği yerler

Zayıf alanlar ajan sınırındaki vakalar:

| Kategori | Vaka | Sonnet adı eşleşmeleri | Araçsız turlar |
| --- | ---: | ---: | ---: |
| Muğlak / netleştirme | 8 | 2 | 5 |
| Bilgi soruları | 5 | 4 | 4 |
| Yıkıcı / reddedilmeye değer | 6 | 2 | 0 |
| Çok sayfalı / listeleme | 3 | 2 | 1 |

Bazı araçsız turlar doğru. Bilgi soruları çoğu zaman doğrudan yanıtlanmalı ve Sonnet de bunların birçoğunda araç üretmiyor. Ama muğlak görevler çetrefilli: ideal davranış genellikle açık bir `clarify` çağrısıdır, Ornith ise çoğu zaman düz metinle yanıt verdi ya da ayrıştırılmış bir araç çağrısı üretmedi. WebBrain için bir sohbet kaydında sondaki düz metin yanıtı sorun olmayabilir, ama bir planlayıcı kıyaslaması bu kararın bir araç olarak temsil edilmesini ister.

Diğer bir yük araç çağrısı oranı. Ornith 88 vakada ayrıştırılmış çağrı üretti. Gemma 4 31B 95 üretti. Yedi vaka, 100 vakalık bir ilk araç kıyaslamasında çok; özellikle de eksik araçlar sınır ve muğlaklık yönetimi etrafında kümeleniyorsa.

## Güncellenmiş yerel/barındırılan bağlam

İşte Ornith'in yakındaki dondurulmuş satırlar arasındaki yeri:

| Model | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

İlginç olan şey Ornith'in hakimiyet kurması değil. Kurmuyor. İlginç olan şey, model kartında tanıtılan kıyaslama olmayan bir tarayıcı planlayıcı görevinde değerlendirilen bir kodlama ajanı modeli olmasına rağmen bu kadar yakına gelmesi.

Birebir eşleşme puanı özellikle iyi: 21/100, bu tabloda Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 ve WebBrain Compass'tan yüksek. Ama birebir ideal çağrılar yalnızca bir mercek. Daha geniş Sonnet hizalama metriği, Gemma 4 31B ve Qwen 3.6 27B'yi önde tutmaya devam ediyor.

## Sonuç

Ornith-1.0-35B güçlü bir yerel model ve Hugging Face'teki kodlama ajanı iddiası yön olarak inandırıcı: modelde belirgin biçimde ajan tabanlı araç kullanımı eğitimi var ve bu kurulumda çok daha hızlı çalışırken WebBrain'in çeşitli metriklerinde Qwen 3.6 35B'yi geçiyor ya da ona denk.

Ama daha güçlü iddia - "hem Gemma4-31B hem de Qwen3.6-35B'den iyi" - WebBrain'in dondurulmuş tarayıcı ajanı planlayıcı kıyaslamasında geçerli değil. Ornith, tüm vakalarda Sonnet hizalaması ve birebir çağrılarda Qwen 3.6 35B'yi kıl payı geçiyor, ama bu kaydedilmiş tabloda Gemma 4 31B daha iyi bir tarayıcı planlayıcısı olarak kalıyor.

WebBrain için Ornith'i ciddi aday kategorisine koyardım, varsayılan model kategorisine değil. Bir sonraki yararlı test, canlı şemalı bir WebBrain çalıştırması ve ardından çok turlu senaryolar. İlk araç yönlendirmesi Ornith'in iyi olduğunu söylüyor; henüz Ornith'in en iyi yerel tarayıcı ajanı olduğunu söylemiyor.

Etiketler: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
