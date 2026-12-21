---
title: Spark X2.5 contre MiniCPM5 : trois modèles compacts d'outils de navigateur testés
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: Tests sur RTX 5090 de Spark-X2.5-4B, MiniCPM5-2B et Spark-X2.5-1.7B, suivis d'une comparaison Compact complète de 15 modèles.
excerpt: Trois nouvelles exécutions officielles en Q4 GGUF sur les mêmes entrées Compact sauvegardées, avec correspondance stricte des actions, scores souples par famille d'outils et le tableau historique complet.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Nous avons exécuté **Spark-X2.5-4B, MiniCPM5-2B et Spark-X2.5-1.7B** en local sur une RTX 5090 avec les fichiers GGUF Q4_K_M officiels. Spark-X2.5-4B domine les trois sur la correspondance stricte de l'action suivante avec **11/89**. Spark-X2.5-1.7B domine la mesure plus souple de la famille d'outils avec **37/89 (41.6%)**.

## Comparaison 1 : les trois nouvelles exécutions

La suite comporte 100 prompts de premier tour et 100 scénarios amorcés. Onze scénarios Dev sont hors du mode Compact, laissant **89 scénarios notés**. Strict signifie que le nom de l'outil de référence **et ses arguments** correspondent. Souple ajoute les correspondances de nom seul et la prose terminale créditée comme la famille d'outils attendue. La couverture des appels structurés mesure le format de sortie ; aucune de ces colonnes ne mesure les tâches de navigateur accomplies.

| Modèle | Paramètres | Appels structurés du premier tour (/100) | Action exacte stricte (/89) | Correspondance souple par famille d'outils (/89) | Taux souple |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (nouveau Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (nouveau Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (nouveau Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |

Les trois ont utilisé les mêmes entrées sauvegardées, le même backend, la même quantification, la même taille de contexte, les mêmes réglages d'échantillonnage et une requête à la fois. Les trois fichiers GGUF totalisent **4.91 GiB**, et leurs empreintes SHA-256 correspondaient aux empreintes LFS des éditeurs. Les exécutions de contrôle ont servi à vérifier le service et l'analyse ; le tableau n'utilise que les suites complètes.

## Ce que montrent les réponses

Une couverture élevée des appels d'outils masque une forte préférence pour l'inspection de la page. Spark 4B a appelé `get_accessibility_tree` sur 78 des 100 prompts de premier tour, MiniCPM sur 84 des 100 et Spark 1.7B sur 88 des 100. Leurs scores exacts de référence au premier tour étaient de 5, 2 et 1 sur 100, respectivement. Inspecter peut être raisonnable, mais diffère souvent de l'action suivante demandée par la référence.

| Modèle | Référence exacte du premier tour (/100) | Appels d'arbre du premier tour (/100) | Antipatrons de scénario (/89) | Erreurs de transport | Limites de longueur de sortie |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Les antipatrons signalent de mauvaises actions suivantes spécifiques dans la suite complète, notamment les boucles de nouvelle tentative, la pagination et les erreurs de confirmation. Ce ne sont pas exclusivement des échecs d'injection de prompt. Le score souple inclut 9, 18 et 24 crédits de prose seule pour Spark 4B, MiniCPM et Spark 1.7B. Ces crédits ne prouvent pas que le modèle achèverait la tâche ni résisterait à une attaque dans un navigateur en direct.

Deux réponses ont atteint le plafond de 4,096 tokens : le scénario météo en allemand de MiniCPM (072) a été noté `no_tool`, tandis que le résumé turc répétitif de Spark 1.7B (073) a quand même reçu `ideal_name` parce que l'action attendue était terminale. Les deux sorties sont conservées. L'avance souple de Spark 1.7B demande donc une attention particulière : 24 de ses 37 crédits sont de la prose seule, et le noteur ne juge pas la qualité factuelle de cette prose.

## Comparaison complète, y compris les exécutions précédentes

