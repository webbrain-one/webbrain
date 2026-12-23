---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 en WebBrain VLD-modellen: compacte agent-routing op NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Bevroren compacte agent-benchmark waarin Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 en LFM3-VLD-2B lokaal worden vergeleken op dual NVIDIA RTX 5060 Ti GPU's.
excerpt: >
  Officiële Q4 GGUF-runs van Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5 en LFM3-VLD-2B op de bevroren browserbenchmark van WebBrain, met parallelle uitvoer over twee RTX 5060 Ti GPU's en een uitgebreide historische leaderboard met 20 modellen.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

We hebben **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 en LFM3-VLD-2B** lokaal geëvalueerd op twee NVIDIA GeForce RTX 5060 Ti GPU's, met officiële, op revision vastgezette Q4_K_M GGUF-checkpoints. De benchmark voerde WebBrains bevroren Compact-contract van 7 september uit over 100 first-turn-routingprompts en 100 geseede multi-turn-scenario's.

Spark-X2.6-4B leidt de geëvalueerde modellen bij strikte exacte-actieovereenkomst met **11/89 (12.4%)**. webbrain-compass-vld-tiny-v5 en lfm3-vld-2b leiden de lossere tool-family-match met **32/89 (36.0%)**.

## Vergelijking: de nieuw geëvalueerde modellen

De suite bevat 100 first-turn-prompts en 100 geseede scenario's. Elf Dev-scenario's vallen buiten de Compact-modus, waardoor er **89 gescorede scenario's** overblijven. Strict betekent dat de volgende tool call van het model overeenkomt met de referentie-toolnaam **en de argumenten**. Loose matching geeft aanvullend credit voor tool-naamovereenkomsten met afwijkende argumenten en terminale tekst die de gebruikersvraag beantwoordt zonder redundante tools aan te roepen. Structured-call coverage meet of het model geldige JSON tool calls heeft uitgezonden.

