---
title: >
  Loyal 6GB: yerel planlayıcılar için 6,16 GB boyutunda 27B üçlü model
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI, 16 Aralık 2026'da Loyal 6GB'yi yayınladı: Qwen3.8-27B üzerine kurulu ve tek bir 6,16 GB GGUF dosyasına sığan 26,90B parametreli üçlü model. Tam 262K bağlam, düşünme ve araç çağırma desteği sunuyor; üretici kıyaslamaları hem 16 bit taban modeli hem de Ternary Bonsai 2.5'i geride bırakıyor.
excerpt: >
  Loyal 6GB, Qwen3.8 tabanlı 27B bir modeli üçlü ağırlıklarla tek bir 6,16 GB dosyaya sığdırırken tam 262K bağlam penceresini, düşünme ve araç çağırma özelliklerini koruyor. Üreticinin bildirdiği puanlar talimat takibi ve araç çağırmada Ternary Bonsai 2.5'in önünde. Pürüz şu: yamalı bir llama.cpp derlemesi gerektiriyor ve henüz bağımsız kıyaslamalar yok.
titleTag: >
  Loyal 6GB: 6,16 GB boyutunda 27B üçlü model - WebBrain Blogu
ogTitle: >
  Loyal 6GB: yerel planlayıcılar için 6,16 GB boyutunda 27B üçlü model
ogDescription: >
  Loyal AI'nin ilk kontrol noktası, Qwen3.8-27B'yi 262K bağlam, düşünme ve araç çağırma özelliklerini koruyarak 6,16 GB GGUF dosyasına üçlü olarak sıkıştırıyor. Üretici kıyaslamaları Bonsai 2.5'i geçiyor; bağımsız doğrulama henüz bekleniyor.
twitterTitle: >
  Loyal 6GB: 6,16 GB boyutunda 27B üçlü model
twitterDescription: >
  Loyal AI, Qwen3.8-27B'yi 6,16 GB GGUF'a üçlü sıkıştırdı — 262K bağlam, düşünme, araç çağırma. Üretici puanları Bonsai 2.5'in önünde; henüz bağımsız kıyaslama yok.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI, 16 Aralık 2026'da Hugging Face üzerinden [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) modelini yayınladı ve o günden bu yana trend listelerinde hızla yükseliyor — beş gün içinde yaklaşık 265.000 indirme ve 650 beğeniye ulaştı. Kısa özet: Qwen3.8-27B üzerine kurulu, neredeyse her ağırlığı `-1`, `0` veya `+1` olarak saklanan ve tek bir 6,16 GB GGUF dosyasına sıkıştırılmış 26,90B parametreli bir model — 16 bitlik aynı modelden (53,8 GB) 8,7 kat daha küçük. Tam 262K bağlam penceresini koruyor, yanıt vermeden önce düşünüyor, araç çağırabiliyor ve üretici tarafından bildirilen kıyaslamalarda talimat takibi ile araç çağırma konularında hem 16 bit taban modeli hem de Prism ML'in Ternary Bonsai 2.5 27B modelini geride bırakıyor. 16 GB'lık bir GPU üzerinde yerel planlayıcı çalıştıran herkes için, takip ettiğimiz üçlü 27B nişindeki en yeni rakip bu.

## Loyal 6GB nedir

