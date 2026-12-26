---
title: >
  GLM-5.2 n'est pas encore la nouvelle référence de planificateur de WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Nous avons fait passer z-ai/glm-5.2 par les suites de planificateur de premier appel d'outil d'agents de navigateur de WebBrain — gelée, complète, moyenne et compacte — sur NVIDIA. Il devrait être un candidat de modèle ouvert de frontière plus fort que l'ancienne référence Sonnet, mais ce résultat étroit de planificateur est plus prudent.
excerpt: >
  GLM-5.2 a terminé quatre suites de planificateur WebBrain de 100 cas avec zéro erreur de transport après des passes reprises. La ligne gelée atteint 69 % d'alignement avec Sonnet, 21 premiers appels exacts et 36 correspondances de nom d'outil idéal.
titleTag: >
  GLM-5.2 n'est pas encore la nouvelle référence de planificateur de WebBrain - Blog WebBrain
ogTitle: >
  GLM-5.2 n'est pas encore la nouvelle référence de planificateur de WebBrain
ogDescription: >
  z-ai/glm-5.2 a terminé les suites de planificateur gelée, complète, moyenne et compacte de WebBrain sur NVIDIA, mais ses résultats de premier outil n'en font pas encore un nouveau point de référence pour WebBrain.
twitterTitle: >
  GLM-5.2 benchmark du planificateur WebBrain
twitterDescription: >
  GLM-5.2 via NVIDIA : résultats du planificateur de premier outil de WebBrain en gelé/complet/moyen/compact, avec 69 % d'alignement Sonnet sur la suite gelée et aucune affirmation sur la vitesse de serving.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` est le genre de candidat de modèle ouvert de frontière qui devrait attirer l'attention de WebBrain. Nous l'avons fait passer par l'ensemble gelé de planificateur de WebBrain et par les paliers de prompts Full, Mid et Compact actuels via l'endpoint chat-completions compatible OpenAI de NVIDIA. L'attente était élevée : cette catégorie de modèle devrait surpasser l'ancienne référence Sonnet dans bien des contextes généraux. Pourtant, dans le harness de planificateur de navigateur à premier appel d'outil de WebBrain, le résultat est utile mais pas fondateur d'une référence.
---

## Pourquoi cette exécution compte

[La référence API de NVIDIA répertorie `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) comme un Large Language Model disponible via son API chat-completions. C'en faisait une cible toute désignée pour un test du planificateur de WebBrain : même runner, même grille d'évaluation du premier appel d'outil, mais un modèle qui devrait se situer plus près de la frontière que l'ancien instantané de Sonnet que nous utilisons comme ligne de référence stable.

Cette dernière phrase est importante. Nous ne lisons **pas** la « coïncidence avec Sonnet » comme un score d'intelligence universelle. Dans ces billets, elle signifie quelque chose de plus étroit : le modèle a-t-il choisi le même nom de premier outil que la ligne Claude Sonnet 4.6 enregistrée du 23 mai 2026 ? Cette ligne Sonnet est utile parce qu'elle nous donne une trace de comportement fixe et réelle d'agent de navigateur. Elle n'est pas sacrée.

La question ici était simple : GLM-5.2 peut-il devenir un meilleur point de référence pour le planificateur de WebBrain, ou du moins déplacer clairement l'ancienne base calquée sur Sonnet ?

Pas avec cette exécution.

## Ce que nous avons exécuté

L'exécution gelée utilisait la même base WebBrain du 23 mai 2026 que les billets récents sur les planificateurs : le system prompt de Claude Sonnet 4.6 et son schéma à 41 outils, avec le system hash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Puis nous avons exécuté les paliers de prompts actuels de WebBrain Act avec les schémas d'outils actuels :

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Il s'agissait d'une exécution native OpenAI avec structured-tools. Aucun repli de chat-template n'a été utilisé, et les payloads des requêtes n'ont pas été enregistrés.

Une note opérationnelle : nous avons utilisé le niveau gratuit de NVIDIA, si bien que l'ensemble complet a pris longtemps et a nécessité des passes reprises. Je ne m'appuierais pas sur cette exécution pour affirmer quoi que ce soit sur les performances de serving.

Fichiers de résultats dans le dépôt :

| Suite | Result directory |
| --- | --- |
| Gelée | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Complète | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Moyenne | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compacte | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Résultats

| Suite | Cas | Analysés / valides | Premier appel exact | Nom d'outil idéal | Coïncidence Sonnet | Coïncidence Sonnet quand Sonnet a utilisé un outil |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gelée | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Complète | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Moyenne | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compacte | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

La partie la plus saine du résultat est la fiabilité : les quatre suites incluses se sont terminées à 100/100 cas, et chaque premier appel d'outil analysé utilisait un nom d'outil valide pour le schéma de cette suite.

La lecture de la qualité du planificateur est plus mitigée. La ligne gelée est la comparaison la plus propre, pomme contre pomme, avec l'ancienne trace Sonnet, et elle atteint 69/100 d'alignement de noms avec Sonnet. C'est honorable, mais pas suffisant pour faire de GLM-5.2 le nouvel ancrage de ce benchmark. Les paliers actuels Complet, Moyen et Compact restent tous à peu près dans la même bande, ce qui est utile car cela suggère que le résultat n'est pas un simple artefact du prompt gelé.

Les scores d'exactitude et de nom idéal sont eux aussi prudents. GLM-5.2 sait choisir des outils de navigateur raisonnables, mais il ne tombe pas systématiquement sur l'action première canonique de WebBrain dans ces cas gelés.

## Lecture

Ma lecture est la suivante : GLM-5.2 reste un modèle important à garder dans la matrice WebBrain, mais ce résultat ne remplace pas l'ancienne référence Sonnet. Il devrait être plus fort que cet ancien instantané Sonnet en termes de capacité générale du modèle ; ce harness pose simplement une question différente, plus étroite.

La meilleure prochaine comparaison n'est probablement pas une autre ancienne ligne Sonnet. C'est le prochain lot de modèles de frontière : ChatGPT 5.6 Sol, Claude Fable 5 et d'autres nouveaux systèmes de premier plan, à mesure qu'il devient pratique de les passer par la même suite. Nous pourrions aussi réexécuter GLM-5.2 hors du niveau gratuit, où les contraintes opérationnelles sont plus propres.

Pour l'instant, la conclusion prudente est :

> GLM-5.2 est un candidat sérieux pour le planificateur de WebBrain, mais pas encore le nouveau point de référence du planificateur de WebBrain.
