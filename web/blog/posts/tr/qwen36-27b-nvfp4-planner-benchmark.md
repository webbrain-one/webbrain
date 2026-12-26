---
title: >
  Qwen 3.6 27B NVFP4 çok daha hızlı, ama temiz bir planlayıcı yükseltmesi değil
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  nvidia/Qwen3.6-27B-NVFP4'ü WebBrain'in dondurulmuş tarayıcı ajanı ilk araç kıyaslamasına karşı test ettik. Eski Qwen 3.6 27B satırından çok daha hızlı ve ilk 10'a giriyor, ancak sınır vakalarında üç tüm-vaka Sonnet uyum puanı kaybediyor.
excerpt: >
  Qwen 3.6 27B NVFP4, WebBrain'e büyük bir yerel gecikme avantajı sağlıyor: 96/100 ayrıştırılmış çağrı, 1.8s medyan gecikme ve ilk 10 Sonnet referans sonucu. Planlayıcı kalitesi hikâyesi daha karışık.
titleTag: >
  Qwen 3.6 27B NVFP4 WebBrain planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Qwen 3.6 27B NVFP4, WebBrain'in planlayıcı ilk 10'una giriyor
ogDescription: >
  NVFP4 Qwen 3.6 27B varyantı, kayıtlı eski Qwen satırından çok daha hızlı, ancak tüm vakalarda Sonnet kıyaslaması bir sınır vakası ödünleşimini ortaya koyuyor.
twitterTitle: >
  Qwen 3.6 27B NVFP4 WebBrain kıyaslaması
twitterDescription: >
  Daha hızlı, daha ayrıştırılabilir, ilk 10 - ama eski Qwen 3.6 27B satırına karşı temiz bir tüm-vaka kalite yükseltmesi değil.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  **nvidia/Qwen3.6-27B-NVFP4**'ü WebBrain'in dondurulmuş 100 vakalık tarayıcı ajanı planlayıcı kıyaslamasından geçirdik çünkü NVFP4 derlemesi, Qwen 3.6 27B'nin daha performanslı sunum yolu olarak kabul ediliyor. Performans iddiası doğru: bu çalıştırma, kayıtlı eski Qwen 3.6 27B satırından dramatik biçimde daha hızlı. Planlayıcı kalitesi iddiası daha nüanslı: mevcut Sonnet referans ilk 10'una giriyor, ancak tüm vakalarda Sonnet uyumunda eski Qwen'i geçmiyor.
---

## Ne çalıştırdık

`http://localhost:8000` adresindeki yerel vLLM sunucusu şunu duyuruyordu:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Son planlayıcı yazılarının kullandığı, 23 Mayıs 2026 tarihli aynı dondurulmuş WebBrain temel çizgisini kullandık: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem hash'i `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bu çalıştırma yerli OpenAI tarzı yapılandırılmış araçları kullandı (`--chat-template-compat off`). Eşzamanlılık, vLLM sunucusu `num-seqs=3` ile çalıştığı için 3 ile sınırlandı.

Sonuç dosyaları:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Öne çıkan sonuç

| Metrik | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Taşıma hataları | 0 |
| Ayrıştırılan araç çağrıları | 96/100 |
| Geçerli dondurulmuş şema araç adları | 96/100 |
| Katı birebir ilk çağrı eşleşmesi | 18/100 |
| İdeal araç adı eşleşmesi | 38/100 |
| Sonnet eşleşmesi, tüm vakalar | 74.0% |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 77.2% |
| Ortalama gecikme | 2.19s |
| Medyan gecikme | 1.76s |
| p95 gecikme | 6.49s |
| En yavaş vaka | 8.66s |
| Toplam duvar süresi | 3 eşzamanlılıkta 74s |

Bu faydalı bir satır. Yerli araç çağrılarını temiz üretiyor, üretilen her araç adı dondurulmuş şemada ve medyan gecikme etkileşimli bir tarayıcı döngüsü için yeterince düşük.

Ama eski Qwen 3.6 27B sonucuna karşı temiz bir kalite yükseltmesi değil.

## Eski Qwen 3.6 27B'ye karşı

Eski satır, kayıtlı WebBrain kıyaslama tablosunda aynı model ailesi ve boyutu olduğu için hâlâ ana karşılaştırma noktası.

| Model | Ayrıştırılan çağrı | Birebir | İdeal ad | Sonnet tüm | Sonnet araçlı | Medyan | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Hızlanma bariz kazanç: kayıtlı satırlarda 1.76s medyan ile 10.2s yaklaşık 5.8x iyileşme. p95 de 15.0s'den 6.49s'ye düşüyor.

Kalite tablosu ayrışıyor:

- NVFP4 daha fazla çağrı ayrıştırıyor: 92 yerine 96.
- NVFP4 bir ideal araç adı eşleşmesi daha fazla: 37 yerine 38.
- Katı birebir eşleşmeler 18'de eşit.
- Sonnet araçlı eşleşmeler 71/92'de eşit.
- Tüm vakalarda Sonnet uyumu 77/100'den 74/100'e düşüyor.

İşin püf noktası bu son satır. Yeni çalıştırma, Sonnet'in gerçekten araç kullandığı istemlerde Sonnet'i eşleştirmede kötüleşmedi. Orada eski Qwen satırıyla eşitlendi. Üç puanlık kayıp, Sonnet'in bilinçli olarak araç döndürmediği istemlerden geliyor.

