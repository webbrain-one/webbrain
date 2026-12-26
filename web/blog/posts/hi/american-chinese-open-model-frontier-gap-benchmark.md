---
title: >
  दो एआई अंतर छोटे हो रहे हैं: अमेरिकी ओपन वेट्स और चीनी फ्रंटियर मॉडल
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot और Tencent के तेरह OpenRouter मॉडलों का consensus-आधारित रैंकिंग, लागत-संवेदी WebBrain प्लानर परीक्षण।
excerpt: >
  DeepSeek V4 Flash और Tencent HY3 हमारी reference-free प्रथम-क्रिया consensus में आगे हैं, जबकि Gemini 3.6 Flash valid कॉल पर 100-में-से-100 करता है और Poolside Laguna XS एक उल्लेखनीय रूप से सस्ता अमेरिकी open-weight दावेदार बन जाता है। GLM-5.2 का जारी Vision NVFP4 graft उसकी modality कहानी बदल देता है, और Qwen 3.6 27B हमारा व्यावहारिक RTX 5090 विकल्प बना रहता है।
titleTag: >
  अमेरिका-चीन open-weight और फ्रंटियर मॉडल बेंचमार्क - WebBrain ब्लॉग
ogTitle: >
  दो एआई अंतर छोटे हो रहे हैं: हमारा तेरह-मॉडल प्लानर बेंचमार्क
ogDescription: >
  तेरह OpenRouter मॉडल, 1,300 तुलनीय कॉल, कोई reference-model जज नहीं: consensus गुणवत्ता, latency, modality, आर्किटेक्चर, parameter count और वास्तविक परीक्षण लागत।
twitterTitle: >
  तेरह-मॉडल प्लानर परीक्षण: दो एआई अंतर छोटे हो रहे हैं
twitterDescription: >
  DeepSeek और HY3 consensus में आगे; Gemini संचालन में दोषरहित; Laguna XS अमेरिकी open weights को मजबूत करता है; Qwen 27B RTX 5090 के लिए विकल्प बना रहता है।
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **एक ही समय पर दो अंतर छोटे हो रहे हैं।** Thinking Machines और Poolside की अमेरिकी open-weight रिलीज़ आखिरकार सस्ते, self-hostable मॉडल की बातचीत को एकतरफा कम कर रही हैं। फ्रंटियर पर, चीनी labs Kimi K3 और GLM-5.2 जैसे मॉडलों को Claude, Gemini, Grok और GPT के अधिकृत संचालन क्षेत्र के बहुत करीब ले जा रहे हैं। हमने तेरह OpenRouter रूट्स को एक ही 100-केस WebBrain browser-planner पेलोड पर परीक्षित किया, फिर उन्हें Sonnet 5—या किसी अन्य एकल मॉडल—को जज बनाए बिना रैंक किया। परिणान उत्साहजनक, जटिल और एक-अंक की लीडरबोर्ड से कहीं अधिक उपयोगी है: सस्ते चीनी text प्लानर प्रथम-क्रिया consensus में आगे हैं, Gemini 3.6 Flash असामान्य रूप से साफ़ है, tiny-active Poolside Laguna XS एक वास्तविक अमेरिकी मूल्य परिणाम है, Kimi K3 Sonnet 5 की dispatch विश्वसनीयता के लगभग बराबर है, और Qwen 3.6 27B अभी भी वही मॉडल है जिसे हम एकल RTX 5090 वर्कस्टेशन में रखेंगे।
---

## संक्षिप्त संस्करण

हमने एक ही WebBrain Chrome प्लानर पेलोड के माध्यम से **1,300 तुलनीय अनुरोध** भेजे—प्रति मॉडल 100। सभी तेरह परिणाम सेट बिना किसी अंतिम API त्रुटि के पूरे हुए। "Claude Sonnet 5 के साथ संरेखण" को मापने के बजाय, हमने प्रत्येक केस में हर मॉडल के सामान्यीकृत प्रथम क्रिया की तुलना अन्य बारह मॉडलों से की।

मुख्य निष्कर्ष:

- **DeepSeek V4 Flash 0731 सटीक-क्रिया सहकर्मी consensus से पहला स्थान पाता है**, उसके बाद Tencent HY3 आता है। दोनों हमारे परीक्षित रूटों पर असामान्य रूप से सस्ते text-only प्लानर हैं, इसलिए यह कोई पूर्ण browser-agent रैंकिंग नहीं है।
- **Claude Sonnet 5 सरलतम harness मापों से सबसे साफ़ dispatcher बना रहता है**: 98 schema-valid क्रियाएँ और 47 आदर्श tool-name चयन, दोनों समूह में सर्वश्रेष्ठ। इस replay के लिए इसका खर्च $7.22 आया क्योंकि कोई prompt-cache reads रिपोर्ट नहीं हुए।
- **Gemini 3.6 Flash संचालन की दृष्टि से आश्चर्य है।** इसने 100 schema-valid कॉल उत्पन्न किए, सटीक सहकर्मी consensus में चौथा स्थान पाया, और text, image, video, audio और files स्वीकार करते हुए 1.96-सेकंड की मध्यिका बनाए रखी।
- **Poolside Laguna XS 2.1 अमेरिकी open-weight आश्चर्य है।** 33B/3B-active text मॉडल सातवें स्थान पर आता है, 1.15-सेकंड की मध्यिका पर प्रतिक्रिया देता है, और replay के लिए $0.073 का खर्च आया। इसके arguments की सटीकता पर अभी काम चाहिए, लेकिन यह अब कोई novelty वाली पंक्ति नहीं रही।
- **Kimi K3 इस बात का सबसे मजबूत प्रमाण बना रहता है कि चीनी फ्रंटियर अंतर छोटा हो रहा है।** इसने 97 valid कॉल और 44 आदर्श tool चयन उत्पन्न किए, Sonnet के 98 और 47 के करीब, और 86 केसों में Sonnet के tool family से सहमति दिखाई। यह यहाँ धीमा था, और इसके परीक्षित OpenRouter list price सस्ते नहीं थे।
- **MiniMax M3 हमारा सबसे संतुलित Claude-जैसा मूल्य सामान्यवादी बना रहता है**, भले ही यह इस संकीर्ण प्रथम-क्रिया माप पर Sonnet के सबसे नजदीकी मॉडल नहीं है। यह 1M context, image और video input, 23B-active MoE, 2.85-सेकंड की median latency और $0.504 के replay cost को जोड़ता है।
- **GPT-5.6 को खारिज नहीं, दो-चरणीय परीक्षण चाहिए।** Luna और विशेष रूप से Terra ने अक्सर `get_accessibility_tree` चुना, एक सावध अवलोकन चरण जिसे यह केवल-प्रथम-क्रिया harness दंडित करता है। इस harness के बाहर GPT-5.6 से हमारा अनुभवपूर्ण अनुभव काफी मजबूत रहा है; बस tree वाली पंक्तियाँ हटा देने से चयन पूर्वाग्रह आ जाएगा।
- **Qwen 3.6 27B हमारा एकल-RTX-5090 विकल्प बना रहता है।** यह इस समूह में एकमात्र dense 27B मॉडल है, 32GB consumer GPU में व्यावहारिक रूप से quantize किया जा सकता है, vision और video का समर्थन करता है, और प्रति-token API खर्च से बचता है। मौजूदा OpenRouter पंक्ति में schema-related खुरदुराई थी, इसलिए local deployment को argument validation से अभी भी लाभ होता है।

ये निष्कर्ष deployment-विशिष्ट हैं। एक text-only प्लानर, एक multimodal cloud agent और एक निजी एक-GPU agent अलग-अलग उत्पाद हैं। एक वैश्विक रैंक उतना छिपाती है जितना प्रकट करती है, बल्कि उससे अधिक।

## तेरह मॉडल वास्तव में क्या हैं

मॉडल चर्चाओं में "ओपन सोर्स" का उपयोग अक्सर ढीलेपन से होता है। हम downloadable checkpoints के लिए **open-weight** का उपयोग करते हैं और hosted closed मॉडलों को अलग रखते हैं। नीचे दिए गए parameter counts प्रकट होने पर labs के model cards से लिए गए हैं; em dash का अर्थ है कि developer ने उस ठीक मॉडल के लिए विश्वसनीय गणना प्रकाशित नहीं की है।

| मॉडल | लैब / पहुँच | आर्किटेक्चर | कुल / सक्रिय parameters | परीक्षित रूट पर इनपुट |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, अमेरिका, closed | अप्रकटित | — / — | Text, image, file |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, चीन, open-weight | Sparse-attention MoE | 428B / ~23B | Text, image, video |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, अमेरिका, closed | अप्रकटित | — / — | Text, image, file |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, अमेरिका, closed | अप्रकटित | — / — | Text, image, video, audio, file |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, अमेरिका, closed | अप्रकटित | — / — | Text, image, file |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, अमेरिका, open-weight | Mixed-attention MoE | 33B / 3B | **केवल Text** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, चीन, open-weight | MoE + MLA + DSA | 744B / 40B | **परीक्षित रूट पर केवल Text** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, चीन, open-weight | MoE | 284B / 13B | **केवल Text** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, अमेरिका, hosted preview; weights लंबित | MoE | 276B / 12B | Text, image, audio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, चीन, open-weight | **Dense** | 27B / 27B | Text, image, video |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, चीन, open-weight | MoE | 2.8T / 104B | इस रूट पर text और image; official checkpoint multimodal है |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, अमेरिका, closed | अप्रकटित | — / — | Text, image, file |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, चीन, open-weight | MoE | 295B + 3.8B MTP / 21B | **केवल Text** |

यह parameter तालिका समझाती है कि "small" भ्रामक क्यों हो सकता है। Laguna XS 33B checkpoint से केवल 3B parameters सक्रिय करता है। Inkling Small केवल 12B parameters सक्रिय करने के बावजूद 276B-कुल MoE है। DeepSeek 284B में से 13B सक्रिय करता है, HY3 295B में से 21B सक्रिय करता है, और MiniMax M3 428B में से लगभग 23B सक्रिय करता है। Kimi K3 2.8 trillion कुल और 104B सक्रिय के साथ एक अलग infrastructure class में है। Qwen विपरीत दिशा में outlier है: सभी 27B dense parameters भाग लेते हैं, लेकिन पूरा मॉडल quantization के बाद एक-बॉक्स local inference को व्यावहारिक बनाने के लिए पर्याप्त संपीड़ित है।

यह यह भी दिखाता है कि DeepSeek और HY3 को सीधे दो सर्वश्रेष्ठ browser मॉडल क्यों नहीं घोषित किया जा सकता। उनके परीक्षित रूटों को textual page state और tool schemas मिले, लेकिन वे screenshot का निरीक्षण नहीं कर सकते। Laguna XS भी text-only है। GLM-5.2 का परीक्षित OpenRouter रूट text-only है, हालाँकि एक जारी Vision NVFP4 checkpoint उसकी व्यापक deployment कहानी को बदल देता है। Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi और GPT-5.6 के रूटों में इनपुट की सतह अधिक चौड़ी है। **इस benchmark ने किसी भी मॉडल को images, video, audio या files नहीं भेजे**, इसलिए multimodality scored लाभ के बजाय product context है।

## हमने क्या चलाया

यह commit `7182c21f` पर मौजूदा **full-tier**, non-frozen प्लानर suite था: प्रति मॉडल 100 Chrome प्रथम-क्रिया केस, 48 उपलब्ध Act tools, native structured tool calls, और कोई saved request bodies नहीं। [6 अक्टूबर का Ling 3.1 replay audit](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) tool की पिछली गणना 41 को सुधारता है; pinned source इन Act-mode केसों के लिए 48 tools export करता है।

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

Checkout मायने रखता है। हमने मौजूदा दस मॉडलों को commit `7182c21f` पर चलाया, फिर repository को `origin/main` से fast-forward किया। Laguna XS, Grok और Gemini जोड़ते समय हमने पाया कि Chrome prompt/tool source बदल चुका था। इसलिए हमने उन तीनों को एक detached `7182c21f` worktree में दोबारा चलाया और तेरह-मॉडल तुलना में केवल उन `-7182` result directories का उपयोग करते हैं। Raw files run metadata सुरक्षित रखते हैं; हम ranking में post-pull नमूने नहीं मिलाते।

"Non-frozen" भी मायने रखता है। पिछले WebBrain posts मई 2026 के frozen baseline का उपयोग करते थे और अक्सर एक saved Sonnet reference से सहमति रिपोर्ट करते थे। यह run उस ऐतिहासिक frozen snapshot के बजाय एक pinned code checkout उपयोग करता है। यह इन तेरह same-payload runs की आपस में तुलना के लिए उपयुक्त है, पुरानी frozen तालिकाओं में उनके percentages जोड़ने के लिए नहीं।

अंततः, यह एक प्रथम-क्रिया परीक्षण है। यह पूछता है कि मॉडल सही opening tool और arguments dispatch करता है या नहीं। यह मॉडल को बीस चरणों तक browse करने, सावध अवलोकन से उबरने, screenshot की व्याख्या करने, code निष्पादित करने, या tool result देखने के बाद plan संशोधित करने नहीं देता। ये footnotes नहीं हैं; ये GPT-5.6, multimodal मॉडलों और long-horizon agent विशेषज्ञों को महत्वपूर्ण रूप से प्रभावित करते हैं।

## consensus rank, Sonnet rank नहीं

प्रत्येक केस के लिए, हमने एक मॉडल की तुलना अन्य हर मॉडल से की। मुख्य score उन **1,200 pairwise तुलनाओं** का हिस्सा है जिनमें दोनों मॉडलों ने समान normalized पूर्ण क्रिया चुनी: tool name प्लस normalized arguments। द्वितीयक score केवल tool name की तुलना करता है।

यह leave-one-out consensus है। जब किसी अन्य मॉडल को score किया जाता है तब Sonnet एक सहकर्मी वोट देता है, बिल्कुल हर अन्य मॉडल की तरह, और स्वयं को grade नहीं कर सकता। किसी मॉडल को reference के रूप में विशेषाधिकार नहीं दिया जाता।

| रैंक | मॉडल | Exact-action consensus | Tool-name consensus | Schema-valid / emitted | आदर्श tool | Exact आदर्श | Median | p95 | Replay cost |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Consensus ground truth नहीं है। बारह मॉडल एक ही कमजोर आदत साझा कर सकते हैं, और एक सच में बेहतर मॉडल किसी अच्छे कारण से असहमत हो सकता है। इसीलिए तालिका harness के deterministic ideal-tool और exact-ideal columns बनाए रखती है। फिर भी, consensus "मॉडल सामूहिक रूप से क्या सोचते हैं?" के लिए Sonnet 5 को चुपचाप संविधान बनाने से कहीं बेहतर जवाब है।

सहमति का संकेत शोर नहीं है। सभी तेरह मॉडलों ने **100 में से 30 केसों** में समान tool family चुना। कम से कम दस तेरह में 73 केसों पर सहमत हुए। केवल एक केस में शीर्ष tool family पाँच या उससे कम मॉडलों द्वारा समर्थित था, और किसी केस में बहुमत पर बराबरी नहीं थी। औसत बहुमत तेरह में से 10.89 मॉडल था।

कुछ pairwise tool-family सहमतियाँ विशेष रूप से मजबूत थीं:

| जोड़ी | समान tool family |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

यही मुख्य फ्रंटियर परिणाम है। Kimi K3 और Sonnet 5 ने 100 में से 86 prompts पर स्वतंत्र रूप से समान पहला tool चुना। Grok और DeepSeek ने भी 86 बार समान tool family चुना, हालाँकि उनके exact normalized actions केवल 47 बार मेल खाए। Tool-family consensus और argument precision अलग क्षमताएँ हैं।

## DeepSeek और HY3 आगे; Gemini बीच का नक्शा बदल देता है

DeepSeek V4 Flash सबसे साफ़ cost-performance आश्चर्य है। यह exact-action consensus में आगे है, 90 valid कॉल उत्पन्न करता है, 39 आदर्श tool names से मेल खाता है, और 1.56-सेकंड की median के साथ पूरा होता है। पूरे 100-कॉल replay का खर्च पाँच सेंट आया। इसका 39.63-सेकंड का maximum एक अकेला tail outlier था; p95 5.24 सेकंड पर रहा।

HY3 अधिक स्थिर दूसरे स्थान का परिणाम है। यह DeepSeek से 3.5 consensus points पीछे है, 41 आदर्श tools चुनता है, और इसका कोई schema-invalid output नहीं है। replay के लिए $0.246 पर, यह retries या एक verifier के पीछे रखने के लिए पर्याप्त सस्ता बना रहता है।

जब तीन नए सहकर्मी मॉडल consensus pool में जुड़ते हैं तो Sonnet तीसरे स्थान पर उभरता है। फिर भी यह सरल dispatch की सबसे मजबूत पंक्ति अपने पास रखता है: 98 valid कॉल और 47 आदर्श tool चयन। Gemini 3.6 Flash समूह में एकमात्र 100/100 call rate, 1.96-सेकंड की median और 3.71-सेकंड के p95 के साथ ठीक उसके पीछे चौथे स्थान पर आता है।

GLM-5.2 exact consensus से पाँचवें स्थान पर खिसकता है लेकिन समूह की सर्वश्रेष्ठ exact-ideal गणना 20 के साथ बनाए रखता है। यह 1.73 सेकंड की median पर तेज है और इसका 4.44-सेकंड का p95 सँकरा है। तीन कॉल schema validation में विफल रहे क्योंकि accessibility filter में एक stray quote था—`visible"`—जो एक छोटी generation defect है लेकिन यदि caller arguments को validate नहीं करता तो बड़ा production परिणाम रखती है।

DeepSeek और HY3 महत्वपूर्ण नुकसान साझा करते हैं: **उनके परीक्षित रूट text-only हैं**। वे URLs, accessibility trees, निकाले गए page text और पिछले tool state पर योजना बना सकते हैं, लेकिन जब एक canvas app, chart, टूटी accessibility tree या screenshot में निर्णायक जानकारी हो तो वे WebBrain के एकमात्र मॉडल के रूप में काम नहीं कर सकते। Gemini यह कर सकता है। GLM का परीक्षित रूट यह नहीं कर सकता, लेकिन उसका अलग Vision NVFP4 checkpoint इस सीमा को पहले दिखने से कम structural बना देता है।

## Gemini 3.6 Flash और Grok 4.5

[Google का model page](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) Gemini 3.6 Flash को 1,048,576-token input window, text/image/video/audio/PDF input, function calling, structured outputs, thinking और preview computer use वाले production model के रूप में वर्णित करता है। हमारा OpenRouter नमूना dispatch पक्ष को असामान्य रूप से साफ़ manner में प्रमाणित करता है: 100 emitted कॉल, 100 schema-valid कॉल, 36 आदर्श tool चयन, 14 exact आदर्श, और कोई API errors नहीं।

Gemini ने फिर भी 59 केसों में पहले `get_accessibility_tree` चुना। इसके 41 direct-action केसों में, इसने 36 बार आदर्श tool चुना—87.8%। उसके 59 अवलोकन कॉलों में से छ्तालीस सहकर्मी बहुमत से मेल खाते थे। यह profile कमजोर router से ज्यादा एक तेज मॉडल जैसा दिखता है जिसकी default policy कार्य करने से पहले state ताज़ा करना पसंद करती है। एक दो-चरणीय मूल्यांकन इसका apparent quality महत्वपूर्ण रूप से सुधार सकता है, ठीक वैसे ही जैसे हम GPT-5.6 के लिए अपेक्षा करते हैं।

[Grok 4.5](https://x.ai/news/grok-4-5) अलग है। यह exact consensus पर दसवें स्थान पर है लेकिन tool-name consensus पर 79.7% के साथ दूसरे स्थान पर। यह आमतौर पर **किस प्रकार की क्रिया** करनी है इस पर सहमत हो जाता है, फिर arguments में अलग हो जाता है। इस रूट ने 94 valid कॉल, 36 आदर्श tool names, 17 exact आदर्श, 2.61-सेकंड की median और $2.274 का replay cost उत्पन्न किया। उसके 49 accessibility-tree कॉलों में से पैंतालीस सहकर्मी बहुमत से मेल खाते थे। यह एक सुसंगत, तेज फ्रंटियर प्लानर है, लेकिन प्रथम-क्रिया का यह argument score इसे शीर्ष के पास रखने का समर्थन नहीं करता।

## Kimi K3 फ्रंटियर-अंतर का परिणाम है

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) विशाल है: 2.8T कुल parameters, 104B active, 93 layers, और 1M context आर्किटेक्चर। इस रूट ने 100 में से 97 केस valid tool calls के साथ पूरे किए, 44 बार आदर्श tool चुना, और 86 केसों में Sonnet के tool family से सहमति दिखाई।

मूलभूत dispatch metrics पर—98 valid कॉल और 47 आदर्श tools—Sonnet फिर भी आगे है, और इस नमूने में median पर तीन सेकंड से अधिक तेज था। Kimi की 7.54-सेकंड की median और 26.15-सेकंड का p95 समूह में सबसे धीमे थे। लेकिन quality का अंतर अब categorical नहीं रहा। इस कार्य पर, Kimi एक अलग model tier के बजाय खराब serving profile वाला फ्रंटियर multimodal सहकर्मी जैसा दिखता है।

Cost को सावधानी से शब्दबाँधना ज़रूरी है। Kimi का **observed replay cost** Sonnet के $7.222 के मुकाबले $1.563 था, लेकिन इसका अर्थ यह नहीं कि Kimi की list price कम थी। परीक्षण के समय, OpenRouter ने Kimi को प्रति मिलियन input/output tokens $3/$15 पर सूचीबद्ध किया था, जबकि Sonnet 5 के पास परिचयात्मक $2/$10 मूल्य निर्धारण था। Kimi के run ने 91% prompt tokens को cache reads के रूप में रिपोर्ट किया; Sonnet ने एक भी नहीं। workload bill Kimi के पक्ष में गया क्योंकि रूट ने दोहराए गए tool-schema input को cache किया, नहीं कि इसके headline token price कम थे।

यही अंतर इसलिए है कि हम price और observed cost दोनों शामिल करते हैं।

## MiniMax M3: अब भी सबसे संतुलित Claude-जैसा मूल्य सामान्यवादी

हमारा subjective product view अब भी MiniMax M3 को इस सेट में सबसे आकर्षक **Claude-जैसा मूल्य सामान्यवादी** मानता है। यह यह दावा करने के समान नहीं कि उसने यह तालिका जीती।

Measured प्रथम-क्रिया डेटा M3 को Sonnet 5 के सबसे नजदीकी मॉडल नहीं बनाता। दोनों ने 69 केसों में समान tool family और 49 में समान normalized action चुना। इस run में Kimi, GLM, HY3 और DeepSeek सभी की Sonnet के साथ tool-family सहमति अधिक थी।

M3 का पक्ष अधिक विस्तृत है:

- 428B कुल parameters लेकिन प्रति token केवल लगभग 23B active;
- परीक्षित रूट पर text, image और video input;
- लगभग एक million tokens का context;
- 2.85-सेकंड की median latency;
- 89 emitted कॉल, 86 schema-valid;
- $0.504 का observed replay cost।

तीन schema failures बिना शर्त सिफारिश को रोकते हैं: एक अमान्य `extract_data` enum, object-valued `clarify` options जहाँ strings चाहिए थे, और एक अमान्य `press_keys` key। वे validation और पुनःप्रयास से ठीक होने योग्य हैं। अधिक महत्वपूर्ण बात, M3 text-only नेताओं की तुलना में कहीं अधिक चौड़ी capability surface देता है, Kimi के observed replay का लगभग एक-तिहाई खर्च करता है, और अपना median response 2.6 गुना तेज लौटाता है।

इसलिए प्रमाण-आधारित wording यह है: **M3 consensus winner नहीं है और प्रथम क्रियाओं पर Sonnet के सबसे नजदीकी नहीं था, लेकिन Claude-जैसी agent व्यवहार, multimodality, latency, context और hosted cost के सबसे अच्छे समग्र संतुलन के रूप में यह बना रहता है।** लंबी trajectories, prose quality, visual work और recovery behavior के लिए अलग benchmark चाहिए।

## GPT-5.6 सावध है, केवल विफल नहीं

Raw rank GPT-5.6 Luna और Terra को नीचे रखता है। व्यापक उपयोग में ऐसा अनुभव नहीं होता। हमारे अपने अनुभवपूर्ण, रोज़मर्रा के काम में, GPT-5.6 बहुत अच्छा प्रदर्शन करता है—अक्सर बेहद अच्छा—जब वह state का निरीक्षण कर सकता है, tool results प्राप्त कर सकता है, और एक trajectory जारी रख सकता है। यह प्रेक्षण benchmark score के बजाय कथात्मक है, लेकिन एक ऐसे harness की व्याख्या के लिए यह महत्वपूर्ण context है जो ठीक मॉडल की अधिक state माँगने के पहले अनुरोध पर रुक जाता है।

| GPT-5.6 रूट | पहले `get_accessibility_tree` | Direct-action केस | Direct actions में आदर्श tool | Direct actions में exact आदर्श |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

Suite की आदर्श प्रथम क्रिया कभी `get_accessibility_tree` नहीं होती; यह अपेक्षा करती है कि मॉडल prompt में पहले से मौजूद state से कार्य करे। GPT-5.6 अक्सर फिर भी एक नया accessibility snapshot माँगता है। अन्य मॉडल अक्सर सहमत होते हैं: Luna का अवलोकन चरण उसके 54 tree कॉलों में से 43 में सहकर्मी बहुमत से मेल खाता था। Terra का 80 में से 46 में मेल खाता। Gemini का 59 में से 46 में मेल खाता, और Grok का 49 में से 45 में। Tree-first सावधिता OpenAI तक सीमित नहीं है; यह test design उन मॉडलों को व्यवस्थित रूप से पुरस्कृत करता है जो तुरंत कार्य करते हैं।

क्या उन पंक्तियों को हटाने से संख्याएँ बेहतर होंगी? यांत्रिक रूप से, हाँ: Luna का ideal-tool दर उन 46 केसों पर 69.6% हो जाता है जहाँ उसने direct action चुना, और Terra का 20 पर 60%। लेकिन यह **मॉडल का उत्तर देखने के बाद केसों को चुनना** है। यह कम coverage को पुरस्कृत करता है और नहीं बताता कि tree प्राप्त करने पर कोई भी मॉडल क्या करेगा।

सही follow-up एक observation-सहिष्णु दो-चरणीय मूल्यांकन है:

1. `get_accessibility_tree` को अस्थायी read चरण के रूप में स्वीकार करें;
2. deterministic या वास्तविक tree result लौटाएँ;
3. अगली क्रिया, कुल latency, कुल tokens, और क्या अतिरिक्त अवलोकन ने निर्णय बदला—इनका स्कोर करें।

एक API mismatch भी प्रकट करने योग्य है। [OpenAI का reasoning guide](https://developers.openai.com/api/docs/guides/reasoning) कहता है कि reasoning models Responses API के ज़रिए Chat Completions की तुलना में बेहतर intelligence और performance हासिल करते हैं, और function calls के बीच reasoning items पास करने की सिफारिश करता है। हमने OpenRouter के Chat Completions-संगत `openai/gpt-5.6-luna-pro` और `openai/gpt-5.6-terra-pro` रूटों को परीक्षित किया, कोई explicit reasoning-effort override इस्तेमाल नहीं किया, और पहली क्रिया पर रुक गए। कम rank इस **slot** के लिए वास्तविक है; यह प्रमाण नहीं कि GPT-5.6 एक पूर्ण agent में या सीधे OpenAI stack में खराब प्रदर्शन करता है। हमारा अनुभवपूर्ण अनुभव विपरीत दिशा में इंगित करता है।

Luna फिर भी दिलचस्प है। OpenAI Luna tier को कुशल उच्च-आयतन कार्यों के लिए रखता है, और इसके OpenRouter रूट ने सभी 100 कॉल के लिए केवल $0.228 खर्च किए। अगर दो-चरणीय test उन सावध observations को अच्छी actions में बदल दे, तो Luna इस सेट के सबसे किफायती hosted planners में से एक बन सकता है।

## विश्वसनीयता: संपूर्ण API delivery, संपूर्ण tool delivery नहीं

तीनों तुलनीय परिणाम सेटों ने—सभी तेरह—हर HTTP request को बिना किसी अंतिम API error के पूरा किया। यह असामान्य रूप से साफ़ है। Tool-level dispatch कम एकसमान था।

| मॉडल | कोई tool नहीं भेजा | Schema-invalid कॉल | मुख्य दोष |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | ज़्यादातर quoted या malformed accessibility `filter`; एक अमान्य key |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | अमान्य enum/options/key values |
| GLM-5.2 | 11 | 3 | accessibility filter में stray quote |
| Poolside Laguna XS 2.1 | 11 | 1 | अमान्य `press_keys` key |
| Inkling Small | 16 | 0 | — |

"कोई tool नहीं" कोई API failure नहीं है। इसका अर्थ है कि मॉडल ने prose में उत्तर दिया या बिना कोई structured action dispatch किए रुक गया। Prompt के आधार पर, वह समझदारी वाली boundary behavior हो सकती है। एक schema-invalid क्रिया अलग है: इरादा इंसान के लिए स्पष्ट हो सकता है, लेकिन एक कड़े agent उसे सुरक्षित रूप से निष्पादित नहीं कर सकता।

Qwen की नौ validation failures suite में सबसे बड़ा operational warning हैं। ज़्यादातर quoted `visible` accessibility filter के variants हैं, जो सुझाता है कि adapter-side एक संपीड़ित मरम्मत पंक्ति का बड़ा हिस्सा बचा सकती है। जब तक वह मरम्मत मौजूद नहीं, agent को validate करना चाहिए, केवल अद्वितीय मानों को normalize करना चाहिए, और browser को malformed arguments पास करने के बजाय पुनःप्रयास करना चाहिए।

## लागत: list price और workload price अलग-अलग कहानियाँ बताते हैं

ये परीक्षण के समय दिख रहे OpenRouter list prices थे, और उसके बाद saved responses में वास्तविक `usage.cost` का योग। कीमें बदल सकती हैं, और provider routing या cache policy बदल सकती है भले ही model slug न बदले।

| मॉडल | Input / output प्रति 1M tokens | Prompt tokens cached रिपोर्टed | वास्तविक 100-कॉल लागत |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 परिचयात्मक | **0%** | **$7.222** |

तेरह तुलनीय replays का कुल खर्च **$17.065** आया। अकेले Sonnet उस बिल का 42.3% था। DeepSeek ने Sonnet की observed cost के 0.7% में सर्वोच्च exact-consensus score दिया, लेकिन वह अनुपात भारी रूप से DeepSeek के 96.8% cache-read हिस्से और Sonnet के शून्य पर निर्भर करता है।

व्यावहारिक लागत सबक अधिक संकीर्ण हैं:

- इस रूट पर दोहराए गए schema वाले text planning के लिए DeepSeek आश्चर्यजनक रूप से सस्ता है।
- Laguna XS लगभग उतना ही आकर्षक: दूसरा सबसे सस्ता replay, 1.15-सेकंड की median, और सच में प्रतिस्पर्धी consensus पंक्ति।
- HY3 की कम list price विशाल रिपोर्टed cache लाभ के बिना भी काम करती है।
- Luna एक विश्वसनीय budget रूट है अगर दो-चरणीय observation flow उसके व्यवहार को प्रमाणित करे।
- Gemini तालिका के मध्य की workload cost पर पूर्ण input multimodality के साथ समूह में एकमात्र 100/100 valid-call परिणाम जोड़ता है।
- M3 एक उपयोगी मध्य占有 करता है: सस्ता, multimodal, और Kimi से तेज।
- Grok tool-family स्तर पर तेज और सुसंगत है, लेकिन इसके $2.274 के replay ने यहाँ शीर्ष-स्तर का exact-action consensus नहीं खरीदा।
- Kimi का observed bill Sonnet से कहीं कम था, लेकिन Sonnet के अस्थायी परिचयात्मक मूल्य निर्धारण के तहत उसकी list price अधिक थी।
- Local Qwen में hardware और बिजली की लागत है, लेकिन कोई metered API token bill नहीं और provider-side data path नहीं।

## GLM-5.2 Vision एक वास्तविक ecosystem जीत है

इस test में OpenRouter का `z-ai/glm-5.2` रूट text-only है। लेकिन [Baseten का GLM-5.2-Vision-NVFP4 checkpoint](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) एक अनुमानित "vision आ सकता है" footnote से अधिक महत्वपूर्ण है। यह एक जारी, queryable vision-language artifact है जो Kimi-K2.6 की MoonViT-3d tower को एक नए trained 49.5M-parameter PatchMerger projector के ज़रिए frozen GLM-5.2 text backbone पर चिपकाता है। Card कहती है कि न तो 744B-कुल/40B-active GLM backbone बदला गया और न ही vision tower।

यह GLM के ecosystem के लिए एक महत्वपूर्ण जीत है। Checkpoint में मानक OpenAI multimodal message example, 1M अधिकतम context, MIT licensing और तैयार SGLang/Baseten deployment files हैं। यह दर्शाता है कि एक मजबूत text-only reasoning backbone पूरे model को दोबारा train किए बिना दृष्टि प्राप्त कर सकता है।

Deployment अब भी infrastructure-scale है: लगभग **466GB**, केवल Blackwell, 1M context के लिए 8×B200 या 256K के लिए 4×B200 के साथ। यह हमारा scored OpenRouter रूट नहीं है, एकल-RTX-5090 model नहीं है, और हमने इसका vision benchmark नहीं चलाया। इसलिए तालिका में इसे कोई संख्यात्मक श्रेय नहीं मिलता।

इस दृष्टि से GLM के मुकाबले DeepSeek V4 Flash और HY3 product breadth हरा देते हैं: उनके परीक्षित रूट text-only हैं और हमारे पास इंगित करने के लिए समान कोई जारी vision checkpoint नहीं है। GLM की विधि सुझाती है कि उनके लिए भी समान frozen-backbone vision graft तकनीकी रूप से संभव हो सकता है। वह एक अनुमान है, shipped capability नहीं। जब तक checkpoint और evaluation मौजूद नहीं, यह ecosystem advantage GLM का है।

## अमेरिकी open weights बातचीत में वापस आ गए हैं

Laguna XS 2.1 अमेरिकी open-weight दावे को कहीं अधिक concrete बना देता है। [Poolside की model card](https://huggingface.co/poolside/Laguna-XS-2.1) 40 layers, एक shared expert प्लस 256 experts, 262K context, downloadable quantizations, और 36GB RAM वाले Mac पर local operation वाली 33B-कुल, 3B-active MoE का वर्णन करती है। हमारे same-payload run में यह exact consensus में सातवें स्थान पर आता है, 88 schema-valid कॉल उत्पन्न करता है, 1.15-सेकंड की median पर प्रतिक्रिया देता है, और $0.073 का खर्च आता है।

यह उल्लेखनीय रूप से कुशल पंक्ति है। यह केवल एक text-to-text coding विशेषज्ञ है, 31 बार आदर्श tool चुनता है, और केवल पाँच exact आदर्श क्रियाएँ प्राप्त करता है। एक `press_keys` argument schema-invalid है। तो Laguna XS कोई सार्वभौमिक browser model या argument-precision champion नहीं है। हालाँकि, यह इस cohort में पहला संपीड़ित अमेरिकी open-weight model है जो एक ही समय पर प्रतिस्पर्धी, तेज, locally plausible और host करने में लगभग मुफ्त है।

Inkling Small exact consensus में ग्यारहवें स्थान पर है, 84 tool कॉल उत्पन्न करता है, और score champion नहीं है। इसका महत्व एक अलग capability surface है: text, image और audio input वाला 276B-कुल/12B-active open-weight preview, परीक्षित hosted रूट पर 1.05-सेकंड की median latency, और $0.243 का replay cost। Thinking Machines कहता है कि testing पूरा होने पर वह full weights जारी करेगा।

यह अकेला भी नहीं खड़ा है। हमारे पहले [full-size Inkling test](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) ने image और audio input प्रमाणित किया और एक अत्यधिक parseable, विस्तृत model पाया। Poolside के [Laguna S 2.1 test](/blog/poolside-laguna-s-openrouter-planner-benchmark/) ने एक असाधारण रूप से सस्ता 118B-A8B अमेरिकी coding model दिखाया, जबकि [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) ने 225B-A23B पर S की no-tool समस्या के बड़े हिस्से को ठीक किया।

पुरानी Laguna S और M.1 पंक्तियाँ frozen suite से आई थीं और उन्हें इस consensus तालिका में संख्यात्मक रूप से नहीं जोड़ा जाना चाहिए। Laguna XS अलग है: हमने इसे यहाँ उपयोग किए गए ठीक `7182c21f` पेलोड पर दोबारा चलाया, इसलिए इसका सातवें स्थान की position सीधे तुलनीय है। छह महीने पहले, सस्ते open-weight agent की बातचीत पर Qwen, MiniMax, Tencent, DeepSeek, StepFun और Z.ai का बोलबाला था। Thinking Machines और Poolside अब US developers को कई scales पर और अलग-अलग modality tradeoffs के साथ विश्वसनीय downloadable विकल्प देते हैं।

अंतर छोटा हो रहा है। वह **बंद नहीं हुआ**। चीनी open-weight मॉडल पहले दो स्थान और शीर्ष नौ में से छह रखते हैं, जबकि Kimi सबसे मजबूत open-weight multimodal फ्रंटियर पंक्ति देता है। लेकिन Poolside के पास अब exact सहकर्मी consensus पर MiniMax M3 और Kimi K3 के बीच बैठने वाला $0.073 का अमेरिकी model है। कुछ ही model generations पहले सस्ते-agent बाज़ार में यह कल्पना करना कठिन था।

## चीनी फ्रंटियर मॉडल एक अलग अंतर छोटे कर रहे हैं

दूसरा अंतर चीनी labs और अग्रणी closed US फ्रंटियर APIs के बीच है। यह test तीन अलग प्रकार के प्रमाण देता है:

1. **Kimi K3 Sonnet की dispatch विश्वसनीयता के लगभग बराबर** है और open-weight व multimodal बने रहते हुए 86% केसों में उसके पहले tool से सहमत है।
2. **GLM-5.2 exact-ideal गणना पर हर मॉडल से आगे** है, सहकर्मी consensus में पाँचवें स्थान पर है, और अब उसके पास vision तक एक विश्वसनीय जारी रास्ता है—भले ही यहाँ परीक्षित OpenRouter रूट text-only है और उसमें तीन schema failures हैं।
3. **DeepSeek V4 Flash और HY3 मजबूत planner सहमति को commodity-मूल्य वाली inference में बदल देते हैं**, फिर text-only सीमा के साथ।

यह अभिसरण है, समानता नहीं। Sonnet के पास अब भी सर्वश्रेष्ठ आदर्श tool-name गणना है। Gemini एकमात्र मॉडल है जिसके 100 valid कॉल हैं और चौथे स्थान पर है; Grok तेज है और उसका 79.7% tool-family consensus है। GPT-5.6 इस एक-चरणीय design से कम मापा जाता है और हमारे अनुभवपूर्ण multi-step उपयोग में कहीं बेहतर प्रदर्शन करता है। Vision, audio, computer-use trajectories, coding recovery, safety boundaries, multilingual prose और provider reliability—सभी deployment choice को पलट सकते हैं।

फिर भी, "चीनी मॉडल सस्ते हैं लेकिन स्पष्ट रूप से एक tier पीछे" अब कोई उपयोगी default नहीं रहा। प्रथम-क्रिया planning में, अग्रणी चीनी open-weight रूट अलग modality और serving tradeoffs वाले सहकर्मी हैं। Kimi K3 और GLM-5.2 फ्रंटियर अंतर को दृश्य रूप से छोटा करते हैं; DeepSeek और HY3 हर hosted प्रतिद्वंद्वी के लिए अर्थव्यवस्था को कठिन बना देते हैं।

## हर काम के लिए हम क्या deploy करेंगे

| Deployment ज़रूरत | इस समूह से हमारा चुनाव | क्यों |
| --- | --- | --- |
| सबसे सस्ता hosted text-state planner | **DeepSeek V4 Flash** | सर्वोच्च exact consensus, 1.56s median, $0.050 replay |
| रूढ़िवादी text-only विकल्प | **Tencent HY3** | दूसरा consensus rank, 41 आदर्श tools, साफ़ schema, कम list price |
| Closed multimodal dispatch विश्वसनीयता | **Claude Sonnet 5** | 98 valid कॉल और 47 आदर्श tool चयन |
| तेज closed multimodal loop | **Gemini 3.6 Flash** | 100 valid कॉल, चौथा consensus rank, 1.96s median, विस्तृत input modalities |
| Open-weight multimodal फ्रंटियर | **Kimi K3** | 97 valid कॉल, 44 आदर्श tools, Sonnet के साथ 86% tool agreement |
| सबसे संतुलित Claude-जैसा मूल्य सामान्यवादी | **MiniMax M3** | Image/video, 1M context, 23B active, अच्छी latency और observed cost |
| संपीड़ित US open-weight text/coding planner | **Poolside Laguna XS 2.1** | 33B/3B active, 1.15s median, $0.073 replay, local quantizations |
| Infrastructure scale पर open-weight vision | **GLM-5.2 Vision NVFP4** | वास्तविक जारी vision graft, लेकिन 4–8 B200 GPUs चाहिए और यहाँ scored नहीं हुआ |
| Audio-सक्षम preview रूट | **Inkling Small** | 276B-कुल/12B-active MoE footprint के साथ text, image और audio; weights लंबित |
| दो चरणों में पुनःपरीक्षण वाला उच्च-आयतन रूट | **GPT-5.6 Luna** | बहुत कम list price; सावध observation को छोड़ने के बाद direct actions अक्सर समझदारी भरे थे |
| एक RTX 5090, निजी और offline | **Qwen 3.6 27B quantized** | Dense 27B, multimodal, व्यावहारिक 32GB-class local deployment |

आखिरी पंक्ति पर ज़ोर देने लायक है। **Qwen 3.6 27B अब भी इस सेट में consumer RTX 5090 box पर चलाने के लिए सर्वश्रेष्ठ model है।** यह नया Qwen result OpenRouter उपयोग करता है, हमारा local GPU नहीं, इसलिए उसकी latency कोई hardware तुलना नहीं है। hardware recommendation हमारे पहले [local Qwen 3.6 27B NVFP4 planner run](/blog/qwen36-27b-nvfp4-planner-benchmark/) पर भी टिकी है, जहाँ model ने native structured tools के साथ 1.76-सेकंड की median प्राप्त की थी।

Model पूर्ण नहीं है। Hosted full-suite पंक्ति में नौ schema-invalid कॉल हैं, और एक 27B dense model को 32GB GPU पर KV cache और concurrency के लिए उपयोगी जगह छोड़ने हेतु BF16 के बजाय 4-bit-class quantization चाहिए। लेकिन इस तालिका में कोई भी 284B–2.8T MoE एक realistic single-card विकल्प नहीं है। Qwen privacy, offline availability, predictable marginal cost, multimodality, और ऐसी deployment के बदले कुछ hosted फ्रंटियर quality दे देता है जिसे एक व्यक्ति वास्तव में स्वामित्व ले सकता है।

## निष्कर्ष

यह benchmark एक सार्वभौमिक विजेता नहीं देता। यह कहीं अधिक दिलचस्प नक्शा देता है।

DeepSeek V4 Flash और Tencent HY3 reference-free प्रथम-क्रिया consensus में आगे हैं, लेकिन उनके परीक्षित रूट text-only हैं। Claude Sonnet 5 सबसे अधिक observed replay cost पर आदर्श-tool नेता बना रहता है। Gemini 3.6 Flash संपूर्ण 100-कॉल validity पंक्ति और विस्तृत multimodality के साथ चौथे स्थान पर है। GLM-5.2 पाँचवें स्थान पर है, exact-ideal actions में आगे है, और Baseten के जारी Vision NVFP4 graft से एक बड़ा ecosystem advantage प्राप्त करता है। Kimi K3 dispatch behavior पर Sonnet के इतना करीब है कि चीनी फ्रंटियर अभिसरण concrete हो जाता है, हालाँकि वह धीमा है और list price पर सस्ता नहीं। MiniMax M3 हमारा सबसे संतुलित Claude-जैसा multimodal मूल्य सामान्यवादी बना रहता है।

GPT-5.6 का सावध tree-first व्यवहार किसी भी व्यापक capability निष्कर्ष निकालने से पहले एक उचित दो-चरणीय test माँगता है। यह कूटनीतिक भराई नहीं है: GPT-5.6 हमारे अनुभवपूर्ण multi-step उपयोग में बहुत अच्छा प्रदर्शन करता है, और OpenAI स्पष्ट रूप से reasoning-model intelligence और performance के सुधार के लिए Chat Completions पर Responses API की सिफारिश करता है। प्रथम-क्रिया result परखने लायक एक harness-policy mismatch की पहचान करता है, model family पर कोई फैसला नहीं।

भू-राजनीतिक निष्कर्ष भी उतना ही सटीक होना चाहिए। **अमेरिकी और चीनी open-weight ecosystems करीब आ रहे हैं** क्योंकि Laguna XS अब एक 33B/3B-active, $0.073 text planner के रूप में सातवें स्थान पर आता है और Inkling multimodal breadth देता है। चीनी ecosystem अब भी इस विशेष planner तालिका में आगे है और उसके पास अधिक मजबूत open-weight multimodal फ्रंटियर है। उसी समय, **चीनी labs फ्रंटियर-model अंतर छोटे कर रहे हैं**: Kimi K3 Sonnet की action reliability के करीब पहुँचता है, जबकि GLM, DeepSeek और Tencent मजबूत planning को नाटकीय रूप से सस्ता बना देते हैं। Gemini की उत्कृष्ट चौथी पंक्ति और Grok का उच्च tool-family consensus दिखाते हैं कि closed US मैदान पीछे नहीं हट रहा।

एक hosted system के लिए, modality, latency, cache behavior और tool reliability से चुनें—राष्ट्रीयता या एक benchmark संख्या से नहीं। एक consumer workstation के लिए, जवाब सरल है: **Qwen 3.6 27B एकल RTX 5090 के लिए यहाँ सबसे convincing model बना रहता है।** यह सबसे बड़ा या सर्वोच्च-स्कोर वाला रूट नहीं है। यह वह model है जिसकी capability, modality, ownership और hardware requirements एक ऐसी machine में मिल जाते हैं जिसे लोग वास्तव में मेज़ के नीचे रख सकते हैं।

## Raw results

Committed result directories ये हैं:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

Derived reference-free ranking, token totals, latency percentiles और cost sums इनमें saved हैं:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

उन files में कोई request bodies या API keys संग्रहित नहीं हैं।

Tags: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
