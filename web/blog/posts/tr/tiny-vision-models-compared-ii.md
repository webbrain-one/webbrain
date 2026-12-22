---
title: >
  Küçük Görü Modelleri Karşılaştırması II: WebBrain, Gemma 4 ve Daha Büyük Qwen 3.5 Modelleri Yarışa Katılıyor
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M, önceki Qwen ve LFM temel hatları bağlam için korunarak, Qwen 3.5 2B ve 4B ile Gemma 4 E4B'nin yanında 100 durumlu tarayıcı-görü kıyaslama testimize katılıyor.
excerpt: >
  Tarayıcıya özel 450M ince ayar, WebGPU için yeterince küçük kalırken Qwen 3.5 2B ve Gemma 4 E4B ile aynı sıkı-geçiş bandına ulaşıyor. WebBrain'in varsayılan yerel görü modeli olacak.
titleTag: >
  Küçük Görü Modelleri Karşılaştırması II: WebBrain vs Qwen 3.5 ve Gemma 4 - WebBrain Blogu
ogTitle: >
  Küçük Görü Modelleri Karşılaştırması II: WebBrain, Qwen ve Gemma'ya katılıyor
ogDescription: >
  WebBrain VL 2 450M, 100 durumlu tarayıcı kıyaslama testinde 44 sıkı geçişe ulaşıyor; çok daha az parametreyle Qwen 3.5 2B ve Gemma 4 E4B'ye yakın.
twitterTitle: >
  WebBrain VL 2 450M küçük görü yarışına katılıyor
twitterDescription: >
  WebBrain'in tarayıcı-görü paketinde 44/100 sıkı geçiş: yaklaşık dörtte bir ile dokuzda bir kadar parametreyle Qwen 3.5 2B ve Gemma 4 E4B'ye benzer.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Dar bir iş için eğitilmiş 450M'lik bir model, o işte çok daha büyük genel amaçlı görü modelleriyle boy ölçüşebilir.** WebBrain VL 2 450M, dağıtılan ONNX/WebGPU yapılandırmasında 100 tarayıcı-görü durumunun 44'ünü geçti. Qwen 3.5 2B 39, Gemma 4 E4B 41 geçti. Ortalama rubrik puanları hâlâ daha yüksek, dolayısıyla bu, 450M'nin her iki modeli geniş ölçüde yendiği iddiası değil. Görev-özel ince ayarın gerçek anlamda minik bir modeli aynı faydalı tarayıcı-gözlem bandına taşıyabileceğinin kanıtıdır.
---

## Genişletilmiş tablo

İlk [küçük-görü karşılaştırmamız](/blog/tiny-vision-models-qwen38-reference/) temel hattı belirlemişti: raftaki LFM2.5-VL modelleri kompakttı ancak WebBrain'in tam ekran görüntüsü sözleşmesi altında zayıftı; Qwen 3.5 0.8B ise boyutuna beklenmedik şekilde yetenekliydi.

Bu devam yazısı dört satır ekliyor: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** ve **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Her model aynı 100 ekran görüntüsünü, aynı üretim altı bölümlü istemi ve aynı deterministik rubriği gördü.

![webbrain-vl-2, üç Qwen 3.5 boyutu, gemma4-e4b ve lfm-2.5-vl-1.6b için sıkı-geçiş sonuçları](/assets/browser-vision-benchmark-strict-passes.png)

*Tek kıyaslama, tek üretim istemi ve 100 ayrılmış tarayıcı ekran görüntüsü. Sıkı geçiş, tam altı bölümlü gözlem sözleşmesini gerektirir.*

| Model | Parametre sınıfı | Sıkı geçişler | Ortalama rubrik | Hatalar | Yorum |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | Bu küçük-model tablosundaki en güçlü model |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, dağıtılan ONNX | **453M** | **44/100** | 76.2% | 0 | En iyi sıkı-geçiş verimliliği; WebGPU'ya hazır |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Daha iyi kısmi kapsama, üç eksik tam geçiş |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Genel olarak benzer tarayıcı-gözlem bandı |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Güçlü raftaki 1B-altı temel hat |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Tam cevaplardan çok daha sık kısmi kanıt |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | Raftaki başlangıç noktası |

Tam [kıyaslama kaynağı, ekran görüntüleri, beklenen gerçekler, puanlama kodu ve commit edilmiş sonuç dosyaları GitHub'da](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

LFM2.5-VL-3B'yi bilinçli olarak bu karşılaştırmada dışarıda bırakıyoruz. Çalışması numaralı altı bölümlü çıktı sözleşmesine güvenilir şekilde uymadı, dolayısıyla onu kompakt-model sıralamasına dahil etmek büyük ölçüde biçimlendirme başarısızlığını ölçerdi, faydalı görsel anlayışı değil. Bu sonucu ince ayar hikâyesinde ayrıca ele alıyoruz.

## Sıkı geçiş ve ortalama rubrik farklı şeyleri ölçer

Sıkı geçiş, WebBrain'in üretim sözleşmesi altında tam bir cevaptır. Model; sayfa amacını, tam görünür metni, girişleri, durum sinyallerini, engelleri ve bilinmeyenleri kapsayan altı numaralı bölüm döndürmelidir. Kritik bir çelişki ya da kendinden emin tahmin olmadan o durumun ağırlıklı gerçeklerini kurtarmalıdır.

Ortalama rubrik puanı kısmi kredi verir. Bir model sayfa başlığını, iki denetimi ve bir hata mesajını doğru okuyabilir ama tüm görüntüleme alanını kilitleyen modalı kaçırdığı için durumu geçemez. Bu yanıt ortalama puana katkıda bulunur ama sıkı-geçiş sayısına değil.

Bu yüzden ortadaki üç satır özenli bir dil gerektirir:

- WebBrain V2'nin Gemma E4B ve Qwen 2B'den **daha fazla tam geçişi** var.
- Gemma ve Qwen'in **ortalama rubrik puanları daha yüksek**, yani 100 durumun tamamında beklenen kanıtın daha fazlasını kurtarıyorlar.
- Adil sonuç, üçünün de benzer bir görev-performansı bandında olduğudur — 450M'lik modelin evrensel olarak daha iyi olduğu değil.

## İnce ayar ne kazandırdı

WebBrain V2, tek geçişlik temel satırla aynı 452,847,616 parametreli LFM2.5-VL-450M temelini kullanıyor. Yalnızca 4,128,768 LoRA parametresi — modelin yaklaşık %0.91'i — eğitilebilirdi. Birleştirilmiş checkpoint, eğitim sonrası milyarlarca parametreli bir modele dönüşmez; davranışı tarayıcı ekran görüntülerine ve WebBrain'in yanıt sözleşmesine yönlendirilmiş 453M'lik bir model olarak kalır.

Dağıtılan paket, symmetric-Q4 birleştirilmiş kod çözücü ile FP16 gömme ve görü kodlayıcı ağırlıklarını kullanıyor. Tam tarayıcı paketi yaklaşık **0.81 GB**. Ölçek için, yeni karşılaştırmada kullanılan yerel artefaktlar kabaca Qwen 2B MLX 4-bit için 1.75 GB, Qwen 4B MLX 4-bit için 3.06 GB ve Gemma E4B MLX 4-bit için 6.86 GB'tı. Bu bayt sayıları mükemmel şekilde birbirinin yerine geçmez — WebBrain ONNX kullanırken diğer satırlar MLX kullanır — ama pratik indirme ve depolama farkını anlatırlar.

Adı geçen parametre sayısına göre WebBrain V2, kabaca **Qwen 2B'nin dörtte biri kadar parametreye** ve **Gemma E4B'nin dokuzda biri kadarına** sahip. Kutlanmaya değer verimlilik sonucu budur.

![webbrain-vl-2, Qwen 3.5, gemma4-e4b ve lfm-2.5-vl-1.6b için performans-parametre saçılım grafiği](/assets/browser-vision-model-size.png)

*Parametreler X'te, sıkı geçişler Y'de iken WebBrain V2 açıkça sol üstteki verimlilik aykırı değeri. Gemma'nın E4B etiketi etkin 4B sınıfını gösterir.*

## Qwen 4B hâlâ bu tablonun lideri

Qwen 3.5 4B, burada toplanan modeller arasında en güçlü satır: 55 sıkı geçiş ve %83.4 ortalama rubrik puanı. Üstünlüğü daha zor durumlara da uzanıyor ve daha küçük satırlardan çok dilli OCR'de daha güvenilir.

Dağıtımınız onu rahatça barındırabiliyorsa, Qwen 4B bu grupta daha yüksek kaliteli genel amaçlı seçimdir. WebBrain sonucu farklı bir kısıtı ele alıyor: tarayıcı-özel görü, WebGPU üzerinden çalışan eklenti-dostu yerel bir yan araçta ne kadar sığabilir.

## WebBrain V2 neden varsayılan oluyor

WebBrain normalde tarayıcıyı önce yapılandırılmış kaynaklardan okur: sayfa metni, DOM durumu, erişilebilirlik bilgileri, URL'ler ve araç sonuçları. Görü, piksellerin bu kaynakların kaçırdığı bilgiyi içerdiği durumda çağrılır — grafikler, canvas içeriği, seçili durumlar, bindirmeler, düşük kontrastlı etiketler veya anlamlı bir durum değişikliğinden sonraki ekran görüntüsü.

Bu mimari kompakt bir uzmanı ödüllendirir. Modelin planlayıcının yerini alması veya her çok modlu sorunu çözmesi gerekmez. Ana ajanı kilitten açacak kadar sık bir tarayıcı görüntüleme alanını güvenilir kanıta dönüştürmesi gerekir; ekran görüntülerini yerel ve indirmeyi makul tutarak.

Bu rol için V2, ham 450M yedeğine göre önemli bir yükseltmedir:

- karşılaştırılabilir dağıtılan/raftaki tabloda bir yerine 44 sıkı geçiş;
- indirme sonrası API ya da görüntü başına token maliyeti yok;
- gerçek bir Transformers.js/WebGPU duman testi geçişi, yalnızca sunucu tarafı ONNX çıkarımı değil;
- açık ağırlıklı checkpoint, herkese açık veri seti, değerlendirme artefaktları ve sürüm manifestoları.

Bu nedenle **WebBrain VL 2 450M'yi WebBrain'de varsayılan yerel görü modeli yapıyoruz**, bu yedek yuvası için raftaki LFM2.5-VL-450M davranışının yerine. Her zamanki gibi, ajan tıklamadan, göndermeden, ödeme yapmadan veya hesap durumunu değiştirmeden önce yüksek etkili görsel iddiaları teyit etmelidir.

## İnce ayarın gücü

WebBrain VL 2 450M, tarayıcı görevlerine odaklı ve WebGPU'da çalıştırılabilen açık ağırlıklı minik bir görü modelidir. Bu testte, çok daha az parametre kullanarak — kabaca dörtte bir ile dokuzda bir — Qwen 3.5 2B ve Gemma 4 E4B'ye benzer performans gösterdi.

Bu, her görü sorununu 450M parametreye indirgemez. Dar bir üretim sözleşmesi, ayrılmış bir kıyaslama, hedefli veri ve disiplinli ince ayarın küçük bir modeli ham checkpoint'inin işaret ettiğinden çok daha uzağa taşıyabileceğini gösterir.

Aslında ince ayarın gücü.

Etiketler: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
