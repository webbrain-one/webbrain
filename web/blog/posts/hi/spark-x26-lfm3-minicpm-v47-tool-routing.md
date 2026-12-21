---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 और WebBrain VLD मॉडल: NVIDIA RTX 5060 पर कॉम्पैक्ट एजेंट रूटिंग
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 और LFM3-VLD-2B की फ्रोज़न कॉम्पैक्ट एजेंट बेंचमार्क तुलना, जो डुअल NVIDIA RTX 5060 Ti GPU पर लोकल चलाई गईं।
excerpt: >
  WebBrain के फ्रोज़न ब्राउज़र बेंचमार्क पर Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5 और LFM3-VLD-2B के आधिकारिक Q4 GGUF रन, जिनमें डुअल RTX 5060 Ti GPU पर समानांतर निष्पादन और 20 मॉडल की विस्तारित ऐतिहासिक लीडरबोर्ड शामिल है।
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

हमने **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 और LFM3-VLD-2B** का मूल्यांकन आधिकारिक revision-pinned Q4_K_M GGUF चेकपॉइंट्स का उपयोग करते हुए डुअल NVIDIA GeForce RTX 5060 Ti GPU पर लोकल किया। बेंचमार्क ने 100 फर्स्ट-टर्न रूटिंग प्रॉम्प्ट्स और 100 सीडेड मल्टी-टर्न परिदृश्यों पर WebBrain के 7 सितंबर के फ्रोज़न Compact कॉन्ट्रैक्ट को चलाया।

सख्त exact-action मैचिंग में मूल्यांकित मॉडल्स में **Spark-X2.6-4B** आगे है — **11/89 (12.4%)**। ढीली tool-family मैचिंग में **webbrain-compass-vld-tiny-v5 और lfm3-vld-2b** आगे हैं — **32/89 (36.0%)**।

## तुलना: नए मूल्यांकित मॉडल

सूइट में 100 फर्स्ट-टर्न प्रॉम्प्ट और 100 सीडेड परिदृश्य हैं। ग्यारह Dev परिदृश्य Compact मोड के बाहर हैं, इसलिए **89 परिदृश्य स्कोर्ड** होते हैं। सख्त का अर्थ है कि मॉडल का अगला टूल कॉल संदर्भ टूल नाम **और उसके arguments** से मेल खाता है। ढीली मैचिंग में अलग-से arguments वाले टूल-नाम मिलान और वह terminal prose भी क्रेडिट पाती है जो अतिरिक्त टूल्स को कॉल किए बिना उपयोगकर्ता के प्रश्न का उत्तर देती है। Structured-call coverage यह मापती है कि मॉडल ने वैध JSON टूल कॉल उत्पन्न किए या नहीं।

| मॉडल | पैरामीटर | फर्स्ट-टर्न स्ट्रक्चर्ड कॉल (/100) | सख्त exact action (/89) | ढीला tool-family मैच (/89) | ढीली दर |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (नया Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (नया Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (नया Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (नया Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (नया Q4)** | 2B | 87 | 1 | 32 | 36.0% |

सभी मॉडल्स ने समान फ्रोज़न इनपुट, समान क्वांटाइजेशन (Q4_K_M), डिटर्मिनिस्टिक सैंपलिंग सीड्स (3407) और समर्पित RTX 5060 Ti हार्डवेयर पर concurrency=1 का उपयोग किया। MiniCPM-V-4.7-1B और Liquid AI LFM3-1.7B उपलब्ध दो RTX 5060 Ti GPU पर समानांतर चले, उसके बाद Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 और LFM3-VLD-2B CUDA2 पर चले। इनफरेंस से पहले SHA-256 डाइजेस्ट सत्यापित किए गए।

## प्रतिक्रियाएं क्या दिखाती हैं

### टूल कॉलिंग और निरीक्षण की प्राथमिकताएं

**Spark-X2.6-4B** और **LFM3-1.7B** ने फर्स्ट-टर्न रूटिंग में स्ट्रक्चर्ड टूल कॉल वैधता में **100/100** हासिल किया, जिससे OpenAI function calling स्कीमा के प्रति मजबूत अनुपालन दिखता है। **WebBrain-Compass-VLD-Tiny-v5** और **MiniCPM-V-4.7-1B** ने **97/100** हासिल किया, जिनोंने तीन संवादात्मक क्वेरीज़ का अनावश्यक टूल्स को कॉल किए बिना सीधे उत्तर दिया, जबकि **LFM3-VLD-2B** ने **87/100** हासिल किया और 13 संवादात्मक क्वेरीज़ को सीधे terminal टेक्स्ट से सुलझाया।

पिछले कॉम्पैक्ट मॉडल परीक्षणों में देखे गए अनुसार, छोटे मॉडल वेब नेविगेशन कार्यों के सामने tree निरीक्षण की ओर भारी झुकाव दिखाते हैं:

| मॉडल | फर्स्ट-टर्न exact reference (/100) | फर्स्ट-टर्न tree कॉल (/100) | सीनारियो anti-patterns (/89) | Transport / Server त्रुटियाँ | Output-लंबाई सीमाएँ |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** ने 100 में से 75 फर्स्ट-टर्न प्रॉम्प्ट्स पर `get_accessibility_tree` कॉल किया, जो Spark-X2.5-4B के 78/100 से कम है। इसके 11/89 सख्त एक्शन और 29/89 ढीले एक्शन मैच हुए, जिससे पूर्ववर्ती का सख्त स्कोर बराबर रहा और मजबूत anti-pattern प्रतिरोध दिखा (केवल 2 anti-pattern निर्णय)।
- **LFM3-1.7B** में LFM 2.5 पीढ़ी की तुलना में स्पष्ट सुधार दिखा: इसका सख्त स्कोर बढ़कर **10/89** हो गया (LFM2.5-2.6B के 4/89 की तुलना में), जबकि फर्स्ट-टर्न नेविगेशन कॉल 27/100 तक पहुँचे और पूरी सीनारियो सूट में केवल 1 anti-pattern मिला। RTX 5060 Ti पर प्रति-स्टेप औसत 190ms विलंबता के साथ यह लाइनअप का सबसे तेज मॉडल था।
- **MiniCPM-V-4.7-1B** ने शुरुआती टूल चयन में अधिक विविधता दिखाई (fetch_url, click, read_page और inspect_viewport कॉल करते हुए) और ढीली tool-family मैचिंग में **27/89 (30.3%)** तक पहुँचा, लेकिन arguments में अंतर के कारण केवल 2 सख्त मैच मिले, साथ में 4 anti-patterns और 1 context-length त्रुटि।
- **WebBrain-Compass-VLD-Tiny-v5** ने **सर्वोच्च ढीला मैच स्कोर 32/89 (36.0%)** हासिल किया, जिससे Spark-X2.6-4B (29/89) और बेस MiniCPM-V-4.7-1B (27/89) आगे निकल गए। इसने फर्स्ट-टर्न exact reference मैच में भी सभी मॉडल्स में **8/100** के साथ बाज़ी मारी, जबकि tree क्वेरींग पर सबसे कम निर्भरता (50/100) दिखाई। ब्राउज़र GUI grounding और डिसीज़न रूटिंग के लिए विशेष रूप से fine-tune किए जाने से इसने 7 सख्त सीनारियो मैच उत्पन्न किए (बेस MiniCPM-V के 2 से तीन गुना से अधिक) और निष्क्रिय tree क्वेरींग के मुकाबले सीधी नेविगेशन, फॉर्म इनपुट (`type_ax`) और क्लिक्स को प्राथमिकता दी।
- **LFM3-VLD-2B** ने **संयुक्त रूप से सर्वोच्च ढीला मैच स्कोर 32/89 (36.0%)** हासिल किया, WebBrain-Compass-VLD-Tiny-v5 के बराबर। Liquid AI के हाइब्रिड convolution/attention बैकबोन पर Pegasus VLD विधि से fine-tune किए जाने से इसमें anti-pattern से लगभग पूर्ण बचाव दिखा (पूरी सीनारियो सूट में केवल 2/89) और 0 त्रुटियाँ रहीं, जो यह दर्शाता है कि टास्क-विशिष्ट डिसीज़न grounding Liquid AI की कॉम्पैक्ट रूटिंग क्षमता को काफ़ी ऊपर ले जाता है (19/89 से बढ़कर 32/89)।

## पीढ़ीगत प्रगति: Spark, LFM, MiniCPM और WebBrain VLD

WebBrain के फ्रोज़न बेंचमार्क में नए रिलीज़ की तुलना उनके सीधे पूर्ववर्तियों से करने पर उल्लेखनीय आर्किटेक्चरल सुधार सामने आते हैं:

1. **Spark-X2.6 बनाम Spark-X2.5**: Spark-X2.6-4B शीर्ष स्तरीय सख्त निष्पादन (11/89) और साफ 100% स्ट्रक्चर्ड कॉल निष्ठा बनाए रखता है, जिसमें tree-निरीक्षण का झुकाव कम है और आधुनिक Ada/Blackwell tensor cores पर प्रॉम्प्ट मूल्यांकन थ्रूपुट बेहतर है।
2. **Liquid AI LFM3 बनाम LFM2.5**: LFM3-1.7B, LFM2.5-2.6B के सख्त स्कोर से दोगुना से भी अधिक (10/89 बनाम 4/89) हासिल करता है, जबकि 35% कम पैरामीटर चाहिए और llama.cpp में कुल लगभग 500 tokens/sec थ्रूपुट पर चलता है।
3. **WebBrain-Compass-VLD-Tiny-v5 बनाम बेस MiniCPM-V 4.7**: दोनों समान कॉम्पैक्ट 1B आर्किटेक्चर और 672MB Q4_K_M वेट्स साझा करते हैं, फिर भी WebBrain का टास्क-अलाइन्ड VLD fine-tune टूल सटीकता नाटकीय रूप से बेहतर बनाता है: सख्त मैचिंग 2/89 से बढ़कर 7/89 हो जाती है और ढीली मैचिंग 32/89 तक पहुँचती है।
4. **LFM3-VLD-2B बनाम बेस LFM3-1.7B**: Liquid AI की 2B हाइब्रिड आर्किटेक्चर पर WebBrain के VLD डिसीज़न ट्रेनिंग को लागू करने से ढीली टूल मैचिंग में +14.7 प्रतिशत बिंदु की वृद्धि होती है (36.0% बनाम 21.3%), जबकि निष्पादन प्रोफ़ाइल असाधारण रूप से साफ रहता है (2 anti-patterns, 0 त्रुटियाँ)। दोनों WebBrain VLD fine-tunes अब tool-family रूटिंग में मूल्यांकित सभी कॉम्पैक्ट मॉडल्स में पहला स्थान साझा करते हैं।

## ऐतिहासिक कॉम्पैक्ट मॉडल्स के साथ पूर्ण तुलना

नीचे दी तालिका WebBrain के Compact फ्रोज़न कॉन्ट्रैक्ट पर मूल्यांकित सभी मॉडल्स को संकलित करती है — पहले सख्त स्कोर, फिर ढीले स्कोर के क्रम में:

| मॉडल | पैरामीटर | फर्स्ट-टर्न स्ट्रक्चर्ड कॉल (/100) | सख्त exact action (/89) | ढीला tool-family मैच (/89) | ढीली दर |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B reported | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (नया Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (नया Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (नया Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (नया Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (नया Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## हार्डवेयर सेटअप और मेथडोलॉजी

रन दो **NVIDIA GeForce RTX 5060 Ti** GPU (प्रत्येक 16GB VRAM) वाले Ubuntu 24.04 पर लोकल किए गए। MiniCPM-V-4.7-1B CUDA2 पर (पोर्ट 18080) और LFM3-1.7B CUDA1 पर (पोर्ट 18081) एक साथ चले, उसके बाद Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 और LFM3-VLD-2B CUDA2 पर चले।

सर्विंग बैकएंड CUDA एक्सेलरेशन के साथ `llama.cpp` बिल्ड b11960 था, Flash Attention सक्षम, सैंपलिंग सीड 3407, Act तापमान 0.15, Ask तापमान 0.3, top-p 1, top-k 0, min-p 0 और repetition penalty 1। कोर एजेंट रूटिंग के बेंचमार्क के लिए नेटिव Jinja चैट टेम्पलेट्स उपयोग किए गए और reasoning/thinking अक्षम रखा गया।

| मॉडल | आधिकारिक GGUF रिपॉज़िटरी | Pinned revision | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

पूरा [तुलना डेटा](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json) डाउनलोड करें। केस-वार raw traces, लॉग और evidence ऑडिट `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/` के अंतर्गत संग्रहीत हैं।
