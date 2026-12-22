---
title: >
  छोटे GPU पर चलाने के लिए Gemma 4 26B-A4B का pruning
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  एक व्यावहारिक Gemma 4 26B-A4B expert-pruning रन: तुर्की+अंग्रेजी वर्कलोड के लिए कम-सक्रियता वाले experts हटाएं, फिर छोटे LoRA heal से गुणवत्ता बहाल करें।
excerpt: >
  Router hooks + expert activation telemetry + surgical long-tail removal + संक्षिप्त LoRA heal. शुरुआती रन: 128→101 experts/layer, 26B→21B params, ~11 GB 4-bit GGUF में, मजबूत तुर्की धार और कोड प्रदर्शन के साथ।
cardTitle: >
  छोटे GPU के लिए Gemma 4 26B-A4B का pruning: तुर्की-प्रथम, भाषा-तटस्थ MoE सर्जरी
titleTag: >
  छोटे GPU के लिए Gemma 4 26B-A4B का pruning: तुर्की-प्रथम, भाषा-तटस्थ - WebBrain ब्लॉग
ogTitle: >
  छोटे GPU के लिए Gemma 4 26B-A4B का pruning
ogDescription: >
  128→101 experts/layer, 26B→21B params, ~11 GB 4-bit GGUF. Router hooks + long-tail expert removal + संक्षिप्त LoRA heal.
twitterTitle: >
  छोटे GPU के लिए Gemma 4 26B-A4B का pruning
twitterDescription: >
  तुर्की-प्रथम PoC, भाषा-तटस्थ विधि: router telemetry, surgical expert pruning, छोटा LoRA recovery.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  मैं तुर्की + अंग्रेजी डिप्लॉयमेंट के लिए Google के Gemma 4 26B-A4B को prune कर रहा हूं। प्रूफ ऑफ कॉन्सेप्ट तुर्की-प्रथम है, लेकिन विधि भाषा-तटस्थ है: मापें कि वास्तव में कौन से experts इस्तेमाल होते हैं, long tail हटाएं, फिर कटौती से उबरने के लिए छोटा LoRA heal करें।
---

## MoE मॉडलों पर यह क्यों काम करता है

MoE मॉडल अंतर्निहित विशेषज्ञता विकसित करते हैं। व्यावहारिक रूप से, Gemma 4 के experts चुपचाप लिपियों और पैटर्नों के बीच बंट जाते हैं: CJK अक्षर, सिरिलिक, देवनागरी, अरबी लिपि, हंगुल, और भी बहुत कुछ। तुर्की + अंग्रेजी वर्कलोड के लिए, experts का एक सार्थक उपसमुच्चय शायद ही सक्रिय होता है।

## विधि

- Routers को hook करें और तुर्की + कोड + math + वेब-प्रधान डेटा पर प्रति-expert activation stats एकत्र करें।
- Layer स्तर पर कम-उपयोगी long-tail experts को surgical रूप से prune करें।
- तुर्की instruction डेटा पर संक्षिप्त LoRA heal चलाएं ताकि मॉडल घटे हुए expert सेट के अनुकूल हो जाए।

## शुरुआती परिणाम

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> experts प्रति layer</li>
        <li><strong>26B → 21B</strong> parameters (~<strong>21%</strong> छोटा)</li>
        <li>4-bit GGUF आकार: ~<strong>11 GB</strong></li>
        <li><strong>24 GB</strong> GPU पर फिट; <strong>IQ4_XS</strong> के साथ <strong>12 GB</strong> पर संभव</li>
        <li>व्यावहारिक जांच में तुर्की धार + कोड + सामान्य ज्ञान मजबूत बने हुए हैं</li>
      </ul>
</div>

## retrain या साधारण finetune के बजाय prune + heal क्यों?

**शुरू से Pretraining** महीनों और बड़े बजट लेता है, और Gemma के pretraining मूल्य को बर्बाद कर देता है। **केवल Finetuning** पूरे भारी-भरकम मॉडल को बनाए रखता है। **Prune + heal** मूल्यवान base को सुरक्षित रखता है और उसे हटा देता है जो इस डिप्लॉयमेंट में इस्तेमाल नहीं होता।

## आगे यह क्यों मायने रखता है

भले ही VRAM सस्ता हो जाए, हम फिर भी विशिष्ट छोटे मॉडल चाहते हैं जो साथ-साथ चलें (planner, vision, coder)। Pruning सही operational tool है: मजबूत base से शुरू करें, केवल वही रखें जो काम के लिए उपयोगी हो।

मॉडल लिंक: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

टैग: #LLM #MoE #Pruning
