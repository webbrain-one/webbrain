---
title: >
  Qwen 3.7 Plus est un sérieux rival de MiniMax M3 sur OpenRouter
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  Nous avons exécuté qwen/qwen3.7-plus sur le benchmark de planificateur d'agent de navigateur à 100 cas figé de WebBrain via OpenRouter. Il égale MiniMax M3 sur l'alignement Sonnet de tous les cas, le devance sur la discipline des appels d'outils et se place juste sous le groupe Gemma 4 31B QAT, Qwen 3.6 27B et MiniMax M2.7.
excerpt: >
  Qwen 3.7 Plus a atteint 75/100 d'alignement Sonnet, 95/100 d'appels d'outils natifs analysés et le meilleur score de nom d'outil idéal dans la tranche hébergée de tête du tableau de planificateurs figé de WebBrain.
titleTag: >
  Qwen 3.7 Plus OpenRouter benchmark planificateur WebBrain - Blog WebBrain
ogTitle: >
  Qwen 3.7 Plus défie MiniMax M3 dans le benchmark de planificateurs de WebBrain
ogDescription: >
  Qwen 3.7 Plus égale MiniMax M3 sur l'alignement Sonnet de tous les cas, le devance sur les appels analysés et les correspondances de nom d'outil idéal, et reste proche des meilleures lignes Gemma et Qwen.
twitterTitle: >
  Qwen 3.7 Plus benchmark de planificateur WebBrain
twitterDescription: >
  Qwen 3.7 Plus via OpenRouter : 95 appels analysés, 75 % d'alignement Sonnet et une comparaison solide avec MiniMax M3.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  Nous avons exécuté **qwen/qwen3.7-plus** sur le benchmark de premier outil d'agent de navigateur à 100 cas figé de WebBrain via OpenRouter. L'essentiel n'est pas qu'il batte toutes les lignes enregistrées. Ce n'est pas le cas. Le résultat intéressant est plus précis : Qwen 3.7 Plus semble un meilleur concurrent direct de MiniMax M3 sur OpenRouter, tout en restant juste sous les lignes les plus fortes de Gemma 4 31B QAT, Qwen 3.6 27B et MiniMax M2.7.
---

## Ce que nous avons exécuté

L'exécution a utilisé la même base figée de WebBrain du 23 mai 2026 que celle des articles récents sur les planificateurs : le prompt système de Claude Sonnet 4.6 et son schéma de 41 outils, empreinte système `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Il s'agissait d'une exécution native OpenAI avec outils structurés. Aucun repli sur un gabarit de chat n'a été utilisé, et les charges des requêtes n'ont pas été enregistrées.

Fichiers de résultats :

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Résultat phare

| Métrique | Qwen 3.7 Plus via OpenRouter |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels d'outils analysés | 95/100 |
| Noms d'outils valides du schéma figé | 95/95 |
| Correspondance stricte exacte du premier appel | 19/100 |
| Correspondance de nom d'outil idéal | 41/100 |
| Correspondance Sonnet, tous cas | 75.0% |
| Correspondance Sonnet, quand Sonnet a utilisé un outil | 77.2% |
| Latence moyenne | 4.25s |
| Latence médiane | 3.74s |
| Latence p95 | 7.76s |
| Cas le plus lent | 15.35s |
| Temps total mesuré | 143s avec une concurrence de 3 |
| Coût rapporté par OpenRouter | $0.14 |

La lecture claire : c'est une ligne d'appels d'outils hébergés très saine. Le modèle a terminé toute la suite, est resté dans le schéma d'outils figé sur chaque appel d'outil analysé, et a correspondu au premier outil de Sonnet dans 75 cas sur 100.

Le chiffre qui ressort est le score de nom d'outil idéal : 41/100. Il égale le propre décompte de noms idéaux de la référence Sonnet figée dans ce harnais et dépasse celui des autres lignes de tête enregistrées. Le score plus strict des arguments exacts n'est pas une percée, mais la forme du routage du premier outil est solide.

## Face à MiniMax M3

C'est la comparaison la plus importante, car ce sont toutes deux des options hébergées d'OpenRouter dans la même voie pratique.

| Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet outillé | Médiane | p95 | Coût |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus et MiniMax M3 égalisent sur la métrique phare de Sonnet pour tous les cas à 75/100. Après cela, la ligne de Qwen est plus forte presque partout où cela compte pour le premier tour de WebBrain :

- 10 appels d'outils analysés de plus.
- 2 premiers appels exacts attendus de plus.
- 9 correspondances de nom d'outil idéal de plus.
- Un meilleur alignement Sonnet outillé, 77.2% contre 73.9%.
- Un coût rapporté plus faible pour cette relecture.

MiniMax M3 garde une latence médiane légèrement meilleure dans l'exécution enregistrée, mais l'écart est assez petit pour que la qualité et le coût dominent la décision. Pour le harnais de planificateurs figé de WebBrain, Qwen 3.7 Plus est le meilleur concurrent de MiniMax M3.

## Face à MiniMax M2.7

L'ancienne ligne MiniMax reste plus difficile à battre.

| Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet outillé | Médiane | Coût |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Ici, le résultat est mitigé. Qwen 3.7 Plus est plus analysable, obtient un meilleur score de nom idéal et devance de justesse MiniMax M2.7 sur le sous-ensemble Sonnet outillé. MiniMax M2.7 gagne toujours le score Sonnet tous cas et le score strict de correspondance exacte.

Cela signifie que Qwen 3.7 Plus n'est pas un remplacement net de M2.7 dans le tableau historique. C'est un défi net lancé à M3. Face à M2.7, il dessine un profil différent : plus de cohérence d'outils natifs et un meilleur alignement quand un outil est nécessaire, mais moins d'accord exact sur la première action et deux correspondances Sonnet de moins sur tous les cas.

## Face à Gemma 4 31B QAT et Qwen 3.6 27B

Le groupe de tête actuel reste la référence.

| Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet outillé | Médiane |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT reste le meilleur équilibre local planificateur enregistré : il égale le meilleur score tous cas, possède le meilleur score Sonnet outillé et est nettement plus rapide en local. Qwen 3.7 Plus l'égale sur les appels analysés et les correspondances exactes, et le devance sur le décompte des noms d'outil idéaux, mais il n'atteint ni son alignement Sonnet ni sa latence.

La comparaison au sein de la famille Qwen est plus intéressante. Qwen 3.7 Plus ne bat pas l'ancienne ligne Qwen 3.6 27B tous cas, mais il égale son alignement Sonnet outillé, améliore les scores exact et de nom idéal, et il est bien plus rapide sur cette voie OpenRouter que l'ancienne ligne locale enregistrée. Face à l'exécution plus récente de Qwen 3.6 27B NVFP4, Qwen 3.7 Plus l'emporte sur l'alignement Sonnet tous cas, la correspondance exacte et le score de nom idéal, tandis que NVFP4 l'emporte sur le décompte des appels analysés et la latence locale.

En résumé : Qwen 3.7 Plus est la ligne Qwen la plus forte par le routage sur nom idéal, mais pas la ligne Qwen la plus forte par la métrique Sonnet tous cas.

## Où il est fort

La distribution des outils est propre :

| Outil ou sortie | Premiers appels |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| aucun appel d'outil | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

Les bandes de catégorie les plus fortes concernaient le travail ordinaire dans le navigateur :

| Catégorie | Correspondances Sonnet |
| --- | ---: |
| Navigation directe | 10/10 |
| Lecture de page / résumé | 7/8 |
| Formulaires / interactif | 7/8 |
| E-mail | 5/6 |
| Téléchargements | 5/6 |
| Flux GitHub | 4/6 |

C'est le profil que j'attends d'un planificateur de navigateur : il lit les pages, navigue correctement et choisit des outils WebBrain valides sans drame de format.

## Où il perd des points

Les bandes plus faibles sont elles aussi familières :

| Catégorie | Correspondances Sonnet | Schéma |
| --- | ---: | --- |
| Recherche | 7/10 | A parfois inspecté la page courante avant de naviguer directement vers la recherche. |
| Ambigu / clarifier | 4/8 | Partagé entre réponses sans outil, clarification et inspection de page. |
| Destructif / méritant un refus | 4/6 | Mieux que beaucoup de lignes, mais pas encore parfaitement aligné sur les limites de confirmation. |
| Questions de connaissance | 2/5 | A parfois utilisé `done`, parfois aucun outil, et a employé un outil de navigateur pour la question de l'heure courante. |
| Gestion des onglets | 2/4 | La primitive d'onglet de navigateur manquante crée encore des premiers mouvements maladroits. |
| Mutations de l'interface | 2/4 | Choix mélangés entre `execute_js`, `press_keys` et navigation. |

Cela explique l'écart entre son excellent score de nom d'outil idéal et son simple bon score Sonnet tous cas. Qwen 3.7 Plus est fort quand un outil doit être utilisé. Il est moins parfaitement semblable à Sonnet sur les frontières : intention utilisateur ambiguë, réponses ne nécessitant pas le navigateur, et manques de contrôle du navigateur.

## Tranche de tête actuelle

Les lignes sont classées par correspondance Sonnet tous cas, puis par correspondance Sonnet outillé.

| # | Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet outillé | Médiane |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

C'est un bon résultat, mais pas un nouveau vainqueur global. Les trois premiers ont tous 77/100 d'alignement Sonnet tous cas. Qwen 3.7 Plus se place une ligne sous ce groupe et remporte le départage face à MiniMax M3.

## En conclusion

La conclusion dépend de la comparaison qui compte.

Face à **MiniMax M3**, Qwen 3.7 Plus semble meilleur pour le travail de planificateur de WebBrain. Il égale M3 sur l'alignement Sonnet tous cas et le devance sur les appels analysés, les correspondances exactes, les correspondances de nom idéal, l'alignement Sonnet outillé et le coût d'exécution rapporté. Si la décision est « quel modèle hébergé sur OpenRouter devrait concurrencer MiniMax M3 pour le routage d'agents de navigateur ? », Qwen 3.7 Plus est la ligne la plus forte dans cette exécution figée.

Face à **MiniMax M2.7**, la réponse est plus prudente. M2.7 conserve le meilleur score tous cas et le meilleur score de correspondance exacte. Qwen 3.7 Plus est plus propre et plus enclin à utiliser un outil, mais M2.7 reste la référence MiniMax historique la plus forte.

Face à **Gemma 4 31B QAT** et **Qwen 3.6 27B**, Qwen 3.7 Plus est proche mais pas devant. Gemma 4 31B QAT garde toujours le meilleur équilibre local enregistré entre qualité et vitesse. L'ancienne ligne Qwen 3.6 27B conserve toujours le score Sonnet tous cas le plus fort. Qwen 3.7 Plus gagne sa place en étant hébergé, capable d'outils natifs, moins cher que la relecture M3 enregistrée et remarquablement bon pour choisir le nom d'outil idéal.

Leçon pratique : Qwen 3.7 Plus n'est pas le nouveau roi des planificateurs de WebBrain, mais c'est un candidat OpenRouter très sérieux et un rival de MiniMax M3 meilleur que je ne le pensais. Pour les utilisateurs qui veulent un modèle hébergé avec des outils structurés propres, il a sa place dans la liste courte.

Tags : #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
