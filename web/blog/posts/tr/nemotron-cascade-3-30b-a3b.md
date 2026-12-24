---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIA'nın açık ajanlı kodlama MoE modeli sonunda GGUF nicemlemelerine kavuştu
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA, 18 Aralık 2026'da Nemotron-Labs Cascade-3 30B-A3B'yi yayınladı: Cascade RL ile ajanlı kodlama için sonradan eğitilmiş 3B etkin parametreli 30B Mamba-hibrit MoE ve artık ~16,7 GiB'tan başlayan GGUF nicemlemeleriyle sunuluyor. SWE-bench Verified 75,7 ve Terminal-Bench 2.1 85,3; şimdilik tümü üretici tarafından bildirildi.
excerpt: >
  Cascade-3, NVIDIA'nın üçüncü nesil açık ajanlı kodlama modelidir: yaklaşık 1M kodlama ve terminal ortamı üzerinde eğitilmiş, 3B etkin parametreli 31,6B Nemotron-H hibrit (23 Mamba, 23 MoE, 6 dikkat katmanı). 3B etkin parametreyle Terminal-Bench 2.1'de Qwen4-35B-A3B ile eşleşiyor, SWE-bench Verified'da 75,7 alıyor ve 97 nicemleme deposu sayesinde sonunda yerel olarak çalışıyor — ~24,7 GB boyutundaki Q4_K_M, 32 GB'lık bir karta veya 2x16 GB'lık bir yığına sığıyor.
titleTag: >
  Nemotron-Labs Cascade-3 30B-A3B mimari incelemesi - WebBrain Blogu
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIA'nın açık ajanlı kodlama MoE modeli
ogDescription: >
  NVIDIA'nın 30B-A3B Nemotron-H hibrit kodlama modeli için mimari, Cascade RL eğitimi, üretici kıyaslamaları, GGUF nicemleme boyutları ve yerel donanım uyumu.
twitterTitle: >
  Cascade-3 30B-A3B: ajanlı kodlama MoE, GGUF nicemlemeleri artık mevcut
twitterDescription: >
  NVIDIA'nın 3B etkin parametreli 31,6B Mamba-hibrit MoE'si: SWE-bench Verified 75,7, Terminal-Bench 2.1 85,3 (üretici bildirimi). 97 nicemleme deposu, Q4_K_M ~24,7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA, 18 Aralık 2026'da Hugging Face'te [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) modelini yayınladı ve bu, 21 Aralık taramamızda işaretlediğimiz ancak atlamak zorunda kaldığımız ajanlı kodlama modeliydi: o zaman GGUF nicemlemeleri yoktu. Bu durum bu hafta değişti — model artık ~16,7 GiB'taki Q2_K'dan Q8_0'a kadar 97 nicemleme deposuna sahip ve güncel llama.cpp derlemeleri onu çalıştırmak için gereken `nemotron_h` MoE desteğini barındırıyor. Açık bir lisans altında 3B etkin parametreli bir kodlama modeli için bu, kendi başına ele alınmaya değer bir yerel çıkarım adayıdır.

## Cascade-3 gerçekte nedir

[Model kartı](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B), modeli Nemotron-Cascade 2 ile aynı taban olan [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) üzerinden sonradan eğitilmiş, yaklaşık 3B etkin parametreli açık bir 30B Mixture-of-Experts modeli olarak tanımlıyor. Sonradan eğitim tarifi; yazılım mühendisliği, terminal kullanımı, ön yüz kodlama, siber güvenlik ve 3B oluşturmayı kapsayan yaklaşık 1M ortam ve görev üzerine uygulanan Cascade RL artı çok alanlı politika içi damıtmadır (MOPD). Lisans [OpenMDW Lisans Sözleşmesi v1.1](https://openmdw.ai/license/1-1/) — izin verici, ancak Apache/MIT değil; daha önce ele aldığımız Nemotron 3.5 Decision modeliyle aynı ailede yer alan "NVIDIA şartlarıyla açık ağırlıklar" olarak değerlendirin.

## Mimari: bir Mamba-hibrit MoE

Mimari dizesi `NemotronHForCausalLM` (`nemotron_h`) ve karttaki sayılar alışılmadık derecede net:

| Özellik | Değer |
| --- | --- |
| Toplam parametre | 31.577.937.344 (~31,6B) |
| Etkinleştirilen parametre | ~3B (A3B tanımı buradan geliyor) |
| Katmanlar | 52: 23 Mamba, 23 MoE, 6 dikkat |
| Gizli boyut | 2.688 |
| Yönlendirilen uzmanlar | 128, token başına 6 seçilir; 1 paylaşılan uzman |
| Dikkat başlıkları / KV başlıkları | 32 / 2 (GQA) |
| Sözlük | 131.072 |
| Yapılandırma bağlam sınırı | 1.048.576 token |

Yerel kullanım için iki yapısal ayrıntı önem taşıyor. İlk olarak, katman karışımı — 23 Mamba-2 katmanı, 23 MoE katmanı ve yalnızca 6 dikkat katmanı — Nemotron-H hibrit kalıbıdır: çoğu katman KV önbelleği taşımadığı ve 6 dikkat katmanı sadece 2 KV başlığı kullandığı için uzun bağlamlar ucuza mal olur. İkinci olarak, 128 yönlendirilen uzman ve token başına etkin 6 uzman artı bir paylaşılan uzmanla, ağırlıklar 31,6B olsa bile token başına hesaplama A3B bölgesinde kalır — FLOP değil, bellek ödersiniz.

Sohbet şablonu, varsayılan olarak düşünme moduna (`enable_thinking=True`) ve asistan sırasını boş bir akıl yürütme bloğuyla açan bir talimat moduna sahip ChatML'dir; çok turlu konuşmalarda `truncate_history_thinking=True` geçmediğiniz sürece önceki akıl yürütmeyi korur. Araç çağrıları Qwen3-Coder XML biçimini kullanır, bu nedenle vLLM'in `--tool-call-parser qwen3_coder` seçeneği ve birlikte gelen `nano_v3` akıl yürütme ayrıştırıcısı ikisini de yönetir.

## Kıyaslamalar: güçlü, ancak tümü üretici tarafından bildirildi

Kartın mini-swe-agent düzeneğinde (temperature 1.0, top_p 0.95) çalıştırılan ana tablosu:

| Kıyaslama | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

Dürüst okuma: Cascade-3, yalnızca 3B parametre etkinleştirirken çoğu ajanlı satırda Qwen4-35B-A3B ile eşleşiyor veya onu geçiyor (Terminal-Bench 2.1'de 85,3'e karşı 85,7 bir beraberlik, NL2Repo ve CyberGym net galibiyetler, DeepSWE ve HLE ise kayıp). Bir tarayıcı-ajanı geliştiricisinin en çok önemsemesi gereken satırlar BrowseComp 70,5 ve Tau3 72,9 — bunlar yalnızca kod değil, genel web/araç kullanımı kıyaslamalarıdır.

**Henüz bağımsız bir ölçüm yok.** Yukarıdaki her puan NVIDIA'nın kendi test düzeneklerinden geliyor ve [Tokenstrom'un analizi](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) de Artificial Analysis'in henüz bir puan listelemediğini doğruluyor. Teknik rapor hâlâ beklemede, bu nedenle birisi yeniden çalıştırana kadar tabloyu üretici iddiaları olarak ele alın — ki bu da planlayıcı olarak güvenmeden önce WebBrain'in kendi düzeneğinde kıyaslayacağımız türden bir şey.

## Nicemleme: 97 depo ve boyutlar 32 GB'a sığıyor

Önceki taramamızdaki ret nedeni — GGUF olmaması — ortadan kalktı. [Model ağacı](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) 97 nicemleme listeliyor; en çok kullanılan ikisi [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) ve [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Temsili boyutlar (bartowski, ondalık GB):

| Nicemleme | Boyut |
| --- | ---: |
| IQ2_XXS | 18,1 GB |
| Q3_K_S | 18,2 GB |
| Q4_0 | 18,3 GB |
| Q4_K_M | 24,7 GB |
| Q5_K_M | 26,2 GB |
| Q6_K | 33,6 GB |
| Q8_0 | 33,6 GB |

Taban boyuta dikkat edin: IQ2_XXS bile ~18 GB çünkü 31,6B toplam parametre sayısı gerçek — bu bellek açısından ağır, hesaplama açısından hafif bir model. Referans donanımımızda bu şu anlama geliyor:

- **RTX 5060 Ti / 4060 Ti 16 GB (tek kart):** hiçbir şey tamamen karta sığmıyor; ~16,7–18,2 GiB boyutundaki Q2_K/Q3_K_S, uzman tensörlerinin CPU'ya aktarılmasını (offload) gerektiriyor. 3B etkin parametre ile CPU'ya aktarılmış MoE çıkarımı aslında uygulanabilir — ağırlıkların büyük kısmını uzmanlar oluşturur ve sıcak yol küçüktür.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24,7 GB) bağlam için yer bırakarak sığıyor. Tek kart için doğal yuva burası.
- **2x 16 GB yığın (toplam 32 GB):** Q4_K_M her iki karta temiz biçimde bölünüyor.

**OpenRouter:** listelenmiyor — 23 Aralık 2026'da [models API](https://openrouter.ai/api/v1/models) kontrol edildi; Cascade-3 kaydı yok, dolayısıyla yerel veya kendi barındırdığınız vLLM çalıştırmanın tek yolu.

llama.cpp için `nemotron_h` MoE'yi tanıyan bir derlemeye ihtiyacınız var — nicemleme depoları Aralık 2026 ortasındaki derlemelerle test edildi (ör. Jpluethe'nin deposu llama.cpp `59b7165` sürümünü belirtiyor; LM Studio veya Ollama gibi uygulamalardaki eski paketlenmiş derlemelerde bu eksik olabilir). vLLM desteği `vllm>=0.25.1` sürümünden itibaren `nano_v3` akıl yürütme ayrıştırıcı eklentisiyle resmidir.

## WebBrain bağlamı

Cascade-3 doğrudan kodlama ajanı ve terminal ajanı nişini hedefliyor, ancak BrowseComp/Tau3 satırları onu makul bir **genel planlayıcı adayı** da yapıyor: ajanlı araç kullanımı eğitimi, düşünme/talimat modları ve tüketici donanımında gecikmeyi makul tutan 3B-etkin çözümleme yolu. Mamba-hibrit tasarım ilgi çekici bir bahis — NVIDIA'nın bu katmanların 1M bağlama ölçeklendiği iddiası pratikte tutarsa, yerel bir planlayıcı yoğun 30B modelleri durduran KV-cache duvarına çarpmadan uzun tarama geçmişlerini taşıyabilir.

Uyarılar son dönemdeki her açık NVIDIA sürümüyle aynı: OpenMDW-1.1 standart izin verici bir lisans değil, her kıyaslama üretici tarafından bildirilmiş ve bağımsız doğrulama topluluğu henüz yetişmedi. Teknik raporu ve üçüncü taraf SWE-bench yeniden çalıştırmalarını bekleyin; bağımsız bir düzenek 3B etkin parametreyle SWE-bench Verified'da 75,7'ye yakın bir değeri yeniden üretirse, bu varsayılan yerel ajanlı kodlama modeli olur. O zamana kadar "güçlü üretici iddiaları, sonunda yerel olarak çalıştırılabilir" durumunda — 32 GB kartta bir nicemleme indirmeye değer, ancak planlayıcı geçişine değmez.

**Bağlantılar:** [Model kartı](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [NVIDIA araştırma blogu](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Tokenstrom analizi](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)