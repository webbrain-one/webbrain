---
title: >
  Nemotron 3.5 Decision 8B: ajan geçit kontrolü için NVIDIA'nın açık karar modeli
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA, 15 Aralık 2026'da Nemotron 3.5 Decision 8B'yi yayınladı: metin yerine JSON seçimleri, olasılıklar ve puanlar döndüren, çift yönlü dikkat mekanizmasına sahip 8,49B yoğun karar modeli. Resmi ggml-org GGUF dosyaları 5,77 GB'tan başlıyor ve bağımsız Decision Index puanları onu yerel ajan yönlendirmesi için yarışa sokuyor.
excerpt: >
  Nemotron 3.5 Decision 8B bir sohbet modeli değil. Durumu ve soruları okuyup tek bir ileri geçişte yapılandırılmış JSON kararları döndürüyor — olasılık vektörleriyle seçim, mantıksal değer ve puan çıktıları. Çift yönlü dikkat ile Ministral 3 üzerine kurulan model, 5,77 GB'tan başlayan resmi GGUF nicemlemeleriyle OpenMDW-1.1 altında sunuluyor; bu da onu WebBrain tarzı araç yönlendirme ve eylem incelemesi için yerel bir geçit adayı yapıyor.
titleTag: >
  Nemotron 3.5 Decision 8B mimari incelemesi - WebBrain Blogu
ogTitle: >
  Nemotron 3.5 Decision 8B: ajan geçit kontrolü için açık bir karar modeli
ogDescription: >
  NVIDIA'nın 8,49B açık ağırlıklı karar modeli için mimari, dikkat düzenleri, nicemleme boyutları ve bağımsız Decision Index puanları.
twitterTitle: >
  Nemotron 3.5 Decision 8B: açık karar modeli, 5,77 GB GGUF
twitterDescription: >
  8,49B yoğun Ministral 3 tabanı, çift yönlü dikkat, metin yerine JSON kararları. Resmi GGUF'lar, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA, 15 Aralık 2026'da Hugging Face'te [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) modelini yayınladı ve model o zamandan beri trend listelerinde tırmanıyor. Kısa özet: bu bir sohbet modeli değil. Bu açık ağırlıklı bir **karar modeli** — ona bir durum ile bir dizi adlandırılmış soru veriyorsunuz ve o, metin üretimi veya akış olmadan tek bir ileri geçişte yapılandırılmış JSON (seçimler, olasılıklar, puanlar) ile yanıt veriyor. Bu da onu genellikle kıyasladığımız planlayıcı LLM'lerden farklı bir araç türü ve WebBrain gibi sistemlerde ajan geçit kontrolü, model yönlendirme ve araç seçimi için potansiyel olarak faydalı bir eşlikçi haline getiriyor.

## Bir karar modeli gerçekte ne yapar

[Model kartı](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) istek biçimini net biçimde açıklıyor: bir `state` (kanıt) ve bir veya daha fazla adlandırılmış `questions` içeren bir JSON yükü. Üç soru türü destekleniyor:

- **`choice`** — en fazla 256 aday arasından bir seçenek seçer; seçilen seçeneği, tek boyutlu bir seçenek-olasılık vektörünü ve bir güven değerini döndürür.
- **`noul`** (mantıksal değer) — doğru olma durumunun skaler olasılığını döndürür.
- **`score`** — sıralı ölçek; beklenen düzey indeksini, düzey olasılıklarını ve bir açıklamayı döndürür.

NVIDIA'nın hedeflediği kurulum bir "modeller sistemi": karar modeli, bir ajan iş akışındaki sık ve sınırları belli kararları — ön eleme, yönlendirme, onay — üstleniyor ve karmaşık vakaları daha büyük bir modele veya bir insana aktarıyor. Kart üç somut kullanım alanı listeliyor: **model yönlendirme** (istekleri sınıflandırma ve sağlanan modeller arasından seçim yapma; yönlendirme sınıflandırıcısı olarak [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) ile eşleştirilebilir), **araç ve beceri seçimi** (uygulama tarafından tanımlanan seçenekler arasından aracı veya sonraki eylemi seçme) ve **güvenlik/politika kontrolleri** (gelen istemleri enjeksiyon girişimlerine karşı tarama ve önerilen araç çağrılarını çalıştırılmadan önce inceleme).

Kartın açıkça belirttiği bir uyarı var: döndürdüğü güven değerleri **kalibre edilmiş doğruluk olasılıkları değildir**. Bunları garanti olarak değil, yönlendirme sinyali olarak değerlendirin.

## Mimari: Ministral 3, yoğun, çift yönlü

[config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) ve model kartından bilgiler:

