---
title: >
  Tiny Vision Models Compared III: WebBrain'ın katı tarayıcı rubriği altında LFM3-VLD ve MiniCPM-V 4.7
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  LFM3-VLD-2B ve MiniCPM-V 4.7 1B'nin çift NVIDIA RTX 5060 Ti GPU'da yerel olarak değerlendirildiği resmi 100 senaryoluk tarayıcı görüsü benchmark'ı. Format uyumu, ground-truth görsel algı ve yerel 2B-altı gecikme.
excerpt: >
  WebBrain'ın dondurulmuş 100 senaryoluk tarayıcı viewport görü paketinde LFM3-VLD-2B ve MiniCPM-V 4.7 1B'nin sınanması, iki modelin hikâyesini ortaya çıkarıyor: katı formatlama disiplinine karşılık ham görsel algı.
titleTag: >
  Tiny Vision Models Compared III: LFM3-VLD ve MiniCPM-V 4.7 - WebBrain Blogu
ogTitle: >
  Tiny Vision Models Compared III: LFM3-VLD ve MiniCPM-V 4.7
ogDescription: >
  En yeni kompakt görü modelleri WebBrain'ın 100 senaryolu ekran görüntüsü benchmark'ında nasıl performans gösteriyor? LFM3-VLD-2B ve MiniCPM-V 4.7, RTX 5060 Ti GPU'larda yerel olarak değerlendirildi.
twitterTitle: >
  LFM3-VLD ve MiniCPM-V 4.7, WebBrain'ın tarayıcı görü paketinde test edildi
twitterDescription: >
  100 senaryoluk bir tarayıcı görüsü kapışması: format uyumu, OCR doğruluğu ve çift NVIDIA RTX 5060 Ti GPU üzerinde yerel gecikme.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Küçük bir multimodal model keskin bir görsel algıya sahip olabilir ve yine de kırılgan bir ajan sözleşmesinde başarısız olabilir.** En yeni 100 senaryoluk tarayıcı viewport kapışmamızda [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) ve [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf), çift NVIDIA RTX 5060 Ti GPU üzerinde karşı karşıya geldi. LFM3-VLD-2B disiplinli olduğunu kanıtladı; altı bölümlük sözleşmeye sıkı sıkıya uyarak 4 tam geçiş ve 44.7% ortalama rubri puanı aldı. MiniCPM-V 4.7, tam sayılı regex'imizin altında 0 sıkı geçiş aldı çünkü öndeki rakamları `1)` ile `6)` markdown etiketleri lehine düşürdü; yine de gerçek bölüm içeriğine göre puanlandığında MiniCPM, yıldıran 1.3 saniyelik gecikmede **37 sıkı geçiş ve 68.2% ortalama puana** fırladı.
---

## Genişletilmiş kompakt görü tablosu

Önceki [Tiny Vision Models Compared II](/blog/tiny-vision-models-compared-ii) raporumuzu takiben, 2026'nın sonunda yayımlanan kompakt multimodal modellerin en yeni neslini değerlendirdik. 

İki yeni model de özelleştirilmiş NVIDIA GeForce RTX 5060 Ti GPU'larda `llama-server` kullanılarak 4-bit niceleme (Q4_K_M GGUF) ile tamamen çevrimdışı çalıştırıldı. Bu benchmark'ta değerlendirilen her model, aynı 100 tutulmuş tarayıcı ekran görüntüsüyle (temiz açılış sayfalarından yoğun analitik panolarına, çok dilli ödeme akışlarına ve örtülü modalara), birebir üretim sistem istemiyle ve deterministik puanlama rubriğiyle karşılaştı.

| Model | Parametre sınıfı | Artefakt boyutu | Sıkı geçiş / 100 | Ortalama rubri | Çıkarım gecikmesi | Platform |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(anlamsal ayrıştırma)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(resmî sözleşme)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(sıkı sözleşme)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Tüm 100 senaryo, sıfır HTTP hatası ya da zaman aşımıyla puanlandı. Sıkı geçiş, kritik halüsinasyon olmaksızın WebBrain'ın altı bölümlük gözlem şemasına tam uyum gerektirir.*

---

## MiniCPM anormalliği: bir 1B model neden aynı anda %0 ve %68 aldı

MiniCPM-V 4.7 100 senaryoyu bitirdiğinde, ilk puan raporu felaket gibi görünüyordu: 0 sıkı geçiş, %9.4 ortalama rubri puanı.

Ne var ki ham çıktı dosyalarını incelediğimizde açıklamalar şaşırtıcı derecede canlıydı. `001.png` senaryosunu ele alın (standart bir hesap oturum açma ekranı):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM görünür her UI öğesini tanımladı, düğme metnini birebir çıkardı, parola yer tutucusunu tanıdı ve görünüm alanını hiçbir modalın ya da hata afişinin engellemediğini doğru biçimde doğruladı.

Peki benchmark neden ona %0 verdi?

WebBrain'ın üretim görü istemi altı numaralı bölüm ister:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Bölümler arası halüsinasyonları önlemek için (örneğin bir fotoğrafın arka planında bulunan hata mesajını UI engelleyicisi saymak), WebBrain'ın üretim derecelendiricisi her bölümü sıkı bir regex ile ayırır:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 altı bölümün tamamını sağladı, tam başlık adlarıyla, tam sırayla—ama `1)` ile `6)` sayı ön eklerini düştü. Sonuçta ayrıştırıcı sıfır numaralı bölüm buldu, kapsamlı kontroller boş dizelere değerlendirildi ve kritik kontroller başarısız oldu.

Bölüm başlıklarını, önde rakam olsun ya da olmasın `Page purpose:`, `Visible text:` ve `Inputs:` tanıyacak biçimde normalleştirdiğimizde MiniCPM'nin puanı dönüştü:
- **Sıkı geçişler:** 0/100 &rarr; **37/100**
- **Ortalama rubri:** 9.4% &rarr; **68.2%**
- **Hız:** bir RTX 5060 Ti üzerinde ortalama **1,299 ms**

Niceleme ağırlıklarının 641 MB'ında MiniCPM-V 4.7, yarı parametre ve beş kat daha hızlı çıkarımla Qwen 3.5 2B'ye (39 geçiş) yakın görsel keskinlik sergiliyor. Ama yapılandırılmış kazıyıcılara güvenen otonom ajanlar için önemli bir ders vurguluyor: **format uyumu, algı kadar kritiktir.**

---

## LFM3-VLD-2B: karar uzmanından disiplinli yapı

Liquid AI'nın LFM3 mimarisi, kompakt multimodal görevlere hibrit doğrusal bir hesaplama temeli getiriyor. [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) modelini test ettik; multimodal görü projeksiyonu (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`) ile eşleştirilmiş bir 2B ağırlık noktası. 

Halefi LFM2.5-VL-3B—numaralı istem yapısında tamamen çökmüştü—nin aksine, LFM3-VLD-2B altı bölümlük formatı 100 test sorgusunun tamamında sadakatle izledi.

- **Sıkı geçişler:** 4/100 (onay afişlerinde, veri tablolarında, gezinme haritalarında ve fotoğraf anlamada)
- **Ortalama rubri puanı:** 44.7%
- **Ortalama gecikme:** RTX 5060 Ti üzerinde 2,199 ms
- **Hatalar:** 0

LFM3-VLD'nin yanıtlarını zorluk katmanlarına göre incelediğimizde istikrarlı bir güvenilirlik görüyoruz:

| Zorluk katmanı | Senaryo | Sıkı geçiş | Ortalama rubri | Ortalama gecikme |
| --- | ---: | ---: | ---: | ---: |
| **Kolay** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Temel** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Orta** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **İleri** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Zorlayıcı** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD öncelikle bir **Görü-Dil Kararı (VLD)** modeli olarak ince ayarlandı—kompakt araç yönlendirme, sonraki eylem seçimi ve WebBrain'ın tarayıcı döngüsünde eylem ground-truth doğrulamasına yönelik (burada paralel araç yönlendirme benchmark'ımızda ortak #1 olarak %36.0 gevşek yönlendirme eşleşmesi aldı). 

Uçtan uca bir ekran tanımlayıcı olarak yeniden kullanıldığında, ana form girişlerini, etkin sekmeleri ve birincil engelleyicileri güvenilir biçimde tanımlıyor; 100 senaryoluk rubriğimizin ödüllendirdiği küçük arka plan alıntılarını dışarıda bıraksa bile.

---

## Kategoriye göre döküm

100 senaryoluk benchmark'ımız yirmi gerçek dünya UI kategorisine yayılıyor:

![LFM3-VLD ve MiniCPM-V 4.7 için 20 tarayıcı UI kategorisinde kategoriye göre döküm](/assets/browser-vision-benchmark-strict-passes.png)

