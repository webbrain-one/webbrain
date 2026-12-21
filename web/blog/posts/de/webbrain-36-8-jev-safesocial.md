---
title: >
  Jev und SafeSocial kommen in WebBrain 36.8.0 an
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  WebBrain 36.8.0 ergänzt Jev für optionale schnelle Browserentscheidungen und SafeSocial, unseren hauseigenen lokalen Instagram-Bildklassifizierer mit 13.6 MB. Unsere Ergebnisse sind bewusst gemischt: Jev machte unsere Workloads nicht schneller, während das deutlich kleinere SafeSocial-Modell für seine schmale Aufgabe gut funktioniert.
excerpt: >
  WebBrain 36.8.0 bringt zwei sehr unterschiedliche Funktionen mit kleinen Modellen. Jev ist ein Browser-Sidecar aus Klassifizierer plus LLM, der in unseren Tests keine bedeutsame Beschleunigung brachte. SafeSocial ist unser hauseigener, öffentlicher lokaler Klassifizierer mit 13.6 MB, der beim Instagram-Filtern von Moment zu Moment überraschend gut performt.
titleTag: >
  Jev und SafeSocial in WebBrain 36.8.0 - WebBrain-Blog
ogTitle: >
  Jev und SafeSocial kommen in WebBrain 36.8.0 an
ogDescription: >
  Zwei Erweiterungen mit kleinen Modellen, zwei sehr unterschiedliche Ergebnisse: Jev beschleunigte unsere Browser-Agent-Workloads nicht, während SafeSocial einen kompakten lokalen Instagram-Filter praktikabel macht.
twitterTitle: >
  Jev und SafeSocial in WebBrain 36.8.0
twitterDescription: >
  Jev ist ein Sidecar aus Klassifizierer plus LLM. SafeSocial ist ein lokaler Instagram-Bildklassifizierer mit 13.6 MB. Wir haben beide ausgeliefert, und die Leistungsgeschichte ist nicht dieselbe.
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  WebBrain 36.8.0 liefert zwei optionale Funktionen, die beide ein kleines Modell nutzen, um ein größeres System fokussiert zu halten: **Jev** hilft bei der Wahl eines Browser-Operations, während **SafeSocial** Instagram-Bilder auf deinem Gerät klassifiziert. Sie klingen wie Varianten derselben Idee. In der Praxis lehrten sie uns eine nützliche Lektion: ein kleines Modell kann hervorragend sein, wenn die Frage eng ist – aber eins in eine allgemeine Browser-Schleife zu bauen, macht die Schleife nicht automatisch schneller.
---

## Zwei kleine Modelle, zwei sehr unterschiedliche Aufgaben

Die Schlagzeile zu 36.8.0 ist leicht zusammengefasst: **Jev und SafeSocial sind jetzt in WebBrain verfügbar.** Interessanter ist, dass sie fast gegensätzliche Probleme lösen.

Jev sitzt neben dem Haupt-Browser-Agenten. Es betrachtet eine begrenzte, strukturierte Ansicht der Seite und kann die nächste unterstützte Operation klassifizieren: click, fill, select, check, scroll, wait oder eine mögliche Abschlussaktion. Das größere Modell bleibt für Reasoning, visuelle Eingaben, nicht unterstützte Steuerelemente, Textgenerierung und Verifikation verfügbar. Mit anderen Worten: Jev ist kein Ersatzgehirn. Es ist eine schnelle Entscheidungsschicht darum herum.

SafeSocial ist viel enger gefasst. Es betrachtet ein Instagram-Bild oder ein Video-Poster und beantwortet eine kleine Menge von Klassifizierungsfragen: Sieht das nach Romantik und Eifersucht aus, nach Luxus und Status, nach Reisen und Lifestyle, nach sozialer FOMO oder nach einer anderen gewählten Social-Comparison-Kategorie? Überschreitet der Score den konfigurierten Schwellenwert, kann WebBrain das Bild weichzeichnen, ausblenden, abdunkeln oder warnen, bevor du entscheidest, ob du es zeigst.

Dieser Unterschied zählt. Ein Klassifizierer muss die gesamte Aufgabe nicht verstehen, wenn die Entscheidungsgrenze klar ist. Ein Browser-Agent tut das normalerweise.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev neben einem viel größeren Transformer-Klassifizierer in einem humorvollen Vergleichs-Meme" loading="lazy">
  <figcaption>Manchmal ist der kleine Klassifizierer genau das richtige Werkzeug. Manchmal bleibt die Seite trotzdem ein Browser-Agent-Problem.</figcaption>
</figure>

## Jev: ein Klassifizierer plus ein LLM

Am einfachsten denkt man über unsere Jev-Integration als **Klassifizierer + LLM**.

Der Browser-Zustand wird in ein kompaktes Inventar der beobachteten Steuerelemente umgewandelt. Jev klassifiziert die nächste Operation und bei Bedarf das Ziel-Steuerelement aus diesem Inventar. Wenn die gewählte Operation das Ausfüllen eines Feldes ist, bereitet ein Sprachmodell den Textwert weiterhin vor. Verlangt die Seite visuelles Verständnis, ein iframe, ein canvas, einen Datei-Upload, ein beliebiges Tastatur-Widget oder eine Aktion außerhalb der unterstützten Menge, fällt WebBrain auf das Hauptmodell zurück. Ein ausgewähltes Ziel wird außerdem an den beobachteten Dokumentzustand gebunden und vor der Ausführung erneut geprüft.

Diese Anordnung hat einen Grund, attraktiv zu sein: Die meisten Browser-Schritte sind kein offenes Schreiben. Auf einer stabilen Seite ist „klicke auf diesen sichtbaren Button“ eine viel kleinere Frage als „reasonere über das gesamte Browser-Transkript, das Tool-Schema und den Screenshot und emit dann einen gültigen Tool-Call“. Ein Spezialist kann diese kleine Frage mit einem kleineren Ausgaberaum beantworten.

Aber der Sidecar muss für seine eigene Daseinsberechtigung zahlen. WebBrain muss weiterhin die Seite beobachten, den begrenzten Zustand aufbauen, die Jev-Anfrage stellen, das Ergebnis validieren und entscheiden, ob das Hauptmodell gebraucht wird. In einem Workflow, der häufig die Seite wechselt, Screenshots anfordert, Verifikation braucht oder auf das Hauptmodell zurückfällt, können diese zusätzlichen Schritte dominieren.

## Das ehrliche Leistungsergebnis

Hier unterscheidet sich unsere Erfahrung von der Begeisterung über Jev-Integrationen in der Community.

