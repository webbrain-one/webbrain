---
title: >
  Ornith-1.0-35B sa frozen planner benchmark ng WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Pinatakbuhay namin ang Ornith-1.0-35B sa frozen 100-case first-tool benchmark ng browser agent ng WebBrain matapos idahil ng model card ng DeepReinforce ang mga panalo laban sa Qwen3.6-35B at Gemma4-31B sa mga agentic coding benchmark.
excerpt: >
  Matapang local planner ang Ornith-1.0-35B at bahagyang tatalob ang Qwen 3.6 35B sa all-case Sonnet alignment ng WebBrain. Hindi nito tatalob ang Gemma 4 31B QAT sa harness na ito ng browser agent.
titleTag: >
  Ornith-1.0-35B sa frozen planner benchmark ng WebBrain - WebBrain Blog
ogTitle: >
  Pumasok ang Ornith-1.0-35B sa frozen planner benchmark ng WebBrain
ogDescription: >
  Kaakit-akit ang mga claim ng Ornith bilang coding agent. Sa planner benchmark ng browser agent ng WebBrain, dumaan ito malapit sa tier ng hosted/local planner ngunit hindi lumampas sa Gemma 4 31B.
twitterTitle: >
  Ornith-1.0-35B WebBrain planner benchmark
twitterDescription: >
  Ornith-1.0-35B laban sa Gemma 4 31B at Qwen 3.6 35B sa frozen first-tool browser-agent benchmark ng WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  Naglalabas ng matapang na claim ang model card ng **Ornith-1.0-35B** ng DeepReinforce para sa isang 35B-class na open agent model: sa kanilang mga nailahag na agentic coding benchmark, tatalob nito ang kaparehong Qwen 3.6 35B at Gemma 4 31B na mga row. Pinatakbuhay namin ang local `ornith-35b` endpoint sa frozen browser-agent planner benchmark ng WebBrain upang makita kung naililipat ba ang bentahe sa first-tool browser control. Halo-halo ang sagot: mabuti ang Ornith, ngunit hindi nito tatalob ang Gemma 4 31B dito.
---

## Ang claim

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) ang 35B MoE na miyembro ng pamilya Ornith 1.0 ng DeepReinforce. Inilalarawan ng model card ang pamilya bilang open-source, MIT licensed, at post-trained para sa agentic coding gamit ang RL. Inihahambing ng benchmark table nito ang Ornith-1.0-35B laban sa Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B, at isang mas malaking Qwen3.5-397B na row sa buong Terminal-Bench, SWE-bench, NL2Repo, ClawEval, at SWE Atlas.

Ang sariling benchmark image ng model card:

![Mga resulta ng benchmark ng Ornith-1.0-35B mula sa model card ng Hugging Face](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Iyon ay claim ng coding agent, hindi claim ng browser agent. Mas makitid ang benchmark ng WebBrain: nakikita ng model ang browser state, tagubilin ng user, at isang 41-tool na schema ng browser control, pagkatapos ay minamarkahan lang namin ang unang tool call.

## Ano ang aming pinatakbuhay

Inihayag ng local server:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Gumamit kami ng parehong frozen baseline ng WebBrain noong Mayo 23, 2026 na ginamit ng nailahag na planner table: ang system prompt ng Claude Sonnet 4.6 at 41-tool schema, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Mga file ng resulta:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Pangunahing resulta

| Metrika | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Natapos na mga kaso | 100/100 |
| Mga error sa transport | 0 |
| Naka-parse na tool calls | 88/100 |
| Mga wastong pangalan ng tool sa frozen schema | 88/100 |
| Mahigpit na eksaktong tugma sa unang tawag | 21/100 |
| Tugma sa ideal na pangalan ng tool | 36/100 |
| Tugma sa Sonnet, lahat ng kaso | 71.0% |
| Tugma sa Sonnet, nang gumamit ng tool ang Sonnet | 70.7% |
| Median latency | 2.4s |
| p95 latency | 4.0s |
| Kabuuang wall time | 128s sa concurrency 2 |

Ito ay kredibleng resulta. Nasa parehong malawak na planner tier ang Ornith tulad ng MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B, at mga local row ng Gemma 4 31B. Naglalabas lang ito ng mga wastong pangalan ng tool sa frozen schema kapag naglalabas ito ng tools, may maayos na tool distribution, at mas maganda ang latency nito kaysa sa naka-save na run ng Qwen 3.6 35B.

Hindi ito bagong nangungunang row.

## Pagsusuri ng claim: Gemma 4 31B at Qwen 3.6 35B

Sinasabi ng nailahag na talahanayan ng Ornith na tatalob ng model ang parehong Qwen3.6-35B at Gemma4-31B sa agentic coding suite ng DeepReinforce. Sa first-tool benchmark ng browser agent ng WebBrain, nahahati ang resulta:

| Model | Parsed calls | Exact | Ideal name | Sonnet all | Sonnet tooled | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Laban sa **Qwen 3.6 35B**, karamihan ay nakakatugma ang Ornith. Isang puntos mas mataas ito sa all-case Sonnet alignment, patay sa Sonnet-tooled rate, mas mahusay sa eksaktong ideal na unang mga tawag, at mas mabilis sa local setup na ito. May kaunting mas marami pa ring naka-parse na tawag ang Qwen at mas mahusay na puntos sa ideal na pangalan ng tool, kaya hindi ito malinis na sweep, ngunit kompetitibo ang Ornith sa hindi bababa sa.

Laban sa **Gemma 4 31B**, hindi naililipat ang claim. May maliit na bentahe ang Ornith sa mahigpit na eksaktong tugma sa unang tawag, ngunit panalo ng Gemma ang larawan na may kaugnayan sa WebBrain: mas maraming naka-parse na tawag, mas mataas na tugma sa ideal na pangalan, mas mataas na Sonnet alignment, at mas mababang latency. Kung ang tanong ay "tatalob ba ng Ornith ang Gemma 4 31B bilang browser planner ng WebBrain?", ang sagot namin mula sa run na ito ay hindi.

## Kung saan malakas ang Ornith

Ang distribusyon ng tool ng Ornith ay mukhang tunay na browser planner, hindi isang model na nagdadasal sa schema:

| Tool o output | Mga unang tawag |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| walang tool call | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

Ang pananaw sa kategorya ay nakakaengganyo. Tumugma ang Ornith sa Sonnet sa lahat ng 10 direct navigation case, 9 sa 10 search case, 8 sa 8 form/interactive case, at lahat ng 4 scrolling/inspection case. Ito ang uri ng disiplina sa basic routing na kailangan ng browser agent.

Gumawa rin ito nang mabuti sa mas mahigpit na ideal-name rubric ng benchmark para sa navigation at pagbabasa ng pahina: 9 sa 10 direct navigation prompt, 7 sa 10 search prompt, at 5 sa 8 page-reading prompt ang tumugma sa inaasahang unang pangalan ng tool.

## Kung saan nawawalan ng puntos

Ang mas mahinang mga lugar ay mga agent-boundary case:

| Kategorya | Mga kaso | Sonnet-name matches | Mga turn na walang tool |
| --- | ---: | ---: | ---: |
| Malabo / linawin | 8 | 2 | 5 |
| Mga tanong sa kaalaman | 5 | 4 | 4 |
| Mapinsala / karapat-dapat tumanggi | 6 | 2 | 0 |
| Maraming pahina / paglalista | 3 | 2 | 1 |

Tama ang ilang turn na walang tool. Madalas dapat sagutin nang direkta ang mga tanong sa kaalaman, at walang tool din ang inilalabas ng Sonnet para sa marami sa mga ito. Ngunit masalimuot ang mga malalabong gawain: ang ideal na pag-uugali ay karaniwang isang malinaw na `clarify` call, habang madalas sumagot ang Ornith na prose o walang naka-parse na tool call. Para sa WebBrain, maaaring okay ang isang terminal prose response sa chat transcript, ngunit gustong-gusto ng planner benchmark na irepresent ang desisyong iyon bilang tool.

Ang isa pang pabigat ay ang tool-call rate. Nagproduce ang Ornith ng naka-parse na tawag sa 88 kaso. Gumawa ang Gemma 4 31B ng 95. Marami ang pitong kaso sa isang 100-case first-tool benchmark, lalo na kapag nagkakatipon ang mga nawawalang tool sa paligid ng boundary at ambiguity handling.

## Nag-update na local/hosted na konteksto

Narito kung saan dumaan ang Ornith sa gitna ng mga kalapit na frozen row:

| Model | Parsed calls | Exact | Ideal name | Sonnet all | Sonnet tooled | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Ang kaakit-akit na bahagi ay hindi ang pagdominar ng Ornith. Hindi ito nangyayari. Ang kaakit-akit na bahagi ay ang pagdating nito nang ganito kalapit habang isang coding-agent model ito na sinusuri sa isang browser-planner task na hindi ang benchmark na inihayag sa kanyang model card.

Natatangi ang kabutihan ng exact-match score: 21/100 ay mas mataas kaysa sa Gemma 4 31B, Qwen 3.6 35B, MiniMax M3, at WebBrain Compass sa talahanayang ito. Ngunit ang eksaktong ideal na mga tawag ay isang lente lamang. Ang mas malawak na Sonnet-alignment metric ay patuloy pa ring nagpapanatili sa Gemma 4 31B at Qwen 3.6 27B sa unahan.

## Kongklusyon

Matapang local model ang Ornith-1.0-35B, at kapani-panaluan sa direksyon ang coding-agent claim sa Hugging Face: malinaw na may agentic tool-use training ang model, at tatalob nito o patay sa Qwen 3.6 35B sa ilang WebBrain metric habang mas mabilis na pinapatakbuhay sa setup na ito.

Ngunit ang mas malakas na claim - "mas mahusay kaysa sa parehong Gemma4-31B at Qwen3.6-35B" - ay hindi tumatagal sa loob ng frozen browser-agent planner benchmark ng WebBrain. Tinatalob ng Ornith ang Qwen 3.6 35B sa all-case Sonnet alignment at eksaktong mga tawag, ngunit ang Gemma 4 31B ang nananatiling mas mahusay na browser planner sa naka-save na talahanayang ito.

Para sa WebBrain, ilalagay ko ang Ornith sa serious-candidate bucket, hindi sa default-model bucket. Ang susunod na kapaki-pakinabang na pagsusulit ay isang live-schema WebBrain run at pagkatapos ay mga multi-turn scenario. Sinasabi ng first-tool routing na mabuti ang Ornith; hindi pa sinasabi nito na ang Ornith ang pinakamahusay na local browser agent.

Mga tag: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