| Model | Parameters | Structured calls eerste beurt (/100) | Strikte exacte actie (/89) | Loss tool-family-match (/89) | Loss rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (nieuw Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (nieuw Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (nieuw Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (nieuw Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (nieuw Q4)** | 2B | 87 | 1 | 32 | 36.0% |

Alle modellen gebruikten dezelfde bevroren inputs, kwantisatie (Q4_K_M), deterministische sampling seeds (3407) en concurrency=1 op toegewijde RTX 5060 Ti-hardware. MiniCPM-V-4.7-1B en Liquid AI LFM3-1.7B draaiden parallel over de twee beschikbare RTX 5060 Ti GPU's, gevolgd door Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 en LFM3-VLD-2B op CUDA2. De SHA-256-digests werden vóór inferentie geverifieerd.

## Wat de responsen laten zien

### Voorkeuren voor tool calls en inspectie

**Spark-X2.6-4B** en **LFM3-1.7B** behaalden bij first-turn-routing **100/100** geldige structured tool calls, wat wijst op sterke naleving van de OpenAI function-calling-schema's. Zowel **WebBrain-Compass-VLD-Tiny-v5** als **MiniCPM-V-4.7-1B** behaalden **97/100** en beantwoordden drie conversationele queries direct zonder onnodige tools aan te roepen, terwijl **LFM3-VLD-2B** **87/100** behaalde en 13 conversationele queries met directe terminale tekst oploste.

Zoals bij eerdere tests met compacte modellen werd waargenomen, vertonen kleine modellen een sterke voorkeur voor tree-inspectie bij webnavigatietaken:

| Model | Exacte referentie eerste beurt (/100) | Tree calls eerste beurt (/100) | Scenario-antipatronen (/89) | Transport-/serverfouten | Limieten uitvoerlengte |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** riep `get_accessibility_tree` aan bij 75/100 first-turn-prompts, omlaag van 78/100 bij Spark-X2.5-4B. Het kwam overeen met 11/89 strikte acties en 29/89 loss acties, gelijk aan de strict score van zijn voorganger, en toonde solide antipatroonbestendigheid (slechts 2 antipatroon-uitspraken).
- **LFM3-1.7B** toonde een opvallende verbetering ten opzichte van de LFM 2.5-generatie: de strict score steeg naar **10/89** (tegenover 4/89 voor LFM2.5-2.6B), terwijl de navigatiecalls in de eerste beurt 27/100 bereikten met slechts 1 antipatroon in de gehele scenario-suite. Met gemiddeld 190ms latency per stap op de RTX 5060 Ti was het het snelste model in het lineup.
- **MiniCPM-V-4.7-1B** toonde meer diversiteit in de initiële toolselectie (aanroepen van fetch_url, click, read_page en inspect_viewport) en bereikte **27/89 (30.3%)** loose tool-family-matching, maar behaalde door afwijkende argumenten slechts 2 strikte overeenkomsten, naast 4 antipatronen en 1 contextlengtefout.
- **WebBrain-Compass-VLD-Tiny-v5** behaalde met **32/89 (36.0%)** de **hoogste loose match score** en overtrof daarmee Spark-X2.6-4B (29/89) en base MiniCPM-V-4.7-1B (27/89). Het leidde alle modellen op first-turn exacte referentie-match met **8/100**, terwijl het de laagste afhankelijkheid van tree-querying vertoonde (50/100). Specifiek fijn afgestemd op browser-GUI-grounding en decision-routing produceerde het 7 strikte scenario-overeenkomsten (meer dan driemaal de 2 van base MiniCPM-V) en gaf het de voorkeur aan directe navigatie, formulinvoer (`type_ax`) en clicks boven passieve tree-querying.
- **LFM3-VLD-2B** behaalde de **gedeelde hoogste loose match score van 32/89 (36.0%)**, gelijk aan WebBrain-Compass-VLD-Tiny-v5. Fijn afgestemd met de Pegasus VLD-methode op de hybride convolution/attention-backbone van Liquid AI vertoonde het vrijwel foutloze antipatroonvermijding (slechts 2/89 in de gehele scenario-suite) en 0 fouten, wat aantoont dat taakspecifieke decision-grounding de compacte routingcapaciteit van Liquid AI aanzienlijk optilt (van 19/89 naar 32/89).

## Generatieprogressie: Spark, LFM, MiniCPM en WebBrain VLD

Het vergelijken van de nieuwe releases met hun directe voorgangers in WebBrains bevroren benchmark onthult opmerkelijke architecturele verfijningen:

1. **Spark-X2.6 vs Spark-X2.5**: Spark-X2.6-4B handhaaft strict execution op topniveau (11/89) en een schone 100% structured call fidelity, met verminderde tree-inspectie-bias en verbeterde prompt-evaluatiedoorvoer op moderne Ada/Blackwell tensor cores.
2. **Liquid AI LFM3 vs LFM2.5**: LFM3-1.7B verdubbelt de strict score van LFM2.5-2.6B meer dan (10/89 tegenover 4/89), terwijl het 35% minder parameters vereist en in llama.cpp draait op bijna 500 tokens/sec totale doorvoer.
3. **WebBrain-Compass-VLD-Tiny-v5 vs base MiniCPM-V 4.7**: Hoewel beide dezelfde compacte 1B-architectuur en 672MB Q4_K_M-gewichten delen, verbetert WebBrains taakgericht VLD-fine-tune de toolprecisie drastisch: strict matching stijgt van 2/89 naar 7/89 en loose matching bereikt 32/89.
4. **LFM3-VLD-2B vs base LFM3-1.7B**: Door WebBrains VLD decision-training toe te passen op de hybride 2B-architectuur van Liquid AI stijgt loose tool matching met +14.7 percentagepoints (36.0% tegenover 21.3%), bij een uitzonderlijk schoon uitvoeringsprofiel (2 antipatronen, 0 fouten). Beide WebBrain VLD fine-tunes staan nu gedeeld op de eerste plaats voor tool-family-routing onder alle geëvalueerde compacte modellen.

## Volledige vergelijking met historische compacte modellen

De onderstaande tabel verzamelt alle geëvalueerde modellen op WebBrains Compact frozen contract, gesorteerd op strict score en daarna op loose score:

| Model | Parameters | Structured calls eerste beurt (/100) | Strikte exacte actie (/89) | Loss tool-family-match (/89) | Loss rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B gerapporteerd | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (nieuw Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (nieuw Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (nieuw Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (nieuw Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (nieuw Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## Hardware-opstelling en methodologie

De runs werden lokaal uitgevoerd op Ubuntu 24.04 met twee **NVIDIA GeForce RTX 5060 Ti** GPU's (16GB VRAM elk). MiniCPM-V-4.7-1B draaide op CUDA2 (poort 18080) en LFM3-1.7B gelijktijdig op CUDA1 (poort 18081), gevolgd door Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 en LFM3-VLD-2B op CUDA2.

De serving-backend was build b11960 van `llama.cpp` met CUDA-versnelling, Flash Attention ingeschakeld, sampling seed 3407, Act-temperatuur 0.15, Ask-temperatuur 0.3, top-p 1, top-k 0, min-p 0 en repetition penalty 1. Er werden native Jinja-chattemplates gebruikt met reasoning/thinking uitgeschakeld om de core agent-routing te benchmarken.

| Model | Officieel GGUF-repository | Vastgezette revision | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Download de volledige [vergelijkingsgegevens](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json). Ruwe per-case traces, logs en evidence-audits worden opgeslagen onder `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`.
