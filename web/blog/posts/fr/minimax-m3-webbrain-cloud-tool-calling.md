---
title: >
  MiniMax M3 et WebBrain Compass 1.0 rejoignent le benchmark gelé du planificateur WebBrain
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  Nous avons exécuté MiniMax M3 via OpenRouter et WebBrain Compass 1.0 via api.webbrain.one sur le benchmark gelé de WebBrain à 100 cas portant sur le premier outil de l'agent navigateur, puis mis à jour le tableau comparatif de Sonnet 4.6.
excerpt: >
  MiniMax M3 s'est établi à 75 % d'alignement sur le premier outil avec Sonnet, sous le résultat plus ancien de MiniMax M2.7. WebBrain Compass 1.0 a atteint 73 % d'alignement avec un coût d'exécution bien plus bas, mais une latence plus élevée sur ce chemin de test.
titleTag: >
  MiniMax M3 et WebBrain Compass 1.0 benchmark du planificateur WebBrain - Blog WebBrain
ogTitle: >
  MiniMax M3 et WebBrain Compass 1.0 dans le bench gelé du planificateur de WebBrain
ogDescription: >
  Deux nouvelles exécutions hébergées compatibles OpenAI rejoignent le benchmark du premier outil de WebBrain : MiniMax M3 via OpenRouter et WebBrain Compass 1.0 via api.webbrain.one.
twitterTitle: >
  Benchmark du planificateur MiniMax M3 et WebBrain Compass 1.0
twitterDescription: >
  MiniMax M3 : 75 % d'alignement avec Sonnet. WebBrain Compass 1.0 : 73 %. Même harnais WebBrain gelé à 41 outils.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  Nous avons ajouté deux exécutions hébergées compatibles OpenAI du planificateur au benchmark gelé du premier outil de WebBrain : **minimax/minimax-m3** via OpenRouter et **webbrain-cloud 1.0** via `https://api.webbrain.one/v1`. La surprise, c'est que MiniMax M3 ne bat pas le résultat plus ancien de MiniMax M2.7 dans ce harnais. WebBrain Compass arrive juste derrière M3 sur l'alignement avec Sonnet, coûte bien moins cher pour le rejeu, mais a été bien plus lent sur ce chemin d'endpoint.
---

## Ce que nous avons exécuté

Les deux exécutions utilisaient les mêmes 100 prompts mono-tour d'agent navigateur et la même référence gelée que nous employons pour des résultats de planificateur comparables :

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

L'ancre de compatibilité est le prompt WebBrain gelé de Sonnet 4.6 du 23 mai 2026 et le schéma à 41 outils, avec le hash système `5c4fac1387025050`. Ces endpoints hébergés prennent tous deux en charge les outils structurés natifs d'OpenAI, aussi les exécutions publiées ont utilisé l'ancien jeu d'outils gelé comme `tools` natives, et non le repli par appel texte employé pour les expériences de compatibilité des gabarits de chat locaux.

Fichiers de résultats :

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Résultats phares

| Métrique | MiniMax M3 via OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Cas terminés | 100/100 | 100/100 |
| Erreurs de transport | 0 | 0 |
| Appels d'outils analysés | 85/100 | 90/100 |
| Correspondance exacte stricte du premier appel | 17/100 | 16/100 |
| Correspondance du nom d'outil vs idéal | 32/100 | 35/100 |
| Correspondance Sonnet, tous cas | 75.0% | 73.0% |
| Correspondance Sonnet, quand Sonnet a utilisé un outil | 73.9% | 72.8% |
| Latence médiane | 3.1s | 8.8s |
| Latence p95 | 8.2s | 47.1s |
| Temps total mesuré | 214s en concurrence 2 | 1,388s en concurrence 1 |
| Coût d'exécution rapporté | $1.06 | $0.12 |

Lecture claire : MiniMax M3 est un bon planificateur hébergé, mais ce n'est pas une amélioration par rapport à notre résultat sauvegardé de MiniMax M2.7 pour ce benchmark précis du premier outil. WebBrain Compass 1.0 est légèrement plus faible sur l'alignement avec Sonnet, mais moins cher dans les champs d'usage rapportés et il a produit plus d'appels d'outils analysés.

La latence mérite une réserve. MiniMax M3 a tourné en concurrence 2, comme l'ancienne exécution de style OpenRouter. WebBrain Compass a dû tourner en concurrence 1 ; une tentative en concurrence 2 a produit des échecs de transport depuis cet environnement. Comparez donc directement la latence médiane par cas, mais traitez le temps mesuré comme propre au chemin de l'endpoint.

## MiniMax M3 contre MiniMax M2.7

C'est la comparaison qui m'importait le plus.

| Modèle | Appels analysés | Exact | Nom | Sonnet tous | Sonnet outillé | Médiane | Coût |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 n'a pas régressé de façon catastrophique. Il suit toujours Sonnet mieux que la plupart des exécutions locales. Mais le résultat plus ancien de M2.7 reste plus fort sur chaque métrique de qualité que nous publions ici : plus d'appels d'outils analysés, plus de premières actions exactes, une meilleure concordance des noms d'outils et un meilleur alignement avec Sonnet. M3 a aussi rapporté un coût bien plus élevé pour ce rejeu.

Cela ne veut pas dire que M3 est le modèle le plus faible en général. C'est un harnais étroit de routage du premier outil pour agent navigateur, figé sur un ancien schéma WebBrain. Cela veut dire seulement qu'il ne faut pas remplacer M2.7 par M3 en silence dans le tableau des planificateurs sous prétexte que le nom du modèle est plus récent.

## WebBrain Compass 1.0

WebBrain Compass 1.0 est arrivé juste sous MiniMax M3 sur l'alignement avec Sonnet :

| Modèle | Appels analysés | Exact | Nom | Sonnet tous | Sonnet outillé | Médiane | Coût |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

Le profil est différent. WebBrain Compass a produit plus d'appels d'outils et un score de nom d'outil idéal légèrement meilleur que M3, mais il s'est aligné moins souvent avec les choix de premier outil de Sonnet et a affiché une latence bien plus élevée sur cette exécution. Il a aussi rapporté un coût bien plus bas pour le rejeu des 100 cas.

Pour un usage produit, c'est un profil cloud par défaut raisonnable : bon marché, compatible OpenAI, capable d'outils natifs, et assez proche du haut du niveau des planificateurs hébergés pour être utile. Au classement du benchmark, il se place sous MiniMax M3 et au-dessus de la ligne Qwen 3.5 4B sur le score Sonnet tous cas.

## Comparaison Sonnet 4.6 mise à jour

Ce tableau utilise l'exécution sauvegardée de Claude Sonnet 4.6 comme référence du premier outil. « Correspondance totale » compte les 100 prompts. « Correspondance quand Sonnet a utilisé un outil » ne compte que les 92 prompts où Sonnet a émis un appel d'outil. « Exact » et « Nom » sont le rejeu le plus strict contre `expected/NNN.json`, pas contre la référence Sonnet.

| # | Modèle | Correspondance totale | Correspondance quand Sonnet a utilisé un outil | Taux d'appels d'outils | Taux de noms valides | Exact | Nom | Médiane |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

Le haut du tableau s'affole, mais la conclusion n'a pas changé. Le meilleur résultat sauvegardé d'alignement avec Sonnet reste le trio Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. MiniMax M3 rejoint juste sous ce groupe. Comme M3 fait environ deux fois la taille de M2.7, ce résultat est difficile à justifier pour cette tâche : plus gros, plus cher et plus faible sur l'exécution gelée du planificateur ne constitue pas un échange valable.

WebBrain Compass 1.0 se place une ligne plus bas, mais c'est ici l'histoire produit la plus utile. C'est un bon entrant avec une offre gratuite, et il donne aux gens un chemin WebBrain fonctionnel quand ils n'ont pas de LLM local prêt. Il devrait aussi continuer de progresser à mesure que nous réglons les optimisations côté navigateur autour de la route hébergée.

## Ce qui change

Pour le routage des planificateurs hébergés, je garderais MiniMax M2.7 dans le tableau devant MiniMax M3 tant que M3 ne gagne pas une nouvelle exécution avec un prompt plus récent ou un format d'outils différent. M3 est bon, mais le résultat gelé de WebBrain ne justifie pas un changement de modèle par défaut, surtout quand le modèle plus récent fait environ le double de la taille.

Pour WebBrain Compass, le résultat est plus orienté produit que classement. Il a passé proprement l'ancienne interface d'outils structurés, a terminé les 100 cas sans erreurs de transport dans l'exécution finale, et est resté proche du niveau hébergé de MiniMax sur l'alignement avec Sonnet. La latence demande du travail sur l'endpoint, mais la forme qualité/coût est exploitable, et l'offre gratuite en font un choix par défaut pratique pour quiconque veut essayer WebBrain avant de configurer un modèle local.

Le prochain test équitable est le prompt et le schéma d'outils de production actuel, pas celui gelé du 23 mai. L'exécution gelée répond à « comment cela se compare-t-il à nos lignes historiques ? ». L'exécution avec le schéma en direct répond à « vers quoi WebBrain devrait-il router aujourd'hui ? ».

Tags: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
