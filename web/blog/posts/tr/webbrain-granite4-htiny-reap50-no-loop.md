---
title: >
  Granite 4.0 H-Tiny'yi Döngüye Sokmamıza Gerek Kalmadı: 1B Etkin Parametreyle Gerçek Tarayıcı Ajanlarında Qwen3.5-4B'yi Geçmek
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  IBM Granite 4.0 H-Tiny'nin (7B-A1B, 36 Mamba-2 + 4 Dikkat katmanı) uzun DOM tarayıcı otomasyonu için ağırlık paylaşımlı derinlik döngüsüne (depth looping) ihtiyaç duyup duymadığını test ettik. Gerek duymadı: döngüsüz LoRA SFT ve alan kalibrasyonlu REAP-50 uzman budaması ile %94,4 Long-DOM (64K'da %83,3), %72,0 BFCL v4 ve 969 ms TTFA değerinde %47,46 gerçek WebBrain araç doğruluğuna ulaştık.
excerpt: >
  IBM Granite 4.0 H-Tiny'nin (7B toplam, 1B etkin) %50'lik temel Long-DOM topraklama (grounding) puanını aşmak için derinlik tekrarlı (depth-recurrent) bir sürüm olan GraniteLoop'u geliştirmek üzere yola çıktık. Kontrollü ablasyonlar, 4 dikkat katmanlı hibrit mimarinin hiç de darboğaz olmadığını kanıtladı: standart tek geçişli LoRA SFT, 2K–32K DOM'da %94,4, 64K'da %83,3 ve 177 gerçek WebBrain turunda %47,46 puana ulaştı (Qwen3.5-4B ve LingLoop-2'den 2×–4× daha hızlı). Hem 64 uzmanlı (4.23 GB) hem de alan bazlı budanmış 32 uzmanlı REAP-50 (2.39 GB) modellerini BF16, LoRA ve GGUF olarak HuggingFace'te yayınlıyoruz.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Döngüye Gerek Yok - WebBrain Blog
ogTitle: >
  Gerçek Tarayıcı Ajanları İçin Granite 4.0 H-Tiny'yi Döngüye Sokmamıza Gerek Kalmadı
ogDescription: >
  Döngüsüz LoRA SFT ve alan kalibrasyonlu REAP-50 budaması, 1B etkin parametreli Mamba-2 hibrit MoE modelini 8 GB GPU'larda çalışan 64K'lık bir tarayıcı ajanına nasıl dönüştürdü.
twitterTitle: >
  Döngüye Gerek Yok: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  Standart llama.cpp içinde 969 ms TTFA ile %94,4 Long-DOM, 64K'da %83,3, %72,0 BFCL v4 ve %47,46 gerçek WebBrain araç doğruluğu. BF16, LoRA ve GGUF yayınlandı.
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Bu projeye **GraniteLoop**'u geliştirme beklentisiyle başladık: [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) modelinin (7B toplam, 1B etkin parametre; 36 Mamba-2 katmanı, 4 Dikkat katmanı, 64 yönlendirmeli MoE uzmanı) LingLoop tarzı, ağırlık paylaşımlı ve derinlik tekrarlı bir sürümü. Faz 0 temel ölçümümüzde, dokunulmamış Granite modeli Query-First Long-DOM 13 haneli `ref_id` topraklamasında yalnızca **%50.0** (DOM-First'te **%20.8**) ve 64K'da **%22.2** puan aldı — bu, çok az dikkat katmanına sahip yinelemeli durum sıkıştırmasının klasik bir belirtisiydi.

Derinlik yinelemesinin ~%50 hız maliyetini ödemeden ve özel bir `llama.cpp` çatalı (fork) sürdürmeden önce, sıkı bir döngüsüz kontrol deneyi çalıştırdık: **budama kalibrasyonunu düzeltir ve tek geçişli Granite'e düzgün bir WebBrain SFT verirsek ne olur?** Sonuç ilk hipotezimizi altüst etti. 4 dikkat katmanlı Mamba-2 hibrit mimarisi hiçbir zaman duvar olmamıştı — eksik olan şey eğitim sonrası ince ayardı (post-training).

## Yayınlanan Modeller (Apache-2.0)

