---
title: >
  Die Welt braucht Offline-Zugang. Deshalb haben wir den Apocalypse Mode gebaut.
slug: why-we-built-apocalypse-mode
sortOrder: -200
date: 2026-08-17
readTime: 6 min read
description: >
  Katastrophen, Kriege, Infrastrukturausfälle und das Unerwartete können das Internet nehmen. Der Apocalypse Mode von WebBrain hält lokale KI, Wikipedia und praktische Nachschlagewerke im Browser bereit.
excerpt: >
  Das Internet fühlt sich permanent an, bis es es nicht mehr ist. Der Apocalypse Mode bereitet einen eigenständigen lokalen Kern vor—WebGPU-Text- und Visionmodelle, Offline-Wikipedia und eine Emergency Box mit praktischen Dokumenten—bevor die Verbindung verschwindet.
titleTag: >
  Warum wir den Apocalypse Mode für Offline-Zugang gebaut haben - WebBrain-Blog
ogTitle: >
  Die Welt braucht Offline-Zugang. Deshalb haben wir den Apocalypse Mode gebaut.
ogDescription: >
  Bereiten Sie lokale KI, Offline-Wikipedia und praktische Nachschlagewerke vor, bevor Katastrophen, Kriege, Infrastrukturausfälle oder das Unerwartete das Netzwerk nehmen.
twitterTitle: >
  Warum WebBrain den Apocalypse Mode gebaut hat
twitterDescription: >
  Lokale WebGPU-Inferenz, Offline-Wikipedia und eine Emergency Box—heruntergeladen, bevor das Netzwerk zum Problem wird.
keywords:
  - Apocalypse Mode
  - offline access
  - offline AI
  - WebGPU
  - disaster preparedness
  - Wikipedia offline
  - local LLM
  - Emergency Box
  - WebBrain
tags:
  - Apocalypse Mode
  - offline AI
  - WebGPU
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Das Internet fühlt sich permanent an, bis es es nicht mehr ist.** Eine Katastrophe legt Strom und Glasfaser lahm. Ein Krieg isoliert eine Region. Eine Regierung blockiert den Zugang. Ein Sturm überflutet ein Rechenzentrum. Ein Kabel reißt, ein Anbieter fällt aus, oder eine gewöhnliche Familie verliert einfach die Verbindung, auf die sie sich verließ. Das Unerwartete macht keinen Termin—and nützliches Wissen sollte nicht mit dem Signal verschwinden.
---

## Das Netzwerk ist mächtig, nicht garantiert

Moderne Software setzt stillschweigend voraus, dass das Netzwerk immer antwortet. Unsere Dokumente leben in der Cloud. Unsere Suchfelder sind remote. Unsere KI-Assistenten schicken jede Frage an ein Rechenzentrum. Selbst einfaches Referenzmaterial ist oft in eine Anwendung gehüllt, die zur leeren Hülle wird, wenn ihre Server nicht erreichbar sind.

An den meisten Tagen ist dieses Design bequem. An den schlechtesten Tagen ist es ein Single Point of Failure.

Katastrophen und Kriege sind die schärfsten Beispiele, aber nicht die einzigen. Konnektivität kann auf Reisen, in ländlichen Gebieten, nach Infrastrukturschäden, unter Zensur oder deshalb verschwinden, weil ein Haushalt sich keine zuverlässige Verbindung leisten kann. Manchmal dauert der Ausfall Minuten. Manchmal viel länger. Woran es auch liegt: Zugang zu Grundwissen und Denkwerkzeugen sollte nicht völlig von einem aktiven Konto, einer gesunden Route und dem Computer eines anderen abhängen.

Deshalb haben wir den **Apocalypse Mode** geschaffen.

## Ein kleiner, eigenständiger Kern

Der Apocalypse Mode bereitet einen funktionierenden lokalen Kern in WebBrain vor, bevor du ihn brauchst:

- Ein **Textmodell mit 2.6 Milliarden Parametern** für lokale Gespräche und Reasoning.
- Ein kompaktes **Visionmodell**, das Screenshots auf dem Gerät verstehen kann.
- Ein durchsuchbares **Wikipedia-Archiv**, das vollständige Artikel ohne das Web öffnet.
- Eine **Emergency Box** für OpenStax-Lehrbücher, Referenzen zur Notfallgesundheit, Feldhandbücher und andere praktische PDFs.

Auf unterstützten Chromium-Systemen laufen die beiden Modelle über **WebGPU**. Der Browser nutzt die GPU, die bereits im Computer steckt; es gibt keinen separaten Inferenzserver zu installieren und kein entferntes Modell-Endpoint für den lokalen Lauf. Screenshots können auf dem Gerät bleiben. Wikipedia und heruntergeladene Dokumente werden aus browserverwaltetem Speicher gelesen.

Sobald diese Ressourcen heruntergeladen sind, ist der Kern im Browserprofil eigenständig. Lokale Inferenz, Archivsuche, Artikel lesen und installierte PDFs brauchen keine Internetverbindung.

Der Vorbereitungsschritt schon. Modelle, Archive und Bücher können nicht mehr ankommen, wenn der Weg zu ihnen weggefallen ist. Das ist der Sinn des Modus: bring die nützlichen Bytes auf Hardware, die dir gehört, solange das Netzwerk noch gewöhnlich ist.

## Warum WebGPU verändert, was ein Browser behalten kann

Offline-Wissen allein ist wertvoll, aber ein Haufen Dateien verlangt der Person unter Druck immer noch, genau zu wissen, wo sie suchen muss und wie sie findet, was sie findet.

Lokale Inferenz fügt eine weitere Ebene hinzu. Das Textmodell kann aus den bereits verfügbaren Informationen antworten und kompakte, zugeschriebene Passagen aus dem installierten Wikipedia-Archiv abrufen. Das Visionmodell kann einen Screenshot lokal prüfen. Zusammen bieten sie eine bescheidene, aber nützliche Reasoning-Oberfläche, ohne jede Frage in eine Netzwerkanfrage zu verwandeln.

Wir haben bewusst Modelle gewählt, die klein genug für Consumer-Hardware sind. Es sind keine Frontier-Rechenzentrumsysteme, und wir stellen sie nicht so dar. Ihre Aufgabe ist Resilienz: präsent, privat und nutzbar zu sein, wenn die Alternative gar kein Modell ist.

WebGPU ermöglicht es uns, diese Fähigkeit über den Browser auszuliefern. Es hält die Einrichtung zugänglich—WebBrain öffnen, den Modus aktivieren, die Downloads abschließen lassen—und nutzt dabei On-Device-Beschleunigung für die Inferenz. Kein Cloud-Token. Kein API-Guthaben. Keine Round Trip.

## Wissen sollte lesbar sein, nicht bloß gespeichert

„Heruntergeladen“ ist nicht dasselbe wie „bereit“. Ein Backup, das niemand geöffnet hat, ist eine Hoffnung, kein Plan.

Der Apocalypse Mode enthält einen Offline-Wikipedia-Reader, denn ein Archiv ist nur nützlich, wenn jemand darin suchen und einen Artikel öffnen kann. Die Basis-Einrichtung beginnt mit einer kleineren Simple-English-, nur-Text-Ausgabe. Wer mehr Platz hat, kann eine weitere Sprache, eine vollständigere Ausgabe oder ein Archiv mit Bildern hinzufügen. WebBrain prüft die aktuellen Archiv-Metadaten und verifiziert einen Ersatz, bevor die ältere funktionierende Kopie entfernt wird.

Die Emergency Box wendet dasselbe Prinzip auf Dokumente an. Sie organisiert ein kuratiertes Regal mit Bildungs-, Gesundheits- und Feldreferenzen; lädt PDFs in lokalen Speicher herunter und gibt ihnen einen Offline-Reader. Downloads können pausiert und fortgesetzt werden. Ressourcen können entfernt werden, wenn Speicher wichtiger ist.

Keine Sammlung kann jeden Notfall vorhersehen, und ein Dokument ersetzt keinen Arzt, keine ausgebildete Rettungskraft und keine lokale Behörde. Medizinische Leitlinien veralten ebenfalls. Die Emergency Box sagt das offen, denn Resilienz braucht ehrliche Grenzen, keine Fantasie.

## Offline heißt nicht unverwundbar

Der Apocalypse Mode entfernt nach der Einrichtung das Live-Netzwerk aus dem Kernpfad. Er kann nicht jede Abhängigkeit aus der physischen Welt entfernen.

Das Gerät braucht weiterhin Strom. Das Browserprofil und sein Speicher müssen überleben. Das Löschen von Erweiterungsdaten kann das Kit löschen. Hardware kann ausfallen. Live-Nachrichten, aktuelle Warnungen, gehostete Anbieter und Websites, die du nie heruntergeladen hast, brauchen weiterhin Konnektivität. Firefox stellt die Offline-Bibliothek und die Emergency Box bereit, bietet aber den WebGPU-Modell-Stack von Chromium nicht an.

Das sind Gründe zu üben, keine Gründe aufzugeben. Öffne den lokalen Chat mit getrenntem Netzwerk. Durchsuche Wikipedia. Lies eine installierte PDF. Prüfe das Kit erneut nach Browser-Migrationen und Speicherbereinigung. Bewahre externe Kopien der Quelldateien auf, wo Lizenzierung und Umstände es erlauben. Betrachte WebBrain als eine Ebene in einem größeren Vorsorgeplan, der Strom, Kommunikation, Vorräte und menschliche Expertise umfasst.

## Lade es herunter, solange du kannst

Software bittet dich normalerweise zum Download, weil ein Launch aufregend ist. Der Apocalypse Mode bittet aus einem ernsteren Grund: **Verfügbarkeit morgen hängt von der Vorbereitung heute ab**.

Installiere WebBrain. Öffne den Apocalypse Mode. Lass das Textmodell, das Visionmodell und das Wikipedia-Archiv den Status Ready erreichen. Wähle die Bücher und Feldreferenzen, die für deine Sprache, Region, Familie und Arbeit sinnvoll sind. Teste sie dann offline.

Die Welt braucht Zugang, der Katastrophen, Kriege, Infrastrukturausfälle, Zensur und das Unerwartete übersteht. Sie braucht Werkzeuge, die nützlich bleiben können, wenn ein Server nicht erreichbar ist. Das ist unsere erste praktische Antwort: lokale Inferenz über WebGPU, lokales Wissen in offenen Formaten und ein Browsererlebnis, das darauf ausgelegt ist, beides nah zu halten.

[Lies den vollständigen Setup-Guide für den Apocalypse Mode](/docs/apocalypse-mode/), dann [lade WebBrain herunter, solange du kannst](/#download).

Behalte WebBrain in deinem Browser. Halte es bereit.

Tags: #WebBrain #ApocalypseMode #OfflineAI #WebGPU #OfflineAccess #LocalAI #Wikipedia #Preparedness
