---
title: >
  डिफ्यूज़नजैमा ने WebBrain लोकल प्लानर बेंच में 0.35s का मीडियन हासिल किया
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  Gemma 4 12B Coder, Cohere North-Mini-Code और DiffusionGemma, WebBrain के फ्रोज़न फर्स्ट-टूल-कॉल ब्राउज़र-एजेंट harness में।
excerpt: >
  Gemma 4 12B Coder, North Mini Code और DiffusionGemma — तीनों ने अलग-अलग serving पथ से फ्रोज़न legacy tool-call बेंच पूरा किया। vLLM के तहत DiffusionGemma गति की सरप्राइज़ रहा और उसने vision probe भी संभाला, लेकिन उसके diffusion-शैली जनरेशन को अभी WebBrain-विशिष्ट विश्वसनीयता कार्य की ज़रूरत है। VibeThinker ने अपनी model-card चेतावनी की पुष्टि की: यह एक ब्राउज़र-एजेंट tool-calling मॉडल नहीं है।
titleTag: >
  डिफ्यूज़नजैमा ने WebBrain लोकल प्लानर बेंच में 0.35s का मीडियन हासिल किया - WebBrain ब्लॉग
ogTitle: >
  डिफ्यूज़नजैमा ने WebBrain लोकल प्लानर बेंच में 0.35s का मीडियन हासिल किया
ogDescription: >
  Gemma 4 12B Coder, North Mini Code और DiffusionGemma ने WebBrain का फ्रोज़न लोकल प्लानर रन पूरा किया; DiffusionGemma तेज़ है लेकिन WebBrain के लिए अभी पर्याप्त विश्वसनीय नहीं, और VibeThinker एक tool-calling एजेंट मॉडल नहीं है।
twitterTitle: >
  डिफ्यूज़नजैमा ने WebBrain लोकल प्लानर बेंच में 0.35s का मीडियन हासिल किया
twitterDescription: >
  WebBrain के लिए नए ब्राउज़र-एजेंट प्लानर उम्मीदवारों के चार उम्मीदवारों का एक व्यावहारिक लोकल-serving सर्वेक्षण।
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  हमने WebBrain बेंच में चार नए लोकल उम्मीदवार लाए: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it**, और **VibeThinker-3B**। व्यावहारिक नतीजा: Gemma और North दोनों ने Q4 पर फ्रोज़न legacy फर्स्ट-टूल-कॉल रन पूरा किया, DiffusionGemma सामान्य llama.cpp सर्वर पथ इस्तेमाल नहीं कर सका लेकिन vLLM के ज़रिए बहुत उच्च गति से harness पूरा किया, और VibeThinker ने अपनी ही caveat की पुष्टि की: यह tool-calling या autonomous agents के लिए प्रशिक्षित नहीं है। DiffusionGemma आशाजनक है, लेकिन अभी वह चीज़ नहीं जिसे मैं WebBrain के डिफ़ॉल्ट पथ में रखूँ।
---

## हमने क्या चलाया

यह कोई leaderboard रन नहीं था। यह एक लोकल-serving हकीकत-जाँच थी: क्या ये मॉडल WebBrain के पीछे पहला-एक्शन ब्राउज़र प्लानर बनकर बैठ सकते हैं?

तुलनीय रनों के लिए हमने फ्रोज़न फर्स्ट-टूल-कॉल harness इस्तेमाल किया:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

इसका मतलब है:

- 100 सिंगल-टर्न ब्राउज़र-एजेंट prompts।
- 23 मई का Claude Sonnet 4.6 WebBrain system prompt और 41-tool schema, फ्रोज़न।
- Legacy text-call अनुकूलता: कोई native OpenAI `tools` फ़ील्ड नहीं भेजा जाता।
- एक समय में एक सक्रिय अनुरोध।
- `Q4_K_M` GGUFs जहाँ GGUF पथ मौजूद है और चल सकता है।

नीचे दिए सख्त आँकड़े केवल मॉडल की पहली कार्रवाई को स्कोर करते हैं। **Exact** का मतलब है tool name और args अपेक्षित पहले कॉल से मेल खाते हैं। **Name** का मतलब है tool name मेल खाता है लेकिन args अलग हैं। **Parsed calls** फॉर्मेट विश्वसनीयता मापता है, सटीकता नहीं।

## परिणाम

| मॉडल | Serving पथ | Parsed calls | Exact | Name | मीडियन | p95 | प्रेक्षित VRAM | स्थिति |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | स्वच्छ टेक्स्ट रन |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | parser workaround के साथ स्वच्छ रन |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB reserved | बहुत तेज़; vision probe काम करता है |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB reserved | स्कोर किया, लेकिन अनुशंसित नहीं |

दो VRAM caveats:

- llama.cpp के आँकड़े RTX 5090 पर डेस्कटॉप पर प्रेक्षित रीडिंग हैं, अलग-थलग लैप माप नहीं। इनमें 32k context, पूरा GPU offload, जहाँ उपलब्ध हो flash attention, q4 KV, और एक slot शामिल है।
- vLLM के आँकड़े मॉडल की न्यूनतम मेमोरी ज़रूरतें नहीं हैं। DiffusionGemma एंडपॉइंट ने RTX 5090 के लगभग पूरे VRAM को reserve कर लिया, और VibeThinker सर्वर 64k context और 8 समवर्ती sequences के साथ कॉन्फ़िगर था।

## Gemma 4 12B Coder

मॉडल: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

लोकल फाइल:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

इस बैच में Gemma सबसे स्वच्छ llama.cpp रन था।

| मैट्रिक | मान |
| --- | ---: |
| पूरे किए गए केस | 100/100 |
| Transport त्रुटियाँ | 0 |
| Parsed calls | 94/100 |
| Exact फर्स्ट-कॉल मैच | 9/100 |
| Tool-name मैच | 26/100 |
| औसत latency | 2.34s |
| मीडियन latency | 1.91s |
| p95 latency | 2.81s |
| सबसे धीमा केस | 40.5s |
| प्रेक्षित VRAM | ~8.8-9.0 GB |

अच्छा हिस्सा फॉर्मेट विश्वसनीयता है। फ्रोज़न legacy पथ के तहत Gemma ने 94 केसों में बिना transport त्रुटि के पार्स करने योग्य कॉल उत्पन्न किए। वह तेज़ भी था: ज़्यादातर अनुरोध लगभग दो सेकंड के आसपास पूरे हुए।

कमज़ोरी पहली-एक्शन चयन है। उसने 100 में से 57 बार `get_accessibility_tree` कॉल किया। असली ब्राउज़र सेशन में वह अक्सर सुरक्षित व्यवहार है, लेकिन यह बेंचमार्क अपेक्षित पहली कार्रवाई माँगता है। जब यूज़र स्पष्ट रूप से कहीं जाने, कुछ खोजने या किसी ज्ञात पेज को खोलने को कहे, तो "मौजूदा खाली टैब का निरीक्षण करो" आमतौर पर बहुत रूढ़िवादी है।

हमने उसी सर्वर पर `test/vision-probe.mjs` भी चलाया। प्रोब इस त्रुटि से फेल हुआ:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

इसलिए मौजूदा सेटअप में यह विशेष GGUF केवल एक टेक्स्ट प्लानर उम्मीदवार है।

## North Mini Code

मॉडल: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4 GGUF [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF) से

लोकल फाइल:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North वर्तमान staged llama.cpp बिल्ड में सफलतापूर्वक लोड हुआ:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

लेकिन पहले smoke test में serving-layer समस्या आई। native टेम्पलेट के साथ North ने एक सार्थक एक्शन उत्पन्न किया:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

llama.cpp के OpenAI एंडपॉइंट ने सामान्य प्रतिक्रिया लौटाने से पहले ही उसे अस्वीकार कर दिया:

```text
The model produced output that does not match the expected peg-native format
```

तुलनीय रन के लिए हमने सर्वर को `--skip-chat-parsing` के साथ दोबारा शुरू किया और runner में North/Cohere-शैली JSON के लिए एक संकीर्ण raw-action निष्कासक जोड़ा। प्रॉम्प्ट वही फ्रोज़न legacy प्रॉम्प्ट रहा, और कोई संरचित OpenAI tools नहीं भेजे गए।

| मैट्रिक | मान |
| --- | ---: |
| पूरे किए गए केस | 100/100 |
| Transport त्रुटियाँ | 0 |
| Parsed calls | 93/100 |
| Exact फर्स्ट-कॉल मैच | 9/100 |
| Tool-name मैच | 24/100 |
| औसत latency | 3.30s |
| मीडियन latency | 3.19s |
| p95 latency | 4.02s |
| सबसे धीमा केस | 5.16s |
| प्रेक्षित VRAM | ~19.5 GB |

North धीमा और Gemma से कहीं भारी था, लेकिन पहली template विफलता जितना असथिर नहीं दिखता था, उससे कहीं स्थिर था। Gemma की तरह उसने भी `get_accessibility_tree` को दृढ़ता से प्राथमिकता दी: उसके 93 पार्स किए गए कॉलों में से 59 ने वही tool इस्तेमाल किया। उसके 7 no-tool उत्तर रहे।

vision probe Gemma की तरह ही उसी त्रुटि से फेल हुआ:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

इसलिए यह लोकल रन में North भी केवल टेक्स्ट-आधारित है।

## DiffusionGemma

मॉडल: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), vLLM एंडपॉइंट `nvidia/diffusiongemma-26B-A4B-it-NVFP4` पर rooted। हमने लोकल llama.cpp अनुकूलता के लिए [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) के Q4 GGUF की भी जाँच की।

लोकल फाइल:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma शीर्षक की बड़ी सरप्राइज़ था।

शुरुआत की अपेक्षा सरल थी: यदि यह मॉडल Gemma 4 26B-A4B के लगभग समान एक्शन गुणवत्ता को बनाए रखते हुए कहीं तेज़ चल सकता है, तो लोकल-एजेंट ट्रेडऑफ़ बदल जाता है। ज़्यादातर यही हुआ। उसने सख्त एक्शन गुणवत्ता में पुराने Gemma 26B रन को नहीं हराया, लेकिन दिलचस्प होने के पर्याप्त करीब पहुँचा और vLLM सर्वर warm होने के बाद नाटकीय रूप से तेज़ हो गया।

| मैट्रिक | मान |
| --- | ---: |
| पूरे किए गए केस | 100/100 |
| Transport त्रुटियाँ | 0 |
| Parsed calls | 79/100 |
| Exact फर्स्ट-कॉल मैच | 10/100 |
| Tool-name मैच | 26/100 |
| औसत latency | 0.38s |
| मीडियन latency | 0.35s |
| p95 latency | 0.65s |
| सबसे धीमा केस | 0.88s |
| प्रेक्षित VRAM | ~32.0 GB vLLM द्वारा reserved |

पहले एक-केस smoke में 8.8s लगे और उसने Firefox की अपेक्षित `about:addons` के बजाय `about:extensions` चुना। उस warmup के बाद पूरे 100-केस रन ने 37.8s wall time में समाप्ति देखी, ज़्यादातर केस 200ms से 650ms के बीच रहे। यही चमकदार हिस्सा है: यह एक बड़े लोकल मॉडल जैसा व्यवहार करता है, लेकिन warmed vLLM पथ किसी हल्के router के ज़्यादा करीब लगा।

गुणवत्ता ज़्यादा मिली-जुली रही। पिछले Gemma 4 26B-A4B saved रन से तुलना में DiffusionGemma का:

- Gemma 4 12B Coder और North Mini Code से थोड़े बेहतर exact स्कोर रहा,
- Gemma 4 12B Coder के बराबर 26% tool-name स्कोर रहा,
- Gemma 26B से कम parseability रही, और 21 no-tool उत्तर रहे,
- इस तालिका के हर अन्य बड़े-श्रेणी लोकल रन से कहीं बेहतर latency रही।

यह caveat ज़रूरी है: DiffusionGemma अभी WebBrain के डिफ़ॉल्ट प्लानर के लिए पर्याप्त विश्वसनीय नहीं लगता। इंटरैक्टिव उपयोग में वह कभी-कभी ऐसा व्यवहार करता है मानो कोई एक्शन पहले ही हो चुका है, जबकि असल में वह लिया ही नहीं गया है। हमारी कार्य-परिकल्पना यह है कि diffusion जनरेशन पथ उस विफलता-मोड का हिस्सा है: यह एक सामान्य autoregressive प्लानर जितना चरण-दर-चरण निश्चित (stepwise-deterministic) नहीं है, और ब्राउज़र ऑटोमेशन ऐसी state drift को जल्दी दंडित करती है। गति असली है; एक्शन-स्टेट कैलिब्रेशन पर अभी काम बाकी है।

दूसरी सरप्राइज़ vision है। Gemma 4 12B Coder और North के Q4 GGUFs के विपरीत, vLLM DiffusionGemma एंडपॉइंट ने `vision-probe.mjs` स्क्रीनशॉट स्वीकार किया और Google पासवर्ड-त्रुटि पेज का एक उपयोगी संरचित कैप्शन बनाया। उसने पेज के उद्देश्य, दृश्यमान टेक्स्ट, फ़ोकस्ड पासवर्ड इनपुट, और "Enter a password" त्रुटि-स्थिति को सही पहचाना। इससे वह केवल एक टेक्स्ट-प्लानर जिज्ञासा से आगे हो जाता है।

अभी भी एक serving split के प्रति सतर्क रहना है। मानक `llama-server` और `llama-cli` ने हमारी जाँचे गए तीन बिल्ड्स में Q4 GGUF लोड नहीं किया:

- मौजूदा अप्रैल-युग का `G:\llama` बिल्ड,
- `G:\llama-b9286`,
- staged आधिकारिक Windows CUDA `b9714` बिल्ड।

तीनों उसी आर्किटेक्चर त्रुटि से फेल हुए:

```text
unknown model architecture: 'diffusion-gemma'
```

यह फ़िलहाल अपेक्षित है। DiffusionGemma एक सामान्य autoregressive मॉडल नहीं है, और GGUF notes DiffusionGemma llama.cpp PR और समर्पित `llama-diffusion-cli` runner की ओर इशारा करते हैं। Unsloth GGUF के लिए Hugging Face discussion भी दर्ज करता है कि यह पथ फ़िलहाल CLI-only है, अब तक कोई `llama-server` समर्थन नहीं।

इसलिए हमने PR ब्रांच लोकल बनाई:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Smoke command:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

यह काम कर गया। उसने एक सुसंगत एक-वाक्य उत्तर उत्पन्न किया और smoke रन में कुल 5090 मेमोरी लगभग 21.3 GB तक peaks पहुँचाई। CLI ने entropy-bound early stopping का उपयोग करते हुए 256-token canvas के लिए कुल जनरेशन समय लगभग 1.3s रिपोर्ट किया।

लेकिन ऊपर दिया WebBrain स्कोर vLLM से आता है, GGUF CLI पथ से नहीं। लोकल llama.cpp उपयोगकर्ताओं के लिए यह अभी भी drop-in नहीं है। पर्याप्त VRAM वाले vLLM उपयोगकर्ताओं के लिए यह अचानक इस बैच के सबसे दिलचस्प उम्मीदवारों में से एक है।

## VibeThinker

मॉडल: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

हमने VibeThinker दो तरह से आज़माया।

पहले, हमने एक `Q4_K_M` GGUF खींचा और उसे llama.cpp से चलाया। वे आँकड़े खारिज कर दिए गए। Q4 रन में दोहराव वाले उत्तर, बिना खत्म होती प्रतिक्रियाएँ, उच्च latency और कमज़ोर tool-call व्यवहार दिखा। 3B मॉडल के लिए यह quantization शायद इस उपयोग-केस के लिए बस बहुत lossy है।

फिर हमने BF16 मॉडल को port 8000 पर vLLM से दोबारा चलाया। उससे एक साफ़ डेटा पॉइंट मिला:

| मैट्रिक | मान |
| --- | ---: |
| पूरे किए गए केस | 100/100 |
| Transport त्रुटियाँ | 0 |
| Parsed calls | 84/100 |
| Exact फर्स्ट-कॉल मैच | 2/100 |
| Tool-name मैच | 19/100 |
| औसत latency | 6.20s |
| मीडियन latency | 4.97s |
| p95 latency | 15.13s |
| सबसे धीमा केस | 24.4s |
| प्रेक्षित VRAM | ~26.8 GB vLLM द्वारा reserved |

यह साफ़ रन अभी भी upstream चेतावनी का समर्थन करता है। VibeThinker model card कहता है कि उसे tool-calling या agent-आधारित programming डेटा पर प्रशिक्षित नहीं किया गया और उसे function calling, API orchestration, या autonomous coding agents के लिए अनुशंसित नहीं करता। इसके बजाय यह competitive-programming-शैली के कार्यों की सिफ़ारिश करता है।

यह यहाँ भी दिखा। VibeThinker ज़्यादातर समय कॉल उत्पन्न करता रहा, लेकिन पहली-एक्शन routing कमज़ोर रही, no-tool उत्तर आम रहे, और मॉडल अक्सर generic पढ़ने/निरीक्षण व्यवहार चुनता रहा जहाँ harness ने एक ठोस ब्राउज़र एक्शन अपेक्षित किया।

इसलिए उचित व्याख्या संकीर्ण है: VibeThinker reasoning या competitive-programming prompts के लिए अभी भी दिलचस्प हो सकता है, लेकिन ये WebBrain प्लानर परिणाम उसके इरादे किए गए उपयोग-केस के पक्ष या विपक्ष में प्रमाण के रूप में इस्तेमाल नहीं किए जाने चाहिए।

## मैं किसे टेस्ट करते रहता

इस बैच के व्यावहारिक लोकल उम्मीदवार vLLM पर DiffusionGemma, Gemma 4 12B Coder, और North Mini Code हैं।

Gemma llama.cpp lane में हल्का और तेज़ है। North भारी, थोड़ा धीमा है और उसे एक parser workaround चाहिए, लेकिन raw actions गुज़रने देने के बाद उसने पूरा रन साफ़ किया। दोनों का exact-match स्कोर एक है, और दोनों `get_accessibility_tree` का अत्यधिक उपयोग करते हैं।

इससे सुझाव मिलता है कि अगला उपयोगी प्रयोग prompt-पक्ष का है, model-पक्ष का नहीं:

- direct-navigation निर्देशों को मज़बूत बनाओ,
- जब मौजूदा टैब साफ़-स्पष्ट रूप से अप्रासंगिक हो तो निरीक्षण से रोको,
- सेब-से-सेब (apples-to-apples) तुलना के लिए फ्रोज़न legacy parser पथ बनाए रखो,
- prompt बदलाव के बाद Gemma और North दोबारा चलाओ।

DiffusionGemma गति की धारा है। यह बैच का सबसे असामान्य मॉडल है, और vLLM रन ने दिखाया कि लोग इस पर उत्साहित क्यों हैं: बड़े-मॉडल व्यवहार sub-second warmed routing latency के साथ। बचा हुआ सवाल यह है कि prompt बदलाव उस गति को खोए बिना इसकी no-tool दर घटा सकते हैं या नहीं।

जब तक कोई tool-प्रशिक्षित वेरिएंट नहीं आता, VibeThinker को ब्राउज़र-एजेंट प्लानर तालिका से बाहर रखना चाहिए।

## पिछले प्लानर रनों से तुलना

संदर्भ के लिए, यहाँ पहले हमारे जाँचे गए saved रनों में वही सख्त पहला-tool-कॉल तुलना है। यह मई के benchmark post से अलग scoring lens है, जिसने मॉडलों की तुलना consensus और Sonnet से की थी। यह तालिका हर saved नतीजे को वर्तमान `expected/NNN.json` आदर्श पहले-कॉल के विरुद्ध दोबारा चलाती है: exact यानी name और args, name यानी केवल tool name।

| मॉडल | Parsed calls | Exact | Name | मीडियन latency |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

अधिक उपयोगी तुलना class के अनुसार है।

### मिड डेंस: Gemma 4 12B Coder बनाम Qwen 3.5 9B

Gemma 4 12B Coder भावना में Qwen 3.5 9B के सबसे करीब है: मध्य-आकार के dense-ish लोकल प्लानर जो विशाल-मॉडल tier के नीचे आराम से फिट होने चाहिए।

| मॉडल | Parsed calls | Exact | Name | मीडियन latency |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma parseability में जीतता है, लेकिन इस saved सख्त replay में Qwen 3.5 9B अभी भी बेहतर पहला-एक्शन router है। Gemma की कमज़ोरी format नहीं है। यह एक्शन चयन है: बहुत सारे सुरक्षित-लेकिन-generic `get_accessibility_tree` कॉल, जहाँ Qwen अक्सर अपेक्षित tool सीधे चुनता है।

### मिनी क्लास: VibeThinker 3B बनाम Gemma 4 E4B बनाम Qwen 3.5 4B

छोटे-मॉडल तुलना वही जगह है जहाँ VibeThinker को यह साबित करना है कि वह reasoning को ब्राउज़र-एजेंट tool use में स्थानांतरित कर सकता है। पिछले mini-class रनों के मुकाबले वह नहीं कर पाता।

| मॉडल | Parsed calls | Exact | Name | मीडियन latency |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

इससे VibeThinker का निष्कर्ष और स्पष्ट हो जाता है। खराब Q4 GGUF रन के बजाय BF16/vLLM के साथ भी, वह exact और name-only मैचिंग में Gemma 4 E4B और Qwen 3.5 4B दोनों से बड़े अंतर से पीछे है। यह model-card चेतावनी से मेल खाता है: VibeThinker एक competitive-programming/reasoning मॉडल हो सकता है, लेकिन यह एक ब्राउज़र-एजेंट प्लानर मॉडल नहीं है।

### बड़ी MoE क्लास: North बनाम Qwen 3.6 35B-A3B बनाम Gemma 4 26B

North बड़ी लोकल tier में आता है, जहाँ सवाल यह है कि क्या एक भारी मॉडल पुराने बड़े MoE उम्मीदवारों से बेहतर routing देता है।

| मॉडल | Parsed calls | Exact | Name | मीडियन latency |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North परिचालन की दृष्टि से आशाजनक है क्योंकि वह लोड हुआ, फिट हुआ, और `--skip-chat-parsing` workaround के बाद पार्स करने योग्य एक्शन उत्पन्न किए। लेकिन वह पहली-एक्शन गुणवत्ता में पुराने बड़े लोकल मॉडलों को नहीं हराता। Qwen 3.6 35B-A3B बड़ी-tier एक्शन-चयन संदर्भ बना रहता है। इस saved replay में Gemma 4 26B-A4B की सख्त routing गुणवत्ता अभी भी DiffusionGemma से बेहतर है, लेकिन DiffusionGemma गति का outlier है: 0.35s मीडियन बनाम Gemma 26B के 1.4s और Qwen 35B के 10.3s।

उस Qwen latency को मॉडल पर अंतिम शब्द नहीं समझना चाहिए। लगभग दस सेकंड पर वह Gemma 4 26B के एक-सेकंड-आसपास के रन और DiffusionGemma की sub-second warmed vLLM पथ से कहीं धीमा है, लेकिन फिर भी मेरा मानना है कि बेहतर vLLM कॉन्फ़िगरेशन से Qwen 3.6 35B-A3B में सुधार की गुंजाइश है। गुणवत्ता सिग्नल इतना मज़बूत है कि serving stack में ट्यूनिंग के लिए और काम मिलना चाहिए, इससे पहले कि हम latency अंतर को स्थायी मान लें।

नए मॉडलों ने सख्त पहली-एक्शन सटीकता में पिछले अग्रणी रनों को नहीं हराया। उनका मज़बूत सिग्नल परिचालन है: DiffusionGemma vLLM से सचमुच तेज़ है और vision-सक्षम है, Gemma 4 12B Coder हल्का और पार्स करने योग्य है, और North Mini Code भारी है लेकिन उसका native एक्शन फॉर्मेट गुज़रने देने के बाद वह भी पार्स करने योग्य है। एक्शन चयन में पुराने Qwen, MiniMax, Sonnet, या Nemotron रनों को चुनौती देने से पहले तीनों को prompt कार्य की ज़रूरत है।
