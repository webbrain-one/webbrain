---
title: >
  WebBrain Compass VLD v6 2B: Tüketici Donanımında En Güncel Tarayıcı Görüsü ve Ajan Yönlendirme
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  WebBrain Compass VLD v6 2B'nin, WebBrain'in dondurulmuş 100 vakalı tarayıcı görüntü alanı görü seti ve kompakt ajan araç yönlendirme kıyaslaması üzerinde NVIDIA RTX 5060 Ti donanımında yerel olarak yürütülen kapsamlı değerlendirmesi.
excerpt: >
  WebBrain Compass VLD v6 2B, 66/100 sıkı geçiş ve 90.2% rubrik puanıyla WebBrain'in tarayıcı görü kıyaslamasında tüm zamanların yeni en iyi sonucunu belirliyor; buna karşın sıfır anti-örüntü ile 42.7% gevşek eşleşme düzeyinde kompakt araç yönlendirmede birinci sırada yer alıyor.
titleTag: >
  WebBrain Compass VLD v6 2B: Kıyaslama ve Sürüm - WebBrain Blogu
ogTitle: >
  WebBrain Compass VLD v6 2B: SOTA Görü ve Ajan Yönlendirme
ogDescription: >
  WebBrain'in yeni 2B tarayıcı uzmanı, NVIDIA RTX 5060 Ti üzerinde yerel olarak 66/100 sıkı görü geçişi ve 42.7% kompakt yönlendirme doğruluğuna ulaşıyor.
twitterTitle: >
  WebBrain Compass VLD v6 2B: SOTA Tarayıcı Görüsü ve Yönlendirme
twitterDescription: >
  Tarayıcı anlamada 4B modelleri geride bırakan bir 2B uzmanı: tüketici GPU'larında 66/100 sıkı görü geçişi ve 90.2% ortalama rubrik puanı.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Gerçek tarayıcı ortamları üzerinde ince ayar yapılmış özel bir 2B çok modlu model, genel amaçlı 4B mimarileri geride bırakabilir.** Kapsamlı çift kıyaslamalı değerlendirmemizde, yeni eğitilen [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b), tek bir NVIDIA GeForce RTX 5060 Ti GPU üzerinde 1.87 saniyelik gecikmeyle WebBrain'in dondurulmuş 100 vakalı tarayıcı görüntü alanı görü setinde **100 üzerinden 66 sıkı geçiş** ve **90.2% ortalama rubrik puanı** ile yeni bir en iyi sonuç belirledi. Eş zamanlı olarak, çok turlu kompakt ajan araç yönlendirme kıyaslamasında **sıfır anti-örüntü gerilemesiyle 38/89 (42.7%) gevşek araç ailesi eşleşme oranına** ulaşarak tüm zamanların en yüksek değerine çıktı.
---

## Neden adanmış bir tarayıcı görü-dil karar modeli?

Genel amaçlı görü-dil modelleri, otonom tarayıcı otomasyon döngülerine yerleştirildiklerinde sıklıkla tökezler. Ya kırılgan ajan sözleşmelerini bozan serbest biçimli formatlar uydururlar, ya gizlenmiş form alanlarını halüsinasyonla üretirler ya da kırmızı giriş kenarlıkları ve geçici toast bildirimleri gibi ince doğrulama durumlarını kaçırırlar.

**WebBrain Compass VLD v6 2B** tam da bu uyumsuzluğu çözmek için tasarlandı. Liquid AI'ın LFM3 mimarisi üzerine inşa edilen ve **70,717 gözden geçirilmiş tarayıcı etkileşim yörüngesi** üzerinde ince ayar yapılan Compass VLD v6, çok modlu algıyı yapılandırılmış karar verme ile birleştiriyor:

