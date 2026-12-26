---
title: >
  Gemma 4 12B QAT is snel genoeg voor WebBrain, maar Qwen 3.5 9B routet nog steeds iets beter
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  We testten google/gemma-4-12B-it-qat-w4a16-ct via vLLM tegen de bevroren first-tool-call browser-agent-harness van WebBrain bij concurrency 8, en draaiden daarna dezelfde vision-probe die in eerdere posts over lokale modellen is gebruikt.
excerpt: >
  Gemma 4 12B QAT landt als een zeer snelle lokale WebBrain-planner: 92/100 geparse calls, 14% exact, 33% overeenkomst op tool-naam, 0.43s mediaan per request, en een werkende maar imperfecte vision-probe.
titleTag: >
  Gemma 4 12B QAT WebBrain planner benchmark - WebBrain-blog
ogTitle: >
  Gemma 4 12B QAT is een snelle lokale WebBrain-planner
ogDescription: >
  De 12B QAT Gemma-run verslaat het oudere resultaat van Gemma 4 12B Coder Fable5 Composer 2.5, maar Qwen 3.5 9B heeft nog steeds een kleine voorsprong op routingkwaliteit.
twitterTitle: >
  Gemma 4 12B QAT WebBrain planner benchmark
twitterDescription: >
  92 geparse calls, 14 exacte eerste acties, 0.43s mediaan en een gemengde vision-probe voor Gemma 4 12B QAT op vLLM.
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
  We draaiden **google/gemma-4-12B-it-qat-w4a16-ct** via de bevroren first-tool-call planner-harness van WebBrain op de lokaal draaiende vLLM-server op poort 8000. Het resultaat is een nuttige middenlaag: veel sneller dan de oudere Gemma 4 12B Coder Fable5 Composer 2.5-run en sterker op routing, maar nog een kleine stap achter Qwen 3.5 9B op strikte kwaliteit van de eerste actie.
---

## Wat we draaiden

De live vLLM-server rapporteerde:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

De planner-opdracht was dezelfde bevroren legacy-harness die in de recente post over Gemma 4 31B QAT is gebruikt, met één belangrijk operationeel verschil: deze run gebruikte concurrency 8 omdat deze vLLM-instantie momenteel is geconfigureerd om acht parallelle requests toe te staan.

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

Dat betekent 100 single-turn browser-agent-prompts, het WebBrain-systeemprompt van Claude Sonnet 4.6 en het 41-tool-schema van 23 mei, legacy compatibiliteit voor text-calls, geen native OpenAI `tools`-veld, en maximaal acht actieve requests tegelijk.

De schone rerun voltooide alle 100 cases zonder transportfouten in 7.7 seconden wall time. De latentiecijfers hieronder zijn nog steeds respons-latencies per case, niet wall time gedeeld door 100.

Resultaatbestanden:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## Het resultaat

| Metriek | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Geparse calls | 92/100 |
| Exacte match eerste call | 14/100 |
| Overeenkomst tool-naam | 33/100 |
| Gemiddelde latency | 0.52s |
| Mediaan latency | 0.43s |
| p95 latency | 0.73s |
| Traagste case | 2.70s |
| Benchmark wall time | 7.7s bij concurrency 8 |

Het model is decisief: slechts acht antwoorden zonder tool, en geen mislukte requests in de definitieve run. Het heeft nog de bekende gewoonte van lokale planners om de pagina te veel te lezen voordat het handelt: `get_accessibility_tree` was in 43 cases de eerste tool.

## De tabel met nabije lokale modellen

Dit is de nuttigste vergelijkingslaag voor de 12B QAT-run. De tabel gebruikt dezelfde strikte `idealFirstToolCall`-scoreering als de eerdere QAT-benchmark, plus de uitlijning op tool-naam tegen de Sonnet-referentie die het oudere lokale leaderboard gebruikte.

| Model | Serving path | Geparse calls | Exact | Naam | Sonnet-match | Sonnet met tool | Mediaan | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

De schone leeswijze:

- Tegenover **Qwen 3.5 9B** is Gemma 4 12B QAT sneller en heeft het twee extra geparse calls, maar wint Qwen nog steeds de strikte actiekwaliteit met een kleine marge: +1 exacte match, +2 overeenkomsten op tool-naam en +3 punten op de Sonnet-referentie.
- Tegenover **Gemma 4 12B Coder Fable5 Composer 2.5** is het QAT-model de betere browser-agent-planner: +5 exacte matches, +7 overeenkomsten op tool-naam, +6 punten op de Sonnet-referentie en ongeveer 4.4x lagere mediane latency.
- Tegenover **Gemma 4 31B QAT** is het 12B-model duidelijk de kleinere laag. Het is sneller in deze concurrency-8-run, maar het 31B-model heeft nog een echte voorsprong op kwaliteit: +5 exacte matches, +4 overeenkomsten op tool-naam en +10 punten op de Sonnet-referentie.

De 12B QAT-checkpoint is dus niet de nieuwe lokale routing-leider. Het is de betere kleine Gemma-planner.

## Wat concurrency 8 verandert

De run is opzettelijk verzadigd. Met `--concurrency 8` houdt de harness maximaal acht chat-completion-requests open, en daarom was de volledige replay van 100 cases in 7.7 seconden klaar en lijkt het GPU-gebruik hoger dan bij een normale WebBrain-browserloop.

Dat is nuttig voor throughput-tests, maar het is niet hoe één interactief extension-tabblad zich gewoonlijk gedraagt. Voor het productgevoel telt de mediane latency per case meer: 0.43s is hier comfortabel interactief. Voor serverafmetingen telt de wall time: vLLM kan de bevroren replay zeer snel wegwerken bij het batchen van parallelle prompts.

## Vision-probe

Dezelfde vaste screenshot van de Google-wachtwoordverificatie werd via `test/vision-probe.mjs` verstuurd:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Timing:

| Vision-probe-metriek | Waarde |
| --- | ---: |
| TTFT | 1.90s |
| Totale tijd | 3.49s |
| Prompt-tokens | 595 |
| Completion-tokens | 176 |

Wat het goed had:

- de pagina voor wachtwoordverificatie van het Google-account,
- het wachtwoordveld en de lege waarde,
- het selectievakje "Show password",
- de acties "Try another way" en "Next",
- de rode foutstatus van het wachtwoord en de tekst "Enter a password".

Wat het miste:

- Het las `esokullu@gmail.com` verkeerd als `ewakullu@gmail.com`.
- Het schreef nog steeds `Blockers: None`, terwijl een leeg wachtwoordveld op een verificatiescherm voor de hand liggende voortgang blokkeert.

Dat maakt het vision-resultaat bruikbaar voor bewustzijn van de paginastatus, maar niet schoon genoeg voor identifier-gevoelige routing. Vergeleken met de eerdere vision-run van Qwen 3.5 9B is het Gemma 12B QAT-endpoint veel goedkoper op image-tokens en sneller end-to-end, maar de UI-OCR en account-chip-classificatie van Qwen blijven sterker. Vergeleken met Gemma 4 31B QAT is de totale tijd vrijwel identiek, maar het 12B-model verliest de accountstring.

## Wat dit verandert

Gemma 4 12B QAT is nu het lokale Gemma-resultaat dat ik zou gebruiken wanneer het 31B-model te groot is en de oudere 12B Coder-build het alternatief. Het is aanmerkelijk beter dan die Coder-run voor routing van de eerste actie en snel genoeg dat de browserloop direct moet aanvoelen.

Het verdringt Qwen 3.5 9B niet als de kleine lokale planner met het schone routingprofiel. Qwen maakt in deze opgeslagen replay nog steeds iets betere keuzes voor de eerste tool. De reden om Gemma 4 12B QAT te kiezen is snelheid, consistentie binnen de Gemma-familie en een werkend vision-pad met weinig tokens. De reden om Qwen 3.5 9B te kiezen is beter affordance-/OCR-gedrag en een kleine maar echte voorsprong op de kwaliteit van de eerste actie.