Loyal 6GB, [Loyal AI](https://loyal.ai/) tarafından çıkarılan ilk kontrol noktasıdır (model genel bakışı loyal.ai/6gb adresinde) ve model kartı bunun hâlâ geliştirme aşamasında olduğunu açıkça belirtiyor: "This is the first checkpoint of Loyal 6GB. We are still training it." Konumlandırması kişisel asistan odaklı yerel yapay zeka — talimatları takip etme, doğru araçları çağırma, işi sonuca ulaştırma — ve gizlilik argümanı net biçimde ifade ediliyor: sorduklarınız makinenizde kalır.

Ajan çalışmaları için önem taşıyan üç yeteneğin tamamı bu tek kontrol noktasında mevcut:

- **Tam 262.144 token bağlam** — üçlü sıkıştırma bağlam penceresini kısaltmıyor.
- **Varsayılan olarak açık düşünme** — akıl yürütme çıktısı istek başına `chat_template_kwargs: {"enable_thinking": false}` ile devre dışı bırakılabiliyor.
- **Araç çağrıları** — llama-server üzerinden OpenAI uyumlu fonksiyon çağırma; yoğun araç kullanılan sohbetler için önerilen presence penalty değeri 1,5.

## Mimari: üçlü Qwen3.8-27B

[Model kartı](https://huggingface.co/LoyalAI/loyal-6gb), modeli "hibrit doğrusal ve tam dikkat" kullanan, [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0) tabanlı yoğun 27B sınıfı bir Transformer olarak tanımlıyor. Üçlü şema kod çözücü ağırlıklarını `{-1, 0, +1}` kümesiyle sınırlandırıyor; karttaki dosya tablosu tam yerleşimi veriyor:

| Bileşen | Biçim | Boyut |
| --- | --- | --- |
| Kod çözücü ağırlıkları | üçlü (TQ1_0) | 5,13 GB |
| Çıktı başlığı | Q3_K | 0,55 GB |
| Token gömmeleri | Q2_K | 0,42 GB |
| **Toplam dosya** | `loyal-6gb.gguf` | **6,16 GB** (6.163.839.520 bayt) |

Modelin tamamı — ağırlıklar, tokenizer ve sohbet şablonu — `SHA256SUMS` içinde yayınlanan `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` SHA-256 özetine sahip tek bir GGUF dosyasıdır. Ağırlıklar tek başına 6,16 GB yer kapladığı için 16 GB'lık bir kartta KV önbelleği için yaklaşık 9 GB boş alan kalır — bu da modeli bölmeden uzun bağlamlar çalıştırmak için yeterlidir. Kart, `--gpu-layers 0` ile yalnızca CPU üzerinde de çalıştırılabileceğini belirtiyor.

## Çalışma zamanı: yamalı bir llama.cpp gerekiyor

Kullanıma geçmeden önce bilinmesi gereken temel nokta bu. Üçlü ağırlıklar **döndürülmüş bir tabanda (rotated basis)** saklandığından, dosya standart llama.cpp üzerinde çalışmıyor. llama.cpp'yi sabitlenmiş `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` commit'inde derlemeniz, model deposundaki `runtime/llama-cpp-explicit-post.patch` yamasını uygulamanız ve ardından şu komutla sunmanız gerekiyor:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Bu komut `http://127.0.0.1:8080/v1` adresinde OpenAI uyumlu bir API açar. Örnekleme tarifi doğrudan karttan alınmıştır; presence penalty modelin birebir tekrarlaması gereken isimleri veya kodu değiştirmesini engeller ve bu durum yaşandığında 0'a doğru düşürülebilir.

## Kıyaslamalar: üretici tarafından bildirildi ve güçlü

Aşağıdaki tüm sayılar model kartından alınmış Loyal AI verileridir ve iki referans noktasının yanında yer almaktadır: tam 16 bitlik Qwen3.8-27B ve Prism ML'in Ternary Bonsai 2.5 27B modeli (aynı taban üzerine kurulu diğer üçlü 27B model):

| Yetenek | Kıyaslama | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Talimat takibi | IFEval | 91.3 | 90.8 | **91.8** |
| Talimat takibi (yeni kurallar) | IFBench | 71.0 | 71.0 | **75.9** |
| Kullanıcı sorunlarını çözme | τ²-bench | 80.6 | 82.0 | **82.4** |
| Araç çağırma | BFCL v3 | 71.2 | 72.6 | **76.2** |
| Araçlar ve bellek | BFCL v4 | 70.8 | 67.2 | **75.0** |
| Görev tamamlama | τ³-bench | 72.8 | 73.9 | **84.2** |

Loyal 6GB, kendi bildirdiği bu sayıların altı satırının tamamında önde; buna τ³-bench görev tamamlamada Bonsai 2.5'e attığı 10,3 puanlık fark da dahil. BFCL v4 kırılımı şöyle: non-live AST 84,4, live 78,2, irrelevance detection 77,9, memory 69,3 ve multi-turn 53,0 — çok turlu puan en zayıf hücre ve uzun ajanlı oturumlarda güvenmeden önce test edilmesi gereken makul bir nokta.

## Bağımsız kıyaslamalar: henüz yok

Model yalnızca beş günlük olduğu için **henüz üçüncü taraf kıyaslamaları yok** — yukarıdaki her puan üretici tarafından bildirilmiştir. Yamalı çalışma zamanı uçtan uca doğrulandığında modeli dondurulmuş tarayıcı-planlayıcı test düzeneğimizden geçireceğiz ve bu yazıyı Bonsai 2.5 27B (16 GB GPU karşılaştırmamızda halihazırda ölçtüğümüz model) ve LingLoop derlemelerimizle eşleşen sonuçlarla güncelleyeceğiz.

## OpenRouter: listelenmiyor

21 Aralık 2026'da OpenRouter model API'si üzerinden kontrol edildi: Loyal 6GB **OpenRouter'da listelenmiyor**. Bu, yerel öncelikli bir sürüm — ürünün kendisi indirilebilir dosya ve 6,16 GB'lık dosya diğer uygulamalarınızın yanında kendi makinenizde durmak üzere tasarlanmış.

## WebBrain bağlamı: üçlü 27B nişi üçüncü bir isim kazanıyor

Yayınlarımız bu nişi yakından takip ediyor: Prism ML'in Ternary Bonsai 2/2.5 27B modeli (~6 GB, aynı Qwen3.8-27B tabanı) [LFM 2.5 / Gemma 4 / Qwen 3.5 karşılaştırmasında](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu) 16 GB GPU'lar için ilk planlayıcı önerimiz olmuştu ve [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) üçlüleştirme tarifini açık kaynak yapmıştı. Loyal 6GB, WebBrain açısından önemli iki farkla aynı taban model üzerindeki üçüncü ciddi katılımcı:

1. **Bonsai 2.5'ten daha iyi araç çağırma puanları iddia ediyor** (BFCL v3/v4, τ-bench) — bağımsız çalıştırmalar bu farkın yarısını bile doğrularsa, kağıt üzerinde mevcut bir numaralı planlayıcı adayını geride bırakır.
2. **Çalışma zamanı pürüz oluşturuyor.** Bonsai, Prism ML'in çalışma zamanında çalışıyor; Loyal ise sabitlenmiş bir llama.cpp commit'i artı bir yama gerektiriyor. Bu modelin doğrudan tak-çalıştır adayı olabilmesi için WebBrain'in çevrimdışı model pazarının o özel derlemeyi dağıtması gerekecek — o zamana kadar önerilen değil, "izle ve kıyasla" statüsünde bir model.

Artı tarafta ise: 6,16 GB ağırlık hem RTX 5060 Ti 16 GB hem de RTX 4060 Ti 16 GB üzerinde rahat KV-cache boşluğu bırakıyor, düşünme ve araç çağrıları sonradan ince ayarlanmak yerine yerleşik olarak geliyor ve Apache 2.0 lisans zincirini temiz tutuyor (taban Qwen3.8-27B de Apache 2.0).

Laboratuvar hız kesmiyor: Apache 2.0 lisanslı bir Qwen4-35B-A3B ince ayarı olan [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), Loyal 6GB'den bir gün sonra yayınlandı ve şimdiden trend oldu. İzlemeye değer — ancak 16 GB GPU planlayıcı sohbetini değiştiren model Loyal 6GB.

## Uyarılar

- **İlk kontrol noktası, eğitimi sürüyor** — kart bunu açıkça söylüyor; sayıların değişmesini bekleyin.
- **Yalnızca üretici kıyaslamaları** — henüz bağımsız bir veri yok; biz ölçene kadar tabloyu üretici iddiası olarak değerlendirin.
- **Yamalı llama.cpp gerekli** — henüz stok çalışma zamanı desteği yok; bu durum çoğu yerel yığında doğrudan kullanımı engelliyor.
- **Çok turlu araç çağırma (BFCL v4'te 53,0)** kartın kendi sayılarındaki en zayıf nokta.