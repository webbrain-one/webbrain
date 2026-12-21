---
title: >
  Küçük Görü Modellerinin Karşılaştırması III: LFM3-VLD ve MiniCPM-V 4.7, WebBrain'in Katı Tarayıcı Değerlendirme Ölçütü Altında
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  LFM3-VLD-2B ve MiniCPM-V 4.7 1B modellerinin çift NVIDIA RTX 5060 Ti GPU üzerinde yerel olarak değerlendirildiği resmî 100 vakalık tarayıcı görüsü kıyaslaması. Biçim uyumu, ground-truth görsel anlama ve 2B altı yerel gecikme.
excerpt: >
  LFM3-VLD-2B ve MiniCPM-V 4.7 1B'yi WebBrain'in dondurulmuş 100 vakalık tarayıcı görüntü alanı görüsü paketinde test etmek, iki modelin hikâyesini ortaya çıkarıyor: katı biçimlendirme disiplinine karşılık ham görsel algı.
titleTag: >
  Küçük Görü Modellerinin Karşılaştırması III: LFM3-VLD ve MiniCPM-V 4.7 - WebBrain Blogu
ogTitle: >
  Küçük Görü Modellerinin Karşılaştırması III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  En yeni kompakt görü modelleri WebBrain'in 100 vakalık ekran görüntüsü kıyaslamasında nasıl performans gösteriyor? LFM3-VLD-2B ve MiniCPM-V 4.7, RTX 5060 Ti GPU'lar üzerinde yerel olarak değerlendirildi.
twitterTitle: >
  LFM3-VLD & MiniCPM-V 4.7, WebBrain'in tarayıcı görüsü paketinde test edildi
twitterDescription: >
  100 vakalık bir tarayıcı görüsü kapışması: çift NVIDIA RTX 5060 Ti GPU üzerinde biçim uyumu, OCR doğruluğu ve yerel gecikme.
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
  - OpenBMB
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Küçük bir çok modallı model keskin bir görsel algıya sahip olabilir ve yine de kırılgan bir ajan sözleşmesinde başarısız olabilir.** En yeni 100 vakalık tarayıcı görüntü alanı kapışmamızda [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) ve [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf), çift NVIDIA RTX 5060 Ti GPU üzerinde karşı karşıya geldi. LFM3-VLD-2B disiplinli olduğunu kanıtladı; altı bölümlü sözleşmeye tam uyarak 4 tam geçiş ve 44.7% ortalama rubrik puanı aldı. MiniCPM-V 4.7, tam sayılı regex'imiz altında 0 katı geçiş aldı çünkü öndeki `1)` ile `6)` rakamlarını bırakıp markdown etiketlerini tercih etti; buna karşın gerçek bölüm içeriği üzerinden puanlandığında MiniCPM, **37 katı geçiş ve 68.2% ortalama puana** fırladı — üstelik göz alıcı 1.3 saniyelik gecikmeyle.
---

## Genişletilmiş kompakt görü tablosu

Önceki [Tiny Vision Models Compared II](/blog/tiny-vision-models-compared-ii) raporumuzun ardından, 2026'nın sonunda yayımlanan en yeni kompakt çok modallı model neslini değerlendirdik. 

İki yeni model de tamamen çevrimdışı, 4 bit kuantalama (Q4_K_M GGUF) ile ve özel NVIDIA GeForce RTX 5060 Ti GPU'lar üzerinde `llama-server` kullanılarak çalıştırıldı. Bu kıyaslamada değerlendirilen her model, aynı 100 tutulmuş tarayıcı ekran görüntüsüyle (temiz açılış sayfalarından yoğun analitik panolara, çok dilli ödeme ekranlarına ve örtülü modallara kadar), birebir üretim sistem istemiyle ve deterministik puanlama rubriğiyle karşılaştı.

| Model | Parametre sınıfı | Artefakt boyutu | Katı geçiş / 100 | Ortalama rubrik | Çıkarım gecikmesi | Platform |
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
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(katı sözleşme)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Tüm 100 vaka sıfır HTTP hatası ya da zaman aşımıyla puanlandı. Katı geçiş, WebBrain'in altı bölümlü gözlem şemasına tam uyumu ve kritik halüsinasyon bulunmamasını gerektirir.*

---

## MiniCPM anomalisi: bir 1B model aynı anda hem 0% hem 68% nasıl aldı

MiniCPM-V 4.7 100 vakayı bitirdiğinde ilk puan raporu felaket görünüyordu: 0 katı geçiş, 9.4% ortalama rubrik puanı.

Ne var ki ham çıktı dosyalarını incelediğimizde açıklamalar şaşırtıcı derecede canlıydı. `001.png` vakasını ele alın (standart bir hesap oturum açma ekranı):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM görünür her arayüz öğesini tanımladı, düğme metinlerini birebir çıkardı, parola yer tutucusunu tanıdı ve hiçbir modal ya da hata bandının görüntü alanını bloke etmediğini doğru biçimde doğruladı.

