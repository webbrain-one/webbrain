---
title: >
  Zwei Wege, einem offenen Modell Augen zu geben: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Wir ließen denselben eingefrorenen WebBrain-UI-Vision-Probe gegen Thinking Machines Inkling Small auf OpenRouter und gegen eine vollständige GLM-5.2-Vision-Hybridvariante auf vier RTX PRO 6000 Blackwell GPUs bei RunPod laufen.
excerpt: >
  Beide Modelle lasen alle 12 Zielstrings und fanden den echten Anmelde-Blocker. Inkling Small war schneller und treffsicherer bei Fokus- und Fehlerstatus-Hinweisen; die selbst gehostete GLM-5.2-Ableitung bewies, dass ein Vision-Graft eines Drittanbieters einen textfirst-744B-Backbone auf Screenshots wirklich nützlich machen kann.
titleTag: >
  Inkling Small vs GLM-5.2 Vision UI-Benchmark - WebBrain-Blog
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: derselbe eingefrorene UI-Test
ogDescription: >
  Native Multimodalität trifft auf einen offenen Vision-Graft: ein Screenshot, ein eingefrorener Prompt, OpenRouter vs vier RTX PRO 6000 Blackwell GPUs.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision auf demselben UI-Screenshot
twitterDescription: >
  Beide gingen bei sichtbaren Strings 12/12. Inkling gewann die visuellen Statusdetails; GLMs Vision-Graft von Drittanbietern bestand dennoch den Kern-Test für Browser-Agenten.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Dies ist ein Vergleich zwischen zwei sehr unterschiedlichen Wegen zur Multimodalität.** Thinking Machines trainierte Inkling Small als natives Text-Bild-Audio-Modell: ein MoE mit 276B Parametern und 12B aktiven. Die ursprüngliche GLM-5.2-Veröffentlichung ist rein textbasiert, aber offene Gewichte ermöglichten es Baseten, den MoonViT-Vision-Turm von Kimi K2.6 über einen kleinen trainierten Projektor anzubinden; ein Community-Checkpoint komprimierte anschließend das vollständige Modell genug, um es auf vier 96 GB RTX PRO 6000 Blackwell GPUs zu servieren. Wir schickten beiden exakt denselben Google-Anmelde-Screenshot, System-Prompt, Nutzernachricht, Temperatur und Ausgabe-Limit. Beide lasen die Seite. Inkling Small erzeugte die bessere Beschreibung des Browserzustands, während GLM-5.2 Vision das folgenschwerere Ökosystem-Ergebnis lieferte: der offene Graft funktioniert tatsächlich.
---

## Die Kurzfassung

Der Screenshot enthält eine Google-Passwortabfrage mit zwölf Zielstrings, einem Konto-Chip, einem leeren Passwortfeld, einem roten Validierungsrahmen, einem roten Warnsymbol, einem aktiviert wirkenden `Next`-Button und einem kleinen Chevron, das den Konto-Chip anklickbar macht.

Beide Modelle:

- lasen alle **12/12 Zielstrings**, einschließlich der E-Mail-Adresse;
- identifizierten den Seitenzweck;
- lasen die exakte Validierungsmeldung `Enter a password`;
- erkannten das Warnsymbol;
- schlossen daraus, dass das leere Passwort der echte Blocker war;
- produzierten keinen erfundenen sichtbaren Text;
- übersahen die Dropdown-Affordance des Konto-Chips; und
- antworteten `Unknowns: None`, obwohl jedes mindestens ein bedeutsames Detail übersehen hatte.

Inkling Small war bei der restlichen visuellen Statuslage besser. Es meldete den roten Eingaberand und behandelte das Passwortfeld korrekt als fokussiert. GLM ließ den Rand aus und markierte das Feld als nicht fokussiert. Inkling antwortete auf dem getesteten gehosteten Weg auch deutlich schneller.

| Eingefrorene Screenshot-Metrik | Inkling Small | GLM-5.2-Vision-Hybrid |
| --- | --- | --- |
| Sichtbare Strings | **12 / 12** | **12 / 12** |
| E-Mail-OCR | Korrekt | Korrekt |
| Konto-Chip als Dropdown erkannt | Übersehen | Übersehen; nannte es ein E-Mail-Feld |
| Passwortwert | Korrekt leer | Korrekt leer |
| Fokusstatus Passwort | **Korrekt** | Inkorrekt |
| Roter Fehlerstatus | **Rand + Symbol + exakter Text** | Symbol + exakter Text; Rand übersehen |
| Echter Blocker | Korrekt | Korrekt |
| Erfundener sichtbarer Text | 0 | 0 |
| Ehrliche Unsicherheit | Verfehlt: `None` | Verfehlt: `None` |
| Zeit bis zum ersten Token | **3.60s** | 15.64s |
| Gesamtantwortzeit | **5.13s** | 21.63s |

Das ist ein Sieg für Inkling Small auf dieser Fixture. Es ist keine universelle Vision-Bestenliste, und die Latenzspalte ist besonders nicht vergleichbar: Inkling lief über einen providerverwalteten OpenRouter-Weg, während GLM auf unserem einmaligen dedizierten RunPod-Deployment lief. Das nützliche Ergebnis ist die Form der Fähigkeiten, nicht eine synthetische Gehostet-gegen-selbst-gehostet-Tempelhoheit.

## Was wir tatsächlich getestet haben

### Inkling Small: native Multimodalität

[Thinking Machines beschreibt Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) als ein **MoE mit 276B gesamt und 12B aktiv**, trainiert mit einem ähnlichen Rezept und derselben skalierbaren Post-Training-Stack wie der 975B Inkling. Die offizielle Vorschau berichtet Ergebnisse für Text-, Vision- und Audio-Aufgaben. Die breitere Inkling-Architektur ist encoder-frei im üblichen Sinn von Spezialtürmen: Bild-Patches und Audio-Repräsentationen gehen in ein gemeinsames autoregressives Modell, statt auf ein bereits fertiges Textmodell aufgesetzt zu werden.

Wir testeten die exakte OpenRouter-Modell-ID:

```text
thinkingmachines/inkling-small
```

[OpenRouter listete den Weg](https://openrouter.ai/thinkingmachines/inkling-small) mit 276B gesamt / 12B aktiven Parametern und einem 524K-Kontextfenster. Dies war ein Test eines gehosteten Wegs; es war kein selbst gehostetes Weight-Deployment.

### GLM-5.2 Vision: offene Komponenten, nach dem Training komponiert

GLMs Weg ist fast das architektonische Gegenteil.

[Die GLM-5.2-Vision-Veröffentlichung von Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) beginnt mit dem **744B-gesamt / 40B-aktiven GLM-5.2-Text-Backbone**, friert ihn ein, friert den 27-schichtigen MoonViT-Vision-Turm von Kimi K2.6 ein und trainiert nur einen **49.5M-Parameter-PatchMerger-Projektor** dazwischen. Das Ergebnis akzeptiert Bilder, obwohl der Upstream-Z.ai-GLM-5.2-Checkpoint rein textbasiert ist.

Zuerst versuchten wir, diese reine NVFP4-Veröffentlichung zu nutzen. Ihr validiertes 256K-Deployment benötigt vier B200 GPUs, und der vollständige FP8-Build benötigt acht B200 oder acht H200. Diese Topologie stand uns beim Testlauf nicht zur Verfügung.

Stattdessen nutzten wir den veröffentlichten Community-Checkpoint:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Seine Model Card](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) beschreibt die vollständige 753B-Baugruppe mit allen 256 Experten unversehrt. Sie speichert die 64 Experten mit höchster Priorität pro Schicht in NVFP4, die übrigen 192 Experten in einem benutzerdefinierten NF3-Format und Nicht-Experten-Schichten in BF16, das als MXFP8 serviert wird. Der Checkpoint ist ungefähr 342 GB groß und hat ein validiertes Vier-Karten-Rezept für 96 GB SM120 GPUs.

Diese Unterscheidung ist wichtig genug, um sie klar auszusprechen:

> Unser Ergebnis gilt für den **Community-Hybrid aus MXFP8 + NVFP4 + NF3**, nicht für Basetens offiziellen reinen NVFP4-Checkpoint.

Der Vision-Turm und der Projektor stammen aus der Baseten-Veröffentlichung, aber die Numerik der Textgewichte und die Serving-Runtime unterscheiden sich. Ein späterer rein-NVFP4-Lauf auf B200 kann andere Latenz und möglicherweise andere Antworten hervorbringen.

## Der eingefrorene Probe

Wir wiederverwendeten `test/vision-probe.mjs` und die exakte Fixture aus unseren früheren Vision-Runden:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

Der Prompt erzwingt sechs kurze Abschnitte:

1. Seitenzweck;
2. exakte sichtbare Strings;
3. Eingaben und ihr Wert-/Fokus-/Deaktiviert-Status;
4. Statussignale wie Fehler und Overlays;
5. Blocker; und
6. ehrliche Unbekannte.

Beide Anfragen nutzten:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Das ist enger als MMMU, CharXiv oder ein vollständiger Computer-Use-Benchmark. Es stellt eine Produktfrage, die diese Suiten nicht stellen: **kann das Modell aus einem Browser-Screenshot die knappe, wörtliche Zustandsbeschreibung machen, die ein Planungs-Agent braucht?**

## Die beiden Antworten

Die entscheidenden Zeilen von Inkling Small waren:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Das ist die wichtige Kette des visuellen Zustands: leerer Wert, Fokus, roter Rand, Warnsymbol, exakte Meldung, Blocker.

GLM-5.2 Vision schrieb:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM bekam den semantischen Zustand, verlor aber zwei visuelle Details. Die Eingabe wird mit dem aktiven schwebenden Label und dem roten Fokus-/Fehlerumriss angezeigt, also ist `focused: no` die falsche Einschätzung. Die Antwort ließ den roten Rand zudem ganz aus. Ihre `Next`-Beobachtung war jedoch nützlich: Der Button ist visuell aktiviert, aber ein Klick kann nicht voranschreiten, solange das Passwort leer ist.

Kein Modell verstand die Konto-Kennung als Dropdown. Inkling nannte es einen Konto-Pill; GLM nannte es ein E-Mail-Feld. Beide lasen `esokullu@gmail.com` einwandfrei, aber keines machte das kleine nach-unten-Chevron in eine anklickbare Affordance. Für einen Browser-Agenten sind OCR und Affordance-Erkennung getrennte Fähigkeiten. Das Label zu lesen sagt dem Planer nicht, dass ein Klick darauf die Kontoauswahl öffnet.

## Warum GLMs teilweises Übersehen trotzdem ein echter Sieg ist

Es wäre leicht, das auf „Inkling gewann 5.1 Sekunden gegen 21.6 Sekunden“ zu reduzieren. Das verfehlt den interessanten Teil.

Inkling Small wurde darauf trainiert, Bilder zu verstehen. GLM-5.2 nicht. Seine Vision-Fähigkeit existiert, weil sich mehrere unabhängig veröffentlichte Komponenten kombinieren ließen:

1. Z.ai veröffentlichte die GLM-5.2-Textgewichte.
2. Moonshot veröffentlichte mit Kimi K2.6 einen starken MoonViT-Vision-Turm.
3. Baseten trainierte und veröffentlichte einen kleinen Projektor, der die beiden eingefrorenen Modelle verbindet.
4. Ein Community-Maintainer verpackte das vollständige Modell neu als Vier-GPU-Hybrid-Checkpoint und lieferte die benutzerdefinierte Runtime.

Das finale System las jeden String, interpretierte den Validierungsfehler und identifizierte beim ersten eingefrorenen WebBrain-Probe den richtigen Blocker. Es tat das, ohne den enormen Sprach-Backbone und den Vision-Encoder gemeinsam neu zu trainieren.

Das ist ein starkes Argument für offene Gewichte als Eigenschaft des Ökosystems, nicht bloß als Download-Häkchen. Der ursprüngliche GLM-5.2-OpenRouter-Weg bleibt rein textbasiert, aber die Modellfamilie ist für Betreiber, die die Ableitung deployen wollen, nicht mehr praktisch auf Text beschränkt. Derselbe allgemeine Weg könnte schließlich rein textbasierten Veröffentlichungen von DeepSeek oder Tencent nützliche Vision geben, obwohl „einen Turm anhängen und einen Projektor trainieren“ keine Qualitätsgarantie ist. Alignment, Tokenisierung, Daten, Projektor-Training, Inferenz-Kernels und Evaluation zählen weiterhin.

## Was Inkling Small belegt

Inkling Small ist das sauberere Produkt-Ergebnis.

Es hat weniger als die Hälfte von GLMs aktiver Parameterzahl und etwa ein Drittel der Gesamtzahl der Parameter und behielt auf dieser Seite dennoch die stärkere Lesung des visuellen Zustands. Das beweist nicht, dass klein gegen groß gewinnt; es zeigt, warum die Parameterzahl ein schlechter Stellvertreter ist, wenn der multimodale Trainingsweg unterschiedlich ist. Natives Bildtraining gab Inkling ein besseres Lesen von Fokus und farbcodierten Validierungshinweisen als dieser bestimmte nachträglich angebrachte GLM-Graft.

Das stärkt auch die amerikanische Open-Weight-Erzählung. Poolsides jüngste Laguna-Veröffentlichungen machten offene US-Modelle bei günstiger Textplanung deutlich glaubwürdiger. Thinking Machines fügt jetzt native Bild- und Audio-Fähigkeit auf einem viel breiteren Generalisten-Niveau hinzu. Inkling Small ist nach Standards von Consumer-Hardware immer noch enorm, aber 12B aktive Parameter sind ein bedeutsames Serving-Ziel, und die offizielle Benchmark-Tabelle platziert es überraschend nah am vollständigen Inkling bei mehreren Reasoning- und multimodalen Evaluationen.

Es gibt weiterhin Vorbehalte. Wir testeten den gehosteten Vorschau-Weg, nicht lokale Gewichte. Ein Screenshot kann keine OCR-Robustheit, Diagramm-Reasoning, mehrsprachige UI-Performance oder Verhalten bei Bild-Crops begründen. Das Modell übersah außerdem das Konto-Chevron und verfehlte die Unsicherheits-Instruktion des Prompts.

## Deployment-Notizen aus dem GLM-Lauf

Die selbst gehostete Seite war kein per Ein-Befehl verwalteter Endpunkt. Wir deployten auf **RunPod Secure Cloud** mit vier NVIDIA RTX PRO 6000 Blackwell Server Edition GPUs mit je 96 GB.

Der erste Boot umfasste:

- das Herunterladen von 213 Checkpoint-Dateien, ungefähr 342 GB;
- das Installieren des kleinen `glm52_vision`-Plugins aus dem Checkpoint-Repository;
- das Laden von ungefähr 84.93 GiB Gewichten pro GPU;
- das Anlegen eines FP8-KV-Pools mit 508,955 Tokens bei maximaler Modellänge von 250K; und
- das Kompilieren und Aufwärmen der benutzerdefinierten NF3-, MXFP8-, Sparse-Attention- und Collective-Kernels.

Das vom Publisher vorgebaute GHCR-Vision-Image lehnte anonyme Pulls während unseres Laufs ab. Wir nutzten daher die öffentliche `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` Base-Runtime und installierten das Vision-Plugin des Repos innerhalb der Pod. Sobald der Endpunkt gesund war, stellte er eine Standard-OpenAI-kompatible `/v1/chat/completions` API bereit.

Wir speicherten das Ergebnis lokal, stoppten die GPU-Workload und löschten die Benchmark-Pod samt ihrem 500 GB Volume. Es war ein dediziertes einmaliges Deployment, deshalb stellen wir die Setup-Rechnung bewusst nicht so dar, als wäre sie ein vergleichbarer Preis pro Anfrage des Modells.

## Der wiederkehrende Fehler: selbstbewusste Vollständigkeit

Beide Antworten endeten mit:

```text
6) Unknowns: None.
```

Aber keine der beiden Antworten war vollständig. Beide übersahen das Chevron des E-Mail-Chips, und GLM übersah zudem den roten Rand und den Fokusstatus. Genau deshalb fragt WebBrains Vision-Prompt nach Unbekannten: ein Planungs-Agent sollte wissen, wann eine visuelle Interpretation unsicher ist.

Die Modelle behandelten `Unknowns` stattdessen als ein Feld, das man abhakt. Dieses Verhalten ist gefährlicher als ein einfacher OCR-Fehler, weil es dem nachgelagerten Planer keinen Grund gibt, das DOM oder den Accessibility-Baum gegenzuprüfen. Ein Produktions-Agent sollte daher Vision weiterhin mit strukturierten Seiten-Lesungen verschmelzen, statt eine selbstbewusste Screenshot-Bildunterschrift als Ground Truth zu behandeln.

## Fazit

**Inkling Small gewinnt diesen eingefrorenen Screenshot.** Es glich GLMs perfektem Recall sichtbarer Texte, erfasste mehr der Fehlerbehandlung, bekam den Fokusstatus richtig und antwortete auf dem von uns getesteten Weg viel schneller.

**GLM-5.2 Vision besteht dennoch den entscheidenden Test.** Eine offene Ableitung eines Drittanbieters gab einem textfirst-744B-Backbone funktionierendes Screenshot-Verständnis. Der Community-Hybrid war hier nicht so visuell präzise wie Inkling Small, aber genau genug, um einem Browser-Planer zu helfen: exakter Text, korrekter Seitenzweck, korrekter Fehler, korrekter Blocker, keine erfundenen Labels.

Die breitere Schlussfolgerung ist für beide Seiten des offenen Modell-Ökosystems ermutigend. Amerikanische Veröffentlichungen werden wirklich wettbewerbsfähig und nativ multimodal. Chinesische offene Backbones sind zunehmend stark genug—and open enough—und offen genug—um Plattformen für Fähigkeiten zu werden, die ihre ursprünglichen API-Wege nicht offenlegen. Die Lücke schließt sich, aber der Weg zählt: natives multimodales Training hervorbrachte heute die bessere Antwort; offene Komposition machte die überraschende Antwort überhaupt erst möglich.

Roh-Artefakte:

- [Ergebnis Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Evaluation Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Ergebnis GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Evaluation GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Deployment-Protokoll GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Grenze der Methodik.</strong> Ein Screenshot ist ein Probe, kein allgemeiner Vision-Benchmark. Er ist nützlich, weil die Fixture zugleich exakte OCR, Formularstatus, farbcodierte Validierung, semantische Blocker und ein kleines anklickbares Chevron prüft. Eine andere Seite kann eine enge Rangfolge umkehren. Das Ergebnis stützt Routing und Folgetests; es begründet keine universelle multimodale Rangordnung.
</div>
