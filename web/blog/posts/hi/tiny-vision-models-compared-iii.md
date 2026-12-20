---
title: >
  Tiny Vision Models Compared III: WebBrain की सख्त ब्राउज़र रूब्रिक के तहत LFM3-VLD और MiniCPM-V 4.7
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  आधिकारिक 100-केस ब्राउज़र-विज़न बेंचमार्क जिसमें LFM3-VLD-2B और MiniCPM-V 4.7 1B को डुअल NVIDIA RTX 5060 Ti GPU पर लोकल चलाया गया। फॉर्मेट अनुपालन, ग्राउंड-ट्रुथ दृश्य धारणा और लोकल 2B-से-कम लेटेंसी।
excerpt: >
  WebBrain के फ़्रोज़न 100-केस ब्राउज़र वीपोर्ट विज़न सूट पर LFM3-VLD-2B और MiniCPM-V 4.7 1B का परीक्षण दो मॉडलों की कहानी उजागर करता है: सख्त फॉर्मेटिंग अनुशासन बनाम कच्ची दृश्य धारणा।
titleTag: >
  Tiny Vision Models Compared III: LFM3-VLD और MiniCPM-V 4.7 - WebBrain ब्लॉग
ogTitle: >
  Tiny Vision Models Compared III: LFM3-VLD और MiniCPM-V 4.7
ogDescription: >
  WebBrain के 100-केस स्क्रीनशॉट बेंचमार्क के तहत नवीनतम कॉम्पैक्ट विज़न मॉडल कैसा प्रदर्शन करते हैं? LFM3-VLD-2B और MiniCPM-V 4.7 का RTX 5060 Ti GPU पर लोकल मूल्यांकन।
twitterTitle: >
  LFM3-VLD और MiniCPM-V 4.7 का WebBrain के ब्राउज़र विज़न सूट पर परीक्षण
twitterDescription: >
  100-केस ब्राउज़र विज़न शूटआउट: डुअल NVIDIA RTX 5060 Ti GPU पर फॉर्मेट अनुपालन, OCR सटीकता और लोकल लेटेंसी।
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **एक छोटा मल्टीमोडल मॉडल तीक्ष्ण दृश्य धारणा रख सकता है और फिर भी नाज़ुक एजेंट कॉन्ट्रैक्ट पर खरा उतर सकता है।** हमारे नवीनतम 100-केस ब्राउज़र वीपोर्ट शूटआउट में, [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) और [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) डुअल NVIDIA RTX 5060 Ti GPU पर आमने-सामने आए। LFM3-VLD-2B अनुशासित साबित हुआ, छह-सेक्शन कॉन्ट्रैक्ट का कड़ाई से पालन करते हुए 4 पूर्ण पास और 44.7% औसत रूब्रिक स्कोर के साथ। MiniCPM-V 4.7 को हमारे सटीक नंबरड रेजেক্স के तहत 0 सख्त पास मिले क्योंकि उसने अग्रणी अंक `1)` से `6)` छोड़कर मार्कडाउन लेबल चुने; फिर भी जब उसके वास्तविक सेक्शन सामग्री पर स्कोर किया गया, तो MiniCPM ज्वलंत 1.3-सेकंड लेटेंसी पर **37 सख्त पास और 68.2% औसत स्कोर** तक पहुंच गया।
---

## विस्तारित कॉम्पैक्ट विज़न तालिका

हमारी पिछली [Tiny Vision Models Compared II](/blog/tiny-vision-models-compared-ii) रिपोर्ट के बाद, हमने 2026 के अंत में रिलीज़ हुए कॉम्पैक्ट मल्टीमोडल मॉडलों की नवीनतम पीढ़ी का मूल्यांकन किया। 

दोनों नए मॉडल समर्पित NVIDIA GeForce RTX 5060 Ti GPU पर `llama-server` का उपयोग करके 4-बिट क्वांटाइजेशन (Q4_K_M GGUF) में पूरी तरह ऑफ़लाइन चलाए गए। इस बेंचमार्क में मूल्यांकित हर मॉडल को समान 100 होल्ड-आउट ब्राउज़र स्क्रीनशॉट (साफ़ लैंडिंग पेज से घने एनालिटिक्स डैशबोर्ड, मल्टीलिंगुअल चेकआउट और ओक्लूडेड मोडल तक), बिल्कुल सटीक प्रोडक्शन सिस्टम प्रॉम्प्ट और निर्धारिती स्कोरिंग रूब्रिक का सामना करना पड़ा।

| मॉडल | पैरामीटर वर्ग | आर्टिफैक्ट आकार | सख्त पास / 100 | औसत रूब्रिक | इन्फरेंस लेटेंसी | प्लेटफ़ॉर्म |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-बिट |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-बिट |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-बिट |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(सेमांटिक पार्सिंग)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(आधिकारिक कॉन्ट्रैक्ट)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(सख्त कॉन्ट्रैक्ट)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*सभी 100 केस शून्य HTTP त्रुटियों या टाइमआउट के साथ स्कोर किए गए। सख्त पास के लिए गंभीर हॉल्यूसिनेशन के बिना WebBrain की छह-सेक्शन ऑब्ज़र्वेशन स्कीमा का पूर्ण अनुपालन आवश्यक है।*

---

## MiniCPM विसंगति: एक 1B मॉडल ने एक ही समय 0% और 68% स्कोर क्यों किया

जब MiniCPM-V 4.7 ने अपने 100 केस पूरे किए, तो प्रारंभिक स्कोर रिपोर्ट भयंकर दिखी: 0 सख्त पास, 9.4% औसत रूब्रिक स्कोर।

फिर भी जब हमने कच्चे आउटपुट फ़ाइलें जांचیں, तो विवरन आश्चर्यजनक रूप से जीवंत थे। केस `001.png` (मानक अकाउंट साइन-इन स्क्रीन) पर विचार करें:

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM ने हर दृश्य UI तत्व की पहचान की, बटन का टेक्स्ट हूबहू निकाला, पासवर्ड प्लेसहोल्डर को मान्यता दी और सही ढंग से सत्यापित किया कि किसी मोडल या त्रुति बैनर ने वीपोर्ट को ब्लॉक नहीं किया था।

बेंचमार्क ने इसे 0% क्यों दिया?

WebBrain का प्रोडक्शन विज़न प्रॉम्प्ट छह नंबरित सेक्शन मांगता है:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

सेक्शन-क्रॉस हॉल्यूसिनेशन रोकने के लिए (जैसे फ़ोटो की पृष्ठभूमि में मिली त्रुति संदेश को UI ब्लॉकर गिनना), WebBrain का प्रोडक्शन ग्रेडर एक सख्त रेजেক্স से हर सेक्शन को अलग करता है:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 ने छहों सेक्शन दिए, बिल्कुल सटीक हेडिंग नामों के साथ, बिल्कुल सटीक क्रम में—लेकिन अग्रणी अंक उपसर्ग `1)` से `6)` छोड़ दिए। नतीजतन, पार्सर को शून्य नंबरित सेक्शन मिले, स्कोप्ड जांचें खाली स्ट्रिंग्स पर आंकी गईं और क्रांतिकारी जांचें असफल रहीं।

जब हमने सेक्शन हेडर को इस तरह सामान्यीकृत किया कि अग्रणी अंक होने-न-होने की परवाह किए बिना `Page purpose:`, `Visible text:` और `Inputs:` को मान्यता मिले, तो MiniCPM का स्कोर बदल गया:
- **सख्त पास:** 0/100 &rarr; **37/100**
- **औसत रूब्रिक:** 9.4% &rarr; **68.2%**
- **गति:** RTX 5060 Ti पर औसत **1,299 ms**

क्वांटाइज़्ड वेट्स के 641 MB में, MiniCPM-V 4.7 आधे पैरामीटर और पांच गुना तेज़ इन्फरेंस के साथ Qwen 3.5 2B (39 पास) के करीब दृश्य तीक्ष्णता प्रदर्शित करता है। लेकिन संरचित स्क्रैपर पर निर्भर स्वचालित एजेंटों के लिए, यह एक महत्वपूर्ण सबक उजागर करता है: **फॉर्मेट अनुपालन धारणा के समान ही क्रांतिकारी है।**

---

## LFM3-VLD-2B: निर्णय विशेषज्ञ से अनुशासित संरचना

Liquid AI की LFM3 आर्किटेक्चर कॉम्पैक्ट मल्टीमोडल कार्यों में एक हाइब्रिड लीनियर कम्प्यूटेशनल आधार लाती है। हमने [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) का परीक्षण किया, एक 2B चेकपॉइंट जो उसके मल्टीमोडल विज़न प्रोजेक्टर (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`) के साथ जोड़ा गया है।

## श्रेणी-वार विश्लेषण
