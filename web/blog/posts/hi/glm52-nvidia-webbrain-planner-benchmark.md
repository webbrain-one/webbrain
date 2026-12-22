---
title: >
  GLM-5.2 अभी WebBrain का नया प्लनर संदर्भ नहीं है
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  हमने NVIDIA पर z-ai/glm-5.2 को WebBrain के frozen, full, mid और compact browser-agent first-tool planner सूट्स से गुज़ारा। यह पुराने Sonnet संदर्भ की तुलना में एक मज़बूत frontier open-model उम्मीदवार होना चाहिए, लेकिन यह संकीर्ण planner परिणाम अधिक सतर्क है।
excerpt: >
  GLM-5.2 ने resumed runs के बाद शून्य transport errors के साथ चार 100-केस WebBrain planner सूट पूरे किए। frozen पंक्ति 69% Sonnet संरेखण, 21 सटीक पहले कॉल और 36 आदर्श टूल-नाम मैच पर पहुंचती है।
titleTag: >
  GLM-5.2 अभी WebBrain का नया प्लनर संदर्भ नहीं है - WebBrain ब्लॉग
ogTitle: >
  GLM-5.2 अभी WebBrain का नया प्लनर संदर्भ नहीं है
ogDescription: >
  z-ai/glm-5.2 ने NVIDIA पर WebBrain के frozen, full, mid और compact planner सूट पूरे किए, लेकिन उसके first-tool परिणाम उसे अभी नया WebBrain संदर्भ बिंदु नहीं बनाते।
twitterTitle: >
  GLM-5.2 WebBrain प्लनर benchmark
twitterDescription: >
  NVIDIA के ज़रिए GLM-5.2: frozen/full/mid/compact WebBrain first-tool planner परिणाम, 69% frozen Sonnet संरेखण के साथ, कोई serving-speed दावे नहीं।
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` वैसा open frontier-model उम्मीदवार है जिस पर WebBrain का ध्यान जाना चाहिए। हमने इसे frozen WebBrain planner सेट और वर्तमान Full, Mid और Compact prompt tiers से NVIDIA के OpenAI-compatible chat-completions endpoint के ज़रिए गुज़ारा। पूर्व अपेक्षा ऊंची थी: इस वर्ग का मॉडल कई सामान्य सेटिंग्स में पुराने Sonnet संदर्भ से बेहतर होना चाहिए। हालांकि, WebBrain के first-tool browser planner harness में परिणाम उपयोगी है लेकिन संदर्भ-निर्धारक नहीं।
---

## यह रन क्यों मायने रखता है

[NVIDIA का API रेफरेंस `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) को इसके chat-completions API से उपलब्ध एक Large Language Model के रूप में सूचीबद्ध करता है। इससे WebBrain प्लनर जांच के लिए यह एक आसान लक्ष्य बन गया: वही रनर, वही first-tool scoring लेंस, लेकिन एक ऐसा मॉडल जो स्थिर संदर्भ रेखा के रूप में हम इस्तेमाल कर रहे हैं उस पुराने Sonnet स्नैपशॉट की तुलना में frontier के अधिक करीब होना चाहिए।

यह आखिरी वाक्य महत्वपूर्ण है। हम "Sonnet match" को सार्वभौमिक बुद्धिमत्ता स्कोर के रूप में **नहीं** पढ़ते। इन पोस्टों में इसका मतलब कुछ अधिक संकीर्ण है: क्या मॉडल ने 23 मई 2026 की सहेजी गई Claude Sonnet 4.6 पंक्ति के समान पहला tool name चुना? वह Sonnet पंक्ति इसलिए उपयोगी है क्योंकि यह हमें एक निश्चित, वास्तविक browser-agent व्यवहार trace देती है। यह पवित्र नहीं है।

यहां सवाल सीधा था: क्या GLM-5.2 बेहतर WebBrain प्लनर संदर्भ बिंदु बन सकता है, या कम से कम पुराने Sonnet-आकार के baseline को स्पष्ट रूप से विस्थापित कर सकता है?

इस रन से नहीं।

## हमने क्या चलाया

Frozen रन ने हाल की प्लनर पोस्टों में इस्तेमाल की गई उसी 23 मई 2026 की WebBrain baseline का उपयोग किया: Claude Sonnet 4.6 का system prompt और 41-tool schema, system hash `5c4fac1387025050`।

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

फिर हमने वर्तमान tool schemas के साथ वर्तमान WebBrain Act prompt tiers चलाए:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

यह एक native OpenAI structured-tools रन था। किसी chat-template fallback का उपयोग नहीं किया गया, और request payloads सहेजे नहीं गए।

एक संचालन संबंधी नोट: हमने NVIDIA का free tier इस्तेमाल किया, इसलिए पूरे सेट में काफी समय लगा और resumed passes की ज़रूरत पड़ी। मैं इस रन का उपयोग serving-performance का दावा करने के लिए नहीं करूंगा।

रेपो में result files:

| Suite | Result directory |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## परिणाम

| Suite | Cases | Parsed / valid | Exact first call | Ideal tool name | Sonnet match | Sonnet match when Sonnet tooled |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

परिणाम का सबसे स्वस्थ हिस्सा भरोसेमंदी है: चारों शामिल सूट 100/100 केस पर पूरे हुए, और हर parsed पहली tool call ने उस सूट के schema के लिए एक valid tool name का उपयोग किया।

Planner-quality की रीडिंग अधिक मिली-जुली है। Frozen पंक्ति पुराने Sonnet trace के खिलाफ सबसे साफ apple-to-apple तुलना है, और वह 69/100 Sonnet-नाम संरेखण पर पहुंचती है। यह सम्मानजनक है, लेकिन GLM-5.2 को इस benchmark का नया anchor बनाने के लिए पर्याप्त नहीं। वर्तमान Full, Mid और Compact tiers सभी लगभग उसी band में रहते हैं, जो उपयोगी है क्योंकि यह सुझाव देता है कि परिणाम सिर्फ frozen-prompt artifact नहीं है।

Exact और ideal-name scores भी सावधानी भरे हैं। GLM-5.2 उचित browser tools चुन सकता है, लेकिन इन frozen cases में WebBrain की मानक पहली कार्रवाई पर लगातार नहीं पहुंचता।

## रीडआउट

मेरी पढ़त है: GLM-5.2 WebBrain matrix में रखने के लिए एक महत्वपूर्ण मॉडल बना रहता है, लेकिन यह परिणाम पुराने Sonnet संदर्भ को प्रतिस्थापित नहीं करता। व्यापक मॉडल क्षमता की शर्तों में उसे उस पुराने Sonnet स्नैपशॉट से मज़बूतर होना चाहिए; यह harness बस एक अलग, अधिक संकीर्ण सवाल पूछ रहा है।

अगली बेहतर तुलना संभवतः कोई और पुरानी Sonnet पंक्ति नहीं है। वह अगला frontier बैच है: ChatGPT 5.6 Sol, Claude Fable 5, और अन्य नई top-tier प्रणालियां, जैसे-जैसे वे उसी सूट से गुजरना व्यावहारिक हों। हम free tier के बाहर GLM-5.2 को दोबारा भी चला सकते हैं, जहां संचालन संबंधी बाधाएं अधिक साफ हैं।

अभी के लिए, रूढ़िवादी निष्कर्ष है:

> GLM-5.2 एक गंभीर WebBrain planner उम्मीदवार है, लेकिन अभी WebBrain का नया planner संदर्भ बिंदु नहीं।
