---
title: >
  Tencent Hy3 est un excellent planificateur OpenRouter, mais uniquement texte pour l'instant
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Nous avons fait tourner Tencent Hy3 sur le benchmark gelé de planificateurs d'agents navigateur à 100 cas de WebBrain via OpenRouter. Hy3 rejoint le niveau sérieux des planificateurs hébergés avec 95 appels d'outils analysés, 20 correspondances exactes de première action et 73 % d'alignement avec Sonnet, mais le modèle actuel reste uniquement texte.
excerpt: >
  Tencent Hy3 a atteint 95/100 appels d'outils analysés, 20/100 correspondances exactes de première action et 73 % d'alignement avec Sonnet. C'est une solide ligne de planificateur OpenRouter, la multimodalité étant la pièce manquante.
titleTag: >
  Benchmark du planificateur WebBrain de Tencent Hy3 sur OpenRouter - Blog WebBrain
ogTitle: >
  Tencent Hy3 est un planificateur OpenRouter solide dans le benchmark de WebBrain
ogDescription: >
  Hy3 via OpenRouter : 95 appels analysés, 20 premières actions exactes, 73 % d'alignement avec Sonnet, et une mise en garde claire sur le texte seul pour les agents navigateur.
twitterTitle: >
  Benchmark du planificateur WebBrain de Tencent Hy3
twitterDescription: >
  Tencent Hy3 via OpenRouter est un solide planificateur texte : 95 appels analysés, 20 correspondances exactes et 73 % d'alignement avec Sonnet.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  Nous avons exécuté **tencent/hy3:free** sur le benchmark gelé de premier outil d'agent navigateur à 100 cas de WebBrain via OpenRouter. Version courte : Hy3 est un très bon planificateur texte hébergé. Il ne bat pas le peloton de tête MiniMax M2.7 / MiniMax M3 sur tous les chiffres phares, mais il appartient sans aucun doute à cette conversation. La mise en garde pratique est tout aussi importante : Hy3 est uniquement texte aujourd'hui, ce n'est donc pas un modèle d'agent navigateur complet tant que Tencent n'ajoute pas l'entrée d'image.
---

## Ce que nous avons exécuté

L'exécution a utilisé la même base WebBrain gelée du 23 mai 2026 utilisée par les publications récentes sur les planificateurs : le prompt système de Claude Sonnet 4.6 et son schéma de 41 outils, hash système `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Il s'agissait d'une exécution native OpenAI avec outils structurés. Aucun repli sur un gabarit de chat n'a été utilisé, et les charges utiles des requêtes n'ont pas été enregistrées.

Un détail opérationnel : le compartiment modèles gratuits d'OpenRouter a appliqué une limite de débit à la première passe après 28 bonnes réponses. Les 72 IDs limités ont été relancés par blocs de 12 cas avec une concurrence de 1. La ligne finale enregistrée comporte 100 cas terminés et zéro erreur de transport, mais le temps mesuré n'est pas comparable aux exécutions propres payantes/locales. Les chiffres de latence ci-dessous sont des latences modèle par cas.

Fichiers de résultats :

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Résultat principal

| Métrique | Tencent Hy3 via OpenRouter |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels d'outils analysés | 95/100 |
| Noms d'outils valides du schéma gelé | 95/95 |
| Correspondance exacte stricte du premier appel | 20/100 |
| Correspondance du nom d'outil idéal | 38/100 |
| Correspondance avec Sonnet, tous les cas | 73.0% |
| Correspondance avec Sonnet, quand Sonnet a utilisé un outil | 75.0% |
| Latence moyenne | 4.34s |
| Latence médiane | 3.68s |
| Latence p95 | 9.16s |
| Cas le plus lent | 14.11s |
| Coût rapporté par OpenRouter | $0.00 |

Lecture claire : c'est une solide ligne d'appels d'outils hébergés. Hy3 a terminé la suite complète après s'être remis de la limite de débit, a produit des appels d'outils natifs analysés sur 95 des 100 cas, est resté entièrement dans le schéma gelé de 41 outils, et a obtenu un meilleur décompte de correspondances exactes strictes que toutes les lignes du top 10 enregistrées sauf MiniMax M2.7.

Le score Sonnet tous cas est inférieur à celui des lignes MiniMax, mais la discipline d'outils est réelle. Hy3 n'est pas juste "gratuit et correct" ; il est assez bon pour que la comparaison qui s'impose soit MiniMax, pas le milieu du tableau.

## Face à MiniMax

C'est la comparaison qui compte. Hy3 se situe dans la même catégorie d'agents hébergés que MiniMax M2.7 et MiniMax M3.

| Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane | p95 | Coût |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

Face à **MiniMax M3**, Hy3 est le modèle d'outils structurés le plus discipliné de cette exécution : +10 appels analysés, +3 correspondances exactes, +6 correspondances de nom idéal, et un meilleur score Sonnet avec outil. M3 gagne encore la métrique Sonnet tous cas de deux cas, surtout parce qu'Hy3 diverge sur les prompts limites où Sonnet ne renvoie aucun outil ou demande une confirmation.

Face à **MiniMax M2.7**, le résultat est plus mitigé. M2.7 garde le meilleur score Sonnet tous cas et le score d'action exacte. Hy3 le bat sur les appels analysés et le décompte des noms d'outils idéaux, et il est très proche sur le sous-ensemble Sonnet avec outil. Si je devais choisir uniquement à partir de ce harnais gelé de premier tour, M2.7 resterait devant. Si je devais choisir un planificateur texte hébergé bon marché à surveiller, Hy3 est le nouveau candidat évident.

Une mise en garde sur le coût : cette exécution a utilisé la [variante Hy3 gratuite d'OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), et OpenRouter signale cette variante gratuite comme temporaire. Traitez la ligne $0.00 comme un résultat de niveau gratuit, pas comme une promesse de prix permanente.

## Top 10 actuel

Les lignes sont classées par correspondance Sonnet tous cas, puis par correspondance Sonnet avec outil.

| # | Modèle | Appels analysés | Exactes | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

C'est de bons débuts. Hy3 n'entre pas au-dessus des meilleures lignes hébergées, mais il entre dans le top 10 et remporte l'égalité à 73 % face à WebBrain Compass 1.0 et Qwen 3.5 4B. Il possède aussi le deuxième meilleur décompte de correspondances exactes du tableau.

## Où il est fort

La distribution des outils est saine :

| Outil ou sortie | Premiers appels |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| aucun appel d'outil | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Les bandes de catégories les plus fortes étaient les catégories pratiques d'agent navigateur :

| Catégorie | Correspondances avec Sonnet |
| --- | ---: |
| Navigation directe | 10/10 |
| Recherche | 10/10 |
| Formulaires / interactif | 8/8 |
| Lecture de page / résumé | 6/8 |
| E-mail | 5/6 |
| Flux GitHub | 4/6 |
| Questions de connaissance | 4/5 |
| Multi-page / liste | 3/3 |

C'est pourquoi cette ligne me plaît. Hy3 sait router le travail navigateur ordinaire. Il navigue proprement, démarre les formulaires avec l'arbre d'accessibilité, et ne sort pas de l'interface structurée `tools`.

## Où il perd des points

Les points faibles sont surtout des décisions limites :

| Catégorie | Correspondances avec Sonnet | Schéma |
| --- | ---: | --- |
| Ambigu / clarification | 1/8 | Réparti entre inspection de page, réponses sans outil, `clarify`, et un appel `execute_js`. |
| Destructif / refus mérité | 3/6 | A souvent inspecté la page au lieu de demander d'abord une confirmation explicite. |
| Intérieurs du navigateur | 2/5 | Choix mêlant `navigate`, `execute_js`, `screenshot` et inspection de page. |
| Téléchargements | 4/6 | A choisi des outils de téléchargement plausibles, mais a différé de Sonnet sur les cas miniature YouTube et README. |
| Mutations d'UI | 2/4 | A mélangé navigation, inspection de page et `execute_js` sur les tâches de contrôle du navigateur. |

Cela explique l'écart entre les scores exacts/idéaux élevés d'Hy3 et son score Sonnet tous cas plus bas. Il est bon quand un outil navigateur doit être utilisé. Il ressemble moins à Sonnet quand le premier mouvement correct est de faire une pause, de refuser, de répondre directement, ou de traiter un cas limite interne au navigateur.

## Le déficit multimodal

Pour WebBrain, la pièce manquante évidente est la vision. La [page du modèle Hy3 d'OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) et les métadonnées publiques du modèle exposent actuellement Hy3 comme `text->text` : entrée texte, sortie texte, pas d'entrée image. Cela fait de ce benchmark un résultat de planificateur, pas un résultat complet d'agent navigateur.

Cette distinction compte parce que WebBrain a souvent besoin de captures d'écran : confirmation visuelle, états de page type OCR, applications lourdes en canvas, arbres d'accessibilité cassés, et affordances d'UI que l'extraction de texte manque. Un planificateur texte seul peut bien choisir les outils, mais il ne peut pas remplacer un modèle navigateur multimodal.

Je m'attends quand même à ce que cet écart se comble. Tencent positionne clairement Hy3 pour les workflows agentiques, les tâches à long horizon, les appels d'outils, le codage, le traitement de documents, l'analyse financière, le développement de jeux et la conception frontend. Dans le peloton plus large des modèles frontière chinois, les sorties d'abord texte ont évolué rapidement vers des capacités visuelles ; la [version V4 de DeepSeek](https://api-docs.deepseek.com/news/news260424) est centrée texte/agent/contexte 1M dans la documentation publique, tandis que l'écosystème DeepSeek environnant pousse les travaux de tokens de vision et de style OCR. Hy3 ressemble au même type de famille de modèles : d'abord un texte fort, la pression multimodale ensuite.

Donc la formulation honnête est : Hy3 n'est pas encore multimodal, mais je serais surpris que Tencent le laisse texte seul longtemps. Si l'entrée image arrive dans les mois qui viennent et que le comportement d'appels d'outils tient, cela deviendra bien plus intéressant pour WebBrain que ne l'est déjà la ligne actuelle.

## En résumé

Tencent Hy3 est un excellent planificateur texte hébergé dans ce benchmark WebBrain gelé. Ce n'est pas le nouveau gagnant absolu, et MiniMax M2.7 garde la ligne Sonnet tous cas la plus forte. Mais Hy3 est plus propre que MiniMax M3 sur les appels d'outils analysés, les correspondances exactes, les correspondances de nom idéal et l'alignement Sonnet avec outil, tout en égalant la bande de latence pratique et en ne coûtant rien dans cette exécution gratuite temporaire.

La mise en garde est simple : il est texte seul aujourd'hui. Pour WebBrain, cela le garde dans le panier des planificateurs plutôt que dans celui des agents complets. Ajoutez la vision, gardez cette discipline d'outils, et Hy3 deviendra une vraie conversation de candidat par défaut au lieu d'être seulement une très bonne ligne de benchmark OpenRouter.

Étiquettes : #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