Le tableau ci-dessous compare **15 modèles**, triés par score strict puis par score souple. Il inclut les modèles de la comparaison Compact précédente et des rapports Compass Tiny v1 et v2. Qwen3.5-9B, omis de la mise à jour dix modèles, est de nouveau inclus.

| Modèle | Paramètres | Appels structurés du premier tour (/100) | Action exacte stricte (/89) | Correspondance souple par famille d'outils (/89) | Taux souple |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B déclaré | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (nouveau Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (nouveau Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (nouveau Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

L'exécution précédente de Qwen3.8-27B reste en tête sur la correspondance stricte à 17/89 ; aucune de ces trois nouvelles exécutions ne la dépasse. L'exécution précédente de Gemma 4 E2B conserve le score souple le plus élevé à 45/89. Ce sont des points de comparaison historiques : les révisions de modèles, les temps d'exécution, la précision, la concurrence et certaines procédures de récupération du transport diffèrent. Les anciens scores sont conservés tels que publiés, sans réexécution ni renotation.

## Méthode et reproductibilité

Le prompt livré a changé après le 7 septembre. Pour garder ce round aligné sur la comparaison précédente, nous avons rejoué les messages par cas sauvegardés du 7 septembre et les 24 schémas d'outils Act. Les 15 schémas Ask ont été récupérés depuis la source du 7 septembre au commit `5e12c0003`. L'instantané conserve les historiques amorcés, les actions de référence des scénarios et les 11 cas ignorés. L'audit vérifie les 600 enregistrements de cas de la suite complète, les 567 requêtes réellement envoyées, leurs charges utiles, les identités des modèles de réponse et les notes des scénarios.

Le service a utilisé le runtime CUDA llama.cpp de LM Studio **2.46.0**, avec les modèles de chat natifs intégrés et son analyseur d'outils compatible OpenAI. Réglages : **réflexion désactivée**, graine **3407**, température Act **0.15**, température Ask **0.3**, top-p **1**, top-k **0**, min-p **0**, pénalité de répétition **1**, contexte **32,768** et au plus **4,096 tokens générés**. Nous avons conservé les corps de requête complets et les réponses de l'API. Les actions de navigateur n'ont pas été exécutées. Cela teste une configuration fixe de routage de navigateur ; ce n'est pas une reproduction des benchmarks en mode réflexion ou échantillonnage recommandé des fiches de modèles.

L'action de référence rédigée par Sonnet est une cible de régression, pas un oracle pour toute stratégie de navigateur raisonnable. Il s'agit d'une seule exécution par nouveau modèle, et les lignes historiques ne constituent pas une comparaison de vitesse contrôlée.

| Modèle | Dépôt GGUF officiel | Révision épinglée | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

La fiche de modèle actuelle de MiniCPM déclare 2,516,756,480 paramètres au total ; le nouveau tableau arrondit ce chiffre à 2.52B. Les étiquettes historiques de paramètres sont conservées telles que publiées. Consultez les fiches de modèle d'origine pour [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) et [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

Téléchargez les [données de comparaison](/blog/spark-minicpm-compact-tool-routing/comparison.json). Les requêtes sauvegardées, les réponses, les empreintes par cas, les réglages d'exécution et le générateur de rapport se trouvent sous `test/llm`. Reproduisez la comparaison préparée avec :

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

L'exécuteur attend les fichiers GGUF épinglés dans le répertoire de modèles de LM Studio ; `GGUF_MODEL_ROOT` et `LLAMA_SERVER` remplacent le répertoire de modèles et le runtime. Il refuse d'écraser les exécutions terminées ; reproduisez dans une copie de travail séparée avec les répertoires de résultats datés de ce round et les fichiers de métadonnées d'exécution mis de côté. Les résultats précédents proviennent de la [comparaison de dix modèles](/blog/compact-tool-routing-models-compared), de [Compass Tiny v1](/blog/webbrain-compass-tiny-v1) et de [Compass Tiny v2](/blog/webbrain-compass-v2).
