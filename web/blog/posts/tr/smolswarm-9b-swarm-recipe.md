---
title: >
  SmolSwarm-9B: Hugging Face'in bir modeli sürü takım arkadaşı olarak eğitmeye yönelik açık tarifi
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face, 15 Aralık 2026'da SmolSwarm-9B'yi yayınladı: tamamen açık bir tarifle, Apache 2.0 ağırlıklarla ve 5,68 GB'tan başlayan GGUF nicemlemeleriyle kendi başarılı çoklu ajan iş birlikleri üzerinde eğitilmiş 9B Qwen3.5 ince ayarı. Dört ajan, aynı matematik bütçesinde 4,7 kat daha az token kullanarak on altı ajanı geride bıraktı.
excerpt: >
  SmolSwarm-9B daha büyük bir planlayıcı değil — kendi 4.119 iş birliği dökümü üzerinde ince ayar yapılmış 9B boyutunda bir takım arkadaşı modelidir. AoPS-400 üzerinde dört tanesi %76,0 puana ulaşırken dört taban ajan %67,7'de kaldı ve kazanımlar 8 ve 16 kişilik takımlar için de geçerliliğini koruyor. Apache 2.0, açık veri seti, açık eğitim kodu ve 5,68 GB boyutundaki Q4_K_M GGUF, onu paralel doğrulama birimi olarak test etmeyi ucuz hale getiriyor.
titleTag: >
  SmolSwarm-9B mimari incelemesi - WebBrain Blogu
ogTitle: >
  SmolSwarm-9B: sürü takım arkadaşı modelleri için açık bir tarif
ogDescription: >
  Hugging Face'in 9B çoklu ajan takım arkadaşı modeli için mimari, kendi kendine damıtma tarifi, iş birliği kıyaslamaları ve GGUF nicemleme boyutları.
twitterTitle: >
  SmolSwarm-9B: 9B takım arkadaşı modeli, 5,68 GB GGUF
twitterDescription: >
  Kendi sürü dökümleri üzerinde ince ayar yapılmış Qwen3.5-9B. Orkestratör yok, paylaşılan mesaj panosu, AoPS-400'de %76,0 Team@4. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face, Aralık 2026 ortasında [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) modelini yayınladı ve bu, saf ölçekten ziyade yapısal bir nedenle ilgi çekici olan nadir son açık ağırlıklı sürümlerden biri. Daha büyük bir planlayıcı değil. Tek bir belirli işi iyi yapmak üzere ince ayarlanmış 9B boyutunda bir model: kendi kopyalarından oluşan bir sürünün içinde takım arkadaşı olmak. Ağırlıklar Apache 2.0 lisanslı, eğitim verileri ve tarifi tamamen açık ve resmi [GGUF deposu](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) 5,68 GB'tan başlıyor — tek bir 16 GB kartta dört ajan çalıştıracak kadar küçük.

## SmolSwarm-9B gerçekte nedir

[Model kartından](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) kısa özet: birkaç ajan aynı problemi alır ve paylaşılan bir mesaj panosu üzerinde paralel olarak çalışır. Planlar ve kısmi sonuçlar paylaşırlar, birbirlerinin işini kodla kontrol ederler ve birisi somut bir hataya işaret etmediği sürece kendi yanıtlarını korurlar. Orkestratör yoktur — ajanlar kabuk ve Python yorumlayıcısı içeren bir korumalı alan içinde üç araç (`message_board.post`, `message_board.read`, `message_board.wait`) aracılığıyla pano üzerinde kendilerini organize ederler.

İlginç olan kısım eğitimdir. Bu, **daha güçlü bir öğretmen olmadan kendi kendine damıtma (self-distillation)** yöntemidir:

