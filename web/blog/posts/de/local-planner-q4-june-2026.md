---
title: >
  DiffusionGemma erreicht 0.35s Median im WebBrain-Local-Planner-Bench
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code und VibeThinker-3B in WebBrains eingefrorenem Browser-Agent-Harness für den ersten Tool-Call.
excerpt: >
  Gemma 4 12B Coder, North Mini Code und DiffusionGemma haben den eingefrorenen Legacy-Tool-Call-Bench über unterschiedliche Serving-Pfade vollständig durchlaufen. DiffusionGemma war die Überraschung in Sachen Geschwindigkeit unter vLLM und hat außerdem die Vision-Probe bewältigt, aber seine Diffusions-Generierung braucht noch mehr WebBrain-spezifische Arbeit an der Zuverlässigkeit. VibeThinker bestätigte die eigene Warnung der Model-Card: Es ist kein Browser-Agent-Tool-Calling-Modell.
titleTag: >
  DiffusionGemma erreicht 0.35s Median im WebBrain-Local-Planner-Bench - WebBrain-Blog
ogTitle: >
  DiffusionGemma erreicht 0.35s Median im WebBrain-Local-Planner-Bench
ogDescription: >
  Gemma 4 12B Coder, North Mini Code und DiffusionGemma haben WebBrains eingefrorenen Local-Planner-Lauf abgeschlossen; DiffusionGemma ist schnell, aber für WebBrain noch nicht zuverlässig genug, und VibeThinker ist kein Tool-Calling-Agent-Modell.
twitterTitle: >
  DiffusionGemma erreicht 0.35s Median im WebBrain-Local-Planner-Bench
twitterDescription: >
  Ein praktischer Local-Serving-Durchlauf über vier neue Browser-Agent-Planner-Kandidaten für WebBrain.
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
  Wir haben vier neue lokale Kandidaten in den WebBrain-Bench geholt: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** und **VibeThinker-3B**. Das praktische Ergebnis: Gemma und North haben den eingefrorenen Legacy-Lauf zum ersten Tool-Call unter Q4 beide abgeschlossen, DiffusionGemma konnte den normalen llama.cpp-Serverpfad nicht nutzen, hat den Harness aber über vLLM mit sehr hoher Geschwindigkeit durchlaufen, und VibeThinker entsprach seinem eigenen Vorbehalt: Es ist nicht für Tool-Calling oder autonome Agenten trainiert. DiffusionGemma ist vielversprechend, aber noch nichts, was ich in WebBrains Standardpfad stellen würde.
---

## Was wir getestet haben

Das war kein Leaderboard-Lauf. Es war ein Realitätscheck für Local-Serving: Können diese Modelle hinter WebBrain als Browser-Planner für die erste Aktion sitzen?

Für die vergleichbaren Läufe haben wir das eingefrorene Harness zum ersten Tool-Call verwendet:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Das bedeutet:

- 100 Single-Turn-Prompts für Browser-Agenten.
- Der WebBrain-System-Prompt vom 23. Mai mit Claude Sonnet 4.6 und dem Schema mit 41 Tools, eingefroren.
- Kompatibilität mit Legacy-Text-Calls: Es wird kein natives OpenAI-Feld `tools` gesendet.
- Jeweils eine aktive Anfrage.
- `Q4_K_M`-GGUFs, wo ein GGUF-Pfad existiert und lauffähig ist.

Die strengen Zahlen unten bewerten nur die erste Modellaktion. **Exact** bedeutet, dass Tool-Name und Argumente mit dem erwarteten ersten Call übereinstimmen. **Name** bedeutet, dass der Tool-Name übereinstimmt, die Argumente aber abweichen. **Parsed calls** misst die Formatzuverlässigkeit, nicht die Korrektheit.

## Ergebnisse

| Model | Serving path | Parsed calls | Exact | Name | Median | p95 | Observed VRAM | Status |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Sauberer Text-Lauf |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Sauberer Lauf mit Parser-Workaround |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB reserved | Sehr schnell; Vision-Probe funktioniert |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB reserved | Bewertet, aber nicht empfohlen |

Zwei VRAM-Vorbehalte:

- Die llama.cpp-Zahlen sind beobachtete Desktop-Messwerte auf einer RTX 5090, keine isolierten Labor-Messungen. Sie umfassen 32k Kontext, vollständiges GPU-Offload, Flash Attention wo verfügbar, q4 KV und einen Slot.
- Die vLLM-Zahlen sind nicht die minimalen Speicherbedarfe der Modelle. Der DiffusionGemma-Endpoint reservierte fast die gesamte RTX 5090, und der VibeThinker-Server war mit 64k Kontext und 8 gleichzeitigen Sequenzen konfiguriert.

## Gemma 4 12B Coder

Modell: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Lokale Datei:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma war der sauberste llama.cpp-Lauf in dieser Charge.

| Metric | Value |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Parsed calls | 94/100 |
| Exakte Übereinstimmung beim ersten Call | 9/100 |
| Übereinstimmung des Tool-Namens | 26/100 |
| Durchschnittliche Latenz | 2.34s |
| Median-Latenz | 1.91s |
| p95-Latenz | 2.81s |
| Langsamster Fall | 40.5s |
| Beobachteter VRAM | ~8.8-9.0 GB |

Das Gute ist die Formatzuverlässigkeit. Unter dem eingefrorenen Legacy-Pfad hat Gemma in 94 Fällen parsebare Calls ohne Transportfehler ausgegeben. Er war auch schnell: Die meisten Anfragen landeten bei etwa zwei Sekunden.

Die Schwäche ist die Auswahl der ersten Aktion. Er rief `get_accessibility_tree` 57 von 100 Mal auf. Das ist in einer echten Browser-Sitzung oft ein sicheres Verhalten, aber dieser Benchmark fragt nach der erwarteten ersten Aktion. Wenn der Nutzer ausdrücklich verlangt, irgendwohin zu gehen, etwas zu suchen oder eine bekannte Seite zu öffnen, ist „die aktuelle leere Registerkarte inspizieren“ meist zu konservativ.

Wir haben außerdem `test/vision-probe.mjs` gegen denselben Server ausgeführt. Die Probe schlug mit folgender Meldung fehl:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Damit ist dieses bestimmte GGUF im aktuellen Setup nur ein Text-Planner-Kandidat.

## North Mini Code

Modell: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4-GGUF von [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Lokale Datei:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North lud erfolgreich im staged aktuellen llama.cpp-Build:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Aber der erste Smoke-Test stieß auf ein Problem in der Serving-Ebene. Mit dem nativen Template generierte North eine sinnvolle Aktion:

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

Der OpenAI-Endpoint von llama.cpp lehnte sie ab, bevor er eine normale Antwort zurückgab:

```text
The model produced output that does not match the expected peg-native format
```

Für den vergleichbaren Lauf haben wir den Server mit `--skip-chat-parsing` neu gestartet und im Runner einen schmalen Raw-Action-Extraktor für JSON im North/Cohere-Stil ergänzt. Der Prompt blieb derselbe eingefrorene Legacy-Prompt, und es wurden keine strukturierten OpenAI-Tools gesendet.

| Metric | Value |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Parsed calls | 93/100 |
| Exakte Übereinstimmung beim ersten Call | 9/100 |
| Übereinstimmung des Tool-Namens | 24/100 |
| Durchschnittliche Latenz | 3.30s |
| Median-Latenz | 3.19s |
| p95-Latenz | 4.02s |
| Langsamster Fall | 5.16s |
| Beobachteter VRAM | ~19.5 GB |

North war langsamer und deutlich schwerer als Gemma, aber stabiler, als der erste Template-Fehler nahelegte. Wie Gemma bevorzugte es stark `get_accessibility_tree`: 59 seiner 93 geparten Calls nutzten dieses Tool. Es gab 7 Antworten ohne Tool.

Die Vision-Probe schlug genauso fehl wie bei Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Damit ist North in diesem lokalen Lauf ebenfalls rein textbasiert.

## DiffusionGemma

Modell: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), vLLM-Endpoint auf Basis von `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. Wir haben außerdem das Q4-GGUF von [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) auf lokale llama.cpp-Kompatibilität getestet.

Lokale Datei:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma war die größte Überraschung.

Die Erwartung im Vorfeld war einfach: Wenn das Modell in etwa dieselbe Aktionsqualität wie Gemma 4 26B-A4B halten kann und dabei viel schneller läuft, verändert das den Tradeoff für lokale Agenten. Genau das ist weitgehend passiert. Beim strengen Maß für Aktionsqualität hat es den alten Gemma-26B-Lauf nicht geschlagen, kam aber nah genug heran, um interessant zu sein, und war dramatisch schneller, sobald der vLLM-Server warm war.

| Metric | Value |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Parsed calls | 79/100 |
| Exakte Übereinstimmung beim ersten Call | 10/100 |
| Übereinstimmung des Tool-Namens | 26/100 |
| Durchschnittliche Latenz | 0.38s |
| Median-Latenz | 0.35s |
| p95-Latenz | 0.65s |
| Langsamster Fall | 0.88s |
| Beobachteter VRAM | ~32.0 GB von vLLM reserviert |

Der erste Smoke-Test mit einem Fall dauerte 8.8s und wählte `about:extensions` statt des von Firefox erwarteten `about:addons`. Nach diesem Warmup war der komplette 100-Fall-Lauf in 37.8s Echtzeit fertig, die meisten Fälle zwischen 200ms und 650ms. Das ist der spektakuläre Teil: Er verhält sich wie ein großes lokales Modell, aber der warme vLLM-Pfad fühlte sich eher wie ein leichtgewichtiger Router an.

Die Qualität war durchwachsener. Im Vergleich zum früher gespeicherten Gemma-4-26B-A4B-Lauf hatte DiffusionGemma:

- einen etwas besseren Exact-Score als Gemma 4 12B Coder und North Mini Code,
- denselben 26%-Tool-Name-Score wie Gemma 4 12B Coder,
- eine schlechtere Parsebarkeit als Gemma 26B, mit 21 Antworten ohne Tool,
- eine deutlich bessere Latenz als jeder andere lokale Lauf der großen Klasse in dieser Tabelle.

Der Vorbehalt ist wichtig: DiffusionGemma fühlt sich für WebBrains Standard-Planner noch nicht zuverlässig genug an. In interaktiver Nutzung benimmt es sich manchmal so, als wäre eine Aktion bereits passiert, obwohl sie tatsächlich noch gar nicht ausgeführt wurde. Unsere Arbeitshypothese ist, dass der Diffusions-Generierungspfad Teil dieses Fehlermodus ist: Er ist weniger schrittweise deterministisch als ein normaler autoregressiver Planner, und Browser-Automatisierung bestraft diese Art von State-Drift schnell. Die Geschwindigkeit ist real; die Kalibrierung des Aktionszustands braucht noch Arbeit.

Die andere Überraschung ist Vision. Anders als die Q4-GGUFs von Gemma 4 12B Coder und North akzeptierte der vLLM-DiffusionGemma-Endpoint den Screenshot von `vision-probe.mjs` und erzeugte eine nützliche strukturierte Bildbeschreibung der Google-Passwort-Fehlerseite. Er erkannte korrekt den Zweck der Seite, den sichtbaren Text, das fokussierte Passwort-Eingabefeld und den Fehlerzustand „Enter a password“. Das macht ihn zu mehr als einer Text-Planner-Kuriosität.

Es gibt weiterhin eine Serving-Aufteilung, die man kennen sollte. Standard-`llama-server` und `llama-cli` haben das Q4-GGUF in drei geprüften Builds nicht geladen:

- den bestehenden `G:\llama`-Build aus dem April,
- `G:\llama-b9286`,
- den staged offiziellen Windows-CUDA-Build `b9714`.

Alle schlugen mit demselben Architekturfehler fehl:

```text
unknown model architecture: 'diffusion-gemma'
```

Das ist derzeit zu erwarten. DiffusionGemma ist kein normales autoregressives Modell, und die Hinweise zum GGUF verweisen auf den DiffusionGemma-PR für llama.cpp und den dedizierten `llama-diffusion-cli`-Runner. Auch die Hugging-Face-Diskussion zum Unsloth-GGUF merkt an, dass dieser Pfad vorerst CLI-only ist, ohne `llama-server`-Unterstützung.

Also haben wir den PR-Zweig lokal gebaut:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Smoke-Befehl:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Das funktionierte. Er erzeugte eine kohärente Antwort in einem Satz und erreichte im Smoke-Lauf einen Spitzenwert von rund 21.3 GB Gesamtspeicher der 5090. Das CLI meldete etwa 1.3s gesamte Generierungszeit für das 256-Token-Canvas, mit entropy-boundem Early Stopping.

Aber der WebBrain-Score oben stammt von vLLM, nicht vom GGUF-CLI-Pfad. Für lokale llama.cpp-Nutzer ist das weiterhin kein Drop-in. Für vLLM-Nutzer mit genug VRAM ist es plötzlich einer der interessantesten Kandidaten der Charge.

## VibeThinker

Modell: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

Wir haben VibeThinker auf zwei Arten ausprobiert.

Zuerst haben wir ein `Q4_K_M`-GGUF geholt und über llama.cpp laufen lassen. Diese Zahlen sind verworfen. Der Q4-Lauf zeigte repetitive Antworten, endlose Responses, hohe Latenz und schwaches Tool-Call-Verhalten. Für ein 3B-Modell ist diese Quantisierung für diesen Use Case vielleicht einfach zu verlustbehaftet.

Dann haben wir das BF16-Modell über vLLM auf Port 8000 erneut laufen lassen. Das ergab einen saubereren Datenpunkt:

| Metric | Value |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Parsed calls | 84/100 |
| Exakte Übereinstimmung beim ersten Call | 2/100 |
| Übereinstimmung des Tool-Namens | 19/100 |
| Durchschnittliche Latenz | 6.20s |
| Median-Latenz | 4.97s |
| p95-Latenz | 15.13s |
| Langsamster Fall | 24.4s |
| Beobachteter VRAM | ~26.8 GB von vLLM reserviert |

Auch dieser sauberere Lauf stützt die Warnung von oben. Die VibeThinker-Model-Card sagt, dass das Modell nicht mit Tool-Calling- oder agentenbasierten Programmierdaten trainiert wurde, und empfiehlt es nicht für Function Calling, API-Orchestrierung oder autonome Coding-Agenten. Stattdessen empfiehlt es Aufgaben im Stil von Competitive Programming.

Das zeigte sich auch hier. VibeThinker gab meist Calls aus, aber das Routing der ersten Aktion war schwach, Antworten ohne Tool waren häufig, und das Modell wählte oft generisches Lese-/Inspektionsverhalten, wo das Harness eine konkrete Browser-Aktion erwartete.

Die faire Interpretation ist also eng gefasst: VibeThinker mag für Reasoning- oder Competitive-Programming-Prompts weiterhin interessant sein, aber diese WebBrain-Planner-Ergebnisse sollten nicht als Beleg für oder gegen seinen vorgesehenen Use Case verwendet werden.

## Was ich weiter testen würde

Die praktischen lokalen Kandidaten dieser Charge sind DiffusionGemma auf vLLM, Gemma 4 12B Coder und North Mini Code.

Gemma ist leichter und schneller in der llama.cpp-Schiene. North ist schwerer, etwas langsamer und brauchte ein Parser-Workaround, aber sobald Raw-Actions durchgelassen wurden, schloss es den kompletten Lauf sauber ab. Beide haben denselben Exact-Match-Score, und beide übernutzen `get_accessibility_tree`.

Das legt nahe, dass das nächste sinnvolle Experiment promptseitig ist, nicht modellseitig:

- die Anweisungen zur direkten Navigation verstärken,
- die Inspektion abwählen, wenn die aktuelle Registerkarte offensichtlich irrelevant ist,
- den eingefrorenen Legacy-Parser-Pfad für einen direkten Vergleich beibehalten,
- Gemma und North nach der Prompt-Änderung erneut laufen lassen.

DiffusionGemma ist die Geschwindigkeitsschiene. Es ist das ungewöhnlichste Modell der Charge, und der vLLM-Lauf hat gezeigt, warum Leute begeistert sind: Verhalten eines großen Modells mit Routing-Latenz unter einer Sekunde im warmen Zustand. Die offene Frage ist, ob Prompt-Änderungen seine Rate ohne Tool senken können, ohne diese Geschwindigkeit zu verlieren.

VibeThinker sollte aus der Browser-Agent-Planner-Tabelle herausbleiben, bis eine Variante erscheint, die mit Tool-Daten trainiert wurde.

## Vergleich mit früheren Planner-Läufen

Zur Einordnung hier derselbe strenge First-Tool-Vergleich über die zuvor getesteten gespeicherten Läufe. Das ist nicht dieselbe Bewertungsline wie im Mai-Benchmark-Post, der Modelle gegen Konsens und Sonnet verglich. Diese Tabelle spielt jedes gespeicherte Ergebnis gegen den aktuellen idealen ersten Call in `expected/NNN.json` durch: exact bedeutet Name plus Argumente, name bedeutet nur den Tool-Namen.

| Model | Parsed calls | Exact | Name | Median latency |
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

Sinnvoller ist der Vergleich nach Klasse.

### Mittlere dichte Klasse: Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coder kommt Qwen 3.5 9B dem Geist nach am nächsten: lokale Planner mittlerer, nahezu dichter Größe, die bequem unterhalb der Riesenmodell-Klasse passen sollten.

| Model | Parsed calls | Exact | Name | Median latency |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma gewinnt bei der Parsebarkeit, aber Qwen 3.5 9B ist in diesem gespeicherten strengen Replay weiterhin der bessere Router für die erste Aktion. Gemmas Schwäche ist nicht das Format. Sie liegt in der Aktionswahl: zu viele sichere, aber generische `get_accessibility_tree`-Calls, wo Qwen öfter direkt das erwartete Tool wählt.

### Mini-Klasse: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

Der Vergleich kleiner Modelle ist die Stelle, an der VibeThinker beweisen muss, dass es Reasoning in Browser-Agent-Tool-Nutzung überträgt. Gegenüber den früheren Läufen der Mini-Klasse gelingt das nicht.

| Model | Parsed calls | Exact | Name | Median latency |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Das macht die Schlussfolgerung zu VibeThinker klarer. Selbst mit BF16/vLLM statt des schlechten Q4-GGUF-Laufs liegt es sowohl hinter Gemma 4 E4B als auch hinter Qwen 3.5 4B mit großem Abstand bei Exact- und Name-only-Übereinstimmung. Das passt zur Warnung der Model-Card: VibeThinker mag ein Competitive-Programming-/Reasoning-Modell sein, aber es ist kein Browser-Agent-Planner-Modell.

### Große MoE-Klasse: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

North gehört in die große lokale Klasse, wo die Frage lautet, ob ein schwereres Modell besseres Routing liefert als die älteren großen MoE-Kandidaten.

| Model | Parsed calls | Exact | Name | Median latency |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North ist betrieblich vielversprechend, weil es nach dem `--skip-chat-parsing`-Workaround lud, passte und parsebare Aktionen erzeugte. Aber beim Quality-Maß der ersten Aktion schlägt es die älteren großen lokalen Modelle nicht. Qwen 3.6 35B-A3B bleibt die Referenz für die Aktionsauswahl in der großen Klasse. Gemma 4 26B-A4B hat in diesem gespeicherten Replay weiterhin die bessere strenge Routing-Qualität als DiffusionGemma, aber DiffusionGemma ist der Ausreißer bei der Geschwindigkeit: 0.35s Median gegenüber 1.4s für Gemma 26B und 10.3s für Qwen 35B.

Diese Qwen-Latenz sollte nicht als letztes Wort über das Modell gelesen werden. Bei rund zehn Sekunden ist sie viel langsamer als Gemma 4 26Bs Lauf um die eine Sekunde und DiffusionGemmas sub-sekunder warmer vLLM-Pfad, aber ich denke weiterhin, dass es Spielraum gibt, Qwen 3.6 35B-A3B mit einer besseren vLLM-Konfiguration zu verbessern. Das Qualitätssignal ist stark genug, dass der Serving-Stack mehr Tuning verdient, bevor wir die Latenzlücke als dauerhaft behandeln.

Die neuen Modelle haben die bisherigen Spitzenreiter bei der strengen Genauigkeit der ersten Aktion nicht geschlagen. Ihr stärkeres Signal ist betrieblicher Natur: DiffusionGemma ist über vLLM wirklich schnell und vision-fähig, Gemma 4 12B Coder ist leicht und parsebar, und North Mini Code ist schwer, aber ebenfalls parsebar, sobald sein natives Aktionsformat durchgelassen wird. Alle drei brauchen Prompt-Arbeit, bevor sie die älteren Qwen-, MiniMax-, Sonnet- oder Nemotron-Läufe bei der Aktionsauswahl herausfordern können.
