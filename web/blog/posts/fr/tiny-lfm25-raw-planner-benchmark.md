---
title: >
  Checkpoints bruts minuscules de LFM 2.5 dans le benchmark de planificateur figé de WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Nous avons fait passer deux checkpoints bruts minuscules de Liquid LFM 2.5, 230M et 350M, dans le benchmark figé de 100 cas sur le premier outil d'un agent de navigation de WebBrain, via un point de terminaison local compatible avec OpenAI.
excerpt: >
  LFM 2.5 230M et 350M ont tous deux terminé l'exécution figée du planificateur de WebBrain sans erreur de transport. Les checkpoints bruts minuscules ne sont pas encore de bons planificateurs de navigation, mais la forme de leurs échecs constitue des données utiles pour le fine-tuning.
titleTag: >
  Checkpoints bruts minuscules de LFM 2.5 dans le benchmark de planificateur figé de WebBrain - Blog WebBrain
ogTitle: >
  Checkpoints bruts minuscules de LFM 2.5 dans le benchmark de planificateur de WebBrain
ogDescription: >
  LFM 2.5 230M et 350M sur le harnais figé du premier outil d'agent de navigation de WebBrain : exécutions API propres, routage du planificateur faible, signal utile pour le fine-tuning.
twitterTitle: >
  Benchmark de planificateur avec LFM 2.5 brut minuscule
twitterDescription: >
  Deux checkpoints bruts minuscules de LFM 2.5 ont terminé l'exécution figée de 100 cas d'appel d'outils de WebBrain. Les chiffres sont petits, et c'est essentiellement le propos.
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
  Nous avons fait passer deux checkpoints bruts minuscules de Liquid LFM 2.5 dans le benchmark figé du premier outil d'agent de navigation de WebBrain : **lfm2.5-230m** et **lfm2.5-350m**, servis localement depuis `http://localhost:8000`. Les deux exécutions ont terminé les 100 cas sans erreur de transport. Les chiffres de qualité sont bas, mais ce n'est pas une surprise : ce sont des checkpoints bruts minuscules, pas des planificateurs de navigation optimisés pour WebBrain. Le résultat utile, c'est la forme des erreurs.
---

## Ce que nous avons exécuté

Les deux exécutions utilisaient la même base figée de WebBrain du 23 mai 2026 que celle employée par le tableau des planificateurs publié : le prompt système de Claude Sonnet 4.6 et son schéma de 41 outils, avec le hash système `5c4fac1387025050`. Le point de terminaison était un serveur local compatible avec OpenAI sur `http://localhost:8000`.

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

Une remarque sur le nommage : le second serveur local annonçait `lfm2.5-350m` avec la racine `LiquidAI/LFM2.5-350M`, c'est donc le libellé utilisé ici.

Fichiers de résultats :

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Résultats en tête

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
| Temps total à la concurrence 16 | 71s | 12s |

Le signal positif net : les deux modèles étaient utilisables via le chemin API compatible avec OpenAI. Il n'y a eu aucun échec de requête, et l'exécution 230M a émis un appel d'outil analysé sur chaque cas.

Le signal du planificateur est bien plus faible. Aucun modèle n'a produit de correspondance exacte avec le premier appel idéal du benchmark. Les deux n'ont correspondu au nom d'outil idéal que quatre fois. Face à la référence du premier outil de Sonnet 4.6, le checkpoint 350M s'en est mieux sorti que le checkpoint 230M, mais les deux restent très en dessous des petits modèles optimisés et suiveurs d'instructions déjà présents dans le tableau.

## Comment ils ont échoué

Le checkpoint 230M est syntaxiquement avide et stratégiquement étroit. Il appelle des outils en permanence, mais retombe toujours sur l'inspection :

| Outil | Appels de LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| tous les autres premiers outils | 12 |

C'est pourquoi il compte 100 appels d'outils analysés mais seulement 19 % d'alignement sur le premier outil de Sonnet. Il sait souvent qu'un agent de navigation devrait utiliser un outil, mais il ne sait pas encore quelle première action correspond à l'intention de l'utilisateur. Les consignes de navigation directe, les pages internes du navigateur et les tâches de recherche devenaient fréquemment une inspection générique de la page.

