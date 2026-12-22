---
title: >
  WebBrain में अब Ollama लॉन्च हैंडऑफ़ उपलब्ध है
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  नया Ollama लॉन्च हैंडऑफ़ एक टर्मिनल कमांड से WebBrain को लोकल Ollama मॉडल के लिए कॉन्फ़िगर कर सकता है। यह इंटीग्रेशन अभी Ollama के अपस्ट्रीम में नहीं है, लेकिन आधिकारिक इंटीग्रेशन पर काम चल रहा है और इसे आज esokullu/ollama ब्रांच से इस्तेमाल किया जा सकता है।
excerpt: >
  अब WebBrain को Ollama लॉन्च कमांड से कॉन्फ़िगर किया जा सकता है: लोकल मॉडल चुनें, WebBrain हैंडऑफ़ पेज खोलें, ब्राउज़र प्रॉम्प्ट की पुष्टि करें, और एक्सटेंशन अपने आप Ollama पर स्विच हो जाएगा। यह अभी अपस्ट्रीम Ollama में नहीं है, लेकिन आप इसे आज ब्रांच से आज़मा सकते हैं।
titleTag: >
  WebBrain में अब Ollama लॉन्च हैंडऑफ़ उपलब्ध है - WebBrain ब्लॉग
ogTitle: >
  WebBrain में अब Ollama लॉन्च हैंडऑफ़ उपलब्ध है
ogDescription: >
  जब तक हम अपस्ट्रीम Ollama इंटीग्रेशन पर काम कर रहे हैं, तब तक Ollama फ़ोर्क ब्रांच से WebBrain का नया हैंडऑफ़ आज़माएं।
twitterTitle: >
  WebBrain में अब Ollama लॉन्च हैंडऑफ़ उपलब्ध है
twitterDescription: >
  एक कमांड लोकल Ollama मॉडल को WebBrain को सौंप सकती है और उसे ब्राउज़र एक्सटेंशन में सक्रिय कर सकती है।
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  हमारे पास **Ollama लॉन्च** के लिए WebBrain का पहला काम करने वाला हैंडऑफ़ है। लोकल Ollama बिल्ड से आप एक कमांड चला सकते हैं, मॉडल चुन सकते हैं, WebBrain का ब्राउज़र प्रॉम्प्ट स्वीकार कर सकते हैं, और WebBrain अपना लोकल प्रोवाइडर उस Ollama मॉडल पर स्विच कर देगा। यह अभी अपस्ट्रीम Ollama में इंटीग्रेटेड नहीं है। फ़िलहाल आप इसे [esokullu/ollama की codex/ollama-webbrain-launch-handoff ब्रांच](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) से इंस्टॉल कर सकते हैं। हमें उम्मीद है कि Ollama इसे अपस्ट्रीम में इंटीग्रेट करेगा।
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="लॉन्च हैंडऑफ़ घोषणा के लिए WebBrain लोगो, एक दिल और Ollama लोगो">
  <figcaption>अब WebBrain Ollama लॉन्च कमांड से लोकल Ollama सेटअप की जानकारी प्राप्त कर सकता है।</figcaption>
</figure>

## हैंडऑफ़ क्या करता है

WebBrain पहले से एक लोकल OpenAI-संगत प्रोवाइडर के रूप में Ollama को सपोर्ट करता है। नया हैंडऑफ़ इस सेटअप के आसपास की सेटिंग्स-पेज की झंझट को हटा देता है।

WebBrain सेटिंग्स खोलने, लोकल बेस URL टाइप करने, मॉडल चुनने और कॉन्टेक्स्ट विंडो हाथ से जाँचने के बजाय, Ollama एक WebBrain लॉन्च URL खोल सकता है जिसमें सही मान पहले से जुड़े होते हैं:

- चुना गया Ollama मॉडल
- लोकल OpenAI-संगत बेस URL, जैसे कि `http://127.0.0.1:11434/v1`
- पहचानी गई कॉन्टेक्स्ट विंडो
- एक सोर्स मार्कर ताकि WebBrain को पता चले कि यह Ollama से आया है

इसके बाद WebBrain लोकल Ollama प्रोवाइडर को अपडेट कर सक्रिय बनाने से पहले एक बार ब्राउज़र पुष्टि माँगता है।

## ब्रांच से आज़माएं

इस पोस्ट के समय यह इंटीग्रेशन आधिकारिक अपस्ट्रीम Ollama बिल्ड्स का हिस्सा नहीं है। इसे अभी आज़माने के लिए ब्रांच से बिल्ड करें:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Ollama को ब्राउज़र-एक्सटेंशन ओरिजिन की अनुमति के साथ शुरू करें। यह इसलिए ज़रूरी है क्योंकि WebBrain एक `chrome-extension://` या `moz-extension://` ओरिजिन से चलता है, और Ollama अपने लोकल HTTP API को ओरिजिन एलोवलस्ट से सुरक्षित रखता है:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

इसके बाद, दूसरे टर्मिनल में:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

आपको ऐसा आउटपुट दिखना चाहिए:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## यह दिखने में कैसा है

लॉन्च URL WebBrain खोलता है और पूछता है कि चुने गए Ollama मॉडल के लिए एक्सटेंशन कॉन्फ़िगर करें या नहीं।

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="qwen3.5:9b Ollama मॉडल कॉन्फ़िगर करने के लिए WebBrain पुष्टि डायलॉग">
  <figcaption>WebBrain Ollama लॉन्च हैंडऑफ़ से मॉडल, प्रोवाइडर URL और कॉन्टेक्स्ट विंडो प्राप्त करता है।</figcaption>
</figure>

पुष्टि के बाद WebBrain पेज पर एक सफलता संदेश दिखाता है।

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Ollama हैंडऑफ़ स्वीकार करने के बाद WebBrain के कॉन्फ़िगर सफलता संदेश">
  <figcaption>एक्सटेंशन पुष्टि करता है कि Ollama मॉडल कॉन्फ़िगर हो गया है और तैयार है।</figcaption>
</figure>

WebBrain पैनल खोलें और सक्रिय प्रोवाइडर अब `Ollama (Local)` है।

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="जवाब देते समय लोकल Ollama प्रोवाइडर का उपयोग कर रहा WebBrain साइड पैनल">
  <figcaption>WebBrain साइड पैनल से लोकल Ollama प्रोवाइडर का उपयोग करता है।</figcaption>
</figure>

और फिर मॉडल आपके लोकल Ollama सर्वर से जवाब देता है।

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="लोकल qwen3.5:9b Ollama मॉडल के जवाब के साथ WebBrain साइड पैनल">
  <figcaption>हैंडऑफ़ के बाद लोकल Ollama मॉडल WebBrain के अंदर जवाब देता है।</figcaption>
</figure>

## यह मायने क्यों रखता है

लोकल ब्राउज़र एजेंट्स को हर स्तर पर लोकल ही महसूस होना चाहिए। अगर आपके पास Ollama मॉडल पहले से इंस्टॉल हैं, तो WebBrain को आपको प्रोवाइडर URL कॉपी करने या मॉडल नाम हाथ से मिलाने के लिए नहीं कहना चाहिए। हैंडऑफ़ Ollama को वह जगह बना देता है जहाँ आप मॉडल चुनते हैं और WebBrain को वह जगह बना देता है जहाँ आप उसे ब्राउज़र में इस्तेमाल करते हैं।

यह एक बेहतर ओपन-सोर्स लूप भी है: Ollama मॉडल सर्व करता है, WebBrain ब्राउज़र नियंत्रित करता है, और उपयोगकर्ता दोनों हिस्सों को निरीक्षण-योग्य और सेल्फ-होस्टेबल रखता है।

मौजूदा इम्प्लीमेंटेशन [codex/ollama-webbrain-launch-handoff ब्रांच](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) पर है। हमें उम्मीद है कि यह Ollama के मुख्य प्रोजेक्ट में शामिल हो सकेगा, ताकि WebBrain सेटअप सबके लिए सामान्य `ollama launch webbrain --model ...` रास्ता बन जाए।