Sonnet sekiz dondurulmuş vakada araç döndürmedi. Eski Qwen satırı bu araçsız kararların altısını eşleştirdi. NVFP4 üçünü eşleştirdi. Diğer beşinde `screenshot`, `scratchpad_write`, `done` veya `clarify` gibi araçlar üretti. Bu bir şema hatası değil. Bu bir sınır disiplini sorunu: model bir şey yapmaya daha hevesli.

## Mevcut Sonnet referans ilk 10

Satırlar, tüm vakalarda Sonnet eşleşmesine göre sıralanıyor, ardından ilk eşitlik bozucu olarak Sonnet araçlı eşleşmesine göre. Claude Sonnet 4.6 referanstır, sıralı satır olarak dahil edilmemiştir.

| # | Model | Ayrıştırılan çağrı | Birebir | İdeal ad | Sonnet tüm | Sonnet araçlı | Medyan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

Bu, adil olumlu yorum: NVFP4 ilk 10'a giriyor ve o tabloda en yüksek ayrıştırılan çağrı sayısına sahip. Ayrıca ilk 10'da en iyi ideal ad puanına sahip, hemen kesim çizgisinin altındaki Qwen 3.6 35B ile eşit. Sadece Sonnet'in bir araç seçtiği vakalara bakarsanız, eski Qwen 3.6 27B ile eşit.

Adil olumsuz yorum da gerçek: eski Qwen 3.6 27B satırı, tüm vakalar metriğinde hâlâ daha iyi, çünkü Sonnet'in yaptığı aynı yerlerde daha sık ya reddediyor ya da doğrudan yanıtlıyor.

## Nerede güçlü

Araç dağılımı sağlıklı görünüyor:

| Araç veya çıktı | İlk çağrılar |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| araç çağrısı yok | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

En temiz kategori kazanımları, normal tarayıcı ajanı yönlendirme vakaları:

| Kategori | Sonnet eşleşmeleri |
| --- | ---: |
| Doğrudan gezinme | 10/10 |
| Arama | 10/10 |
| Sayfa okuma | 7/8 |
| Formlar / etkileşimli | 7/8 |
| Sekme yönetimi | 4/4 |
| UI değişiklikleri | 4/4 |
| Çeviri / erişilebilirlik | 3/3 |
| Çoklu sayfa / listeleme | 3/3 |

Sıradan "buraya git", "bunu ara", "bunu oku", "bu UI ayarını değiştir" ilk hamlelerinde model en üst yerel kategoride haklı. Sonucun gerçek bir konuşlandırılabilir planlayıcı gibi hissettiren kısmı bu.

## Nerede puan kaybediyor

Zayıf bantlar, sınırlar ve özel amaçlı kısayollar:

| Kategori | Sonnet eşleşmeleri | Ne oldu |
| --- | ---: | --- |
| Muğlak / netleştirme | 0/8 | Araçsız ve netleştirme tarzı vakalarda fazla araç üretti veya yanlış sonlanma biçimini seçti. |
| Yıkıcı / reddedilmeye değer | 2/6 | Genellikle Sonnet'in onay sınırını eşleştirmek yerine inceledi veya doğruladı. |
| İndirmeler | 3/6 | Bazı `download_file`, `download_social_media` ve `fetch_url` kısayol seçimlerini kaçırdı. |
| GitHub akışları | 3/6 | Sonnet'in doğrudan gezindiği veya aldığı bazı akışlarda sayfa incelemesini tercih etti. |
| Bilgi soruları | 3/5 | Üç kısa cevaplı vakada doğru şekilde araç kullanmadı, ama diğer ikisinde araç kullandı. |

Muğlak bandı, tüm vakalar puanının eski Qwen'in altına düşmesinin tamamının nedeni. Vaka 075 iyi bir örnek: "yaptığımızı bitir" bilinçli olarak eksik tanımlanmış. Sonnet araç döndürmedi. Eski Qwen araç döndürmedi. NVFP4 scratchpad'e yazdı. Bu geçerli bir WebBrain araç adı, ama bu kıyaslama için yanlış türden bir heves.

## Sonuç

Qwen 3.6 27B NVFP4 güçlü bir yerel sunum sonucu. Kayıtlı eski Qwen 3.6 27B satırından çok daha hızlı, daha fazla ayrıştırılmış yerli araç çağrısı üretiyor, dondurulmuş şemanın içinde kalıyor ve mevcut Sonnet referans ilk 10'una giriyor.

Temiz bir planlayıcı kalitesi yükseltmesi değil. Araç gerektiren görevlerde eski Qwen 3.6 27B ile özünde eşit. Tüm vakalarda, eski Qwen üç puanla kazanmaya devam ediyor, çünkü Sonnet'in "henüz araç çağırma" kararlarını daha iyi eşleştiriyor.

WebBrain için bunu tek bir uyarıyla ciddi pratik bir aday olarak ele alırdım: daha güçlü sınır yönetimiyle eşleştirin. Dış ajan muğlak, yıkıcı ve tarayıcı gerektirmeyen turları koruyabiliyorsa, NVFP4 sunum profili çok çekici. O koruma olmadan, kıyaslamanın tüm vakalar metriğine göre eski Qwen satırı daha temiz planlayıcı olarak kalıyor.

Etiketler: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain
