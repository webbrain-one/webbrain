---
title: >
  EXL3 स्थानीय AI के लिए अभी सबसे बेहतर क्वांटाइजेशन फॉर्मैट है — खासकर Blackwell lite पर
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (turboderp का QTIP-आधारित ट्रेलिस फॉर्मैट) Blackwell lite हार्डवेयर पर स्थानीय AI के लिए सबसे बेहतर लो-बिट क्वांटाइजेशन है. अब यह SparkInfer, यानी vLLM फोर्क, के ज़रिये ~3x तेज़ चलता है — अट-गिनती GPU counts और DGX Spark पर भी.
excerpt: >
  EXL3, GGUF या EXL2 की तुलना में प्रति बिट ज़्यादा क्वालिटी रखता है, सस्ते में कन्वर्ट होता है, और इसके ट्रेलिस GEMM Blackwell sm_120/sm_121 हार्डवेयर के साथ बिल्कुल सही बैठते हैं. SparkInfer (vLLM फोर्क) ने इसे नेटिवली इंटीग्रेट कर लिया है और हमें ExLlamaV3 का ~3x थ्रूपुट मिल रहा है — अट कार्ड काउंट पर भी उचित tensor/expert parallelism के साथ.
cardTitle: >
  EXL3 स्थानीय AI के लिए अभी सबसे बेहतर क्वांटाइजेशन स्कीमा है
titleTag: >
  EXL3 स्थानीय AI के लिए अभी सबसे बेहतर क्वांटाइजेशन फॉर्मैट है — खासकर Blackwell lite पर - WebBrain ब्लॉग
ogTitle: >
  EXL3 स्थानीय AI के लिए अभी सबसे बेहतर क्वांटाइजेशन स्कीमा है
ogDescription: >
  QTIP-आधारित ट्रेलिस क्वांट, SparkInfer vLLM फोर्क में नेटिव: ~3x ExLlamaV3 थ्रूपुट, फ्रैक्शनल bpw, अट-कार्ड TP, DGX Spark सपोर्ट. साथ में turboderp के EXL3 मॉडल कार्ड्स.
twitterTitle: >
  EXL3 स्थानीय AI के लिए अभी सबसे बेहतर क्वांटाइजेशन स्कीमा है
twitterDescription: >
  SparkInfer + EXL3 = Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000) पर ExLlamaV3 की ~3x रफ़्तार. अट कार्ड काउंट्स पर भी काम करता है. कम bpw पर ट्रेलिस > सब कुछ.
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
  हमने पिछले कुछ महीनों में लोकल मॉडल्स को हर उस तरीके से चलाया है जिससे आप चला सकते हैं — GGUF, EXL2, NVFP4, IQ quants, जो कहें — और फ़ैसला साफ़ होता जा रहा है: turboderp का EXL3 अभी स्थानीय AI के लिए सबसे बेहतर क्वांटाइजेशन स्कीमा है, और अंतर Blackwell lite हार्डवेयर (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000) पर सबसे ज़्यादा है. हाल में जो बदला आया है वह यह कि यह अब एक ही इंजन में फंसा नहीं है: SparkInfer, यानी vLLM फोर्क, ने इसे नेटिवली इंटीग्रेट कर लिया है और अब EXL3 checkpoints को लगभग उतने थ्रूपुट पर रेंडर करता है जो हमें ExLlamaV3 पर मिल रहा था, उसका ~3x.
---

## कम बिटरेट पर EXL3 बाकी सबको क्यों पीछे छोड़ देता है

EXL3 Cornell RelaxML के **QTIP** का एक streamlined वेरिएंट है. जहाँ GGUF i-quants और EXL2 प्रति-ब्लॉक राउंडिंग के जुगाड़ इस्तेमाल करते हैं, वहाँ EXL3 हाई-डायमेंशनल वेट वेक्टर्स को procedural codebooks और एक fused Viterbi kernel की मदद से *optimal tail-biting trellis structures* में एनकोड करता है. प्रैक्टिकली इसका मतलब दो चीज़ें हैं:

1. **प्रति बिट ज़्यादा क्वालिटी.** 3–4 bpw पर EXL3 मॉडल्स को coherent रखता है जहाँ पुराने फॉर्मैट टूटने लगते हैं. Turboderp के repo में Llama-3.1-70B-EXL3 **1.6 bpw** पर coherent है — 3 bpw head और 4096-token cache के साथ यह पूरा 70B 16 GB VRAM से कम में आ जाता है.
2. **फ्रैक्शनल बिटरेट्स.** `convert.py -b 4.25` — आप ऐसा बिटरेट टारगेट करते हैं जो आपके कार्ड्स बिल्कुल भर दे. अब "4-बिट 2 GB कम पड़ रहा है, 5-बिट फिट नहीं हो रहा" वाला झंझट नहीं.

कन्वर्ज़न की अर्थव्यवस्था भी कहानी का बड़ा हिस्सा है. README की तुलना **AQLM** से है: AQLM से 70B क्वांटाइज़ करने में A100 पर ~720 GPU-घर लगते थे (उस समय करीब $850). EXL3 fused Viterbi kernel के साथ Hessians ऑन द फ्लाई कैलकुलेट करता है और पूरी कन्वर्ज़न **एक ही स्टेप** में कर देता है — छोटे मॉडल्स के लिए कुछ मिनट, 70B+ के लिए कुछ घंटे, एक ही RTX 4090 पर. इसीलिए इस फॉर्मैट के पास असल में pre-quantized मॉडल्स की लाइब्रेरी मौजूद है, न कि सिर्फ़ कुछ showcase repos.

EXL2 (जिसने Llama-आकार की दुनिया में फिट होने के लिए tensors के नाम बदल दिए थे) के उलट, EXL3 ओरिजिनल HF फाइल स्ट्रक्चर बनाए रखता है, और यही चीज़ इसे असली serving engine में ड्रॉप करना संभव बनाती है.

## SparkInfer: EXL3 ExLlama के single-user सैंडबॉक्स से बाहर आ गया

ExLlamaV3 को इस साल ज़बरदस्त स्पीडअप मिला — v1.0.0 kernels ने थ्रूपुट लगभग दोगुना कर दिया (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). DFlash draft सपोर्ट के साथ यह एक ही RTX PRO 6000 पर agentic/coding traces पर 140+ tok/s तक पहुँचता है.

लेकिन ExLlama एक single-process लाइब्रेरी है — खराब concurrency, serving के लिए अजीब. इसीलिए SparkInfer का इंटीग्रेशन मायने रखता है. **SparkInfer vLLM का Blackwell-native फोर्क है** (Local Inference Lab / Bittensor समुदाय से) जिसका अपना CUDA kernel सेट ("B12X") है. यह ठीक consumer/edge Blackwell फैमिली को टारगेट करता है — `sm_120` (RTX 50-series) और `sm_121` (DGX Spark), साफ़-साफ़ *not* datacenter. और इसका EXL3 Trellis backend ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) नेटिव EXL3 checkpoints लोड करता है — rank-sliced GLM/DeepSeek MoE payloads समेत — **बिना किसी repacking या requantization के**. बस `--quantization exl3` के साथ लॉन्च करें.

नतीजा, हमारे rig से (4x RTX PRO 6000, TP4, CUDA 13.2, MTP speculative decoding):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 3.0–3.5 bpw पर</strong> — पहले इंटीग्रेशन्स पर single stream में ~48.9 tok/s, मौजूदा SparkInfer रिलीज़ पर <strong>MTP3 के साथ single stream में 121 tok/s</strong>, C4 पर 297 tok/s, C8 पर aggregate 436 tok/s</li>
        <li>8K prefill: ~3,200–3,700 tok/s</li>
        <li>चार कार्ड्स पर fp8/NVFP4 KV के साथ 251K-token context, और KV उसी मॉडल के GGUF बिल्ड से काफ़ी छोटा रहता है</li>
</ul>
</div>

यह ExLlamaV3 के तहत उन्हीं EXL3 checkpoints से हमें मिल रहे sustained थ्रूपुट का लगभग **3x** है. जीत की वजह खुद Blackwell-native kernels हैं — SparkInfer का दावा है कि RTX 5090 पर llama.cpp से +86% decode (Qwen3.6-35B-A3B पर 128 context में 512 tok/s) — साथ में एक ऐसे फॉर्मैट के ऊपर vLLM-ग्रेड batching जो पहले सिर्फ़ single-stream था.

## Blackwell lite EXL3 का असली घर है

"Blackwell lite" sm_120/sm_121 फैमिली है — वो GPUs जो rack में नहीं, आपकी मेज़ पर बैठती हैं:

- **RTX 5090** (32 GB) — 128-context decode का बादशाह; SparkInfer ने यहाँ 512 tok/s नापा
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — 40/96 GB वर्कस्टेशन; PRO 6000 घर पर DGX-क्लास मॉडल्स के लिए sweet spot है, DGX के शोर के बिना
- **DGX Spark (GB10)** — 128 GB unified memory, sm_121. EXL3 वही चीज़ है जो DeepSeek-ग्रेड MoE मॉडल्स को एक पर असल में fit कराती है: DeepSeek V4 Flash EXL3 बिल्ड एक *single* Spark पर 262K-token, पूरी तरह resident 284B MoE चलाता है (~38–49 tok/s, ~1,055 tok/s prefill)

ताक़तवर datacenter GPUs यहाँ शायद ही मायने रखते हैं — ये ठीक वही मशीनें हैं जहाँ फॉर्मैट की quality-per-bit "fit होता है बनाम नहीं होता" के रूप में दिखती है.

