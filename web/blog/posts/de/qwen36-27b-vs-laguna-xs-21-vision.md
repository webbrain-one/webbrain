---
title: >
  Qwen 3.6 27B vs. Laguna XS 2.1 Vision: Welches lokale LLM ist besser?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B und Laguna XS 2.1 beschreiten grundverschiedene Wege zu lokaler multimodaler KI. Wir vergleichen ihre Architekturen, die Ergebnisse unseres WebBrain-Planers, die Hardware-Abwägungen und Lagunas neues experimentelles Vision-Checkpoint.
excerpt: >
  Qwen bleibt das sicherere, sofort einsetzbare lokale multimodale Modell, doch Lagunas neue MoonViT-Vision-Brücke macht Poolside MoE mit 3 Mrd. aktiven Parametern zu einem ernsthaften Herausforderer – und bringt amerikanische und chinesische Open-Weight-Modelle deutlich näher an ein direktes Duell.
titleTag: >
  Qwen 3.6 27B vs. Laguna XS 2.1 Vision - WebBrain-Blog
ogTitle: >
  Qwen 3.6 27B vs. Laguna XS 2.1 Vision: Welches lokale Modell gewinnt?
ogDescription: >
  Native dichte Multimodalität versus ein MoE mit 3 Mrd. aktiven Parametern und neuer MoonViT-Vision-Brücke: Architektur, WebBrain-Benchmark-Daten und das Urteil zur lokalen Bereitstellung.
twitterTitle: >
  Qwen 3.6 27B vs. Laguna XS 2.1 Vision
twitterDescription: >
  Qwen ist heute noch das sicherere lokale VLM. Lagunas neue Vision-Brücke macht das amerikanische MoE mit 3 Mrd. aktiven Parametern zu einem ernsthaften Herausforderer.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Bisher war Qwen 3.6 27B die einfache Antwort.** Es ist dicht, nativ multimodal, für eine RTX 5090 realistisch quantisierbar und wurde in unserem lokalen Planer-Test bereits erfolgreich bereitgestellt. Laguna XS 2.1 war in unserem neueren Hosted-Vergleich schneller und günstiger, aber das Upstream-Modell war rein textbasiert. Das neue [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) verändert die Struktur dieser Entscheidung: Laguna ist nun ein echter lokaler multimodaler Herausforderer, auch wenn das Vision-Paket noch experimentell und keine einsatzfertige Serving-Veröffentlichung ist.
---

## Die kurze Antwort

Wer **heute** ein bewährtes lokales Modell für Text, Screenshots und Video sucht, wählt [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B). Es bietet native multimodale Integration, ausgereifte Anleitungen zur Bereitstellung und einen praktischen NVFP4-Pfad für eine 32GB RTX 5090.

Wer Wert auf Geschwindigkeit, agentische Effizienz und das Potenzial eines amerikanischen Open-Weight-Coding-Modells legt, das nun Sehfähigkeit erhalten kann, für den ist [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) plötzlich ein starker Kandidat. Seine MoE-Architektur ist ein großer Vorteil: Das Modell speichert 33 Mrd. Parameter, aktiviert pro Token aber nur 3 Mrd. und kann dadurch deutlich weniger Rechenleistung pro Token benötigen als das dichte Qwen. Unser Text-Benchmark mit identischen Payloads sah Laguna bereits bei exakter Aktions-Übereinstimmung mit den Peers, Median-Latenz und Hosted-Replay-Kosten vorn.

Dies ist jedoch kein neuer Vision-Benchmark. Unsere gemessene Laguna-Zeile war **nicht Vision**: Die getestete OpenRouter-Route akzeptierte nur Text, und die Suite sandte an kein Modell Bilder. Das neue Checkpoint verändert Lagunas Fähigkeitsumfang, nicht die historischen Ergebnisse. Ende-zu-Ende-Bildinferenz und NVFP4-Äquivalenz für das Vision-Paket stehen ebenfalls noch aus.

Unser Urteil lautet daher:

- **Bestes sofort einsetzbares lokales multimodales Modell:** Qwen 3.6 27B.
- **Beste Architektur für reines Speed-Potenzial:** Laguna XS 2.1 Vision.
- **Möglicher Sieger nach Serving- und Visual-Agent-Validierung:** völlig offen.

## Zwei sehr unterschiedliche Architekturen

Diese Modelle besetzen eine ähnliche Diskussion zur lokalen Bereitstellung, verbrauchen Rechenleistung aber nicht auf dieselbe Weise.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Sprach-Backbone | Dichter Transformer-Hybrid | Mixture-of-Experts-Transformer |
| Gesamt-/aktive Parameter | 27B / 27B | 33B / 3B pro Token |
| Sprachentiefe | 64 Schichten | 40 Schichten |
| Versteckte Größe | 5.120 | 2.048 |
| Sequenz-Mixing | Drei Gated-DeltaNet-Linear-Attention-Schichten pro voller Attention-Schicht | Drei Sliding-Window-Attention-Schichten mit 512 Token pro globaler Attention-Schicht |
| Experten-Layout | Keiner; jeder Sprachparameter gehört zum dichten Modell | 256 geroutete Experten plus ein gemeinsamer Experte; acht geroutete Experten pro Token ausgewählt |
| Nativer Kontext | 262.144 Token | 262.144 Token |
| Vision-Pfad | Integrierter 27-schichtiger Qwen-Vision-Encoder mit 1.152 Dimensionen | Eingefrorener 27-schichtiger MoonViT-Turm mit 1.152 Dimensionen aus Kimi K2.6 plus trainierter PatchMerger-Projektor |
| Vision-zu-Sprache-Brücke | Integriert in die veröffentlichte Qwen-Architektur für bedingte Generierung | 30.679.808 neu trainierte BF16-Parameter, die gemergte visuelle Merkmale mit 4.608 Dimensionen auf Lagunas Token-Raum mit 2.048 Dimensionen abbilden |
| Veröffentlichte Eingabefläche | Text, Bild und Video | Experimentelles Bild-Text-Paket; Serving-Integration und finale Bildvalidierung ausstehend |
| Lizenzstruktur | Apache 2.0 | OpenMDW-1.1-Backbone plus Kimi-K2.6-Modified-MIT-Bedingungen für den Vision-Turm |

Die [Qwen-Model-Card](https://huggingface.co/Qwen/Qwen3.6-27B) beschreibt ein dichtes Sprachmodell mit 27 Mrd. Parameter und 64 Schichten. Das wiederkehrende Muster sind drei Gated-DeltaNet-Schichten, gefolgt von einer vollen gated Attention-Schicht. Dieser Hybrid senkt die Kosten der Verarbeitung langer Sequenzen, ohne Token über verschiedene Feed-Forward-Experten zu routen. Jedes Token nutzt weiterhin den dichten Backbone mit 27 Mrd. Parameter.

Qwens Multimodalität ist Teil der veröffentlichten Modellarchitektur. Der 27-schichtige Vision-Encoder verwendet verborgene Zustände mit 1.152 Dimensionen, Patches mit 16 Pixeln, räumliches 2x2-Merging und eine Ausgabe mit 5.120 Dimensionen, die zum Sprach-Backbone passt. Bild- und Video-Token-IDs, Processor-Verhalten und Serving-Beispiele sind bereits im Checkpoint verdrahtet.

[Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) greift die Effizienz von der anderen Seite an. Es speichert 33 Mrd. Parameter insgesamt, aktiviert pro Token aber nur 3 Mrd. Dreißig seiner 40 Schichten verwenden ein 512-Token-Gleitfenster; zehn nutzen globale Attention. Die 256 gerouteten Experten geben dem Modell weit mehr gespeicherte Spezialisierung, als die aktive Rechenleistung vermuten lässt.

**Dieses MoE-Design ist ein Plus, besonders für Geschwindigkeit.** Qwen muss für jedes Token den dichten Backbone mit 27 Mrd. Parameter ausführen; Laguna routet jedes Token über eine kleine Teilmenge von Experten und aktiviert nur 3 Mrd. Parameter. Mit einer Serving-Engine, die effizientes MoE-Routing und passende Kernel besitzt, sollte Laguna pro generiertem Token erheblich weniger Sprachmodell-Rechenleistung benötigen und niedrigere Latenz oder höheren Durchsatz liefern. Unsere Hosted-Messung passt zu diesem Architekturvorteil: Laguna erreichte eine Median-Latenz von 1,15 Sekunden gegenüber Qwens 2,23 Sekunden, mit einem deutlich engeren p95.

Diese Latenzwerte stammten aus Cloud-Routen, nicht derselben physischen GPU. Nach unserer Einschätzung könnte der Unterschied auf einer einzelnen RTX 5090 noch größer werden, sobald Laguna eine optimierte lokale Runtime hat: Qwen muss pro generiertem Token ein dichtes Sprachmodell mit 27 Mrd. Parameter ausführen, während Lagunas Router rund 3 Mrd. aktiviert. Ein lokales Direktduell würde außerdem Scheduling, Batching, Netzwerk und Routing-Unterschiede der Cloud-Anbieter eliminieren. Das ist eine architektonische Erwartung, kein bereits gemessenes Ergebnis; das Laguna-Vision-Paket braucht weiterhin seinen Ende-zu-Ende-Serving-Pfad auf der 5090.

Das neue WebBrain-Vision-Checkpoint lässt diesen Laguna-Backbone eingefroren. Ebenso eingefroren ist ein 27-schichtiger MoonViT-Turm aus [Moonshot AIs Kimi K2.6](https://huggingface.co/moonshotai/Kimi-K2.6). Die einzige neu trainierte Komponente ist ein Projektor mit 30,68 Mio. Parametern: Layer-Normalisierung, ein 2x2-Patch-Merge und dann zwei lineare Transformationen mit GELU, die MoonViT-Merkmale in Laguna-Tokens umwandeln. Der Projektor wurde auf 100.000 Beispielen trainiert, mit bis zu 512 gemergten Bild-Tokens in Trainingssequenzen mit 2.048 Token.

Diese Unterscheidung ist wichtig. Qwen ist ein integriertes multimodales Release. Laguna Vision ist eine modulare Transplantation: ein effizienter amerikanischer Text-Backbone, ein chinesischer Vision-Turm und eine kompakte, von WebBrain trainierte Brücke zwischen beiden.

## Was der WebBrain-Benchmark tatsächlich sagt

Unser [Benchmark zur Frontier-Lücke zwischen amerikanischen und chinesischen offenen Modellen](/blog/american-chinese-open-model-frontier-gap-benchmark) sandte dieselben 100 WebBrain-First-Action-Fälle an dreizehn OpenRouter-Routen. Die Hauptwertung verglich die normalisierte Aktion jedes Modells mit allen zwölf Peers; kein einzelnes Referenzmodell fungierte als Richter.

Hier sind die direkt vergleichbaren Qwen- und Laguna-Zeilen:

| Metrik | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Exakte Aktions-Übereinstimmung mit Peers | **41,3%** | 38,1% |
| Tool-Namen-Übereinstimmung mit Peers | 73,5% | **74,3%** |
| Schema-gültige / ausgesandene Calls | **88 / 89** | 83 / 92 |
| Ideale Tool-Namen-Wahlen | 31 | **36** |
| Exakte ideale Aktionen | 5 | **17** |
| Median-Latenz | **1,15s** | 2,23s |
| p95-Latenz | **2,15s** | 19,36s |
| Beobachtete Replay-Kosten für 100 Calls | **$0,073** | $0,670 |
| Eingaben auf der getesteten Route | **Nur Text** | Text, Bild, Video |

Dies ist eine getrennte Entscheidung.

Laguna war schneller, günstiger, schema-zuverlässiger und drei Plätze höher in der Exakte-Aktion-Übereinstimmung: Platz sieben statt neun. Qwen wählte das ideale Tool des Benchmarks häufiger und produzierte mehr exakte ideale Aktionen. Qwen hatte außerdem neun schema-ungültige Calls, meist fehlerhafte Accessibility-Filter, während Laguna einen ungültigen `press_keys`-Argument hatte.

Die Tabelle unterschätzt Lagunas lokalen Geschwindigkeitsvorteil möglicherweise sogar. Sie vergleicht zwei unabhängig gehostete Cloud-Routen und kann Architektur daher nicht von Provider-Infrastruktur isolieren. Auf identischer RTX-5090-Hardware mit gleich ausgereiften NVFP4-Kerneln würden erwarten, dass Lagunas MoE mit 3 Mrd. aktiven Parametern gegenüber Qwens dichtem 27B-Modell beim Token-Generierungs-Tempo weiter davonzieht. Die nötige Einschränkung ist ebenso wichtig: Qwens lokaler Pfad funktioniert bereits, während diese Laguna-Messung noch nicht durchgeführt wurde.

Unser früherer eingefrorener Laguna-Test mit Sonnet-Referenz fiel negativer aus: 65% All-Case-Übereinstimmung mit Sonnet, sechs exakte Erstaktionen und drei fehlerhafte Tool-Namen. Dieses Urteil war für diese Route und dieses Harness fair, war aber nie ein Vision-Ergebnis. Das Upstream-Laguna-Modell war Text-zu-Text, der Endpoint bot keinen Bildeingang, und der First-Action-Test maß kein Screenshot-Verständnis. Auch der neuere Dreizehn-Modelle-Durchlauf blieb für Laguna textbasiert, doch sein Peer-Consensus-Ergebnis zeigte, dass das Modell wettbewerbsfähiger war, als das ursprüngliche Ein-Referenz-Setting nahelegte.

Die faire Lesart ist daher nicht „Laguna schlug Qwen“, sondern diese: **Lagunas Text-Backbone hatte bereits genug Planer-Qualität und Effizienz, um in der Diskussion zu stehen, während Qwen das ausgereiftere und präzisere multimodale Paket behielt.** Das Hinzufügen eines Vision-Pfads entfernt Lagunas größten strukturellen Nachteil.

## Warum das Vision-Checkpoint alles verändert

Ein Browser-Agent kann nicht allein von Text leben. Accessibility-Bäume und extrahierter Seitentext übergehen Canvases, Diagramme, visuelle Fehlerzustände, ausgewählte Steuerelemente, Layout-Beziehungen und Interfaces mit schwacher Semantik. Eine rein textbasierte Laguna-Route könnte ein effizienter Planer sein, aber nicht WebBrains einziges lokales Modell.

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) verändert diese Produktgleichung. Das Repository enthält nun:

- den exakt gepinnten Poolside Laguna XS 2.1 NVFP4-Backbone;
- einen eingefrorenen MoonViT-Vision-Turm mit 416,9 Mio. Parametern;
- den finalen PatchMerger-Projektor mit 30,68 Mio. Parametern, trainiert auf 100.000 Beispielen;
- Fingerprints und maschinenlesbare Provenienz für die gepackten Artefakte.

Architektonisch existiert die fehlende Brücke nun. Laguna ist nicht mehr allein deshalb von der Shortlist lokaler multimodaler Modelle disqualifiziert, weil das Upstream-Checkpoint nicht sehen kann.

Das bedeutet **nicht**, dass die Arbeit erledigt ist. Die Model-Card veröffentlicht bewusst noch keinen Serving-Befehl. Multimodale Konfiguration, Processor- und Serving-Integration, NVFP4-Äquivalenz, Laden auf einer einzelnen GPU und finale Bildinferenz-Validierung bleiben offen. Das angestrebte Serving-Rezept ist derzeit eine Blackwell-RTX-PRO-6000-96GB-Konfiguration, nicht der bereits demonstrierte 32GB-Qwen-Workstation-Pfad. Feingranulares OCR, kleine Steuerelemente, GUI-Grounding und Halluzinations-Kalibrierung benötigen ebenfalls breitere Evaluation.

„Verändert alles“ bedeutet daher: **Laguna ist von strukturell unvollständig zu technisch plausibel als vollständiges Browser-Modell gerückt.** Es bedeutet nicht, dass ein unvalidiertes Entwicklungs-Checkpoint bereits Qwen besiegt hat.

## Welches sollten Sie ausführen?

| Ihre Priorität | Bessere Wahl jetzt | Warum |
| --- | --- | --- |
| Ein privates multimodales Modell auf einer RTX 5090 | **Qwen 3.6 27B NVFP4** | Bewährter lokaler Serving-Pfad, native Bild-/Video-Unterstützung und eine Median-Latenz von 1,76s in unserem früheren lokalen Planer-Lauf |
| Höchstes erwartetes Token-Tempo auf derselben RTX 5090 | **Laguna XS 2.1 Vision, nach Optimierung** | Nur 3 Mrd. aktive Sprachparameter pro Token; dürfte den Cloud-Geschwindigkeitsvorsprung wahrscheinlich ausbauen, aber lokal noch nicht gemessen |
| Niedrigste aktive Rechenleistung für Text und Coding | **Laguna XS 2.1** | Nur 3 von 33 Mrd. Parametern pro Token aktiv; Upstream-Quantisierungen und ein dokumentierter 36GB-Mac-Pfad |
| Experimentelle lokale Browser-Vision auf größerer Blackwell-Hardware | **Laguna XS 2.1 Vision NVFP4** | Effizienter agentischer Backbone plus MoonViT-Sehfähigkeit, wenn Sie bei Fertigstellung und Validierung der Serving-Integration helfen können |
| Ausgereiftes visuelles und Video-Verständnis | **Qwen 3.6 27B** | Multimodalität ist nativ, dokumentiert und von Qwen über Bild-, räumliche, Dokumenten-, Visual-Agent- und Video-Aufgaben hinweg benchmarkt |
| Beste gemessene WebBrain-Hosted-Text-Effizienz | **Laguna XS 2.1** | Höhere Exakte-Aktion-Übereinstimmung, niedrigere Median- und p95-Latenz und niedrigere beobachtete Replay-Kosten im Lauf mit identischem Payload |
| Beste WebBrain-Ideal-Aktion-Präzision der beiden | **Qwen 3.6 27B** | 36 ideale Tool-Namen und 17 exakte Ideale gegenüber Lagunas 31 und 5 |

Die Hardware-Unterscheidung ist wichtig. Ein MoE mit 3 Mrd. aktiven Parametern bedeutet nicht, dass nur 3 Mrd. Parameter gespeichert werden müssen. Laguna trägt weiterhin einen Backbone mit 33 Mrd. Parameter, und Vision-Turm, Projektor, KV-Cache, Serving-Engine und Kontextlänge verbrauchen alles Speicher. Sobald das Paket im Speicher liegt, ist die geringe aktive Parameterzahl jedoch ein echter Rechen- und Geschwindigkeitsvorteil. Quantisierung und MoE-bewusstes Runtime-Design bestimmen, wie viel dieses theoretischen Vorteils auf einer bestimmten Maschine sichtbar wird.

## Amerikanische und chinesische Open Weights liegen fast gleichauf

Das geopolitische Bild hat sich schnell verändert. In unserem Dreizehn-Modelle-Benchmark hielten chinesische Open-Weight-Modelle weiterhin die ersten beiden Plätze und sechs der Top neun. Qwen blieb unsere beste Empfehlung für eine einzelne RTX 5090, weil es Eigentümerschaft, Multimodalität und praktische Bereitstellung besser kombinierte als alles andere im Set.

Laguna XS 2.1 hatte die amerikanische Seite der Lücke schon vor der Vision-Fähigkeit verkleinert: Ein Modell mit 33B/3B-aktiven Parametern landete auf Platz sieben, antwortete mit einer Median-Latenz von 1,15 Sekunden und kostete sieben Cent für das Replay. Diesem Backbone einen glaubwürdigen Pfad zu visuellem Verständnis zu geben, macht Poolside Modell zu einem echten Wettbewerber statt zu einem cleveren reinen Text-Spezialisten.

Amerikanische und chinesische Open-Weight-Modelle stehen nun in der Diskussion um lokale Agenten fast gleichauf: Qwen führt bei integrierter multimodaler Reife und Consumer-GPU-Bereitschaft; Laguna fordert mit Effizienz bei aktiver Rechenleistung, Latenz, Hosted-Kosten und agentischer Spezialisierung heraus. Wenn das Laguna-Vision-Paket die verbleibenden Serving- und visuellen Qualitäts-Hürden nimmt, entscheidet sich die Wahl anhand von Workload und Hardware statt an einer kategorialen Fähigkeitslücke.

Es gibt auch eine nützliche Komplikation: Laguna Vision selbst überschreitet die nationale Grenze. Poolside liefert den amerikanischen Sprach-Backbone, Moonshot den chinesischen MoonViT-Turm, und WebBrain liefert Projektor und Packaging. Open-Weight-Fortschritt wird gleichzeitig wettbewerbsfähig und kollaborativ.

## Fazit

**Qwen 3.6 27B ist für die meisten Menschen heute weiterhin die bessere Wahl.** Es ist das Modell der Wahl, wenn man ein getestetes, integriertes lokales VLM auf einer GPU der 32GB-Klasse will und keine Zeit hat, einen Serving-Stack fertigzustellen.

**Laguna XS 2.1 ist nun ein ernsthaft starker Herausforderer.** Seine MoE-Architektur ist nicht bloß ein Größen-Trick: Statt 27 nur 3 Mrd. Sprachparameter zu aktivieren, gibt ihm einen realen Pfad, Qwen bei Latenz und Durchsatz zu schlagen. Seine Planer-Zeile mit identischem Payload war bereits schneller und günstiger als Qwens, und der neue MoonViT-Projektor entfernt den größten Grund, warum wir es zuvor nicht als vollständiges Browser-Modell empfehlen konnten.

Der nächste entscheidende Test ist kein weiterer textbasierter First-Action-Replay. Es ist ein kontrollierter Ende-zu-Ende-Visual-Agent-Benchmark auf dem fertigen NVFP4-Paket: Screenshots, OCR, Diagramme, mächtige Editoren, räumliches Grounding, Tool-Call-Gültigkeit, Latenz und Speicher auf echter lokaler Hardware. Bis dahin gewinnt Qwen die Bereitstellungentscheidung – aber Laguna hat das Rennen real gemacht.

Tags: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain
