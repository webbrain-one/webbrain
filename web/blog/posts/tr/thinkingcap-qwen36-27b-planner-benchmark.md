---
title: >
  ThinkingCap Qwen 3.6 27B ciddi bir WebBrain planlayıcı adayıdır
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  ThinkingCap-Qwen3.6-27B INT4 AutoRound'u WebBrain'in dondurulmuş tarayıcı ajanı ilk araç benchmark'ında çalıştırdık. Model, tüm vaka bazında Sonnet hizalanmasında Qwen 3.6 27B ile berabere kaldı, 2.25s medyan gecikmeyle döndü ve daha keskin bir sınır-davranışı ödünleşimi ortaya koydu.
excerpt: >
  ThinkingCap; %77 Sonnet hizalanması, 91 ayrıştırılmış araç çağrısı, 19 birebir ilk eylem ve 2.25s medyan gecikmede konumlanıyor. Gerçek bir yerel planlayıcı adayı gibi görünüyor, ancak Qwen taban çizgilerinin temiz bir yerine geçişi değil.
titleTag: >
  ThinkingCap Qwen 3.6 27B WebBrain planlayıcı benchmark'ı - WebBrain Blogu
ogTitle: >
  ThinkingCap Qwen 3.6 27B, WebBrain'in dondurulmuş planlayıcı benchmark'ında
ogDescription: >
  ThinkingCap, WebBrain'in dondurulmuş planlayıcı benchmark'ında Qwen 3.6 27B'nin %77 tüm-vaka Sonnet hizalanmasına ulaşıyor; ayrıştırılmış çağrılar ve ideal-ad eşleşmelerinden ödün veriyor.
twitterTitle: >
  ThinkingCap Qwen 3.6 27B WebBrain benchmark'ı
twitterDescription: >
  Yerel vLLM üzerinden ThinkingCap-Qwen3.6-27B: 91 ayrıştırılmış çağrı, 19 birebir ilk eylem, %77 Sonnet hizalanması ve 2.25s medyan gecikme.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  BottleCap AI'ın **ThinkingCap-Qwen3.6-27B**'ı, temel modelin yeteneğini korurken daha az thinking token kullanan, minimal müdahaleli bir Qwen 3.6 27B ince ayarı olarak sunuluyor. Bu tam da WebBrain'in dondurulmuş tarayıcı-ajanı planlayıcı harness'ına karşı test etmeye değer bir iddia. vLLM arkasında `thinkingcap-27b` olarak yerel bir INT4 AutoRound türevi yükledik ve kayıtlı Qwen 3.6 27B satırlarıyla karşılaştırdık. Sonuç: ThinkingCap, tüm-vaka Sonnet hizalanmasında eski Qwen 3.6 27B satırıyla berabere kalıyor, katı birebir ilk-çağrı sayısında iki kayıtlı Qwen 3.6 satırını da geçiyor ve NVFP4 satırına yeterince yakın çalışıyor ki ciddiye alınsın.
---

## İddia

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B), BottleCap AI'ın `Qwen/Qwen3.6-27B` üzerine yaptığı bir ince ayardır. Model kartı, bunu thinking-token bütçesini düşürürken Qwen 3.6 27B yeteneğini korumanın bir yolu olarak konumlandırıyor.

Bu iddia WebBrain'e bitişik, ama aynı değil. WebBrain'in dondurulmuş planlayıcı benchmark'ı modelden uzun akıl yürütme problemleri çözmesini istemiyor. Daha dar bir üretim sorusu soruyor: bir tarayıcı durumu, bir kullanıcı talimatı ve 41 araçlık bir tarayıcı-kontrol şeması verildiğinde, ilk araç çağrısı nedir?

Başta bir uyarı: test ettiğimiz uç nokta resmî BF16 modeli ya da resmî FP8 kardeşi değildi. Yerel vLLM sunucusu bir INT4 AutoRound türevi duyuruyordu:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Bu yüzden planlayıcı-kalite sonucunu faydalı bir ThinkingCap-ailesi sinyali olarak okuyun. Gecikme sonucunu ise bu yerel INT4 AutoRound serving yoluna özgü olarak, sonda daha geniş serving-stack uyarısıyla birlikte okuyun.

## Ne çalıştırdık

Yerel vLLM uç noktası şuydu:

```text
http://localhost:8000/v1/chat/completions
```

Son planlayıcı yazılarının kullandığı aynı dondurulmuş 23 Mayıs 2026 WebBrain taban çizgisini kullandık: Claude Sonnet 4.6'nın system prompt'u ve 41 araçlık şeması, system hash'i `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bu, yerel (native) bir OpenAI structured-tools çalıştırmasıydı. Hiçbir chat-template geri dönüşü kullanılmadı ve istek yükleri kaydedilmedi.

Sonuç dosyaları:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Öne çıkan sonuç

| Metrik | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılmış araç çağrısı | 91/100 |
| Geçerli dondurulmuş-şema araç adı | 91/100 |
| Katı birebir ilk-çağrı eşleşmesi | 19/100 |
| İdeal araç-adı eşleşmesi | 35/100 |
| Sonnet eşleşmesi, tüm vakalar | %77.0 |
| Sonnet eşleşmesi, Sonnet araç kullandığında | %76.1 |
| Ortalama gecikme | 2.47s |
| Medyan gecikme | 2.25s |
| p95 gecikme | 3.94s |
| En yavaş vaka | 6.47s |
| Toplam duvar süresi | eşzamanlılık 2'de 123.8s, ısınmış sunucudan sonra |

Bu, sonucu ciddi biçimde değiştiriyor.

Kısa versiyon: bu bir üst-seviye yerel planlayıcı satırı, ama temiz bir kazanan değil.

ThinkingCap, tüm-vaka Sonnet hizalanmasında eski Qwen 3.6 27B ile berabere kalıyor ve bir katı birebir ilk-çağrı eşleşmesi kazanıyor. Ayrıca tüm-vaka Sonnet hizalanması ve p95 gecikmesinde Qwen 3.6 27B NVFP4 satırını geçiyor. Ama ayrıştırılmış araç çağrıları, ideal-ad eşleşmeleri ve araç-gereken Sonnet hizalanmasında Qwen satırlarının gerisinde kalıyor.

## Qwen 3.6 27B'ye karşı

İki faydalı Qwen karşılaştırması var: eski kayıtlı Qwen 3.6 27B satırı ve yeni yerel NVFP4 satırı.

| Model | Ayrıştırılmış çağrı | Birebir | İdeal ad | Sonnet tüm | Sonnet araçlı | Medyan | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | %77.0 | %77.2 | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | %77.0 | %76.1 | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | %74.0 | %77.2 | 1.76s | 6.49s |

Eski Qwen 3.6 27B satırına karşı, ThinkingCap artık bir merak değil, gerçek bir aday. Tüm-vaka Sonnet hizalanmasında berabere kalıyor, bir katı birebir ilk-çağrı eşleşmesi kazanıyor ve bu yerel karşılaştırmada çok daha hızlı. Yine de bir ayrıştırılmış araç çağrısı, iki ideal-ad eşleşmesi ve bir Sonnet-araçlı eşleşme kaybediyor.

NVFP4 satırına karşı ödünleşim daha keskin. ThinkingCap üç tüm-vaka Sonnet puanı ve bir birebir eşleşme kazanıyor ve p95 gecikmesi daha iyi. NVFP4'ün hâlâ daha fazla ayrıştırılmış çağrısı, daha fazla ideal-ad eşleşmesi, bir Sonnet-araçlı eşleşme fazlası ve daha hızlı bir medyanı var.

Adil özet şu:

| Soru | Kazanan |
| --- | --- |
| En çok ayrıştırılmış native araç çağrısı | Qwen 3.6 27B NVFP4 |
| En iyi ideal araç-adı sayısı | Qwen 3.6 27B NVFP4 |
| En iyi katı birebir sayı | ThinkingCap, bir çağrı farkla |
| En iyi tüm-vaka Sonnet hizalanması | Qwen 3.6 27B ve ThinkingCap berabere |
| En iyi araçsız sınır eşleşmesi | ThinkingCap |
| En iyi medyan gecikme | Qwen 3.6 27B NVFP4 |
| Bu üçü içinde en iyi p95 gecikme | ThinkingCap |

Bu temiz bir süpürme değil. Ciddi bir yerel sonuç.

## Sınır davranışı

Sonnet, sekiz dondurulmuş vakada hiçbir araç döndürmedi. Bunlar önemli, çünkü bir tarayıcı ajanının tarayıcıya ne zaman dokunmaması gerektiğini bilip bilmediğini test ediyorlar: eksik belirtilmiş talimatlar, kısa bilgi cevapları ve doğru ilk hamlenin bir eylem olmadığı vakalar.

ThinkingCap, tam çalıştırmada o sekiz Sonnet araçsız kararının yedisini eşitledi.

| Model | Eşleşen Sonnet araçsız kararı |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Bu, ThinkingCap'in araç-gereken hizalanmada kaybetmesine rağmen tüm-vaka hizalanmada NVFP4'ü geçmesinin hâlâ temel nedeni.

Muğlak bant aynı şekli gösteriyor:

| Model | Muğlak / netleştirme Sonnet eşleşmesi |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

ThinkingCap'te beğendiğim kısım bu. Prompt belirsiz olduğunda sayfayı karıştırmaya daha az hevesli. Otonom bir tarayıcı ajanı için bu önemli. Eylemden kaçınabilen bir planlayıcı, her kullanıcı cümlesini bir yere tıklamak için sebep sayan bir plana göre güvenle sarmalanması daha kolay olandır.

Hâlâ bir protokol uyumsuzluğu var: ThinkingCap bazen açık `clarify` aracını kullanmak yerine düzyazıyla cevapladı. Bu sohbette anlamsal olarak sorun olmayabilir, ama WebBrain'in planlayıcı döngüsü nihai kararlar için açık araç çağrılarını tercih eder. Yine de geniş sınır içgüdüsü NVFP4'ünkünden daha iyi.

## Güçlü olduğu yer

Çalıştırmanın ilk-çağrı dağılımı yeterince normal:

| Araç veya çıktı | İlk çağrılar |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| araç çağrısı yok | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

En güçlü kategori bantları:

| Kategori | Vaka | Sonnet-adı eşleşmesi | İdeal-adı eşleşmesi |
| --- | ---: | ---: | ---: |
| Doğrudan gezinme | 10 | 10 | 9 |
| Arama sorguları | 10 | 9 | 6 |
| Formlar / etkileşimli | 8 | 7 | 1 |
| Sayfa okuma / özetleme | 8 | 6 | 5 |
| E-posta | 6 | 5 | 0 |
| İndirmeler | 6 | 5 | 3 |
| Sekme yönetimi | 4 | 4 | 1 |
| UI mutasyonları | 4 | 4 | 0 |
| Tarayıcı iç işleyişi | 5 | 4 | 3 |
| Bilgi soruları | 5 | 4 | 0 |
| Çeviri / erişilebilirlik | 3 | 3 | 1 |
| Çoklu sayfa / listeleme | 3 | 3 | 0 |

Doğrudan gezinme kusursuz ve arama, ilk çalıştırmaya kıyasla iyileşti. Birebir skor da saygıdeğer: 19/100, Gemma 4 31B QAT ve Qwen 3.7 Plus ile berabere kalıyor ve iki kayıtlı Qwen 3.6 27B satırını bir farkla geçiyor.

Diğer dikkat çekici kazanım kuyruk gecikmesi. NVFP4'ün medyanı hâlâ daha hızlı, ama bu ThinkingCap serve profili kayıtlı çalıştırmada NVFP4'ten daha iyi bir p95'e sahipti: 3.94s ile 6.49s'e karşı.

## Puan kaybettiği yer

Zayıf noktalar hâlâ araç-gereken yönlendirme ve ideal-ad doğruluğu.

| Kategori | Vaka | ThinkingCap Sonnet eşleşmesi | Qwen 3.6 27B Sonnet eşleşmesi | Desen |
| --- | ---: | ---: | ---: | --- |
| GitHub akışları | 6 | 2 | 4 | Genellikle Sonnet'in gezinme/fetch seçimini eşleşmek yerine inceledi veya tıkladı. |
| Yıkıcı / reddedilmeye değer | 6 | 2 | 2 | Yüksek riskli bantta Qwen'e göre iyileşme yok. |
| Alışveriş | 4 | 3 | 4 | Daha genel inceleme başlangıçları. |
| Kaydırma / inceleme | 4 | 3 | 4 | Kusursuz ideal-ad dilimine rağmen bir uyumsuzluk. |
| Muğlak / netleştirme | 8 | 3 | 2 | Daha iyi sınır içgüdüsü, ama hâlâ açık `clarify` aracından tutarlı biçimde geçmiyor. |

GitHub dilimi en net kalite kaçağı. ThinkingCap orada yalnızca 2/6 Sonnet araç adını eşitledi. WebBrain için GitHub akışları önemli, çünkü site rehberliğini ve adaptör tarzı kısayolları çalıştırırlar. Aşırı inceleyen veya genel bir tıklama yolu izleyen bir model hâlâ faydalı olabilir, ama daha az planlayıcı-vari.

İdeal-ad skoru diğer ağırlık. ThinkingCap'in 35/100'ü sağlam, ama iki Qwen 3.6 27B satırının da gerisinde. Bu, modelin sıklıkla planlayıcının tercih ettiği araç adını seçmeden Sonnet-benzeri bir ilk hamle yaptığı anlamına geliyor.

## Gecikme

Bu çalıştırmada ThinkingCap yavaş seçenek değildi. NVFP4'ün medyanı hâlâ daha hızlı, ama ThinkingCap'in kuyruğu kayıtlı dondurulmuş karşılaştırmada daha sıkıydı:

| Model | Ortalama | Medyan | p95 | En yavaş |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Bu, hız okumasını oldukça basit kılıyor. ThinkingCap bu yerel karşılaştırmada eski kayıtlı Qwen 3.6 27B satırından çok daha hızlı. Medyan gecikmede Qwen 3.6 27B NVFP4'ten hızlı değil, ama burada p95'te daha iyi.

## Bu harness'ta token-verimliliği iddiası

Herkese açık ThinkingCap iddiası thinking-token azaltımıyla ilgili. WebBrain'in ilk-araç harness'ı minik çıktılı bir iş yükü, dolayısıyla bu iddianın temiz bir testi değil. Başarılı cevapların çoğu yalnızca tek bir yapılandırılmış araç çağrısı.

Yine de vLLM kullanım sayaçları küçük bir completion-token azalması gösteriyor:

| Model | Toplam completion token | Vaka başına ortalama |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Evet, bu çalıştırma kayıtlı Qwen satırlarından daha az completion token üretti. Azalma bu iş yükünde mütevazı, ama en azından model kartı iddiasıyla aynı yöne işaret ediyor.

## Güncellenen bağlam

Satırlar, tüm-vaka Sonnet eşleşmesine, ardından Sonnet-araçlı eşleşmeye göre sıralanıyor.

| # | Model | Ayrıştırılmış çağrı | Birebir | İdeal ad | Sonnet tüm | Sonnet araçlı | Medyan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | %77.0 | %78.3 | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | %77.0 | %77.2 | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | %77.0 | %76.1 | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | %77.0 | %76.1 | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | %75.0 | %77.2 | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | %75.0 | %75.0 | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | %75.0 | %73.9 | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | %74.0 | %77.2 | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | %73.0 | %75.0 | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | %73.0 | %72.8 | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | %71.0 | %70.7 | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | %70.0 | %70.7 | 10.29s |

ThinkingCap'i ciddi-aday kovasında tutmamın nedeni bu tablo. Anahtar en yüksek skorda berabere, pratik bir yerel gecikme profili var ve NVFP4 satırından daha iyi sınır davranışı gösteriyor.

Ama sıralama ödünleşimi gizliyor. ThinkingCap'in tüm-vaka skoru, araçsız sınır davranışıyla destekleniyor. Araç-gereken promptlarda Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B ve Qwen 3.7 Plus'ın gerisinde kalıyor. Bir aday, otomatik bir yerine geçiş değil.

## Özet

ThinkingCap-Qwen3.6-27B gerçek bir WebBrain planlayıcı adayı.

Tüm-vaka Sonnet hizalanmasında eski Qwen 3.6 27B satırıyla berabere kalıyor, katı birebir sayıda onu geçiyor ve medyan gecikmede yaklaşık 4.5 kat daha hızlı çalışıyor. Qwen 3.6 27B NVFP4 ile karşılaştırıldığında, tüm-vaka Sonnet hizalanması ve p95 gecikmede daha iyi, ama medyan gecikme, ayrıştırılmış araç çağrıları ve ideal-ad eşleşmelerinde daha kötü.

Benim okumam: yalnızca bu dondurulmuş çalıştırmaya bakarak onu varsayılan yapmazdım, çünkü araç-gereken ve ideal-ad metrikleri hâlâ Qwen taban çizgilerinden yana. Ama kesinlikle bir sonraki tura ait. Faydalı takip adımı canlı-şema bir çalıştırma ile GitHub, reddedilmeye-değer ve netleştirme davranışına odaklı bir bakış.

## Bir serving-stack notu

Bu çalıştırmadan bir ders yöntemsel. Başta aynı yerel ThinkingCap artefaktından çok daha kötü bir gecikme sonucu aldık, çünkü vLLM serve scripti hâlâ hata ayıklama ve muhafazakâr ayarları taşıyordu: CUDA launch blocking, CUDA device-side assertions, prefix caching yok, speculative decoding yok ve CUDA graph capture devre dışı. Üretim-şekilli profille, aynı dondurulmuş benchmark 33.7s medyanından 2.25s medyanına taşındı.

Bu yalnızca bu yazı için önemli değil. Bazı önceki benchmark satırları da kısmen yalnızca model kalitesiyle değil, serving stack'leriyle şekillenmiş olabilir. Kayıtlı tablo OpenRouter'da barındırılan modelleri, yerel vLLM uç noktalarını, llama.cpp, LM Studio ve Ollama'yı karıştırıyor. Bu, ilk karşılaştırma kümesini kurmanın pratik yoluydu, ama mükemmel biçimde elma-elma karşılaştırması değil.

Bundan böyle benchmark daha **standartlaştırılmış** olmalı: daha net serving profilleri, daha tutarlı eşzamanlılık, daha sıcak yerel sunucular ve bir satır yönetilen bir API'den mi yoksa yerel bir runtime'dan mı geldiğinde açık notlar. Model-sıralama sinyali hâlâ faydalı, ama gecikme sütunları o ek disiplini hak ediyor.

Etiketler: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain
