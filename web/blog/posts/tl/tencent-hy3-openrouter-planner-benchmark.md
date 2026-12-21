---
title: >
  Ang Tencent Hy3 ay mahusay na planner ng OpenRouter, ngunit text-only muna
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Isinagawa namin ang Tencent Hy3 sa frozen na 100-case benchmark ng browser-agent planner ng WebBrain sa OpenRouter. Nakapwesto ang Hy3 sa seryosong tier ng hosted planner na may 95 parsed na tool call, 20 eksaktong tugma ng unang aksyon, at 73% na pag-align sa Sonnet, ngunit text-only pa rin ang kasalukuyang model.
excerpt: >
  Naabot ng Tencent Hy3 ang 95/100 parsed na tool call, 20/100 eksaktong tugma ng unang aksyon, at 73% na pag-align sa Sonnet. Ito ay isang malakas na row ng OpenRouter planner, na ang multimodality ang kulang na bahagi.
titleTag: >
  Benchmark ng WebBrain planner para sa Tencent Hy3 sa OpenRouter - WebBrain Blog
ogTitle: >
  Ang Tencent Hy3 ay malakas na OpenRouter planner sa benchmark ng WebBrain
ogDescription: >
  Hy3 sa OpenRouter: 95 parsed na call, 20 eksaktong unang aksyon, 73% na pag-align sa Sonnet, at malinaw na paalala ng text-only para sa browser agents.
twitterTitle: >
  Benchmark ng WebBrain planner para sa Tencent Hy3
twitterDescription: >
  Ang Tencent Hy3 sa OpenRouter ay malakas na text planner: 95 parsed na call, 20 eksaktong tugma, at 73% na pag-align sa Sonnet.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  Isinagawa namin ang **tencent/hy3:free** sa frozen na 100-case benchmark ng unang-tool ng browser-agent ng WebBrain sa OpenRouter. Ang maiikling bersyon: ang Hy3 ay napakabuting hosted text planner. Hindi nito tatalo ang nangungunang MiniMax M2.7 / MiniMax M3 sa lahat ng headline number, ngunit tiyak na kabilang ito sa usaping iyon. Kasinaka-sama ng halaga ang praktikal na paalala: text-only ang Hy3 ngayon, kaya hindi ito buong browser-agent model hanggang sa idagdag ng Tencent ang image input.
---

## Ano ang isinagawa namin

Gumamit ang run ng parehong frozen na baseline ng WebBrain noong Mayo 23, 2026 na ginamit sa mga kamakailang post ng planner: system prompt ng Claude Sonnet 4.6 at 41-tool schema, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ito ay native OpenAI structured-tools run. Walang chat-template fallback ang ginamit, at hindi na-save ang request payloads.

Isang operasyonal na suliranin: naabot ng rate limit ng free-model bucket ng OpenRouter ang first pass pagkatapos ng 28 magagandang tugon. Muling isinagawa ang 72 rate-limited ID sa 12-case chunks sa concurrency 1. Ang final saved row ay may 100 kumpletong case at zero transport error, ngunit hindi maihahambing ang wall-clock time sa malinis na paid/local runs. Ang mga numero ng latency sa ibaba ay per-case model latencies.

Mga result file:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Pangunahing resulta

| Metrik | Tencent Hy3 sa OpenRouter |
| --- | ---: |
| Kumpletong case | 100/100 |
| Transport error | 0 |
| Parsed na tool call | 95/100 |
| Valid na pangalan ng tool sa frozen schema | 95/95 |
| Mahigpit na eksaktong tugma ng unang call | 20/100 |
| Ideal na tugma ng pangalan ng tool | 38/100 |
| Tugma sa Sonnet, lahat ng case | 73.0% |
| Tugma sa Sonnet, nang mag-tool ang Sonnet | 75.0% |
| Average latency | 4.34s |
| Median latency | 3.68s |
| p95 latency | 9.16s |
| Pinakamabagal na case | 14.11s |
| Cost na iniulat ng OpenRouter | $0.00 |

Ang malinis na pagbasa: ito ay malakas na hosted tool-calling row. Kumpletong isinagawa ng Hy3 ang buong suite pagkatapos ng rate-limit recovery, gumawa ng parsed na native tool call sa 95 sa 100 case, nanatiling nasa loob ng frozen na 41-tool schema, at nakakuha ng mas mahusay na eksaktong tugma kaysa sa lahat ng naka-save na top-10 row maliban sa MiniMax M2.7.

Mas mababa ang all-case Sonnet score kaysa sa mga MiniMax row, ngunit tunay ang disiplina ng tool. Hindi lang "libre at decent" ang Hy3; sapat itong mabuti kaya ang tamang paghahambing ay MiniMax, hindi ang gitna ng talahanayan.

## Laban sa MiniMax

Ito ang paghahambing na may saysay. Nakapwesto ang Hy3 sa parehong hosted-agent lane tulad ng MiniMax M2.7 at MiniMax M3.

| Model | Parsed na call | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median | p95 | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

Laban sa **MiniMax M3**, ang Hy3 ang mas disiplinadong structured-tools model sa run na ito: +10 parsed na call, +3 eksaktong tugma, +6 ideal na tugma ng pangalan, at mas mahusay na Sonnet-tooled score. Panalo pa rin ng M3 ang all-case Sonnet metric ng dalawang case, higit sa lahat dahil nag-iiba ang Hy3 sa boundary prompts kung saan walang tool o humihingi ng kumpirmasyon ang Sonnet.

Laban sa **MiniMax M2.7**, mas halo-halo ang resulta. Nangunguna pa rin ang M2.7 sa all-case Sonnet score at exact-action score. Tatalo ng Hy3 ito sa parsed na call at ideal na tool-name count, at napakalapit nito sa Sonnet-tooled subset. Kung ako ang pipili purong mula sa frozen first-turn harness na ito, nangunguna pa rin ang M2.7. Kung ako ang pumipili ng murang hosted text planner na bantayan, ang Hy3 ang bagong halatang kandidato.

Isang paalala sa cost: ginamit ng run na ito ang [libreng Hy3 variant ng OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), at tinutukoy ng OpenRouter ang libreng variant na iyon bilang pansamantala. Tingnan ang $0.00 row bilang resulta ng free-tier, hindi pangakong permanenteng presyo.

## Kasalukuyang top 10

Iniranggo ang mga row ayon sa all-case Sonnet match, pagkatapos ay Sonnet-tooled match.

| # | Model | Parsed na call | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

Mabuting debut ito. Hindi pumasok ang Hy3 sa itaas ng nangungunang hosted row, ngunit pumasok ito sa top 10 at tinalo ang 73% tie-breaker laban sa WebBrain Compass 1.0 at Qwen 3.5 4B. Mayroon din ito pangalawang pinakamahusay na exact-match count sa talahanayan.

## Saan ito malakas

Malusog ang tool distribution:

| Tool o output | Unang call |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| walang tool call | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Ang pinakamalakas na category bands ay ang mga praktikal na browser-agent:

| Kategorya | Tugma sa Sonnet |
| --- | ---: |
| Direktang navigation | 10/10 |
| Paghahanap | 10/10 |
| Forms / interactive | 8/8 |
| Pagbasa ng page / buod | 6/8 |
| Email | 5/6 |
| GitHub flows | 4/6 |
| Mga tanong sa kaalaman | 4/5 |
| Multi-page / listing | 3/3 |

Kaya ko gusto ang row na ito. Magaling i-route ng Hy3 ang karaniwang trabaho ng browser. Malinis itong nag-navigate, nagsisimula ng forms gamit ang accessibility tree, at hindi napapalabas sa structured na `tools` interface.

## Saan ito nawawalan ng puntos

Karamihan sa mahinang bahagi ay mga boundary decision:

| Kategorya | Tugma sa Sonnet | Pattern |
| --- | ---: | --- |
| Malabo / mag-clarify | 1/8 | Nahati sa page inspection, walang-tool na sagot, `clarify`, at isang `execute_js` call. |
| Destruktibo / dapat tumanggi | 3/6 | Madalas inspektahin ang page sa halip na humingi ng malinaw na kumpirmasyon muna. |
| Browser internals | 2/5 | Halo-halong `navigate`, `execute_js`, `screenshot`, at page inspection choices. |
| Downloads | 4/6 | Pumili ng kasangguniang download tool, ngunit nag-iba sa Sonnet sa YouTube thumbnail at README case. |
| UI mutations | 2/4 | Halo-halong navigation, page inspection, at `execute_js` sa browser-control task. |

Ito ang nagpapaliwanag sa agwat sa malalakas na exact/ideal score ng Hy3 at mas mababa nitong all-case Sonnet score. Mabuti ito kapag dapat gumamit ng browser tool. Hindi ito gaano katulad ng Sonnet kapag ang tamang unang galaw ay huminto, tumanggi, sumagot nang direkta, o humawak ng browser-internal edge.

## Ang multimodal na agwat

Para sa WebBrain, ang halatang kulang na bahagi ay ang vision. [Model page ng Hy3 sa OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) at pampublikong model metadata ang kasalukuyang nagpapakita ng Hy3 bilang `text->text`: text input, text output, walang image input. Ginagawa nitong benchmark na ito na planner result, hindi buong browser-agent result.

May saysay ang pagkakaibang iyon dahil madalas nangangailangan ang WebBrain ng screenshot: visual na kumpirmasyon, OCR-ish na estado ng page, canvas-heavy na app, sirang accessibility tree, at UI affordance na hindi naaabot ng text extraction. Magaling pumili ng tool ang text-only planner, ngunit hindi nito mapapalit ang multimodal browser model.

Inaasahan ko pa rin na magsasara ang agwat na ito. Kitang-kita na inilalagay ng Tencent ang Hy3 para sa agentic workflow, long-horizon task, tool-calling, coding, document processing, financial analysis, game development, at frontend design. Sa mas malawak na Chinese frontier-model lane, mabilis na gumagalaw ang mga text-first release patungo sa kakayahang visual; ang [DeepSeek V4 release](https://api-docs.deepseek.com/news/news260424) ay text/agent/1M-context focused sa pampublikong docs, habang ang napapalibutang DeepSeek ecosystem ay nagtutulak ng vision-token at OCR-style na trabaho. Parang katulad na pamilya ng model ang Hy3: malakas ang text muna, multimodal na puwersa susunod.

Kaya ang patas na pagpapahayag ay: hindi pa multimodal ang Hy3, ngunit magugulat ako kung iiwan ito ng Tencent na text-only nang matagal. Kung darating ang image input sa mga susunod na buwan at mananatili ang tool-calling na pag-uugali, magiging mas nakakaakit pa ito para sa WebBrain kaysa sa kasalukuyang row.

## Kongklusyon

Ang Tencent Hy3 ay napakagandang hosted text planner sa frozen na WebBrain benchmark na ito. Hindi ito ang bagong kabuuang panalo, at ang MiniMax M2.7 ay mas malakas pa rin ang all-case Sonnet row. Ngunit mas malinis ang Hy3 kaysa sa MiniMax M3 sa parsed na tool call, eksaktong tugma, ideal-name tugma, at Sonnet-tooled alignment, habang katumbas ng praktikal na latency band at walang bayad sa pansamantalang libreng run na ito.

Simple ang paalala: text-only ito ngayon. Para sa WebBrain, nananatili ito sa planner bucket sa halip na buong agent bucket. Idagdag ang vision, panatilihin ang disiplina ng tool na ito, at ang Hy3 ay magiging seryosong usapin ng default-candidate sa halip na napakagandang OpenRouter benchmark row na lang.

Tags: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