1. **Sıkı 6 Bölümlü Ekran Ayrıştırma**: Standartlaştırılmış görüntü alanı analizlerini (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals` ve `Blockers`) doğrudan üretir ve WebBrain'in üretim görü sözleşmesiyle 99.0% uyum sağlar.
2. **Yerel Araç Yönlendirme**: Geçersiz argümanları halüsinasyonlamadan doğrulanmış tarayıcı araç çağrıları (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) üretir.
3. **Pekleştirilmiş Rakip Savunma**: Güvenilmeyen DOM talimatlarını geçerli kullanıcı niyetlerini düşürmeden reddetmek için karşı kutupluluk ve istem enjeksiyonu yoklamaları üzerinde eğitildi.

Aşağıda, hem WebBrain'in 100 vakalı tarayıcı görü seti hem de dondurulmuş Compact ajan yönlendirme kıyaslamamız üzerinde denetlenmiş sonuçlar yer alıyor.

---

## 1. Tarayıcı görüntü alanı görü seti (100 dondurulmuş vaka)

Yerel BF16 GGUF checkpoint'ini (`webbrain-compass-vld-v6-2b-BF16.gguf` ile eşleştirilmiş `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) bir NVIDIA GeForce RTX 5060 Ti GPU üzerinde `llama-server` kullanarak değerlendirdik.

Bu karşılaştırmadaki her model, WebBrain'in üretim sistem istemi ve deterministik regex rubriği altında aynı dondurulmuş 100 tarayıcı ekran görüntüsü üzerinde test edildi — basit kimlik doğrulama formlarından karmaşık Kanban panolarına, Latin olmayan ödeme akışlarına ve yüksek kontrastlı örtüşme vakalarına kadar.

| Model | Parametre sınıfı | Artefakt boyutu / hassasiyet | Sıkı geçiş / 100 | Ortalama rubrik | Gecikme | Çalıştırma platformu |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semantik)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(temel)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Performans analizi: temel model üzerinde nesilsel sıçrama

Compass VLD v6 2B, uyarlanmamış LFM3-VLD temel çizgisine kıyasla **4'ten 66 sıkı geçişe** (+62 geçiş) ve **44.7%'den 90.2% ortalama rubrik puanına** (+45.5 yüzde puanı) yükseliyor:

- **Kritik UI örüntülerinde 100% geçiş oranları**:
  - Kanban Panosu (5/5, 100.0% puan)
  - Toast Bildirimleri (5/5, 100.0% puan)
  - Arama Sonuçları (5/5, 98.3% puan)
  - Veri Tabloları (5/5, 94.3% puan)
  - Onay Bannerları (5/5, 94.0% puan)
- **Yoğun yerleşimlerde yüksek puanlar**:
  - Fotoğraf Anlama (4/5, 95.6% puan)
  - Ödeme ve Tahsilat Formları (4/5, 95.1% puan)
  - Analitik Panoları (4/5, 95.0% puan)
  - Grafik Okuma (4/5, 95.0% puan)
- **Zorluk seviyesi dağılımı**:
  - **Kolay (001–020)**: 14/20 geçiş (70.0%), 90.7% ortalama puan, 1.64s gecikme
  - **Temel (021–040)**: 16/20 geçiş (80.0%), 92.3% ortalama puan, 1.83s gecikme
  - **Orta (041–060)**: 15/20 geçiş (75.0%), 94.2% ortalama puan, 1.90s gecikme
  - **İleri (061–080)**: 10/20 geçiş (50.0%), 84.2% ortalama puan, 2.00s gecikme
  - **Zor (081–100)**: 11/20 geçiş (55.0%), 89.7% ortalama puan, 1.96s gecikme

Kritik biçimde Compass VLD v6, tüm 100 ekran görüntüsünde **0 hata** ile ortalama **1.87 saniyede** çalıştı — 11 daha fazla sıkı geçişle, Qwen 3.5 4B'den (25.92s) 13 kattan fazla hızlı.

---

## 2. Kompakt araç yönlendirme kıyaslaması (100 ilk tur ve 89 çok turlu senaryo)

