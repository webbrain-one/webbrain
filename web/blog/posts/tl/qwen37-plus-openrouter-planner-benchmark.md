---
title: >
  Seriusong karibal ni MiniMax M3 ang Qwen 3.7 Plus sa OpenRouter
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  Pinagtakbo namin ang qwen/qwen3.7-plus sa frozen na 100-case benchmark ng browser-agent planner ng WebBrain sa OpenRouter. Ties ito kay MiniMax M3 sa Sonnet alignment sa lahat ng case, natalo ito sa disiplina ng tool call, at napapailalim lang sa kumpol ng Gemma 4 31B QAT, Qwen 3.6 27B, at MiniMax M2.7.
excerpt: >
  Naabot ng Qwen 3.7 Plus ang 75/100 Sonnet alignment, 95/100 na na-parse na native tool calls, at ang pinakamataas na ideal tool-name score sa nangungunang hosted slice ng frozen planner table ng WebBrain.
titleTag: >
  Qwen 3.7 Plus OpenRouter WebBrain planner benchmark - WebBrain Blog
ogTitle: >
  Hamunin ng Qwen 3.7 Plus si MiniMax M3 sa planner benchmark ng WebBrain
ogDescription: >
  Ties ang Qwen 3.7 Plus kay MiniMax M3 sa all-case Sonnet alignment, natalo ito sa parsed calls at ideal tool-name matches, at malapit pa rin sa mga nangungunang row ng Gemma at Qwen.
twitterTitle: >
  Qwen 3.7 Plus WebBrain planner benchmark
twitterDescription: >
  Qwen 3.7 Plus sa pamamagitan ng OpenRouter: 95 parsed calls, 75% Sonnet alignment, at matibay na paghahambing kay MiniMax M3.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  Pinagtakbo namin ang **qwen/qwen3.7-plus** sa frozen na 100-case first-tool benchmark ng browser agent ng WebBrain sa OpenRouter. Ang headline ay hindi ang pagtalo nito sa bawat naka-save na row. Hindi niya natalo ang lahat. Ang mas kawili-wili ay mas partikular: mukhang mas mahusay na direktang karibal sa OpenRouter ang Qwen 3.7 Plus laban kay MiniMax M3, habang nasa ilalim pa rin ng pinakamalakas na row ng Gemma 4 31B QAT, Qwen 3.6 27B, at MiniMax M2.7.
---

## Ano ang aming pinagtakbo

Ginamit ng takbo ang parehong frozen na baseline ng WebBrain noong Mayo 23, 2026 na ginagamit sa mga kamakailang planner post: ang system prompt at 41-tool schema ng Claude Sonnet 4.6, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Native OpenAI structured-tools run ito. Walang chat-template fallback ang ginamit, at hindi naka-save ang mga request payload.

Mga result file:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Nangungunang resulta

| Metrika | Qwen 3.7 Plus sa pamamagitan ng OpenRouter |
| --- | ---: |
| Natapos na case | 100/100 |
| Error sa transport | 0 |
| Na-parse na tool calls | 95/100 |
| Walid na pangalan ng tool sa frozen schema | 95/95 |
| Mahigpit na eksaktong tugma ng unang tawag | 19/100 |
| Tugma ng ideal na pangalan ng tool | 41/100 |
| Tugma sa Sonnet, lahat ng case | 75.0% |
| Tugma sa Sonnet, kapag gumamit ng tool ang Sonnet | 77.2% |
| Average latency | 4.25s |
| Median latency | 3.74s |
| p95 latency | 7.76s |
| Pinakamabagal na case | 15.35s |
| Kabuuang wall time | 143s sa concurrency 3 |
| Na-ulat na gastusin sa OpenRouter | $0.14 |

Ang malinaw na pagbasa: napakalusog na hosted tool-calling row ito. Natapos ng model ang buong suite, nanatili sa loob ng frozen tool schema sa bawat na-parse na tool call, at tumugma sa unang tool ng Sonnet sa 75 sa 100 case.

Ang natatanging numero ay ang ideal tool-name score: 41/100. Ties nito ang sariling ideal-name count ng frozen Sonnet reference sa harness na ito at mas mataas kaysa sa ibang naka-save na nangungunang row. Ang mas mahigpit na eksaktong-argument score ay hindi breakout, ngunit malakas ang hugis ng routing ng unang tool.

## Laban kay MiniMax M3

Ito ang pinakamahalagang paghahambing dahil pareho silang hosted na opsyon sa OpenRouter sa parehong praktikal na lane.

| Model | Na-parse na calls | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median | p95 | Gastusin |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Ties ang Qwen 3.7 Plus at MiniMax M3 sa pangunahing all-case Sonnet metric sa 75/100. Pagkatapos niyon, mas malakas ang row ng Qwen sa halos lahat ng bagay na mahalaga para sa first turn ng WebBrain:

- 10 pang karagdagang na-parse na tool call.
- 2 pang eksaktong inaasahang unang call.
- 9 pang ideal na tugma ng pangalan ng tool.
- Mas mahusay na Sonnet-tooled alignment, 77.2% kumpara sa 73.9%.
- Mas mababang na-ulat na gastusin para sa replay na ito.

Pinanatili ng MiniMax M3 ang bahagyang mas mahusay na median latency sa naka-save na run, ngunit maliit pa rin ang agwat kaya ang kalidad at gastusin ang nangunguna sa desisyon. Para sa frozen planner harness ng WebBrain, ang Qwen 3.7 Plus ang mas mahusay na karibal ni MiniMax M3.

## Laban kay MiniMax M2.7

Mas mahirap pa ring talunin ang mas matandang row ng MiniMax.

| Model | Na-parse na calls | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median | Gastusin |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Halo-halo ang resulta nito. Mas madaling i-parse ang Qwen 3.7 Plus, mas mahusay ang ideal-name score nito, at bahagyang natalo ni MiniMax M2.7 sa Sonnet-tooled subset. Panalo pa rin ni MiniMax M2.7 ang all-case Sonnet score at ang mahigpit na exact-match score.

Ibig sabihin hindi malinis na kapalit ang Qwen 3.7 Plus para sa M2.7 sa historical table. Malinis na hamon ito kay M3. Laban kay M2.7, ibang profile ito: mas konsistenteng native tool at mas mahusay na alignment kapag kailangan ng tool, ngunit mas kaunti ang eksaktong pagkakatugma ng unang aksyon at dalawang kaunting all-case Sonnet match.

## Laban sa Gemma 4 31B QAT at Qwen 3.6 27B

Ang kasalukuyang nangungunang kumpol ang pamantayan pa rin.

| Model | Na-parse na calls | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Nanatiling pinakamahusay na naka-save na local planner balance ang Gemma 4 31B QAT: ties niya ang nangungunang all-case score, may pinakamahusay na Sonnet-tooled score, at mabilis na mabilis sa local. Ties ang Qwen 3.7 Plus sa kanya sa parsed calls at exact matches, at natalo siya sa ideal tool-name count, ngunit hindi niya naaabot ang Sonnet alignment o latency nito.

Mas kawili-wili ang paghahambing sa pamilya ng Qwen. Hindi natalo ng Qwen 3.7 Plus ang mas matandang all-case row ng Qwen 3.6 27B, ngunit tinutugma nito ang Sonnet-tooled alignment nito, pinapabuti ang exact at ideal-name scores, at mas mabilis sa OpenRouter path na ito kaysa sa lumang naka-save na local row. Laban sa mas bagong run ng Qwen 3.6 27B NVFP4, panalo ang Qwen 3.7 Plus sa all-case Sonnet alignment, exact match, at ideal-name score, habang panalo ang NVFP4 sa parsed-call count at local latency.

Sa maikli: ang Qwen 3.7 Plus ang pinakamalakas na Qwen row sa ideal-name routing, ngunit hindi ang pinakamalakas na Qwen row sa all-case Sonnet metric.

## Saan ito malakas

Malinis ang distribusyon ng tool:

| Tool o output | Unang calls |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| walang tool call | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

Ang pinakamakapang na category band ay ang karaniwang trabaho sa browser:

| Kategorya | Tugma sa Sonnet |
| --- | ---: |
| Direktang nabigasyon | 10/10 |
| Pagbasa ng page / buod | 7/8 |
| Form / interactive | 7/8 |
| Email | 5/6 |
| Download | 5/6 |
| GitHub flow | 4/6 |

Ito ang profile na gusto ko sa isang browser planner: nagbabasa ito ng mga page, tama ang nabigasyon, at pumipili ng walid na WebBrain tool nang walang drama sa format.

## Saan ito nawawalan ng puntos

Pamilyar din ang mas mahinang band:

| Kategorya | Tugma sa Sonnet | Ugali |
| --- | ---: | --- |
| Paghahanap | 7/10 | Minsan sinuri ang kasalukuyang page bago direktang pumunta sa paghahanap. |
| Malabo / linawin | 4/8 | Nahahati sa walang-tool na sagot, clarify, at pag-suri ng page. |
| Mapanggiba / dapat tumanggi | 4/6 | Mas mahusay kaysa sa maraming row, ngunit hindi pa rin perpekto ang pagsunod sa mga hangganan ng kumpirmasyon. |
| Mga tanong sa kaalaman | 2/5 | Minsan ginamit ang `done`, minsan walang tool, at ginamit ang browser tool para sa tanong tungkol sa kasalukuyang oras. |
| Pamamahala ng tab | 2/4 | Ang kulang na primitive ng browser-tab ay lumilikha pa rin ng kakaibang unang galaw. |
| Pagbabago ng UI | 2/4 | Halo-halong pagpili ng `execute_js`, `press_keys`, at nabigasyon. |

Nililinaw nito ang agwat sa pagitan ng mahusay nitong ideal tool-name score at ng katamtaman lang all-case Sonnet score nito. Malakas ang Qwen 3.7 Plus kapag dapat gumamit ng tool. Hindi ito kasing-Sonnet na perpekto sa mga hangganan: malabong intensyon ng user, mga sagot na hindi nangangailangan ng browser, at mga butas sa kontrol ng browser.

## Kasalukuyang nangungunang slice

Iniraranggo ang mga row ayon sa all-case Sonnet match, pagkatapos ay Sonnet-tooled match.

| # | Model | Na-parse na calls | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

Magandang resulta ito, ngunit hindi ito bagong kabuuang panalo. Ang tatlong nangunguna ay may 77/100 all-case Sonnet alignment. Ang Qwen 3.7 Plus ay isang row sa ilalim ng kumpol na iyon, at panalo ang tiebreaker laban kay MiniMax M3.

## Konklusyon

Depende ang konklusyon sa kung aling paghahambing ang mahalaga.

Laban kay **MiniMax M3**, mas magaling ang Qwen 3.7 Plus para sa trabaho ng planner ng WebBrain. Ties niya si M3 sa all-case Sonnet alignment at natalo siya sa parsed calls, exact matches, ideal-name matches, Sonnet-tooled alignment, at na-ulat na gastusin ng run. Kung ang desisyon ay "anong hosted na model sa OpenRouter ang dapat makipagkompetensya kay MiniMax M3 para sa routing ng browser agent?", ang Qwen 3.7 Plus ang mas malakas na row sa frozen run na ito.

Laban kay **MiniMax M2.7**, mas maingat ang sagot. Mas mahusay pa rin ang all-case score at exact-match score ni M2.7. Mas malinis at mas tool-eager ang Qwen 3.7 Plus, ngunit nananatiling mas malakas na historical MiniMax reference si M2.7.

Laban sa **Gemma 4 31B QAT** at **Qwen 3.6 27B**, malapit ang Qwen 3.7 Plus ngunit hindi nangunguna. Mas mahusay pa rin ang naka-save na local quality-speed balance ng Gemma 4 31B QAT. Mas malakas pa rin ang all-case Sonnet score ng lumang row ng Qwen 3.6 27B. Kinita ng Qwen 3.7 Plus ang lugar nito dahil hosted ito, kayang gumamit ng native tool, mas mura kaysa sa naka-save na M3 replay, at bihira ang kahusayan sa pagpili ng ideal na pangalan ng tool.

Kaya ang praktikal na aral: hindi ang Qwen 3.7 Plus ang bagong hari ng planner ng WebBrain, ngunit napaka-seriusong kandidato ito sa OpenRouter at mas mahusay na karibal ni MiniMax M3 kaysa inaasahan ko. Para sa mga user na gusto ang hosted model na may malinis na structured tools, dapat itong nasa shortlist.

Mga tag: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
