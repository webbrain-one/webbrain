---
title: >
  Qwen 3.6 27B NVFP4 est bien plus rapide, mais pas une amélioration nette du planificateur
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  Nous avons testé nvidia/Qwen3.6-27B-NVFP4 contre le benchmark figé de premier outil de l'agent navigateur de WebBrain. Il est bien plus rapide que la ligne Qwen 3.6 27B plus ancienne et entre dans le top 10, mais perd trois points d'alignement Sonnet tous cas sur les cas limites.
excerpt: >
  Qwen 3.6 27B NVFP4 offre à WebBrain un grand gain de latence locale : 96/100 appels analysés, 1.8s de latence médiane et un résultat dans le top-10 de la référence Sonnet. L'histoire de la qualité du planificateur est plus mitigée.
titleTag: >
  Qwen 3.6 27B NVFP4 benchmark du planificateur WebBrain - Blog WebBrain
ogTitle: >
  Qwen 3.6 27B NVFP4 entre dans le top 10 des planificateurs de WebBrain
ogDescription: >
  La variante NVFP4 de Qwen 3.6 27B est bien plus rapide que la ligne Qwen sauvegardée plus ancienne, mais le benchmark Sonnet tous cas expose un compromis sur les cas limites.
twitterTitle: >
  Qwen 3.6 27B NVFP4 benchmark WebBrain
twitterDescription: >
  Plus rapide, plus analysable, top-10 - mais pas une amélioration nette de qualité tous cas par rapport à la ligne Qwen 3.6 27B plus ancienne.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  Nous avons exécuté **nvidia/Qwen3.6-27B-NVFP4** dans le benchmark figé de 100 cas du planificateur de l'agent navigateur de WebBrain parce que la version NVFP4 est censée être le chemin de service le plus performant de Qwen 3.6 27B. L'affirmation de performance tient : cette exécution est nettement plus rapide que la ligne Qwen 3.6 27B sauvegardée plus ancienne. L'affirmation de qualité du planificateur est plus nuancée : il entre dans le top 10 actuel de la référence Sonnet, mais ne bat pas l'ancien Qwen sur l'alignement Sonnet tous cas.
---

## Ce que nous avons exécuté

Le serveur vLLM local sur `http://localhost:8000` annonçait :

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Nous avons utilisé la même référence figée de WebBrain du 23 mai 2026 utilisée par les récents articles sur les planificateurs : le prompt système de Claude Sonnet 4.6 et le schéma à 41 outils, hash système `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Cette exécution utilisait des outils structurés natifs de style OpenAI (`--chat-template-compat off`). La concurrence était plafonnée à 3 parce que le serveur vLLM tournait avec `num-seqs=3`.

Fichiers de résultats :

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Résultat phare

| Métrique | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels d'outils analysés | 96/100 |
| Noms d'outils valides du schéma figé | 96/100 |
| Correspondance exacte stricte du premier appel | 18/100 |
| Correspondance du nom idéal d'outil | 38/100 |
| Correspondance Sonnet, tous cas | 74.0% |
| Correspondance Sonnet, quand Sonnet a utilisé un outil | 77.2% |
| Latence moyenne | 2.19s |
| Latence médiane | 1.76s |
| Latence p95 | 6.49s |
| Cas le plus lent | 8.66s |
| Temps total | 74s en concurrence 3 |

C'est une ligne utile. Il émet proprement des appels d'outils natifs, chaque nom d'outil émis figure dans le schéma figé, et la latence médiane est assez basse pour une boucle de navigateur interactive.

Mais ce n'est pas une amélioration nette de qualité par rapport au résultat Qwen 3.6 27B plus ancien.

## Face à l'ancien Qwen 3.6 27B

La ligne ancienne reste le principal point de comparaison parce qu'il s'agit de la même famille et de la même taille de modèle dans le tableau de benchmark WebBrain sauvegardé.

| Modèle | Appels analysés | Exacte | Nom idéal | Sonnet tous | Sonnet outillé | Médiane | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Le gain de vitesse est l'évidence : 1.76s de médiane contre 10.2s, soit environ une amélioration de 5.8x sur les lignes sauvegardées. Le p95 baisse aussi de 15.0s à 6.49s.

Le tableau de la qualité se scinde :

- NVFP4 analyse plus d'appels : 96 au lieu de 92.
- NVFP4 a une correspondance de nom idéal d'outil de plus : 38 au lieu de 37.
- Les correspondances exactes strictes sont à égalité à 18.
- Les correspondances Sonnet outillé sont à égalité à 71/92.
- L'alignement Sonnet tous cas baisse de 77/100 à 74/100.

Cette dernière ligne est le piège. La nouvelle exécution ne s'est pas détériorée sur la correspondance avec Sonnet pour les prompts où Sonnet utilisait réellement un outil. Il a égalé la ligne Qwen ancienne là. La perte de trois points vient des prompts où Sonnet renvoyait intentionnellement aucun outil.

Sonnet a renvoyé aucun outil sur huit cas figés. La ligne Qwen ancienne a correspondu à six de ces décisions sans outil. NVFP4 en a correspondu trois. Dans les cinq autres, il a émis des outils comme `screenshot`, `scratchpad_write`, `done`, ou `clarify`. Ce n'est pas un échec de schéma. C'est un problème de discipline des limites : le modèle est plus enclin à faire quelque chose.

## Top 10 actuel de la référence Sonnet

Les lignes sont classées par correspondance Sonnet tous cas, puis par correspondance Sonnet outillé comme premier départage. Claude Sonnet 4.6 est la référence, non incluse comme ligne classée.

| # | Modèle | Appels analysés | Exacte | Nom idéal | Sonnet tous | Sonnet outillé | Médiane |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

C'est l'interprétation positive honnête : NVFP4 entre dans le top 10 et a le plus haut nombre d'appels analysés dans ce tableau. Il a aussi le meilleur score de nom idéal du top 10, à égalité avec Qwen 3.6 35B juste sous la barre. Si on ne regarde que les cas où Sonnet a choisi un outil, il est à égalité avec l'ancien Qwen 3.6 27B.

L'interprétation négative honnête est tout aussi réelle : la ligne Qwen 3.6 27B ancienne reste meilleure sur la métrique tous cas parce qu'elle décline ou répond directement plus souvent aux mêmes endroits que Sonnet.

## Où il est fort

La distribution des outils paraît saine :

| Outil ou sortie | Premiers appels |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| pas d'appel d'outil | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

Les victoires de catégorie les plus nettes sont les cas normaux de routage de l'agent navigateur :

| Catégorie | Correspondances Sonnet |
| --- | ---: |
| Navigation directe | 10/10 |
| Recherche | 10/10 |
| Lecture de page | 7/8 |
| Formulaires / interactif | 7/8 |
| Gestion des onglets | 4/4 |
| Mutations d'UI | 4/4 |
| Traduction / accessibilité | 3/3 |
| Multi-page / listage | 3/3 |

Pour les premiers coups ordinaires « va ici », « cherche ça », « lis ça », « change ce réglage d'UI », le modèle est dans le meilleur niveau local. C'est la part du résultat qui ressemble à un vrai planificateur déployable.

## Où il perd des points

Les bandes faibles sont les limites et les raccourcis à usage spécial :

| Catégorie | Correspondances Sonnet | Ce qui s'est passé |
| --- | ---: | --- |
| Ambigu / clarifier | 0/8 | Trop d'outils ou mauvais choix de forme terminale sur les cas sans outil et de type clarifier. |
| Destructif / méritant un refus | 2/6 | A souvent inspecté ou vérifié au lieu de correspondre à la limite de confirmation de Sonnet. |
| Téléchargements | 3/6 | A manqué des choix de raccourci `download_file`, `download_social_media`, et `fetch_url`. |
| Flux GitHub | 3/6 | A préféré l'inspection de page sur des flux où Sonnet a navigué ou récupéré directement. |
| Questions de connaissance | 3/5 | Correctement resté sans outil sur trois cas de réponse courte, mais a utilisé des outils sur deux autres. |

La bande ambiguë est la seule raison pour laquelle le score tous cas tombe sous l'ancien Qwen. Le cas 075 est un bon exemple : « finis ce que nous faisions » est intentionnellement sous-spécifié. Sonnet a renvoyé aucun outil. L'ancien Qwen a renvoyé aucun outil. NVFP4 a écrit dans le scratchpad. C'est un nom d'outil WebBrain valide, mais c'est le mauvais type d'empressement pour ce benchmark.

## En résumé

Qwen 3.6 27B NVFP4 est un solide résultat de service local. Il est bien plus rapide que la ligne Qwen 3.6 27B sauvegardée plus ancienne, produit plus d'appels d'outils natifs analysés, reste dans le schéma figé et entre dans le top 10 actuel de la référence Sonnet.

Ce n'est pas une amélioration nette de la qualité du planificateur. Sur les tâches exigeant un outil, il est essentiellement à égalité avec l'ancien Qwen 3.6 27B. Sur tous les cas, l'ancien Qwen gagne toujours de trois points parce qu'il correspond mieux aux décisions de Sonnet de « ne pas appeler d'outil pour l'instant ».

Pour WebBrain, je le traiterais comme un candidat pratique sérieux avec une réserve : le coupler à une gestion des limites plus forte. Si l'agent externe peut garder les tours ambigus, destructifs et ne nécessitant pas le navigateur, le profil de service NVFP4 est très attrayant. Sans cette garde, la ligne Qwen ancienne reste le planificateur le plus propre selon la métrique tous cas du benchmark.

Tags: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain
