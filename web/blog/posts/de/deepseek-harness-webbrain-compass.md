---
title: >
  Dein Compass-Plan kann jetzt einen Coding-Agenten ausführen
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion kann ein Compass-Abo auf deinem Computer für Programme verfügbar machen — das Abo, das im Browser Fragen beantwortet, ist jetzt auch das Modell hinter DeepSeek Harness. Ein Abo, ein Browser-Agent und ein Coding-Agent.
excerpt: >
  Ein Compass-Abo bedeutete bisher einen Assistenten im Browser. Jetzt bedeutet es auch ein Modell für den Coding-Agenten auf deinem Rechner — gleicher Plan, gleiches Wochenkontingent, zwei Aufgaben.
titleTag: >
  Dein Compass-Plan kann jetzt einen Coding-Agenten ausführen - WebBrain-Blog
ogTitle: >
  Dein Compass-Plan kann jetzt einen Coding-Agenten ausführen
ogDescription: >
  Companion liefert Compass als OpenAI-kompatibles Modell auf 127.0.0.1 aus, sodass DeepSeek Harness mit dem Plan coden kann, für den du bereits zahlst. Die Browser-Integration funktioniert weiterhin — und muss fürs Denken nicht mehr bezahlen.
twitterTitle: >
  Compass-Plan, Coding-Agent inklusive
twitterDescription: >
  Dasselbe Wochenkontingent deckt jetzt deinen Browser-Assistenten und den Agenten auf deinem Rechner. Das ändert sich dadurch — und das nicht.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Ein Compass-Abo bedeutete bisher eines: ein Assistent in deinem Browser. Der neue Companion ändert das. Mit einem Bezahplan kann es Compass Programmen auf deinem Computer jetzt als ganz normales OpenAI-kompatibles Modell bereitstellen — der Plan, für den du zahlst, kann also auch das Modell hinter einem Coding-Agenten sein. Gleiches Kontingent, gleicher Plan, ein zweiter Job.
---

Das ist die Schlagzeile, und sie verdient es, klar ausgesprochen zu werden, denn sie verändert, wofür das Abo da ist. Compass war früher ans Browser-Tab gebunden: nützlich beim Surfen, den Rest des Tages untätig. Über Loopback ausgeliefert wird es zum Modell für alles, was du lokal ausführst — und das Naheliegendste, was man lokal ausführt, ist ein Coding-Agent.

## Was sich tatsächlich geändert hat

WebBrain Companion war schon immer eine Tray-App, die deine Abos auf eine lokale Adresse legt. Seit diesem Release kann es dasselbe für Compass selbst: öffne das Panel mit einem Bezahplan, aktiviere **WebBrain Compass für Apps auf diesem Computer bereitstellen**, und `compass` und `compass-max` erscheinen neben allem anderen unter `http://127.0.0.1:8327/v1`. Der Schalter ist standardmäßig aus, lauscht nur auf Loopback, Netzwerkzugriff muss aus bleiben, und der Dienst lehnt Gratis-Pläne für diesen Traffic ab — es ist also ein Bezahplan-Feature, keine Einstellung, die jeder einfach umschalten kann.

Jeder OpenAI-kompatible Client auf dem Rechner kann ihn nutzen, nicht nur dieses Harness: OpenCode, Goose, Kilo Code, Aider und Pi verwenden dieselbe Basis-URL und denselben Modellnamen, und [der Leitfaden für Coding-Agenten](/docs/coding-agents/) enthält die exakten Einstellungen für jeden. DeepSeek Harness ist einer davon, und zwar in erster Linie ein Coding-Agent: er plant, bearbeitet Dateien, führt Befehle und Tests aus.

## Ein Plan, zwei Aufgaben

| Aufgabe | Wer erledigt sie | Was verbraucht sie |
| --- | --- | --- |
| Fragen zur aktuellen Seite beantworten, Formulare lesen und ausfüllen | WebBrain-Erweiterung, Compass | Dein Wochenkontingent |
| Code schreiben und ändern, die Test-Suite ausführen, das Repo lesen | DeepSeek Harness, gleicher Plan | Dasselbe Wochenkontingent |

Früher bedeutete ein Coding-Agent eine zweite Rechnung: ein API-Key, ein separates Abo oder ein lokales Modell, das du selbst dimensionieren und installieren musstest. Jetzt deckt der Plan, der schon deinen Browser abdeckt, auch die tägliche Coding-Arbeit — und der Browser-Assistent arbeitet weiter, während du codest. Wer beim Bezahplan zögert, für den ist das das Argument: dasselbe Geld kauft zwei Oberflächen statt einer.

DeepSeek Harness passt gut dazu, weil es klein und ehrlich darüber ist, was es ist. Alles darin ist ein Plugin, auch der Modell-Adapter, daher ist das Zeigen auf einen lokalen OpenAI-kompatiblen Endpoint eine Einstellung, kein Fork. Und das Session-Log macht jeden Tool-Aufruf nachvollziehbar — wichtig, wenn das Modell auf einem verbrauchsbasierten Plan läuft.

## Ehrlich über die Coding-Hälfte

Zwei Dinge stimmen gleichzeitig. Es ist wirklich nützlich für einen Arbeitstag voller kleiner Änderungen: Skripte, ein Bugfix mit Test, ein unbekanntes Repository lesen, zwei Dateien verdrahten, ein Refactoring, das du in einem Absatz beschreiben kannst. Es ist kein Frontier-Coding-Modell, und eine große dateiübergreifende Änderung stemmt es nicht so wie ein spezielles Coding-Abo. Wenn die meiste Arbeit wie die zweite Art aussieht, richte das Harness auf ein stärkeres Modell und nutze Compass für das, worin Compass gut ist.

Das Kontingent ist auch geteilt, nicht verdoppelt. Das Bezah-Compass wird pro Woche nach Verbrauch abgerechnet, und ein Coding-Agent schickt seinen Kontext bei jedem Turn erneut — eine lange Session verbraucht denselben Topf, aus dem auch dein Browsen kommt. Behalte den Zähler im Panel im Blick; die 402 der Erweiterung sagt dir, dass die Woche erledigt ist, kein lokaler Schätzwert.

Fair Use gilt weiterhin und richtet sich gegen ungewöhnlich hohes automatisiertes Nutzungsvolumen. Eine Person, die den ganzen Tag mit einem Agenten arbeitet, ist nicht gemeint; eine Flotte davon schon.

## Die Browser-Hälfte ist immer noch der schönere Trick

Compass als Modell bereitzustellen ist das Neue. Die ältere Integration bleibt die, die Leute unterschätzen: ein kleines Plugin, `@webbrain/dsh-local`, registriert den MCP-Server von WebBrain als lokales stdio-Toolset, sodass dasselbe Harness den Browser steuern kann, in dem du bereits angemeldet bist.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Koppele es einmal in **Einstellungen → Bridge → DeepSeek Harness** mit dem Schlüssel, den `npx -y @webbrain/mcp-server@0.1.2 pairing-key` ausgibt, und bitte dann das Harness, `mcp__webbrain__webbrain_connection` aufzurufen. Sechs Tools erscheinen; keines davon ist ein roher Klick, denn die Berechtigungssperre und die Stopp-Taste der Erweiterung bleiben im Kreislauf. WebBrain erledigt die Seitenarbeit mit Compass, das Harness liest das Ergebnis, und die beiden Hälften zahlen nicht zweimal für dieselbe Seite.

## Fünf Gewohnheiten, die das Kontingent strecken

1. **Einmal extrahieren, im Harness denken.** Fordere `webbrain_extract` mit einem Schema an, vergleiche und fasse dann im Harness zusammen. Für jede Rückfrage erneut einen Browser-Durchlauf zu starten ist die teure Gewohnheit.
2. **Nenne das Tab.** Gib `tab_id` weiter, damit ein Lauf nicht sucht, rät und die falsche Seite erneut liest.
3. **Bei langen Jobs nicht blockieren.** Starte mit `wait: false`, arbeite weiter und poll `webbrain_status`.
4. **Früh stoppen.** `webbrain_abort` ist billiger als fünf weitere ratlose Klicks.
5. **Beantworte die Frage selbst.** Gibt ein Lauf `needs_user_input` zurück, leite sie weiter und antworte mit `webbrain_respond`; das günstigste Token ist ein menschlicher Satz.

## Was noch rau ist

DeepSeek Harness ist eine Developer-Vorschau und sagt das in Großbuchstaben: Releases brechen die Kompatibilität, und das eigene Sicherheitsdokument ist offen darüber, dass es nicht auditiert wurde. Nach einem Upgrade bricht die Verdrahtung, nicht das Modell — pinne das Plugin, lass die Genehmigungsrichtlinie auf `ask` und prüfe `webbrain_connection` erneut, bevor du einem geplanten Job vertraust.

Die Erweiterung hält außerdem genau einen ausgehenden Bridge-Socket offen: WebBrain Cloud auf `17373`, MCP auf `17374`, die LM-Studio-Erweiterung auf `17375`. Richte sie auf das Harness, und die anderen beiden schweigen, bis du zurückwechselst. Und ein Compass-Abo ist an eine Geräte-ID gebunden — installierst du die Erweiterung neu oder wechselst den Rechner, hängst du ein Bezahplan wieder an.

## Teste es in zehn Minuten

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Bitte das Harness dann um etwas, wofür beide Hälften nötig sind: „Lies die offenen Issues in meinem Repo, reproduziere das über den Export-Button und schreibe einen fehlgeschlagenen Test.“ Das Harness plant und codet mit Compass, WebBrain liest die Seite mit demselben Plan, und keine der beiden Hälften zahlt dafür eine zweite Rechnung.

Die komplette Einrichtung, die Modell-Optionen, die Guardrails und eine Fehlerbehebungs-Tabelle stehen im Leitfaden: [DeepSeek Harness mit WebBrain](/docs/deepseek-harness/).

Tags: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