Hem tam 64 uzmanlı model (**4.23 GB Q4_K_M**) hem de WebBrain kalibrasyonlu 32 uzmanlı REAP-50 budanmış modelimiz (**2.39 GB Q4_K_M**, 32K bağlamda 8 GB'lık bir GPU'ya rahatça sığar), standart `llama.cpp` için **BF16 birleştirilmiş kontrol noktaları**, **LoRA adaptörleri (`r=32`)** ve **GGUF nicelemeleri (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** olarak herkese açık şekilde yayınlandı:

| Varyant | BF16 Birleştirilmiş | LoRA Adaptörü (r=32) | GGUF Nicelemeleri |
| --- | --- | --- | --- |
| **64 Uzmanlı Tam (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32 Uzmanlı REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Kıyaslama Sonuçları (Sıfır Veri Sızıntısı)

Tüm modeller aynı RTX 5090 CUDA test düzeneğinde (`llama.cpp` b13361; LingLoop-2 için `llama.cpp-ringloop`), eğitim/kalibrasyon kümeleri ile `bfcl_v4_single_400`, `long_dom_eval` (2K–32K arasında 72 vaka), `long_dom_64k_eval` (18 vaka) veya `sft-test.jsonl` (dışarıda bırakılmış 177 gerçek WebBrain bölümü) arasında sıfır örtüşme olacak şekilde değerlendirildi:

| Model | Q4_K_M Boyutu | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Gerçek WB ToolAcc (177) | Gerçek WB Ref (34) | Gerçek WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Birebir aynı 172K karakterlik 64K DOM isteminde, 13 haneli `ref_id` dizilerinin gruplanma biçimi nedeniyle Granite'in tokenizer'ı **63,476 token** üretirken Qwen3.5-4B **87,104 token (+%37.3)** üretmektedir. 88K bağlam sınırında 18 Qwen3.5-4B isteminden yalnızca 11'i sığabildi (11/11 doğru, 6.93 s TTFA); Granite ise 18 vakanın tamamını **3.86–4.06 s** TTFA ile işledi.

## Gerçekte Ne İşe Yaradı (ve Ne Başarısız Oldu)

### 1. GraniteLoop Neden İptal Edildi

Kontrollü `v1` çalıştırmamızda (yalnızca 4K token ile sınırlandırılmış 1,181 örnek, tek bir RTX 5090 üzerinde 15.8 dakikalık eğitim), **döngüsüz** Granite Query-First Long-DOM'da **%50.0 → %95.8** (`8K=%100`, `16K=%100`, `32K=%88.9`) ve DOM-First'te **%20.8 → %84.7** seviyesine sıçradı — sıfır uydurma (halüsinasyon) ID ile hem Qwen3.5-4B'yi (%77.8) hem de LingLoop-2'yi (%66.7) geride bıraktı. Bu durum Devam/Durdur karar kapısını anında netleştirdi: derinlik yinelemesi yalnızca çıkarımı 2× yavaşlatacak ve özel bir motorun bakımını gerektirecekti.

### 2. Kalibrasyon Verisi ve Önem (Saliency) Formülü REAP-50'yi Nasıl Belirliyor

AMD'nin herkese açık `granite-4.0-h-tiny-reap-50-llmcompressor` kontrol noktası, 128 matematik örneği kullanarak 64 uzmanı 32'ye budar. Tarayıcı görevlerinde bu, BFCL'de **-14.25 pp** (`%72.75 → %58.50`) ve Query-First Long-DOM'da **-20.8 pp** (`%50.0 → %29.2`) kayba yol açar.

REAP-50'yi 160 WebBrain, ayrık Long-DOM ve genel fonksiyon çağırma izi (195.8K token) üzerinde tek bir ileri geçişle (forward pass) yeniden kalibre ettik ve herhangi bir eğitimden önce üç önem formülünü karşılaştırdık:

- **`mean` (resmi REAP ortalaması):** BFCL %60.50, Long-DOM QF %34.7.
- **`asst` (asistan/araç çağrısı ağırlıklı):** BFCL **%69.50** (AMD'ye kıyasla +11.0 pp), ancak uzun istem okuyan uzmanlar budandığı için 32K Long-DOM %5.6'ya çöktü.
- **`sum` (frekans ağırlıklı aktivasyon normu):** BFCL **%66.50** (AMD'ye kıyasla +8.0 pp) ve **%50.0 Long-DOM QF** — %50 budamada **sıfır topraklama kaybı** (`16K=%50.0`, `32K=%44.4`). AMD'nin maskesine karşı ortalama katman başına Jaccard örtüşmesi yalnızca **0.472** (katman başına ~11.5 farklı uzman).

Dahası, Q4_K/Q6_K GGUF bloklarının hiçbir zaman uzman sınırlarını aşmadığını doğruladık; dolayısıyla 64 uzmanlı herhangi bir Granite GGUF dosyasını tam 2.39 GB'lık 32 uzmanlı bir modele bölmek CPU üzerinde yalnızca **~20 saniye** sürüyor.

### 3. İki İnce Eğitim Hatasının Düzeltilmesi (`v1 → v2 → v3 → v4`)

- **`v1`'deki BFCL düşüşü (-6.25 pp):** Satır düzeyinde inceleme, net gerilemelerin %80'inin eksik **0-çağrılı ilgisizlik (irrelevance)** ve **2–4 paralel araç çağrısından** kaynaklandığını gösterdi. Dengeli BFCL dışı tekli, paralel ve çekimserlik (abstention) örnekleri eklemek BFCL'yi anında geri kazandırdı (`v2: %71.75`, `v3: %75.00`).
- **`v1–v3`'te gerçek WebBrain `ref_id` kırpılması:** Dışarıda bırakılan 177 gerçek bölümde `v3`, araç doğruluğunda Qwen3.5-4B'yi geçti (`%41.24` vs `%39.55`) ancak birebir `ref_id` topraklamasında geride kaldı (`%11.8`). İnceleme iki nedeni ortaya çıkardı: önceki bağlam kırpıcımız bazen altın `ref_id`'yi içeren `<tool_response>` turunu düşürüyordu ve 6 araçlık kompakt menüler üretimdeki 46–50 araçlık menüye göre dağılımı kaydırıyordu. `v4`'te (`2,834` örnek, `max_seq=10,240`), her istemde altın `ref_id` gözleminin kalmasını kesin olarak garanti ettik ve gerçek bölümlerin %35'inde tam 46–50 araçlık menüleri sunduk — böylece **64e `v4` modelini %47.46 araç doğruluğuna (temel modele kıyasla +16.4 pp), %20.6 birebir ref doğruluğuna ve 64K'da %83.3 puana** taşıdık.

## Triton ile 393× Daha Hızlı Mamba-2 Eğitimi

Kutudan çıktığı haliyle HuggingFace `transformers 4.57` içindeki basit `GraniteMoeHybridMambaLayer.torch_forward`, bir RTX 5090 üzerinde tek bir 1,024 token'lık ileri geçiş için **67.5 saniye ve 28.4 GB VRAM** tüketen 6 boyutlu bir fp32 tensörü oluşturuyordu. Başlangıç durumu olmayan Mamba-2 SSD, matematiksel olarak skaler geçitli doğrusal dikkatle (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`) birebir aynı olduğundan, `torch_forward` işlevini `fla-core` içindeki birleştirilmiş Triton çekirdeğiyle yamamak `L=1024` ileri geçiş süresini **172 ms**'ye düşürdü (hem ileri hem geri yayılım gradyanlarını %0.4–0.7 bf16 göreli L2 hatası dahilinde eşleyerek). Bunu MoE uzmanları için `torch._grouped_mm` ve `logits_to_keep` üzerinden yalnızca asistana yönelik `lm_head` projeksiyonuyla birleştirmek, tam `max_seq=10,240` LoRA eğitimini rahatlıkla **18 GB VRAM** altında tuttu.

## Eski 8 GB GPU'larda Çalıştırma (Polaris Vulkan Notu)

34K bağlamlı 2016 model bir **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** üzerinde:

- **Qwen3.5-4B (2.62 GB)** ve **LingLoop-v1 (5.13 GB)** her ikisi de 16K prefill aşamasında zaman aşımına uğradı (`>600 s`).
- **Granite REAP-50 (2.39 GB)**, **5.35 GB VRAM** içinde %100 GPU üzerinde çalıştı ve **32K** boyunca **146.7–175.3 tok/s prefill** ve **10.0–10.3 tok/s decode** hızını korudu.

Gerçek bir donanım pürüzü: eski **AMD Polaris (GCN 4.0)** kartlarında, Vulkan `ssm_scan` gölgelendiricisinde Granite hibrit modellerde aralıklı `'GGGG...'` tekrarına yol açan bir yarış durumu (race condition) bulunuyor (dokunulmamış IBM temel kontrol noktasında da yeniden üretildi). Yalnızca `<2 MB` boyutundaki SSM skaler/konvolüsyon tensörlerini CPU'ya aktarmak bunu %100 ortadan kaldırırken (4/4 birebir eşleşme, 0 bozulma) **90–100 tok/s prefill** hızını koruyor:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

NVIDIA CUDA, Apple Metal ve daha yeni AMD RDNA Vulkan sürücülerinde, herhangi bir `-ot` bayrağı olmadan standart tam GPU aktarımıyla çalıştırın:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Kalan Açık ve Sonraki Adım

49 araçlı gerçek çok turlu JSON kaçışlı `pageContent` turlarında Qwen3.5-4B birebir `ref_id` kopyalamada hâlâ önde (`%44.1` vs `%20.6`); bunun temel nedeni, yoğun dikkatin (dense attention) tek bir `sft-train.jsonl` bölümünün 10K token altında yalnızca ~434 doğrulanabilir `ref_id` satırı içerdiği durumlarda gürültülü JSON kaçışları arasından ham rakamları kopyalamada çok başarılı olmasıdır. Doğrulanmış çok turlu `ref_id` izlerini genişletmek (artı `dpo-train.jsonl` üzerinden DPO tercih hizalaması yapmak) bir sonraki açık kaldıraç — ve yine tamamen döngüsüz.