| Özellik | Değer |
| --- | --- |
| Toplam parametre | 8,49B (yoğun, MoE değil) |
| Mimari | `NemotronForDecision`, `model_type: ministral3` — Ministral 3 yoğun Transformer |
| Katmanlar / gizli boyut | 34 katman, 4096 gizli, 14336 ara boyut (SwiGLU) |
| Dikkat (Attention) | 32 sorgu başlığı, 8 KV başlığı (GQA), head_dim 128 |
| Nedensellik (Causality) | `is_causal: false` — dikkat her okuma içinde **tamamen çift yönlüdür** |
| KV önbelleği | `use_cache: false` — okuma başına tek ileri geçiş, otoregresif çözümleme yok |
| Konum kodlaması | YaRN RoPE (`rope_theta` 5.000.000, faktör 16, orijinal 16K maks. konumdan ölçeklenmiş) |
| Maksimum okuma uzunluğu | Model okuması başına 131.072 token (128K) — durum, talimatlar, seçenekler ve şablon tokenlarının tamamı dahildir |
| Sözlük | 131.072 token |
| Taban kontrol noktası | Ministral-3-8B-Instruct-2512-BF16'dan (Apache 2.0) geliştirilen [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B) |

İki mimari ayrıntı üzerinde durmaya değer. İlk olarak, çift yönlü dikkat (`is_causal: false`) bu modeli standart bir nedensel LM'den ayıran şeydir: okumadaki her token diğer her tokena dikkat eder; bu tek geçişli puanlama görevlerine uygundur ancak üretken bir sohbet modeli olarak kullanılmasını engeller. İkinci olarak, `use_cache: false` birikecek bir KV önbelleği olmadığı anlamına gelir — her soru kendi ileri geçişinde (veya verimlilik modunda paylaşılan bir geçişte) değerlendirilir, bu nedenle bellek uzun konuşma bağlamlarında olduğu gibi büyümez.

Kontrol noktası, istek başına yapılandırılan **iki dikkat düzenini** destekler:

- **Doğruluk modu** (varsayılan, `state_sees_own_question`): her okuma, paylaşılan durumu tam olarak bir soruyla eşleştirir. En temiz semantik, soru başına bir okuma.
- **Verimlilik modu** (`state_sees_no_questions`): durum ve birden çok soru bloğu tek bir okumayı paylaşır; durum yalnızca kendisine dikkat eder, her soru ise duruma ve kendi bloğuna dikkat eder. Bu, uzun girdilerde durum işlemeyi sorular arasında paylaştırır ancak NVIDIA tahminlerin değişebileceğini ve doğruluğun düşebileceğini belirtir — ikisini kendi iş yükünüzde karşılaştırın.

Kontrol noktası yapılandırmasından gelen kesin sınırlar: `choice`/`score` sorusu başına en fazla 256 aday seçenek, paylaşılan durumlu bir okumada sorular genelinde toplam 1.024 seçenek ve istek başına 512 soru. Sunum çalışma zamanları daha düşük sınırlar koyabilir — Transformers HTTP sunucusu choice/score sorularını 26 seçenek ve istek başına 64 soru ile sınırlar; vLLM/SGLang örnekleri ise 32K bağlamda çalışır.

## Lisans: OpenMDW-1.1, ticari kullanıma izin veriyor

Ağırlıklar [OpenMDW Lisans Sözleşmesi v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1) altında yayınlanmıştır ve kart modelin "ticari veya ticari olmayan kullanıma hazır" olduğunu belirtir. Türetildiği yukarı akış Ministral-3-8B-Instruct kontrol noktası Apache 2.0 lisanslıdır, bu nedenle lisans zinciri temizdir. Bu durum, daha katı araştırma şartları taşıyan birçok NVIDIA sürümünden anlamlı bir farktır.

## Nicemleme boyutları: 5,77 GB'tan başlayan resmi GGUF'lar

[ggml-org GGUF deposu](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) dört hassasiyet seviyesi sunuyor (dosya boyutları depo ağacına göre doğrulanmıştır):

| Nicemleme | Boyut |
| --- | --- |
| BF16 | 16,99 GB |
| Q8_0 | 9,03 GB |
| NVFP4 | 6,60 GB |
| Q4_K_M | 5,77 GB |

[NVFP4 safetensors kontrol noktası](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) 7,09 GB boyutundadır. Topluluk nicemlemeleri de mevcuttur: MLX 4-bit/8-bit derlemeleri, bir FP8 varyantı ve çeşitli topluluk GGUF dönüştürmeleri.

16 GB'lık bir VRAM bütçesi için — RTX 5060 Ti / 4060 Ti sınıfı — 5,77 GB'lık Q4_K_M GGUF uzun bir bağlam penceresiyle bile rahat bir boşluk bırakır ve 9,03 GB'lık Q8_0 yine sığar. BF16 ağırlıkları yaklaşık 17 GB artı ek yük gerektirir; bu da yalnızca 24 GB+ kartlara veya Intel Arc Pro B70 gibi 32 GB'lık bir cihaza sığar. Resmi çalışma zamanları (Transformers 5.23.0+, SGLang, vLLM) NVIDIA Ampere ve daha yeni GPU'ları (compute capability 8.0+) hedefler; NVIDIA dışı donanımlar için resmi ggml-org GGUF dosyası llama.cpp yolunu pratik rota haline getirir.