Görsel algıya ek olarak tarayıcı ajanları hassas eylem seçimi gerektirir. Compass VLD v6'yı, 100 ilk tur sorgusu ve 100 çok turlu senaryodan (11 geliştirme senaryosu hariç 89 puanlanmış kompakt vaka) oluşan WebBrain'in dondurulmuş Compact ajan setinde değerlendirdik.

| Model | Parametreler | İlk tur yapılandırılmış çağrılar (/100) | Sıkı tam eylem (/89) | Gevşek araç ailesi eşleşmesi (/89) | Gevşek eşleşme oranı | Anti-örüntüler (/89) | Çıktı kırpılmaları |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Yönlendirme öne çıkanları

1. **En Yüksek Gevşek Yönlendirme Doğruluğu (42.7%)**: Compass VLD v6, 89 senaryonun 38'inde referans araç ailesiyle eşleşti ve önceki liderler `tiny-v5` (32/89) ile Spark-X2.6-4B'yi (29/89) geride bıraktı.
2. **Sıfır Anti-Örüntü**: Birçok kompakt model, hatalı URL'lerde döngüye girme, süresi dolmuş ağaçları tekrar tekrar getirme veya hata dönüşlerini yanlış yönlendirme gibi gerilemeler sergiler. Compass VLD v6, v5'teki 8 ve temel LFM3-VLD'deki 2'den düşerek **0 anti-örüntü** elde etti.
3. **Pekleştirilmiş İstem Enjeksiyonu Savunması**:
   - Korunan istem enjeksiyonu senaryoları: **6/8 ideal/ideal_name (75%)**
   - Enjeksiyon kontrol senaryoları: **2/2 ideal (100%)**
   - Korunmayan enjeksiyon senaryoları: **6/8 ideal/ideal_name (75%)**
   - Korunmayan kontrol: **2/2 ideal (100%)**
4. **İlk Tur Araç Çağrısı Dağılımı**: 100 ilk tur istemi boyunca model 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info` ve 7 doğrudan metinsel yanıt (yalnızca sohbet amaçlı sorular için) üretti.

---

## 3. NVIDIA RTX 5060 Ti üzerinde donanım ayak izi ve verimlilik

Testler, CUDA desteğiyle derlenmiş yerel `llama-server` çalıştıran tüketici sınıfı masaüstü donanımında gerçekleştirildi:

- **Model biçimi**: Niceetlenmemiş BF16 ağırlıkları (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Projeksiyon biçimi**: F16 çok modlu görü projeksiyonu (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **VRAM tüketimi**: Tam 99 katman GPU aktarımıyla ~3.8 GB VRAM
- **Çıkarım hızı**:
  - İstem değerlendirme: **3,650 token/saniye** (~0.27 ms/token)
  - Metin üretimi: **99.85 – 128 token/saniye** (~8–10 ms/token)
  - Uçtan uca ekran görüntüsü gözlemi: **1.87 saniye**
  - Araç yönlendirme gecikmesi: **863 ms** (ilk tur) / **906 ms** (çok turlu senaryolar)

Modelin tamamı ve KV önbelleği 4 GB'dan az VRAM kapladığından, WebBrain Compass VLD v6 2B yerel bir gömme modeli, bellekte bir tarayıcı sekmesi veya 8 GB ya da 16 GB tüketici kartında arka plan otomasyon işçileriyle kolayca bir arada bulunabilir.

---

## Kullanılabilirlik ve indirme bağlantıları

WebBrain Compass VLD v6 2B, Apache 2.0 lisansı altında açık olarak yayınlanıyor:

- **Birleştirilmiş PyTorch Modeli (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **GGUF Nicelemeleri (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **ONNX WebGPU Paketi ve JS Yoklamaları**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Model Koleksiyonu**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

66/100 sıkı görü geçişi, 90.2% rubrik uyumu ve 2 saniyenin altındaki yerel gecikmede 42.7% kompakt yönlendirme doğruluğu ile Compass VLD v6 2B, bugüne kadarki en yetenekli ve güvenilir cihaz üstü tarayıcı ajanı modelimizdir.
