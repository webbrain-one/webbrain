---
title: >
  Comparaison du routage d'outils Compact : 10 modèles, de 2B à 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Tableau de benchmark WebBrain Compact actualisé comparant Compass Tiny à Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige et au modèle de base LFM2.5.
excerpt: >
  Six nouvelles exécutions locales élargissent la comparaison Compact. Qwen3.8-27B domine la précision stricte en action exacte, tandis qu'une métrique plus laxiste incluant le nom seul produit un classement différent.
titleTag: >
  Comparaison du routage d'outils Compact : 10 modèles, de 2B à 35B - Blog WebBrain
ogTitle: >
  Routage d'outils Compact : 10 modèles comparés
ogDescription: >
  Les derniers résultats de routage WebBrain Compact pour Compass Tiny, Gemma 4, Qwen, Nanbeige et LFM2.5.
twitterTitle: >
  Routage d'outils Compact : le tableau WebBrain actualisé
twitterDescription: >
  Dix modèles de 2B à 35B, mesurés sur la même suite d'outils navigateur Compact.
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Nous avons ajouté six modèles locaux au benchmark de routage WebBrain Compact.** Le tableau actualisé couvre désormais 10 modèles de 2B à 35B. Qwen3.8-27B domine la précision stricte en action exacte et la couverture des appels structurés au premier tour. Une mesure distincte, plus laxiste, de la famille d'outils produit un classement différent, mais ne doit pas être lue comme une réussite de scénario de bout en bout.
------

## Résultats actualisés

La suite contient 100 invites de premier tour et 100 scénarios avec état. Onze scénarios sont volontairement hors du mode Compact, laissant 89 scénarios notés. **Action exacte stricte** exige que le nom de l'outil de référence et ses arguments correspondent. **Correspondance laxiste de famille d'outils** crédite aussi les correspondances de nom seul et la prose de terminal associée à la famille d'outils attendue ; c'est une mesure diagnostique, pas un score de réussite de tâche.

| Modèle | Paramètres | Appels structurés du premier tour | **Action exacte stricte (/89)** | Correspondance laxiste de famille d'outils (/89) | Taux de correspondance laxiste |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B annoncés | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## Ce qui ressort

- Qwen3.8-27B obtient le meilleur résultat en action exacte stricte et le taux d'appels structurés au premier tour le plus élevé.
- Gemma 4 E2B ne domine que la mesure laxiste : sur ses 45 résultats crédités, 8 sont exacts, tandis que 37 sont des crédits de nom seul ou de prose équivalente. Qwen3.8 enregistre 17 résultats exacts et 22 correspondances laxistes supplémentaires.
- La taille du modèle seule ne fait pas l'histoire, mais le classement laxiste non plus. Les colonnes stricte et laxiste mesurent des comportements différents et doivent être lues ensemble.

## Notes

Les six nouvelles lignes — Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B et Qwen3.5-2B — ont été exécutées localement en modèles 4 bits via LM Studio. La concurrence variait de un à quatre, il s'agit donc d'un tableau de qualité, pas d'une comparaison de vitesse. La ligne E4B affichée correspond à sa deuxième exécution en concurrency-2 ; la première a produit 13 correspondances exactes et 42 laxistes, ce qui illustre une variance modeste d'une exécution à l'autre.

Le runner enregistre la réponse suivante du modèle sans exécuter l'action du navigateur. Ce sont des résultats de routage, pas des taux d'achèvement de tâche de bout en bout. L'action de référence rédigée par Sonnet est une cible de régression plutôt qu'un oracle : un modèle prudent peut raisonnablement inspecter avant d'agir. Dans la comparaison appariée E2B/Qwen3.8, les 19 scénarios crédités uniquement à E2B étaient des résultats laxistes `ideal_name`, et non des correspondances exactes d'action et d'arguments.

Étiquettes : #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