Peki kıyaslama neden ona 0% verdi?

WebBrain'in üretim görü istemi altı numaralı bölüm ister:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Bölümler arası halüsinasyonları önlemek için (örneğin bir fotoğraf arka planında bulunan hata mesajını arayüz bloklayıcısı saymak), WebBrain'in üretim puanlayıcısı her bölümü katı bir regex ile ayırır:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 altı bölümün tamamını, birebir başlık adlarıyla ve birebir sırayla sundu —ama `1)` ile `6)` sayı öneklerini düştü. Sonuçta ayrıştırıcı hiç numaralı bölüm bulamadı, kapsamlı kontroller boş dizeye değerlendirildi ve kritik kontroller başarısız oldu.

Bölüm başlıklarını, önde rakam olsun ya da olmasın `Page purpose:`, `Visible text:` ve `Inputs:` tanıyacak şekilde normalleştirdiğimizde MiniCPM'in puanı dönüştü:
- **Katı geçişler:** 0/100 &rarr; **37/100**
- **Ortalama rubrik:** 9.4% &rarr; **68.2%**
- **Hız:** RTX 5060 Ti üzerinde ortalama **1,299 ms**

Kuantalanmış ağırlıklar için 641 MB ile MiniCPM-V 4.7, yarı parametre ve beş kat daha hızlı çıkarımla Qwen 3.5 2B'ye (39 geçiş) yakın görsel keskinlik sergiliyor. Ancak yapılandırılmış kazıyıcılara dayanan otonom ajanlar için önemli bir ders öne çıkarıyor: **biçim uyumu, algı kadar kritiktir.**

---

## LFM3-VLD-2B: bir karar uzmanından disiplinli yapı

Liquid AI'ın LFM3 mimarisi, kompakt çok modallı görevlere hibrit doğrusal bir hesaplama temeli getiriyor. [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) modelini test ettik; bu, çok modallı görü projeksiyonuyla (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`) eşleştirilmiş bir 2B checkpoint.

Halefi LFM2.5-VL-3B'nin aksine —ki numaralı istem yapısında tamamen çökmüştü— LFM3-VLD-2B, 100 test sorgusunun tamamında altı bölümlü biçime sadık biçimde uydu.

- **Katı geçişler:** 4/100 (onay bantlarında, veri tablolarında, gezinme haritalarında ve fotoğraf anlamada)
- **Ortalama rubrik puanı:** 44.7%
- **Ortalama gecikme:** RTX 5060 Ti üzerinde 2,199 ms
- **Hatalar:** 0

LFM3-VLD'nin yanıtlarını zorluk katmanları boyunca incelemek istikrarlı bir güvenilirlik gösteriyor:

| Zorluk katmanı | Vaka | Katı geçiş | Ortalama rubrik | Ortalama gecikme |
| --- | ---: | ---: | ---: | ---: |
| **Kolay** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Temel** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Orta** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **İleri** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Zorlayıcı** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD öncelikle bir **Vision-Language Decision (VLD)** modeli olarak ince ayarlandı —kompakt araç yönlendirme, sonraki eylem seçimi ve WebBrain'in tarayıcı döngüsünde eylem ground-truth doğrulaması hedefiyle (paralel araç yönlendirme kıyaslamamızda gevşek yönlendirme eşleşmesinde 36.0% ile ortak #1 oldu). 

Uçtan uca bir ekran tanımlayıcı olarak yeniden kullanıldığında, 100 vakalık rubriğimizin ödüllendirdiği küçük arka plan parçacıklarını dışarıda bıraksa bile ana form girişlerini, etkin sekmeleri ve birincil bloklayıcıları güvenilir biçimde tanımlıyor.

---

## Kategori kırılımı

100 vakalık kıyaslamamız yirmi gerçek dünya arayüz kategorisine yayılıyor:

![LFM3-VLD ve MiniCPM-V 4.7 için 20 tarayıcı arayüz kategorisinde kategori kırılımı](/assets/browser-vision-benchmark-strict-passes.png)

| Kategori | LFM3-VLD-2B (Katı) | MiniCPM-V 4.7 (Anlamsal) | Test neyi zorluyor |
| --- | ---: | ---: | --- |
| **Fotoğraf anlama** | **62.2%** | 22.2% | Doğal sahne bağlamı, görüntü etiketleri |
| **Modal katmanı** | **61.8%** | 71.4% | Bloke eden arka planı ve kapatma düğmelerini tanımlama |
| **Belirsizlik kalibrasyonu** | **59.3%** | 50.0% | Kısmen örtülü veriyi halüsinasyonla uydurmayı reddetme |
| **Harita ve seyahat** | **58.2%** | 42.9% | Pimler, rota yönleri, yakınlaştırma kontrolleri |
| **Veri tablosu** | **53.3%** | 68.6% | Sütunları satır başlıklarıyla eşleştirme |
| **Grafik okuma** | 47.5% | **65.0%** | Eksenleri, çubuk yüksekliklerini, trend çizgilerini okuma |
| **Arama sonuçları** | 45.8% | **73.3%** | Sonuç sayıları, parçacıklar, arama sorguları |
| **E-posta yazımı** | 44.2% | **62.5%** | Kime/CC alanları, ekler, zengin metin araç çubuğu |
| **Toast bildirimleri** | 41.8% | **58.3%** | Geçici açılır pencereler, otomatik kapanan bantlar |
| **Çok dilli OCR** | 32.7% | **54.5%** | Latin dışı alfabeler (Japonca, Kiril, Arapça) |
| **Form doğrulama** | 26.0% | **64.0%** | Kırmızı hata kenarlıkları, satır içi hata açıklamaları |
| **Ödeme ve tahsilat** | 28.4% | **61.5%** | Kart formları, fatura adresi anahtarları, toplamlar |

İnce taneli arayüz metni okumanın baskın olduğu kategorilerde (Ödeme ve tahsilat, Form doğrulama, Arama sonuçları ve Grafikler), MiniCPM-V 4.7'nin görü kodlayıcısı daha yüksek metin sadakati sergiliyor ve doğrulama hatalarıyla para tutarlarını doğru yakalıyor.

Bağlamsal akıl yürütme ve ölçülülükte (Belirsizlik kalibrasyonu, Modal algılama ve Fotoğraf sahneleri) LFM3-VLD daha temkinli; okunamayan alanları tahmin etmeyi reddediyor ve katman durumlarını doğru biçimde işaretliyor.

---

## NVIDIA RTX 5060 Ti üzerinde donanım ayak izi

Her iki değerlendirme de tam katman boşaltmayla (`-ngl 99`) yerel `llama-server` ikili dosyalarını çalıştıran çift tüketici sınıfı **NVIDIA GeForce RTX 5060 Ti (16 GB)** ekran kartında yapıldı:

- **MiniCPM-V 4.7 1B:**
  - Temel model: 641 MB (Q4_K_M)
  - Çok modallı projeksiyon: 1.11 GB (F16)
  - Toplam ayrılan VRAM: ~2.4 GB
  - İstem değerlendirme: ~32 ms/token (çok modallı projeksiyon ~700 ms)
  - Üretim hızı: ~28 tokens/sec
  - Ekran görüntüsü başına toplam gecikme: **1.30s**
- **LFM3-VLD-2B:**
  - Temel model: 1.25 GB (Q4_K_M)
  - Çok modallı projeksiyon: 379 MB (F16)
  - Toplam ayrılan VRAM: ~2.8 GB
  - İstem değerlendirme: ~35 ms/token (çok modallı projeksiyon ~1.2s)
  - Üretim hızı: ~128 tokens/sec
  - Ekran görüntüsü başına toplam gecikme: **2.20s**

Her iki model de tüketici masaüstü GPU'larının bellek payı içinde rahatça çalışıyor ve yerel bir dil modeli ya da arka planda bir tarayıcı otomasyon örneğiyle sorunsuz biçimde bir arada bulunabiliyor.

---

## Ajan geliştiriciler için pratik çıkarımlar

1. **Küçük görü modellerinde biçim kırılganlığına dikkat edin:** 2B parametrenin altındaki küçük modeller, dikkatleri görsel kodlama ile metinsel üretim arasında bölündüğünde sıklıkla yapısal gelenekleri (liste numaralandırma ya da belirli önekler gibi) düşürür. Ajan çerçeveleri hem numaralı hem adlandırılmış bölüm başlıklarıyla eşleşen regex ayrıştırıcılarını tercih etmelidir.
2. **Uzman ile genelci arasındaki denge:** LFM3-VLD-2B bir eylem yönlendirici olarak optimize edildi —tıklama/yazma hedeflerini kararlaştırmada öne çıktığı bir rol. MiniCPM-V 4.7 ise OCR ve görsel yerleştirmesi 1B ağırlık sınıfının çok üzerinde performans veren güçlü bir genel amaçlı görsel okuyucu.
3. **Yerel görü tüketici donanımı için uygulanabilir:** Her iki model de RTX 5060 Ti üzerinde 3 GB'ın altında VRAM ile yerel olarak 2.5 saniyenin altında ekran görüntüsü gözlemi sağlıyor; bu da yerel tarayıcı ajanları için bulut görü APIs'lerini gereksiz kılıyor.