## Bağımsız kıyaslamalar: Decision Index puanları mevcut

Birçok yeni sürümün aksine, bu model halihazırda üçüncü taraflarca değerlendirilmiştir. Her iki endeks de **verimlilik modundaki NVFP4 kontrol noktasını** ölçmüştür:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** genel puan (DeepInfra barındırmalı uç nokta). Bileşen puanları: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (Hugging Face liderlik tablosu sorumluları, 1× RTX PRO 6000 üzerinde değerlendirildi): **56,53** tam puan, genel endekste **70,61**.

37 kıyaslamalı genel endeksten (model kartında bildirildiği üzere) öne çıkan araçla ilgili sonuçlar: BFCL 98,05 case-exact accuracy, API-Bank 92,32, When2Call 91,48, PhishNChips 98,80, CLINC150+OOS 96,68 — bilgi görevleri ise daha mütevazı (MMLU-Pro 66,80, GPQA Diamond 46,43, HLE 13,17). Bu profil tasarım hedefiyle örtüşüyor: sınırlı ve yapılandırılmış kararlarda güçlü; açık uçlu bilgide zayıf. Kendi WebBrain planlayıcı kıyaslamamızı henüz bunun üzerinde çalıştırmadık, bu yüzden bunları üretici ve liderlik tablosu tarafından bildirilen sayılar olarak değerlendirin.

## WebBrain uyumu: planlayıcı değil, bir geçit

WebBrain'in tarayıcı-ajan yığını için doğal rol, planlayıcı LLM'in yerini almak **değildir** — metin üretmediği için araç çağrısı dizileri oluşturamaz. Uygun rol, hızlı bir yerel eşlikçi katmanıdır:

1. **Araç/eylem geçit kontrolü** — planlayıcının önerdiği eylem çalışmadan önce, yerel bir GPU üzerindeki Q4_K_M karar modeli bunu uygulama tanımlı ölçütlere göre puanlayabilir (izin ver / engelle / incele). Yukarıdaki BFCL ve API-Bank puanları, bunun tam olarak sonradan eğitildiği sınırlı yargı türü olduğunu gösteriyor.
2. **Model yönlendirme** — gelen görevleri sınıflandırın ve basit olanları küçük bir yerel modele gönderirken büyük planlayıcıyı karmaşık adımlara ayırın. Bu, NVIDIA'nın bizzat NeMo Switchyard ile belgelediği kalıptır ve halihazırda yayınladığımız yönlendirme karşılaştırmalarıyla örtüşür ([kompakt araç yönlendirme modelleri karşılaştırma tablomuza](/blog/compact-tool-routing-models-compared/) bakın).
3. **Ön eleme ve yükseltme** — olasılık çıktıları (`noul` türü), daha büyük bir modele veya bir insana ne zaman yükseltme yapılacağı konusunda ayarlanabilir bir eşik sunar.

Sunum tarafı resmi kılavuzlarla kapsanıyor: bir [SGLang entegrasyonu](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) `/v1/systemone` ve `/v1/decisions` uç noktalarını açıyor, vLLM destekleniyor ve NVIDIA kendi karar örnekleriniz üzerinde sonradan eğitim için bir [NeMo AutoModel ince ayar tarifi](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) yayınlıyor — hatta [ajanlarda model devri için ince ayar yapma üzerine bir NVIDIA blog yazısı](https://huggingface.co/blog/nvidia/nemotron-decide-handoff) bile var.

**OpenRouter durumu:** listelenmiyor. [OpenRouter model API](https://openrouter.ai/api/v1/models)'sini doğrudan kontrol ettik — diğer Nemotron 3.5 varyantları (Lightning, Super VL) orada barındırılıyor ancak Decision 8B yok, bu yüzden şu anda yalnızca kendi sunucunuzda barındırılabiliyor.

## Sonuç

Nemotron 3.5 Decision 8B; iyi tanımlanmış, temiz lisanslı (OpenMDW-1.1), ticari olarak kullanılabilir, Ministral 3 yoğun tabanı üzerinde çift yönlü dikkate sahip, 128K okuma sunan, 5,77 GB'a kadar inen resmi GGUF'ları bulunan ve üçüncü taraf Decision Index değerlendirmeleri halihazırda yapılmış bir karar modelidir. WebBrain'in planlayıcısının yerini almayacaktır, ancak araç çağrısı incelemesi ve model yönlendirme için yerel bir geçit olarak bu yıl NVIDIA'dan çıkan en somut "modeller sistemi" bileşenlerinden biridir. 16 GB'lık bir kart kullanıyorsanız Q4_K_M derlemesi bariz ilk deneydir.

*Kaynaklar: [HF model kartı (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [NVFP4 deposu](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [ggml-org GGUF deposu](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [OpenRouter models API](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Tüm dosya boyutları ve yapılandırma değerleri 20 Aralık 2026'da doğrulanmıştır. Model scout cron tarafından üretilmiştir.*