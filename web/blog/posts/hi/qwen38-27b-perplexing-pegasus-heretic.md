---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: स्थानीय विज़न, टूल कॉलिंग और टाइप्ड डिसीज़न्स के लिए एक ही 27B मॉडल
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  हमने Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0) रिलीज़ किया: एक यूनिफाइड 27B मॉडल जो मल्टीमोडल विज़न, टूल कॉलिंग, pplx-decider टाइप्ड डिसीज़न्स, MTP और सिंगल-GPU लोकल इनफरेंस के लिए Heretic ARA अब्लिटेशन को एक साथ जोड़ता है।
excerpt: >
  लोकल हार्डवेयर पर अलग-अलग विज़न, डिसीज़न और अनसेंसर्ड मॉडल्स को संभालने के बजाय, Qwen3.8-27B-Perplexing-Pegasus-Heretic तीनों को एक ही 27B चेकपॉइंट में पैक करता है जो 16GB या 24GB GPU पर फिट आता है।
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: यूनिफाइड लोकल एजेंट मॉडल - WebBrain ब्लॉग
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: यूनिफाइड लोकल विज़न + डिसीज़न एजेंट मॉडल
ogDescription: >
  GGUF, AutoRound INT4, NVFP4/FP8 और BF16 फॉर्मैट्स में Apache-2.0 रिलीज़। मल्टीमोडल विज़न, टूल कॉलिंग, pplx-decider रीडआउट, MTP और 100% टाइप्ड-डिसीज़न एग्रीमेंट के साथ 0/8 रिफ्युज़ल प्रोब्स।
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: लोकल ब्राउज़र एजेंट्स के लिए एक ही 27B मॉडल
twitterDescription: >
  एक ही 27B चेकपॉइंट में मल्टीमोडल विज़न, थिंकिंग, टूल कॉलिंग, pplx-decider टाइप्ड डिसीज़न्स, MTP और Heretic ARA अब्लिटेशन — 16GB–24GB GPUs, Intel Arc XPU और Blackwell के लिए।
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

लोकल स्तर पर ऑटोनोमस ब्राउज़र एजेंट्स चलाना अब बहुत आसान हो गया है।

जब हम WebBrain को लोकल LLMs पर बनाते और टेस्ट करते हैं, तो एजेंट का पीक परफॉर्मेंस आमतौर पर दो या तीन अलग-अलग मॉडल्स को समानांतर में जोड़ने से मिलता है:

- UI और ब्राउज़र स्टेट को देखने और उस पर रीज़निंग करने के लिए एक **विज़न-सक्षम LLM**।
- स्ट्रक्चर्ड रूटिंग और स्कोरिंग के लिए एक **फास्ट Jev-स्टाइल / टाइप्ड-डिसीज़न मॉडल**।
- **अनसेंसर्ड (अब्लिटरेटेड) अलाइनमेंट**, ताकि रियल-वर्ल्ड एजेंट वर्कफ़्लोज़ फॉल्स-पॉज़िटिव रिफ्युज़ल्स पर अटकें नहीं।

लोकल हार्डवेयर पर एक साथ कई 20B+ मॉडल्स को संभालना VRAM और लैटेंसी के लिहाज़ से बेहद कठिन है।

इसलिए हमने एक यूनिफाइड मॉडल सूट बनाया और रिलीज़ किया, जो एक ही कंज़्यूमर GPU पर मल्टी-मॉडल स्टैक की जगह लेता है: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**।

## एक ही 27B चेकपॉइंट में क्या-क्या समेटा गया है

- **मल्टीमोडल विज़न + चैट + थिंकिंग (`<think>`) + टूल कॉलिंग:** **Qwen3.8-27B** पर बना, जो एक ही मॉडल में स्क्रीनशॉट अंडरस्टैंडिंग, रीज़निंग ट्रेस और नेटिव टूल कॉल्स का सपोर्ट करता है।
- **Perplexity `pplx-decider` टाइप्ड-डिसीज़न रीडआउट:** स्ट्रक्चर्ड रूटिंग और स्कोरिंग के लिए बरकरार `lm_head` के साथ-साथ `decision/` हेड को सुरक्षित रखता है।
- **Heretic ARA अब्लिटेशन:** ओरिजिनल Pegasus मॉडल के मुकाबले **100% (30/30) टाइप्ड-डिसीज़न एग्रीमेंट** बनाए रखते हुए **0/8 बेंचमार्क रिफ्युज़ल प्रोब्स** प्राप्त करता है।
- **Multi-Token Prediction (MTP):** सभी 15 `mtp.*` टेंसर सुरक्षित हैं, और IQ/3-bit GGUFs में `blk.64` को `Q8_0` पर रखा गया है।
- **सिंगल-GPU लोकल फिट:** **16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) या **24GB VRAM** (`Q4_K_M` + `mmproj`) पर चलता है।

## चार हार्डवेयर-रेडी Hugging Face रिपॉज़िटरीज़ (Apache-2.0)

हमने पूरी ओपन-सोर्स रिलीज़ **Apache-2.0** के तहत WebBrain नामक चार Hugging Face रिपॉज़िटरीज़ में पब्लिश की है:

| फॉर्मैट / टारगेट | रनटाइम और हार्डवेयर | रिपॉज़िटरी |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (16GB–24GB GPUs) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU और NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (MTP के साथ NVIDIA Blackwell `sm_100`/`sm_120`) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **बेस BF16 वेट्स** | फुल-प्रेिसिजन रेफरेंस और डाउनस्ट्रीम क्वांटिज़ेशन | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## आभार

इनकी बुनियाद बनाने वाले बेसिक मॉडल्स के लिए **Alibaba Qwen टीम**, **Perplexity** और Hugging Face पर **AveLabs (AvecdrA)** को बहुत-बहुत धन्यवाद।

अगर आप WebBrain वर्कफ़्लोज़ या कोई लोकल विज़न + डिसीज़न एजेंट स्टैक बना रहे हैं, तो इसे एक बार ज़रूर आज़माएं और बताएं कि आप इसे किस हार्डवेयर पर चला रहे हैं।

Tags: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