Le checkpoint 350M est plus varié et plus proche de Sonnet, mais moins discipliné côté schéma :

| Outil ou sortie | Appels de LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| aucun appel d'outil | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| tous les autres premiers outils | 18 |

Cette variété l'aide à atteindre 25 % d'alignement sur le premier outil de Sonnet, mais elle produit aussi davantage de noms d'outils invalides ou non figés : `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha` et `delete_all_emails` ne font pas partie du schéma figé de 41 outils. Pour un planificateur d'agent de navigation, c'est un problème de fine-tuning avant d'être un problème de raisonnement.

## Contexte par rapport aux lignes de l'ancien LFM et du Qwen minuscule

La comparaison la plus utile n'est pas avec le haut du classement. Elle est avec les autres petits modèles ou modèles orientés efficacité.

| Modèle | Appels analysés | Noms valides | Nom idéal | Sonnet tous | Sonnet avec outil | Médiane |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M raw | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M raw | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

L'exécution antérieure de LFM 2.5-8B-A1B reste le meilleur point de comparaison Liquid pour un usage réel du planificateur. Elle correspondait à Sonnet sur 40 % de tous les cas et comptait 23 correspondances de nom d'outil idéal. Les checkpoints bruts minuscules n'atteignent pas ce niveau.

Qwen 3.5 0.8B est la base minuscule la plus tranchante. Même avec moins d'un milliard de paramètres, il garde une discipline des outils valides plus élevée et un alignement nettement meilleur avec Sonnet que n'importe quelle exécution LFM brute minuscule. Cela ne rend pas les LFM minuscules inintéressants. Cela montre que l'échelle brute à 230M ou 350M ne suffit pas pour la planification de navigation sans post-entraînement spécifique à la tâche.

## Ce que cela signifie

Ces exécutions ne doivent pas être lues comme « LFM est mauvais avec les outils ». Elles ressemblent plutôt à un diagnostic avant fine-tuning. Le benchmark de WebBrain pose une question de planification du premier tour très précise : étant donné un état du navigateur, une consigne utilisateur et 41 outils disponibles, choisir le premier outil et ses arguments. On n'attend pas des modèles bruts minuscules qu'ils aient cette politique intégrée.

Ce qu'ils montrent est encourageant d'une manière plus étroite :

- Le chemin de service local fonctionne proprement avec l'exécuteur compatible OpenAI de WebBrain.
- Le modèle 230M a fortement appris le comportement « émettre un appel d'outil », même s'il abuse de l'inspection.
- Le modèle 350M a un vocabulaire d'actions plus large et un meilleur alignement avec Sonnet, mais a besoin d'un contrôle du schéma.
- Les deux exécutions sont assez petites pour que les expériences de fine-tuning soient bon marché et rapides.

Pour WebBrain, la prochaine expérience intéressante n'est pas de continuer à benchmarker ces checkpoints bruts tels quels. C'est de les optimiser sur des traces de planificateur de navigation puis de relancer le même harnais figé. Si un modèle 230M ou 350M peut être entraîné à sortir du réflexe `get_accessibility_tree` et à suivre le schéma de façon fiable, il devient un candidat bien plus intéressant de planificateur sur l'appareil.

Le mot de la fin : les LFM bruts minuscules ne sont pas des planificateurs de navigation prêts. Ce n'est pas grave. Ce sont le genre de modèles que l'on optimise en un planificateur, et cette exécution nous donne une photographie compacte de l'avant. Le nouveau [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) de Liquid renforce cet argument : si un modèle 230M peut performer aussi bien que le checkpoint 350M tout en étant environ 33 % plus petit, il devrait devenir la cible LFM minuscule par défaut pour les expériences de fine-tuning. Pour un usage de petits modèles bruts sans fine-tuning, en revanche, Qwen 3.5 0.8B reste le standard de facto à battre.

Étiquettes : #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
