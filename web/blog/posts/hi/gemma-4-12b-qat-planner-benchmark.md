---
title: >
  Gemma 4 12B QAT WebBrain के लिए पर्याप्त तेज़ है, लेकिन Qwen 3.5 9B अभी भी थोड़ा बेहतर रूटिंग करता है
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  हमने vLLM के ज़रिए google/gemma-4-12B-it-qat-w4a16-ct को concurrency 8 पर WebBrain के फ़्रोज़न first-tool-call ब्राउज़र-एजेंट हार्नेस के खिलाफ़ टेस्ट किया, फिर पिछले लोकल-मॉडल पोस्ट्स में इस्तेमाल किया गया वही vision probe चलाया।
excerpt: >
  Gemma 4 12B QAT एक बहुत तेज़ लोकल WebBrain प्लानर के रूप में आता है: 92/100 parsed calls, 14% exact, 33% tool-name match, प्रति अनुरोध 0.43s median, और एक काम करने वाला लेकिन अपूर्ण vision probe.
titleTag: >
  Gemma 4 12B QAT WebBrain प्लानर बेंचमार्क - WebBrain ब्लॉग
ogTitle: >
  Gemma 4 12B QAT एक तेज़ लोकल WebBrain प्लानर है
ogDescription: >
  12B QAT Gemma रन पुराने Gemma 4 12B Coder Fable5 Composer 2.5 नतीजे को हराता है, लेकिन Qwen 3.5 9B के पास रूटिंग-क्वालिटी में अभी भी थोड़ी बढ़त है।
twitterTitle: >
  Gemma 4 12B QAT WebBrain प्लानर बेंचमार्क
twitterDescription: >
  vLLM पर Gemma 4 12B QAT के लिए 92 parsed calls, 14 exact first-actions, 0.43s median और एक मिश्रित vision probe।
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  हमने **google/gemma-4-12B-it-qat-w4a16-ct** को चल रहे लोकल vLLM सर्वर port 8000 पर WebBrain के फ़्रोज़न first-tool-call प्लानर हार्नेस के ज़रिए चलाया। नतीजा एक उपयोगी मिडल टियर है: पुराने Gemma 4 12B Coder Fable5 Composer 2.5 रन से काफ़ी तेज़ और रूटिंग में मज़बूत, लेकिन सख़्त first-action क्वालिटी पर Qwen 3.5 9B से अभी भी थोड़ा पीछे।
---

## हमने क्या चलाया

लाइव vLLM सर्वर ने रिपोर्ट किया:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

प्लानर कमांड हाल की Gemma 4 31B QAT पोस्ट में इस्तेमाल किए गए उसी फ़्रोज़न legacy harness जैसा था, बस एक महत्वपूर्ण संचालन संबंधी अंतर के साथ: इस रन में concurrency 8 इस्तेमाल किया गया क्योंकि इस vLLM इंस्टेंस को फ़िलहाल आठ समानांतर अनुरोधों की अनुमति देने के लिए कॉन्फ़िगर किया गया है।

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

इसका मतलब है 100 single-turn browser-agent prompts, 23 मई का Claude Sonnet 4.6 WebBrain system prompt और 41-tool schema, legacy text-call compatibility, कोई native OpenAI `tools` फ़ील्ड नहीं, और एक समय में आठ तक सक्रिय अनुरोध।

क्लीन rerun ने 7.7 सेकंड के wall time में सभी 100 cases बिना transport errors के पूरे किए। नीचे दिए गए latency आंकड़े तब भी प्रति-case response latencies हैं, न कि 100 से विभाजित wall time।

Result files:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## नतीजा

| मीट्रिक | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| पूरे किए गए cases | 100/100 |
| Transport errors | 0 |
| Parsed calls | 92/100 |
| Exact first-call match | 14/100 |
| Tool-name match | 33/100 |
| औसत latency | 0.52s |
| Median latency | 0.43s |
| p95 latency | 0.73s |
| सबसे धीमा case | 2.70s |
| बेंचमार्क wall time | concurrency 8 पर 7.7s |

मॉडल निर्णायक है: फ़ाइनल रन में केवल आठ no-tool उत्तर, और कोई request failures नहीं। इसमें फिर भी वह परिचित local-planner आदत है कि action से पहले page को ज़्यादा पढ़ना: 43 cases में `get_accessibility_tree` पहला tool था।

## आस-पास के local-model का table

यह 12B QAT रन के लिए सबसे उपयोगी comparison tier है। यह table पिछले QAT benchmark जैसी ही सख़्त `idealFirstToolCall` scoring इस्तेमाल करता है, प्लस पुराने local leaderboard द्वारा इस्तेमाल की गई Sonnet-reference tool-name alignment।

| Model | Serving path | Parsed calls | Exact | Name | Sonnet match | Sonnet tooled | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

सीधी पढ़ाई:

- **Qwen 3.5 9B** के मुक़ाबले, Gemma 4 12B QAT तेज़ है और उसके दो अधिक parsed calls हैं, लेकिन सख़्त action quality में Qwen अभी भी थोड़ी बढ़त से जीतता है: +1 exact match, +2 tool-name matches, और +3 Sonnet-reference points।
- **Gemma 4 12B Coder Fable5 Composer 2.5** के मुक़ाबले, QAT मॉडल बेहतर browser-agent planner है: +5 exact matches, +7 tool-name matches, +6 Sonnet-reference points, और लगभग 4.4x कम median latency।
- **Gemma 4 31B QAT** के मुक़ाबले, 12B मॉडल साफ़ तौर पर छोटा tier है। इस concurrency-8 रन में यह तेज़ है, लेकिन 31B मॉडल के पास अभी भी असली quality lead है: +5 exact matches, +4 tool-name matches, और +10 Sonnet-reference points।

तो 12B QAT checkpoint नया local routing leader नहीं है। यह बेहतर छोटा Gemma planner है।

## concurrency 8 क्या बदलता है

रन जानबूझकर saturated था। `--concurrency 8` के साथ, harness एक साथ आठ तक chat-completion requests flight में रखता है, इसीलिए पूरा 100-case replay 7.7 सेकंड में ख़त्म हुआ और इसीलिए GPU utilization एक सामान्य WebBrain browser loop से ज़्यादा दिखता है।

यह throughput testing के लिए उपयोगी है, लेकिन एक interactive extension tab आमतौर पर इस तरह व्यवहार नहीं करता। product feel के लिए, median per-case latency ज़्यादा मायने रखती है: यहाँ 0.43s आराम से interactive है। server sizing के लिए, wall time मायने रखता है: parallel prompts को batch करते समय vLLM फ़्रोज़न replay को बहुत तेज़ी से चला सकता है।

## Vision probe

उसी फ़िक्स Google password-verification screenshot को `test/vision-probe.mjs` से भेजा गया:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Timing:

| Vision probe मीट्रिक | मान |
| --- | ---: |
| TTFT | 1.90s |
| कुल समय | 3.49s |
| Prompt tokens | 595 |
| Completion tokens | 176 |

जिसमें यह सही रहा:

- Google account password verification page,
- password field और खाली value,
- "Show password" checkbox,
- "Try another way" और "Next" actions,
- लाल password error state और text "Enter a password"।

जिसमें यह चूक गया:

- इसने `esokullu@gmail.com` को `ewakullu@gmail.com` पढ़ लिया।
- इसने फिर भी `Blockers: None` लिखा, हालाँकि verification screen पर खाली password field स्पष्ट रूप से progress को रोक रहा है।

इससे vision result page-state awareness के लिए उपयोगी हो जाता है, लेकिन identifier-sensitive routing के लिए पर्याप्त साफ़ नहीं। Qwen 3.5 9B के पिछले vision run से तुलना पर, Gemma 12B QAT endpoint image tokens पर काफ़ी सस्ता और end-to-end तेज़ है, लेकिन Qwen की UI OCR और account-chip classification अभी भी मज़बूत हैं। Gemma 4 31B QAT से तुलना पर, कुल समय लगभग समान है, लेकिन 12B मॉडल account string खो देता है।

## यह क्या बदलता है

Gemma 4 12B QAT अब वह local Gemma result है जिसका मैं इस्तेमाल करूँगा जब 31B मॉडल बहुत बड़ा हो और पुराना 12B Coder build विकल्प हो। first-action routing के लिए वह Coder रन से काफ़ी बेहतर है और इतना तेज़ है कि browser loop तुरंत महसूस होना चाहिए।

यह Qwen 3.5 9B को बेहतर routing profile वाले छोटे local planner के तौर पर प्रतिस्थापित नहीं करता। इस saved replay में Qwen अभी भी थोड़े बेहतर first-tool choices लेता है। Gemma 4 12B QAT चुनने का कारण speed, Gemma-family consistency और काम करने वाला low-token vision path है। Qwen 3.5 9B चुनने का कारण बेहतर affordance/OCR behavior और first-action quality में छोटी लेकिन असली बढ़त है।
