---
title: >
  Checkpoints bruts et minuscules de LFM 2.5 dans le benchmark de planificateur figé de WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Nous avons fait passer deux checkpoints bruts et minuscules de Liquid LFM 2.5, 230M et 350M, dans le benchmark figé de 100 cas du premier outil d'agent de navigateur de WebBrain, sur un point de terminal local compatible OpenAI.
excerpt: >
  LFM 2.5 230M et 350M ont tous deux terminé l'exécution du planificateur figé de WebBrain sans erreurs de transport. Les checkpoints bruts et minuscules ne sont pas encore de bons planificateurs de navigateur, mais la forme de leurs échecs est une donnée utile pour le fine-tuning.
titleTag: >
  Benchmark de planificateur LFM 2.5 brut et minuscule - Blog WebBrain
ogTitle: >
  Checkpoints bruts et minuscules de LFM 2.5 dans le benchmark de planificateur de WebBrain
ogDescription: >
  LFM 2.5 230M et 350M sur le harnais figé du premier outil d'agent de navigateur de WebBrain : exécutions API propres, routage du planificateur faible, signal de fine-tuning utile.
twitterTitle: >
  Benchmark de planificateur LFM 2.5 brut et minuscule
twitterDescription: >
  Deux checkpoints bruts et minuscules de LFM 2.5 ont terminé l'exécution figée de 100 cas d'appel d'outils de WebBrain. Les chiffres sont petits, et c'est en grande partie le but.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  Nous avons fait passer deux checkpoints bruts et minuscules de Liquid LFM 2.5 dans le benchmark figé du premier outil d'agent de navigateur de WebBrain : **lfm2.5-230m** et **lfm2.5-350m**, servis localement depuis `http://localhost:8000`. Les deux exécutions ont terminé les 100 cas sans erreurs de transport. Les chiffres de qualité sont bas, mais ce n'est pas une surprise : ce sont des checkpoints bruts et minuscules, pas des planificateurs de navigateur optimisés pour WebBrain. Le résultat utile est la forme des erreurs.
---

## Ce que nous avons exécuté

Les deux exécutions utilisaient la même référence WebBrain figée du 23 mai 2026 utilisée par le tableau de planificateurs publié : le prompt système de Claude Sonnet 4.6 et son schéma à 41 outils, hash système `5c4fac1387025050`. Le point de terminal était un serveur local compatible OpenAI sur `http://localhost:8000`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Une note de nommage : le second serveur local annonçait `lfm2.5-350m` avec la racine `LiquidAI/LFM2.5-350M`, c'est donc l'étiquette utilisée ici.

Fichiers de résultats :

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Résultats phares

| Métrique | LFM 2.5 230M brut | LFM 2.5 350M brut |
| --- | ---: | ---: |
| Cas terminés | 100/100 | 100/100 |
| Erreurs de transport | 0 | 0 |
| Appels d'outils analysés | 100/100 | 86/100 |
| Noms d'outils valides du schéma figé | 90/100 | 75/100 |
| Correspondance exacte stricte du premier appel | 0/100 | 0/100 |
| Correspondance du nom d'outil idéal | 4/100 | 4/100 |
| Correspondance avec Sonnet, tous cas | 19.0% | 25.0% |
| Correspondance avec Sonnet, quand Sonnet a utilisé un outil | 20.7% | 22.8% |
| Latence médiane | 1.0s | 1.1s |
| Latence p95 | 65.5s | 5.3s |
| Temps total d'exécution à la concurrence 16 | 71s | 12s |

Le signal positif net : les deux modèles étaient utilisables via le chemin API compatible OpenAI. Il n'y a eu aucun échec de requête, et l'exécution de 230M a émis un appel d'outil analysé sur chaque cas.

Le signal du planificateur est bien plus faible. Aucun modèle n'a produit de correspondance exacte avec le premier appel idéal du benchmark. Les deux n'ont correspondu au nom d'outil idéal que quatre fois. Face à la référence de premier outil de Sonnet 4.6, le checkpoint de 350M s'en est mieux sorti que celui de 230M, mais les deux sont très en dessous des petits modèles optimisés et suivant les instructions déjà présents dans le tableau.

## Comment ils ont échoué

Le checkpoint de 230M est syntaxiquement avide et stratégiquement étroit. Il appelle des outils en permanence, mais retombe vers l'inspection :

| Outil | Appels de LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| tous les autres premiers outils | 12 |

C'est pourquoi il a 100 appels d'outils analysés mais seulement 19 % d'alignement du premier outil avec Sonnet. Il sait souvent qu'un agent de navigateur devrait utiliser un outil, mais il ne sait pas encore quelle première action correspond à l'intention de l'utilisateur. Les prompts de navigation directe, les pages internes du navigateur et les tâches de recherche devenaient souvent une inspection générique de page.

Le checkpoint de 350M est plus varié et plus proche de Sonnet, mais moins rigoureux sur le schéma :

| Outil ou sortie | Appels de LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| aucun appel d'outil | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| tous les autres premiers outils | 18 |

Cette variété l'aide à atteindre 25 % d'alignement du premier outil avec Sonnet, mais elle produit aussi plus de noms d'outils invalides ou non figés : `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha` et `delete_all_emails` ne font pas partie du schéma figé à 41 outils. Pour un planificateur d'agent de navigateur, c'est un problème de fine-tuning avant d'être un problème de raisonnement.

## Contexte par rapport aux lignes de l'ancien LFM et du Qwen minuscule

La comparaison la plus utile n'est pas avec le sommet du classement. Elle est avec les autres petits modèles ou modèles orientés efficacité.

| Modèle | Appels analysés | Noms valides | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M brut | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M brut | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

L'exécution antérieure de LFM 2.5-8B-A1B reste le meilleur point de comparaison Liquid pour l'usage réel du planificateur. Elle a correspondu à Sonnet sur 40 % de tous les cas et a compté 23 correspondances de nom d'outil idéal. Les checkpoints bruts et minuscules n'atteignent pas ce niveau.

Qwen 3.5 0.8B est la référence minuscule la plus nette. Même avec moins d'un milliard de paramètres, il conserve une discipline des outils valides plus élevée et un alignement avec Sonnet nettement meilleur que l'une ou l'autre des exécutions brutes et minuscules de LFM. Cela ne rend pas les petits LFM sans intérêt. Cela montre que l'échelle brute à 230M ou 350M ne suffit pas pour la planification de navigateur sans post-entraînement spécifique à la tâche.

## Ce que cela signifie

Ces exécutions ne doivent pas être lues comme "LFM est mauvais avec les outils". Elles ressemblent plutôt à un diagnostic avant fine-tuning. Le benchmark de WebBrain pose une question de planification du premier tour très précise : étant donné un état du navigateur, une instruction utilisateur et 41 outils disponibles, choisir le premier outil et ses arguments. On ne s'attend pas à ce que les petits modèles bruts aient cette politique intégrée.

Ce qu'ils montrent est encourageant d'une manière plus étroite :

- Le chemin de service local fonctionne proprement avec l'exécuteur compatible OpenAI de WebBrain.
- Le modèle de 230M a fortement appris le comportement « émettre un appel d'outil », même s'il abuse de l'inspection.
- Le modèle de 350M a un vocabulaire d'actions plus large et un meilleur alignement avec Sonnet, mais a besoin d'un contrôle du schéma.
- Les deux exécutions sont assez petites pour que les expériences de fine-tuning soient bon marché et rapides.

Pour WebBrain, la prochaine expérience intéressante n'est pas de continuer à benchmarker ces checkpoints bruts tels quels. C'est de les optimiser sur des traces de planificateur de navigateur et de relancer le même harnais figé. Si un modèle de 230M ou 350M peut être entraîné à sortir de la valeur par défaut `get_accessibility_tree` et à suivre le schéma de façon fiable, il devient un candidat de planificateur sur l'appareil bien plus intéressant.

Le mot de la fin : les LFM bruts et minuscules ne sont pas des planificateurs de navigateur prêts. Ce n'est pas grave. Ce sont le genre de modèles que l'on optimise pour en faire un planificateur, et cette exécution nous donne une image compacte de l'« avant ». Le nouveau [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) de Liquid renforce cet argument : si un modèle de 230M peut performer aussi bien que le checkpoint de 350M tout étant environ 33 % plus petit, il devrait devenir la cible LFM minuscule par défaut pour les expériences de fine-tuning. Pour un usage de petits modèles bruts sans fine-tuning, en revanche, Qwen 3.5 0.8B reste la référence de facto à battre.

Tags : #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