## अट कार्ड काउंट्स आख़िरकार काम करते हैं

स्टॉक vLLM tensor parallel के लिए ज़रूरी है कि मॉडल के head counts GPU count पर बराबर बँटें, और कई मॉडल्स पर `--tensor-parallel-size 3` unsupported है. ExLlamaV3 के flexible tensor- और expert-parallel splits ने पहले दिन से अट सेटअप संभाले (per-layer, per-expert placement, per-layer parallelism limits के साथ), और SparkInfer vLLM के scheduler के ऊपर यही लचीलापन विरासत में लेता है.

हमारा 3-GPU बॉक्स (5090 + दो PRO 4000s — हाँ, सच में) आसानी से चलता है. **तीन DGX Sparks पर TP=3 से serve होता GLM-5.2 (753B)** के पब्लिक लॉग्स मौजूद हैं — 215K context के साथ 15–16 tok/s decode — एक ऐसा मॉडल साइज़ जो आपके बजट की किसी भी even-count कॉन्फ़िग से बाहर है. Mixed कार्ड साइज़्स भी काम करते हैं, क्योंकि EXL3 के rank-sliced checkpoints uniform VRAM की परवाह नहीं करते; आप experts और channels parallelize करते हैं, memory pools नहीं.

## turboderp के मॉडल कार्ड्स एक क्लिक के लायक हैं

Turboderp का [Hugging Face अकाउंट](https://huggingface.co/turboderp) अब **148 मॉडल्स** होस्ट करता है, साथ में मेंटेन्ड [EXL3 मॉडल्स कलेक्शन](https://hf.co/collections/turboderp/exl3-models). वहाँ के कार्ड्स असामान्य रूप से अच्छे हैं: हर एक bpw वेरिएंट्स, KV-cache ऑप्शन्स और यह दस्तावेज़ करता है कि किस runtime ने असल में इन्हें टेस्ट किया. मौजूदा standout:

| मॉडल | यह दिलचस्प क्यों है |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | कम्युनिटी का कामकाजी घोड़ा (~574 downloads). 4.15 bpw पर DFlash speculative decoding से turbocharged — coding traces पर 177+ tok/s, single PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | ~3 bpw पर 284B / 216 experts. DGX Spark में फिट होता है; कार्ड में Spark profiles शामिल हैं. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | छोटा thinking model सही तरीके से — WebBrain के लोकल पाथ पर सस्ते agentic कामों के लिए हम यही चलाते हैं. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | ऊपर का ही sibling, प्रति VRAM ज़्यादा कैपेसिटी. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | OpenAI का open MoE, ~3 bpw; 120B double-digit GB रेंज में. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | वही weight class, अलग trade-offs; 3×24GB rigs के लिए अच्छा. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant वेरिएंट | बिल्कुल नया (घंटों पुराना) — नेटिव EXL3 में 30B क्रिएटिव मॉडल. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | कोडर-स्पेशালাइज़्ड; प्रति GB उत्कृष्ट ~2.5–3 bpw कोडिंग क्वालिटी. |

## असल में इसे चलाना कैसे है

- **सिंगल यूज़र, एक GPU:** ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) पर टिके रहें — इंस्टॉल करें, मॉडल डायरेक्टरी की तरफ़ पॉइंट करें, हो गया.
- **Serving / मल्टी-यूज़र / मल्टी-GPU:** SparkInfer vLLM फोर्क इस्तेमाल करें. source build की उम्मीद रखें (Blackwell के लिए CUDA 13.x), फिर `--quantization exl3`, अपने कार्ड काउंट के हिसाब से `--tensor-parallel-size` सेट करें (अट भी ठीक है), वर्कस्टेशन पर `--kv-cache-dtype fp8` या GB10 पर NVFP4 जोड़ें.
- **DGX Spark:** किसी pinned recipe को फॉलो करें (जैसे [DeepSeek V4 Flash + SparkInfer वाला](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — sm_121 attention path और EXL3 loading पहले से wired आते हैं, और KV-cache settings x86 से ज़्यादा मायने रखते हैं.

## निष्कर्ष

अगर आपको CPU/Apple/AMD portability चाहिए तो GGUF अभी भी safe default है, और datacenter Blackwell पर NVFP4 की अपनी जगह है. लेकिन अगर मशीन आपकी अपनी है, कार्ड NVIDIA के हैं, और आपको **quality per bit per dollar** से फ़र्क़ पड़ता है, तो अभी EXL3 वो फॉर्मैट है और Blackwell lite + SparkInfer वो स्टैक. उन्हीं फाइल्स पर ExLlamaV3 से ~3x, असली serving concurrency, अट कार्ड काउंट्स का स्वागत, और पहले से converted मॉडल्स की first-party लाइब्रेरी. आज तक का मुझे पता सबसे बेहतर local-AI सेटअप यही है.