- Taban Qwen3.5-9B, 4.703 yarışma matematiği problemi üzerinde dörder kişilik takımlar halinde çalıştırıldı.
- Ekip yalnızca takımın doğru cevaba ulaştığı **ve** ajanların gerçekten iş birliği yaptığı (plan paylaştığı, çapraz kontrol yaptığı, panoyu okuduktan sonra düzeltme yaptığı) dökümleri tuttu.
- Sonuç [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math) oldu: 1.953 problem üzerinden filtrelenmiş 4.119 döküm, 102,4M token ve bunların 52,6M'si asistan kaybı tokenı.
- Qwen3.5-9B üzerinde 3 epoch (387 adım, tepe LR 1e-5) tam parametreli SFT uygulandı; modelin takım arkadaşlarının gönderileri üzerinden eğitilmemesi için kayıp yalnızca ajanın kendi turlarında hesaplandı. Eğitim yapılandırması [smol-swarm deposunda](https://github.com/huggingface/smol-swarm) herkese açıktır.

İnsan gösterimi yok, daha büyük öğretmen model yok, RL yok. Yalnızca kendi başarılı takım çalıştırmalarınızı filtreleyip bunların üzerinde ince ayar yapma.

## Mimari

SmolSwarm-9B, [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) mimarisini değiştirmeden koruyor:

| Özellik | Değer |
| --- | --- |
| Parametreler | ~9B (yoğun) |
| Taban | Qwen/Qwen3.5-9B |
| Dikkat | Hibrit: 3:1 oranında kapılı tam dikkat ile dönüşümlü Gated DeltaNet doğrusal dikkat |
| Görü | Orijinal Qwen3.5 görüntü kodlayıcısı korunmuş |
| Bağlam | 262.144 token kabul eder; eğitim örnekleri 131.072'ye kadar |
| Düşünme | `enable_thinking=False` ile eğitildi ve değerlendirildi |
| Örnekleme varsayılanları | temperature 1.0, top-p 1.0, top-k 40 (`generation_config.json` içinden) |
| Lisans | Apache 2.0 |

Not edilmeye değer iki dağıtım ayrıntısı var. İlk olarak, kontrol noktası **ön ek koruyan bir sohbet şablonuyla** geliyor: önceki turlar daha önce olduğu gibi birebir işleniyor, böylece uzun çok turlu bir ajan yörüngesi bir turdan diğerine KV önbelleğini yeniden kullanabiliyor — panonun her turda büyüdüğü sürü döngüleri için doğrudan önemli. İkinci olarak, model Qwen3 düzeneği üzerinden araç çağırmayla eğitilmiş ve Hugging Face onu `--tool-call-parser qwen3_coder` ile `--max-model-len 262144` kullanarak vLLM ile sunuyor.

## İş birliği sayıları

Karttaki değerlendirmelerden (tümü düzenek içi, taban ve ince ayar için aynı protokol):

| Kurulum | AoPS-400 Team@4 | Notlar |
| --- | --- | --- |
| 4 taban Qwen3.5-9B ajanı | %67,7 | Referans takım |
| 4 SmolSwarm-9B ajanı | **%76,0** | Eğitilmiş kurulum |
| 1 ajan, aynı toplam token bütçesi | %65,0 | Seri taban çizgisi |
| 4 SmolSwarm ajanı vs 16 taban ajan | eşitlik | **4,7 kat daha az çıktı tokenı** ile |

Genelleme iddiası izlenmesi gereken nokta: yalnızca dört kişilik takımlarla eğitim yapmışlar ancak iyileşme AoPS'de 8 ve 16 kişilik takımlar için de geçerliliğini koruyor ve eğitimde kullanılmayan bir kıyaslama olan SmallMath-600'e taşınıyor (taban takım için %80,5'e karşı %85,2). Kritik yol gecikmesi seri tek ajan bütçesinden yaklaşık 2,5 kat daha hızlı.

Kart ayrıca bunun ne olmadığı konusunda alışılmadık derecede dürüst:

- **Yalnızca matematik.** Tüm eğitim verisi yarışma matematiğidir. Tarif yazılım mühendisliğine aktarılacak şekilde tasarlanmıştır, ancak henüz orada eğitilmemiş veya değerlendirilmemiştir.
- **Daha iyi bir tekil akıl yürütücü değil.** Takım büyüklüğünde bir bütçeyle tek bir SmolSwarm ajanı, tek bir taban ajandan daha iyi değil (AoPS-400'de %65,0'a karşı %65,5). Kazanım daha güçlü bir modelden değil, iş birliğinden geliyor.
- **Düzeneğe bağımlı.** Belirli bir kurulum (paylaşılan pano, korumalı alan, `team.md` talimatları, uyandırma kontrol listesi) içinde iş birliği yapmayı öğrenmiş. Diğer istemler veya araç biçimleri farklı davranabilir.
- **İş birliği kusursuz değil.** Ajanlar nadiren belirli takım arkadaşlarına hitap ediyor ve yazarlar kontrol etmeden ne sıklıkla anlaştıklarını ölçmemişler.

**Henüz bağımsız üçüncü taraf kıyaslamaları yok** — yukarıdaki her sayı Hugging Face'in kendi değerlendirme düzeneğinden ve model kartından geliyor. [HF blog yazısı](https://huggingface.co/blog/smolswarm) ve [smol-swarm deposu](https://github.com/huggingface/smol-swarm) aynı rakamları taşıyor.

## Nicemlemeler ve yerel uyum

Resmi GGUF deposu diskteki boyutuyla birlikte her nicemlemeyi listeliyor:

| Dosya | Boyut |
| --- | --- |
| Q4_K_M | 5,68 GB |
| Q5_K_M | 6,58 GB |
| Q6_K | 7,46 GB |
| Q8_0 | 9,53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5,97 – 12,97 GB |
| BF16 | 17,92 GB |
| mmproj-BF16 (görü) | 0,92 GB |

Kartın kendi llama.cpp başlatma satırı `Q8_0` sürümünü `-ngl 999 -fa on`, nicemlenmiş KV önbelleği (`-ctk q8_0 -ctv q8_0`), `-c 262144` ve `-np 4` ile çalıştırıyor — dört sürü ajanı için dört paralel yuva. 16 GB'lık bir kartta Q4_K_M veya Q5_K_M dört bağlam için yer bırakıyor; Q8_0 ise bir veya iki tane sığdırıyor. Bu, sürü kalıbının yerel olarak karşılanabilir olduğu bir model: asıl amaç birkaç ajan çalıştırmak ve ajan başına 5,68 GB bunu tek GPU'luk bir işe dönüştürüyor.

Model **OpenRouter'da listelenmiyor** (22 Aralık 2026'da OpenRouter models API üzerinden doğrulandı), dolayısıyla tek sunum yolları yerel veya kendi barındırdığınız vLLM.

## WebBrain için neden önemli

WebBrain'in planlayıcı çalışması çoğunlukla bir sonraki iyi eylemi yapan tek bir güçlü modelle ilgilidir. SmolSwarm diğer eksene işaret ediyor: **ucuz paralel doğrulama**. Paylaşılan bir pano üzerinde bir planı çapraz kontrol eden dört 9B ajan, tek bir 35B planlayıcıdan farklı bir hata profiline sahiptir — daha fazla yedekli hesaplama, daha az tek hata noktası akıl yürütmesi ve takım uzlaştığında düşen bir token faturası (4,7 kat rakamı).

Üç somut çıkarım:

1. **Tarif, ağırlıklardan daha iyi aktarılıyor.** Yalnızca matematik bilen 9B bir takım arkadaşı WebBrain planlayıcı adayı değil, ancak "kendi başarılı çoklu ajan dökümlerinizi filtreleyin ve bunlar üzerinde SFT yapın", kendi ajan izlerimiz üzerinde çalıştırabileceğimiz bir eğitim döngüsüdür — veri seti şeması, filtreleme kuralları ve yapılandırma tamamen halka açık.
2. **Ön ek koruyan şablonlar hak ettiği değeri görmeyen bir altyapıdır.** WebBrain bir gün pano tarzı çok turlu sürüler çalıştırırsa, turlar arasında KV-cache yeniden kullanımı karşılanabilir olmakla olmamak arasındaki farkı belirler.
3. **Dürüstlük bölümü ölçüttür.** "Daha iyi bir tekil akıl yürütücü değil", "düzeneğe bağımlı", "önemli sonuçları bağımsız olarak doğrulayın" — bu kart size sayıların ne anlama geldiğini tam olarak söylüyor ki bu çoğu sürümden daha fazlası.

Durum: izlemeye değer, bugün benimsemeye değmez. Hugging Face veya başka biri tarifi matematiğin ötesine genişletirse — depo bir sonraki hedeflenen alanın yazılım mühendisliği olduğunu söylüyor — bu fiyattaki 9B bir takım arkadaşı modeli paralel ajan sistemleri için ciddi bir yapı taşı haline gelir. O zamana kadar incelenecek bir tarif ve rafta tutulacak bir model.

## Kaynaklar

- Model kartı: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- GGUF deposu: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Eğitim verisi: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Kod + tarif: https://github.com/huggingface/smol-swarm
- HF blog yazısı: https://huggingface.co/blog/smolswarm
- Sürü çatısı: https://github.com/huggingface/legion