Das [Browser Use Jev Ultrafast project](https://github.com/browser-use/jev-ultrafast) berichtet von einer um 25% niedrigeren medianen Task-Zeit in einem kleinen matched Google-Flights-Vergleich: von 9.450 Sekunden auf 7.092 Sekunden. Es berichtet zudem über eine starke Reduktion der Browser-Protocol-Calls, von einem Median von 1,092 auf 101. Die [performance notes](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) sind ungewöhnlich klar über die Grenzen: sechs alternierende Runs, eine Aufgabe, ein Chrome-Profil, drei Paare, und keine Behauptung, dass dies ein breiter Agent-Benchmark ist. Die [community discussion auf X](https://x.com/Layton_Gott/status/2101031818413650111) erfasst dasselbe Grundversprechen: Jev kann Browser-Agenten drastisch schneller machen, wenn die Schleife um indizierte Aktionen und ein kleines Helfermodell herum geformt ist.

Diesen Leistungsgewinn haben wir mit Jev in WebBrain nicht erzielt.

Das ist keine Behauptung, dass Jev langsam ist, oder dass das Ergebnis von Browser Use falsch wäre. Es ist ein Bericht über unsere Workload und unsere Architektur. In WebBrain muss das Hauptmodell oft mehr übernehmen als eine saubere Aktionsauswahl: Screenshots, Seiteninterpretation, Werte, die von der Aufgabe abhängen, Safety-Gates, Wiederherstellung veralteter Seiten, Nachweis des Abschlusses und Seiten, die nicht in den schmalen Pfad strukturierter Steuerelemente passen. Jev ist nützlich, wenn es selbstbewusst einen kleinen, unterstützten Schritt übernehmen kann. Weniger nützlich ist es, wenn das System das Beobachten bereits bezahlt hat und unmittelbar danach trotzdem das Hauptmodell braucht.

Die aktuelle Empfehlung für 36.8.0 ist deshalb bescheiden: Aktiviere Jev, wenn du mit einem schnellen Action-Sidecar experimentieren willst und eine TypeSafe-Konfiguration verfügbar hast, aber schalte es nicht mit der Erwartung eines garantierten Geschwindigkeitsfaktors ein. Miss deine eigenen Aufgaben. Das Ergebnis kann sich ändern, wenn Zustandsrepräsentation, Fallback-Policy und Aktionsabdeckung besser werden.

## SafeSocial: das kleine Modell, das zur Frage passt

SafeSocial hat eine deutlich freundlichere Leistungsgeschichte, weil seine Aufgabe bewusst klein ist.

  Es ist ein **optionaler lokaler Multilabel-Bildklassifizierer**, kein Chat-Provider. SafeSocial ist unser hauseigenes Modell: Wir bauten den Trigger-Klassifizierer für den Social-Comparison-Anwendungsfall von WebBrain und veröffentlichten ihn dann auf [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0), damit andere Projekte ihn ebenfalls nutzen können. Beim Aktivieren wird einmalig ein EfficientNet-Lite0-Modell mit 13.6 MB von Hugging Face heruntergeladen und im Browser behalten. Die Bildklassifizierung läuft auf dem Gerät. Sie ist standardmäßig aus und arbeitet ausschließlich mit Instagram-Bildern und Video-Coverbildern.

  Das ist eine wichtige Unterscheidung zu einem privaten Feature-Checkpoint. Die Browser-Integration ist unsere, aber das Modell ist als eigenständiges Artefakt verfügbar. Wenn du einen Feed-Filter, eine Browser-Erweiterung, ein Batch-Analyse-Werkzeug oder ein anderes Local-first-Experiment baust, musst du die WebBrain-UI nicht nachbauen, um den Klassifizierer auszuprobieren. Starte mit dem [öffentlichen SafeSocial-Modell](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) und triff deine eigenen Entscheidungen über Labels, Schwellenwerte und Darstellung.

Die aktuellen Kategorien sind um Auslöser sozialer Vergleiche herum designed:

- Romantik und Eifersucht
- Soziale FOMO
- Luxus und Status
- Reisen und Lifestyle
- Körper- und Schönheitsvergleich
- Leistung und Erfolg
- Popularität
- Exklusivität und Zugang

Du wählst, welche Kategorien dir wichtig sind, passt den Score-Schwellenwert an und legst fest, was bei einem Treffer passiert. Ein gefiltertes Bild kann immer gezeigt werden. Der Klassifizierer ist keine Sicherheitsgarantie; seine Scores sind Modellschätzungen, und die Funktion ist bewusst experimentell.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="WebBrain SafeSocial-Einstellungen mit dem optionalen lokalen Instagram-Bildklassifizierer, Kategorien und Score-Schwellenwert" loading="lazy">
  <figcaption>SafeSocial ist opt-in, konfigurierbar und lokal nach dem einmaligen Modell-Download.</figcaption>
</figure>

Das Modell ist nur etwa 13.6 MB, aber der wichtige Teil ist nicht die Dateigröße an sich. Der wichtige Teil ist, dass das Modell eine Frage mit kleinem Antwortraum stellt – in dem Moment, in dem ein Bild deinen Feed betritt. Es muss keinen Absatz schreiben, keine Seite navigieren, kein mehrstufiges Ziel inferieren oder entscheiden, ob eine Aufgabe abgeschlossen ist. Es muss schnell ein hinreichend nützliches Label liefern.

Für diese Instagram-Entscheidungen von Moment zu Moment war der einfache Klassifizierer in unseren Händen überraschend wirksam. Das ist die Art Ergebnis, die wir von einer optionalen Funktion wollen: klein genug, um sie zu ignorieren, wenn du sie nicht brauchst, lokal genug, um die Klassifizierung auf deinem Gerät zu behalten, und fokussiert genug, dass wir erklären können, was sie tut.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Instagram-Feed mit einem von SafeSocial abgedunkelten Bild und einem Button Show image" loading="lazy">
  <figcaption>Wenn SafeSocial zu einer gewählten Kategorie passt, wird das Bild abgedunkelt und kann explizit gezeigt werden.</figcaption>
</figure>

## Warum der Kontrast nützlich ist

Jev und SafeSocial sind beide Beispiele für denselben breiten Engineering-Instinkt: Leite eine enge Entscheidung an ein kleineres Modell weiter, statt ein Allzweckmodell alles machen zu lassen.

Der Instinkt ist sound, aber die Ökonomie ist unterschiedlich.

Bei SafeSocial ersetzt der Klassifizierer eine Entscheidung, die sonst deine Aufmerksamkeit erfordern würde. Er läuft am Rand des Feeds, mit einer festen Menge Labels und einem lokalen Modell, das klein genug ist, um einmal heruntergeladen zu werden. Es ist nicht nötig, für jedes Bild ein allgemeines LLM zu wecken.

Bei Jev wird der Klassifizierer in eine größere Agent-Schleife eingesetzt. Er kann die Last des Hauptmodells senken, fügt aber auch eine Entscheidung auf Distanz, einen State-Extraktionspfad, Validierung und Fallbacks hinzu. Er gewinnt, wenn diese Kosten kleiner sind als die Reasoning-Arbeit, die er vermeidet. Er verliert – oder spielt schlicht unentschieden –, wenn der Workflow von visuellem Reasoning, Seitenwechseln oder Verifikation dominiert wird.

Das ist auch der Grund, warum „kleines Modell“ für sich genommen keine Leistungskategorie ist. Die richtigen Fragen sind:

1. Was ist die exakte Entscheidungsgrenze?
2. Wie oft kann das kleine Modell ohne Fallback antworten?
3. Kostet das Vorbereiten und Validieren seiner Eingaben weniger als die Arbeit, die es ersetzt?
4. Was passiert, wenn es unsicher ist?

SafeSocial hat heute auf alle vier Fragen eine klare Antwort. Jev ist für unsere breitere Browser-Agent-Workload weiterhin ein laufendes Experiment.

## Was du von 36.8.0 erwarten kannst

Beide Funktionen sind optional.

Nutze Jev, wenn du den Klassifizierer-plus-LLM-Browserpfad an deinen eigenen Aufgaben testen willst. Lass das Hauptmodell für die Teile verantwortlich, die Reasoning, visuelles Verständnis, nicht unterstützte Steuerelemente und unabhängige Abschlussprüfungen erfordern.

Nutze SafeSocial, wenn du einen konfigurativen Puffer gegen ausgewählte Instagram-Vergleichsthemen willst. Es startet deaktiviert, lädt sein kleines Modell erst, wenn du es vorbereitest, klassifiziert lokal und lässt dich alles zeigen, was es gefiltert hat.

Die größere Lehre dieses Releases ist angenehm unspektakulär: Wir haben beide Funktionen ausgeliefert, sie ehrlich gemessen und zwei unterschiedliche Antworten bekommen. Jev kann für WebBrain schneller werden, je schmaler der Pfad wird und je mehr der Browser-Schleife durch strukturierte Entscheidungen bedient werden kann. SafeSocial zeigt bereits, wie weit ein einfacher, fokussierter Klassifizierer kommt, wenn die Frage klein genug ist.

Das ist ein guter Ausgangspunkt.

Tags: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification
