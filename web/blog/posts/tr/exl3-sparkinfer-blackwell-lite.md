---
title: >
  EXL3 şu an yerel AI için en iyi niceleme biçimi — özellikle Blackwell lite'ta
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (turboderp'in QTIP türevi trellis biçimi), Blackwell lite donanımında yerel AI için en iyi düşük-bit nicelemesi. Artık vLLM forku SparkInfer üzerinden ~3x daha hızlı çalışıyor — tek sayıda GPU'larda ve DGX Spark'ta bile.
excerpt: >
  EXL3, GGUF veya EXL2'den bit başına daha fazla kalite koruyor, ucuza dönüştürülüyor ve trellis GEMM'leri Blackwell sm_120/sm_121 donanımıyla kusursuz eşleşiyor. SparkInfer (vLLM forku) onu yerel olarak entegre etti ve ExLlamaV3'ün ~3x verimini alıyoruz — tek sayıda kartlarda bile mantıklı tensor/expert paralelliğiyle.
cardTitle: >
  EXL3 şu an yerel AI için en iyi niceleme şeması
titleTag: >
  EXL3 şu an yerel AI için en iyi niceleme biçimi — özellikle Blackwell lite'ta - WebBrain Blogu
ogTitle: >
  EXL3 şu an yerel AI için en iyi niceleme şeması
ogDescription: >
  QTIP türevi trellis nicelemesi, SparkInfer vLLM forku içinde yerel: ~3x ExLlamaV3 verimi, kesirli bpw, tek sayıda kartla TP, DGX Spark desteği. Bir de turboderp'in EXL3 model kartları.
twitterTitle: >
  EXL3 şu an yerel AI için en iyi niceleme şeması
twitterDescription: >
  SparkInfer + EXL3 = Blackwell lite'ta (DGX Spark / 5090 / PRO 4000 / 5000 / 6000) ~3x ExLlamaV3 hızı. Tek sayıda kartlarla da çalışıyor. Düşük bpw'de trellis > her şey.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  Son birkaç aydır yerel modelleri olabilecek her şekilde çalıştırıyoruz — GGUF, EXL2, NVFP4, IQ nicelemeleri, ne ararsanız — ve hüküm netleşiyor: turboderp'in EXL3'ü şu an yerel AI için en iyi niceleme şeması, ve fark Blackwell lite donanımında (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000) en açık. Son dönemde değişen şey, tek bir motora sıkışıp kalmaması: vLLM forku SparkInfer onu yerel olarak entegre etti ve artık EXL3 checkpoint'lerini, ExLlamaV3'te aldığımız verimin kabaca 3x'iyle işliyor.
---

## EXL3 düşük bit hızlarında neden diğer her şeyi geride bırakıyor

EXL3, Cornell RelaxML'in **QTIP**'inin sadeleştirilmiş bir varyantı. GGUF i-quant'ları ve EXL2 blok başına yuvarlama numaraları kullanırken, EXL3 yüksek boyutlu ağırlık vektörlerini prosedürel codebook'lar ve kaynaştırılmış (fused) bir Viterbi çekirdeğiyle *optimal tail-biting trellis yapılarına* kodluyor. Pratikte bu iki şey anlamına geliyor:

1. **Bit başına daha fazla kalite.** 3–4 bpw'de EXL3, eski biçimlerin çözülmeye başladığı yerlerde modelleri tutarlı tutuyor. Turboderp'in reposunda Llama-3.1-70B-EXL3, **1.6 bpw**'de tutarlı — 3 bpw bir kafa ve 4096 token'lık önbellekle bu, 70B'nin tamamının 16 GB VRAM'in altında sığması demek.
2. **Kesirli bit hızları.** `convert.py -b 4.25` — kartlarınızı tam dolduran bir bit hızı hedefliyorsunuz. Artık "4-bit 2 GB kısa kalıyor, 5-bit sığmıyor" yok.

Dönüşümün ekonomisi de hikâyenin önemli bir parçası. README, **AQLM** ile karşılaştırıyor: AQLM ile 70B nicelemek A100'da ~720 GPU-saat sürüyordu (o dönemde yaklaşık $850). EXL3, kaynaştırılmış Viterbi çekirdeğiyle Hessien'leri uçan hesaplıyor ve tüm dönüşümü **tek adımda** yapıyor — küçük modeller için birkaç dakika, 70B ve üstü için birkaç saat, tek bir RTX 4090'da. Biçimin vitrin reposu yerine gerçekten bir önceden-nicelenmiş model kütüphanesine sahip olmasının sebebi bu.

EXL2'nin aksine (Llama biçimli bir dünyaya uydurmak için tensor'ların adını değiştirmişti), EXL3 orijinal HF dosya yapısını koruyor; gerçek bir serving motoruna düşürülebilmesini mümkün kılan da tam olarak buydu.

## SparkInfer: EXL3, ExLlama'nın tek kullanıcılı sandbox'ından çıktı

ExLlamaV3'ün kendisi bu yıl devasa bir hızlanma aldı — v1.0.0 çekirdekleri verimi kabaca iki katına çıkardı (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). DFlash draft desteğiyle tek bir RTX PRO 6000'da agentik/kodlama trace'lerinde 140+ tok/s görüyor.

Ama ExLlama tek süreçli bir kütüphane — kötü eşzamanlılık, serving için hantal. SparkInfer entegrasyonunun önemi buradan geliyor. **SparkInfer, Blackwell-yerel bir vLLM forku** (Local Inference Lab / Bittensor ekibinden) ve kendi CUDA çekirdek setiyle ("B12X") geliyor. Tam olarak tüketici/edge Blackwell ailesini hedefliyor — `sm_120` (RTX 50 serisi) ve `sm_121` (DGX Spark), açıkça *veri merkezi değil*. EXL3 Trellis backend'i ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) yerel EXL3 checkpoint'lerini yüklerken — rank ile dilimlenmiş GLM/DeepSeek MoE yükleri dahil — **yeniden paketleme ya da yeniden niceleme istemiyor**. Sadece `--quantization exl3` ile başlatıyorsunuz.

Sonuç, bizim rigimizden (4x RTX PRO 6000, TP4, CUDA 13.2, MTP spekülatif decoding):

<div class="callout">
<ul>
        <li><strong>3.0–3.5 bpw'de GLM-5.2 EXL3</strong> — ilk entegrasyonlarda tek akışta ~48.9 tok/s, güncel SparkInfer sürümünde <strong>MTP3 ile tek akışta 121 tok/s</strong>, C4'ta 297 tok/s, C8'de toplam 436 tok/s</li>
        <li>8K prefill: ~3,200–3,700 tok/s</li>
        <li>Dört kartta fp8/NVFP4 KV ile 251K token bağlam, KV aynı modelin GGUF derlemesinden çok daha küçük kalarak</li>
</ul>
</div>

Bu, ExLlamaV3 altında aynı EXL3 checkpoint'lerinden aldığımız sürekli verimin kabaca **3x**'i. Kazançlar doğrudan Blackwell-yerel çekirdeklerden geliyor — SparkInfer, RTX 5090'da llama.cpp'ye göre +86% decode iddia ediyor (Qwen3.6-35B-A3B'de 128 bağlamda 512 tok/s) — bir de önceden yalnızca tek akışlı olan bir biçimin üstüne eklenen vLLM sınıfı batching var.

## Blackwell lite, EXL3'ün doğal yuvası

"Blackwell lite", sm_120/sm_121 ailesi — rafta değil masanızda duran GPU'lar:

- **RTX 5090** (32 GB) — 128 bağlamda decode kralı; SparkInfer orada 512 tok/s ölçtü
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — 40/96 GB iş istasyonları; PRO 6000, DGX gürültüsü olmadan evde DGX-sınıfı modeller için tatlı nokta
- **DGX Spark (GB10)** — 128 GB birleşik bellek, sm_121. DeepSeek ayarındaki MoE modelleri tek bir Spark'a gerçekten sığdıran şey EXL3: DeepSeek V4 Flash EXL3 derlemesi, *tek* bir Spark'ta 262K token'lık, tamamen resident bir 284B MoE'yi besliyor (~38–49 tok/s, ~1,055 tok/s prefill)

Gürbüz veri merkezi GPU'ları burada neredeyse hiç önemli değil — biçimin bit başına kalitesinin "sığıyor mu, sığmıyor mu" olarak kendini gösterdiği makinalar tam olarak bunlar.

## Tek sayıda kartlar sonunda çalışıyor

Stok vLLM tensor parallel, modelin head sayılarının GPU sayısına tam bölünmesini ister ve `--tensor-parallel-size 3` birçok modelde desteklenmez. ExLlamaV3'ün esnek tensor ve expert parallel dilimleri tek sayılı kurulumları ilk günden hallediyordu (katman başına, expert başına yerleşim ve katman başına paralellik sınırlarıyla), ve SparkInfer bu esnekliği vLLM'in scheduler'ının üstünde devralıyor.

3 GPU'lu kutumuz (5090 + iki PRO 4000 — evet, gerçekten) sorunsuz çalışıyor. **GLM-5.2 (753B)'nin üç DGX Spark üzerinde TP=3 ile** 215K bağlamda 15–16 tok/s decode servis edildiğine dair açık loglar var — gücünüzün yeteceği hiçbir çift sayılı yapıtta ulaşılamayacak bir model boyutu. Karışık kart boyutları da çalışıyor, çünkü EXL3'ün rank ile dilimlenmiş checkpoint'leri üniform VRAM'e aldırmıyor; bellek havuzlarını değil, expert'ları ve kanalları paralelleştiriyorsunuz.

## turboderp'in model kartları bir tıklamayı hak ediyor

Turboderp'in [Hugging Face hesabı](https://huggingface.co/turboderp) artık **148 model** barındırıyor, bakımı yapılan bir [EXL3 modeller koleksiyonu](https://hf.co/collections/turboderp/exl3-models) ile. Kartlar orada olağanüstü derecede iyi: her biri bpw varyantlarını, KV önbellek seçeneklerini ve bunları gerçekten hangi runtime'ın test ettiğini belgeliyor. Güncel öne çıkanlar:

| Model | Neden ilginç |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Topluluğun iş görür atı (~574 indirme). 4.15 bpw'de DFlash spekülatif decoding ile turboşarjlı — kodlama trace'lerinde 177+ tok/s, tek bir PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | ~3 bpw'de 284B / 216 expert. Bir DGX Spark'a sığıyor; kart Spark profillerini de içeriyor. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Küçük thinking modelinin doğru yapılmışı — ucuz agentik işler için WebBrain'in yerel yolunda biz bunu çalıştırıyoruz. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Yukarıdakinin kardeşi, VRAM başına daha fazla kapasite. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | OpenAI'nin açık MoE'si, ~3 bpw; 120B iki haneli GB aralığında. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Aynı ağırlık sınıfı, farklı tavizler; 3×24GB rigler için iyi. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant varyantı | Yepyeni (saatlerdir yayında) — 30B yaratıcı model, native EXL3 olarak. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Kodere özel; GB başına ~2.5–3 bpw'de mükemmel kodlama kalitesi. |

## Gerçekte nasıl çalıştırılır

- **Tek kullanıcı, tek GPU:** ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) ile devam edin — kurun, bir model dizinine yöneltin, bitti.
- **Serving / çok kullanıcılı / çok GPU:** SparkInfer vLLM forku kullanın. Kaynaktan derleme bekleyin (Blackwell için CUDA 13.x), sonra `--quantization exl3`, `--tensor-parallel-size`'ı kart sayınıza göre verin (tek sayı sorun değil), iş istasyonlarında `--kv-cache-dtype fp8`, GB10'da NVFP4 ekleyin.
- **DGX Spark:** sabitlenmiş bir tarife uyun (ör. [DeepSeek V4 Flash + SparkInfer olanı](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — sm_121 attention yolu ve EXL3 yükleme hazır geliyor, ve KV önbellek ayarları x86'dan daha fazla önem taşıyor.

## Özet

CPU/Apple/AMD taşınabilirliğine ihtiyacınız varsa GGUF hâlâ güvenli varsayılan, ve NVFP4'ün veri merkezi Blackwell'de yeri var. Ama makina sizinse, kartlar NVIDIA ise ve **bit başına dolar başına kalite** sizin için önemliyse, şu an biçim EXL3, yığın ise Blackwell lite + SparkInfer. Aynı dosyalarla ExLlamaV3'e göre ~3x, gerçek serving eşzamanlılığı, tek sayılı kartlar hoş geldiniz, bir de hazır çevrilmiş modellerin birinci parti kütüphanesi. Bugün bildiğim en iyi yerel AI kurulumu bu.