| Kategori | LFM3-VLD-2B (Sıkı) | MiniCPM-V 4.7 (Anlamsal) | Test neyi zorluyor |
| --- | ---: | ---: | --- |
| **Fotoğraf anlama** | **62.2%** | 22.2% | Doğal sahne bağlamı, görüntü etiketleri |
| **Modal katmanı** | **61.8%** | 71.4% | Engelleyen arka planı ve kapatma düğmelerini tanımlama |
| **Belirsizlik kalibrasyonu** | **59.3%** | 50.0% | Kısmen örtülü veriyi halüsinasyonla uydurmayı reddetme |
| **Harita ve seyahat** | **58.2%** | 42.9% | Pimler, rota tarifleri, yakınlaştırma kontrolleri |
| **Veri tablosu** | **53.3%** | 68.6% | Sütunları satır başlıklarıyla ilişkilendirme |
| **Grafik okuma** | 47.5% | **65.0%** | Eksenleri, çubuk yüksekliklerini, trend çizgilerini okuma |
| **Arama sonuçları** | 45.8% | **73.3%** | Sonuç sayıları, alıntılar, arama sorguları |
| **E-posta yazımı** | 44.2% | **62.5%** | Kime/CC alanları, ekler, zengin metin araç çubuğu |
| **Toast bildirimleri** | 41.8% | **58.3%** | Geçici açılır pencereler, otomatik kapanan afişler |
| **Çok dilli OCR** | 32.7% | **54.5%** | Latin dışı alfabeler (Japonca, Kiril, Arapça) |
| **Form doğrulama** | 26.0% | **64.0%** | Kırmızı hata kenarlıkları, satır içi hata açıklamaları |
| **Ödeme ve kasa** | 28.4% | **61.5%** | Kart formları, fatura adresi anahtarları, toplamlar |

İnce UI metni okumanın baskın olduğu kategorilerde (Ödeme, Form doğrulama, Arama sonuçları ve Grafikler), MiniCPM-V 4.7'nin görü kodlayıcısı daha yüksek metin sadakati sergiliyor; doğrulama hatalarını ve para tutarlarını doğru yakalıyor.

Bağlamsal akıl yürütme ve ölçülülükte (Belirsizlik kalibrasyonu, Modal tespiti ve Fotoğraf sahneleri), LFM3-VLD daha temkinli; okunamayan alanları tahmin etmeyi reddediyor ve katman durumlarını doğru işaretliyor.

---

## NVIDIA RTX 5060 Ti üzerinde donanım ayak izi

Her iki değerlendirme de tam katman boşaltma (`-ngl 99`) ile yerel `llama-server` ikililerini çalıştıran, çift tüketici sınıfı **NVIDIA GeForce RTX 5060 Ti (16 GB)** ekran kartında yapıldı:

- **MiniCPM-V 4.7 1B:**
  - Temel model: 641 MB (Q4_K_M)
  - Multimodal projeksiyon: 1.11 GB (F16)
  - Toplam ayrılan VRAM: ~2.4 GB
  - İstem değerlendirme: ~32 ms/token (multimodal projeksiyon ~700 ms)
  - Üretim hızı: ~28 token/saniye
  - Ekran görüntüsü başına toplam gecikme: **1.30s**
- **LFM3-VLD-2B:**
  - Temel model: 1.25 GB (Q4_K_M)
  - Multimodal projeksiyon: 379 MB (F16)
  - Toplam ayrılan VRAM: ~2.8 GB
  - İstem değerlendirme: ~35 ms/token (multimodal projeksiyon ~1.2s)
  - Üretim hızı: ~128 token/saniye
  - Ekran görüntüsü başına toplam gecikme: **2.20s**

Her iki model de tüketici masaüstü GPU'larının bellek payı içinde rahatça çalışıyor ve yerel bir dil modeli ya da arka planda bir tarayıcı otomasyon örneğiyle rahatça bir arada bulunabiliyor.

---

## Ajan geliştiriciler için pratik çıkarımlar

1. **Küçük görü modellerinde format kırılganlığına karşı tedbirli olun:** 2B parametrenin altındaki küçük modeller, dikkat görsel kodlama ile metin üretimi arasında bölündüğünde sıklıkla yapısal gelenekleri (liste numaralandırma ya da belirli ön ekler gibi) düşürür. Ajan çatıları, hem numaralı hem adlandırılmış bölüm başlıklarıyla eşleşen regex ayrıştırıcıları tercih etmelidir.
2. **Uzman ile genelci arasındaki ödünleşimler:** LFM3-VLD-2B bir eylem yönlendirici olarak optimize edildi—tıklama/yazma hedeflerine karar vermede öne çıktığı bir rol. MiniCPM-V 4.7 ise OCR ve görsel bağlama ağırlık sınıfının, yani 1B'nin, çok üzerinde vuran güçlü genel amaçlı bir görsel okuyucudur.
3. **Yerel görü tüketici donanımı için uygulanabilir:** Her iki model de bir RTX 5060 Ti üzerinde 3 GB'ın altında VRAM ile yerel olarak 2.5 saniyenin altında ekran görüntüsü gözlemi sağlıyor; bu da yerel tarayıcı ajanları için bulut görü API'lerini gereksiz kılıyor.
