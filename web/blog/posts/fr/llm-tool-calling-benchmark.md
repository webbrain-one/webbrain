---
title: >
  13 LLM, 100 tâches de navigateur, deux références : quel modèle choisit vraiment le bon outil ?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Nous avons évalué 13 LLM locaux et par API sur 100 tâches réelles d'appel d'outils d'un agent de navigateur, face au vote consensuel et face à Claude Sonnet 4.6. Le vainqueur dépend de la question que l'on pose.
excerpt: >
  Nous avons évalué 13 modèles locaux et par API sur 100 tâches réelles d'appel d'outils d'un agent de navigateur, face au vote consensuel et face à Claude Sonnet 4.6. Le vainqueur au consensus (Qwen 3.6-35B-A3B à 94%) n'est pas le vainqueur de la concordance avec Sonnet (Qwen 3.6-27B à 77%) — et cet écart apprend quelque chose d'utile sur ce que « correct » veut dire pour l'appel d'outils.
titleTag: >
  13 LLM, 100 tâches de navigateur, deux références : quel modèle choisit vraiment le bon outil ? - Blog WebBrain
ogTitle: >
  13 LLM, 100 tâches de navigateur : quel modèle choisit le bon outil ?
ogDescription: >
  Évaluation de 13 modèles sur de vraies tâches d'agent de navigateur face au vote consensuel et à Claude Sonnet 4.6. Le vainqueur au consensus n'est pas le vainqueur de la concordance avec Sonnet.
twitterTitle: >
  13 LLM, 100 tâches de navigateur : quel modèle choisit le bon outil ?
twitterDescription: >
  Vainqueur au consensus ≠ vainqueur de la concordance avec Sonnet. Données complètes et explorateur interactif inclus.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Nos billets précédents portaient sur la vision — quel modèle lit le mieux une capture d'écran. Celui-ci traite de l'autre moitié d'un agent de navigateur : **l'usage des outils et le raisonnement**. Nous avons fait passer 100 prompts réels de WebBrain à 13 modèles et les avons notés de deux façons : face au consensus majoritaire et face à Claude Sonnet 4.6. Le vainqueur au consensus n'est pas le vainqueur de la concordance avec Sonnet — et cet écart apprend quelque chose d'utile sur ce que « correct » veut dire pour l'appel d'outils.
---

## La configuration

WebBrain route l'automatisation du navigateur par appels d'outils — `click`, `type`, `scroll`, `navigate`, etc. Le LLM planificateur voit une description de page et un prompt utilisateur, puis choisit un outil et ses arguments. Nous avons collecté 100 prompts représentatifs issus de sessions réelles et les avons fait passer à 13 modèles, la plupart auto-hébergés sur du matériel local via llama.cpp et vLLM, plus un modèle par API (MiniMax M2.7 via OpenRouter).

Chaque modèle a reçu le même prompt système, le même contexte de page et la même consigne utilisateur. Nous avons enregistré le premier choix d'outil, la latence, le nombre de tokens et le coût.

## Deux façons de noter

Il n'existe pas de vérité terrain annotée à la main pour ces 100 prompts. Nous avons donc utilisé deux signaux de référence :

- **Vote consensuel** — pour chaque prompt, retenir l'outil choisi par la majorité des 13 modèles. Noter ensuite chaque modèle selon la fréquence à laquelle il s'accorde avec la majorité.
- **Concordance avec Sonnet 4.6** — utiliser Claude Sonnet 4.6 (par API) comme référence solide. Noter chaque modèle selon la fréquence à laquelle son choix coïncide avec celui de Sonnet.

Aucune n'est parfaite. Le consensus récompense la popularité, pas la justesse — si la plupart des modèles font la même erreur, le consensus est faux. Sonnet est un modèle puissant mais pas infaillible, et il peut avoir des préférences stylistiques qui diffèrent d'alternatives tout aussi valables. Utiliser les deux références fait apparaître les modèles *robustes* (en accord avec la foule) par opposition aux modèles *alignés sur une référence solide* (qui suivent le jugement de Sonnet).

## Résultats : classement au consensus

| # | Modèle | Accord | Taux d'appels d'outils | Taux d'outils valides |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**Les deux modèles Qwen 3.6 excellent ici.** Le MoE 35B-A3B domine le consensus à 94%, et le modèle dense 27B suit de près à 87%. L'architecture MoE compte pour le déploiement : 35B au total mais seulement 3B actifs, ce qui lui permet de tourner sur du matériel modeste tout en s'appuyant sur un vivier de paramètres bien plus vaste. La quantification int4 de Gemma 4 d'Intel rejoint aussi le haut du classement. En dessous, la plupart des modèles se regroupent dans la plage 78–86%. Les modèles sous 4B (0.8B et 2B) s'effondrent — ils *effectuent* quand même des appels d'outils à des taux élevés, mais choisissent le mauvais outil près d'une fois sur deux.

## Résultats : concordance avec Sonnet 4.6

| # | Modèle | Concordance (toutes) | Concordance (outils seuls) | Taux d'appels d'outils |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">référence</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Ici le classement se redistribue. **Qwen 3.6-27B** (le modèle dense, pas le MoE) prend la première place à 77% de concordance, à égalité avec MiniMax — ce qui fait du 27B le plus précis des deux modèles Qwen mesuré face à une référence de pointe. Le champion du consensus, Qwen 3.6-35B-A3B, retombe à la 6ᵉ place à 70%.

## L'écart intéressant

Un même modèle peut être 1ᵉʳ au consensus et 6ᵉ en concordance avec Sonnet. Que se passe-t-il ?

Qwen 3.6-35B-A3B est le modèle avec lequel les autres modèles sont le plus d'accord — il ancre le consensus. Mais Sonnet 4.6 fait souvent des choix *différents* que le MoE 35B ne suit pas. Le 27B dense suit Sonnet de plus près, peut-être parce que Sonnet est aussi un modèle dense et qu'ils partagent des schémas de raisonnement similaires dans les cas ambigus.

<div class="callout">
<strong>Ce que cela signifie en pratique :</strong> si vous construisez un agent de navigateur auto-hébergé et que vous voulez le modèle qui fait les choix les plus sûrs et les plus prévisibles, Qwen 3.6-35B-A3B est votre meilleur pari — c'est celui dont tout le monde s'accorde. Si vous voulez le modèle dont le jugement ressemble le plus à celui d'un modèle par API de pointe, le Qwen 3.6-27B dense est plus proche du raisonnement de Sonnet. Les deux stratégies sont valides. Choisissez selon que vous valorisez la sûreté du consensus ou l'alignement sur la pointe.
</div>

## Autres constats

### Les modèles Qwen sous 4B ne sont pas prêts pour l'appel d'outils

Qwen 3.5-0.8B et 3.5-2B maintiennent tous deux des taux d'appels d'outils supérieurs à 82% — ils *essaient* d'appeler des outils. Mais ils choisissent le mauvais entre 43% et 53% du temps. Un taux d'appels élevé avec une précision faible est pire que de refuser d'appeler, car l'agent agit avec assurance sur la mauvaise action.

### Gemma 4 est ultra-rapide

Les modèles Gemma 4 sont les gagnants de la latence sur toute la ligne. Les temps de réponse médians tournent autour de 450–630 ms sur llama.cpp — les plus rapides de tout le test. Les modèles Qwen sont nettement plus lents, le 27B dense à ~10.3 secondes étant de loin le plus lent. Nous n'avons appliqué aucune optimisation d'inférence (décodage spéculatif, batch continu, réglage de la quantification) aux modèles Qwen, il y a donc une marge pour combler cet écart. Mais en l'état, si vous avez besoin d'un routage d'outils en moins d'une seconde, Gemma 4 est la réponse.

### MiniMax M2.7 : solide mais avec des compromis

MiniMax M2.7 arrive à égalité en tête de la concordance avec Sonnet à 77% et obtient de bons scores au consensus. C'est un véritablement bon modèle d'appel d'outils. Mais il n'a aucune capacité de vision, et c'est un modèle bien plus gros en paramètres — vous ne pouvez pas l'auto-héberger sur du matériel grand public. Pour un agent de navigateur qui a besoin à la fois du routage d'outils *et* de la compréhension de captures d'écran, MiniMax ne peut remplir qu'un de ces rôles. Il a coûté $0.16 pour la série complète de 100 prompts via OpenRouter, ce qui est bon marché pour une API mais infiniment plus que les modèles auto-hébergés à $0.

### Nemotron Omni 30B est solide

Le Nemotron Omni 30B-A3B de NVIDIA ne domine aucun classement ici, mais c'est un choix fiable de milieu de gamme à 53% de consensus et 66% de concordance avec Sonnet. Son taux d'appels d'outils plus faible (76%) signifie qu'il est plus prudent dans le routage — il renonce parfois à choisir un outil plutôt que de deviner mal. Pour les cas d'usage où les faux positifs sont coûteux, cette prudence a de la valeur.

### Qwen 3.5-4B : la plus grande surprise du benchmark

C'est le résultat qui nous a vraiment surpris. Avec seulement 4B de paramètres, Qwen 3.5-4B atteint 86% d'accord au consensus et 73% de concordance avec Sonnet — de quoi rivaliser avec des modèles 7 fois plus gros. Il dépasse le Qwen 9B sur les deux métriques. Il bat toutes les variantes de Gemma 4 au consensus. Il devance même MiniMax de justesse en concordance avec Sonnet. Pour la quantité de VRAM qu'il utilise (≤8 GB), la qualité d'appel d'outils est remarquable. Si vous construisez un agent de navigateur sur du matériel contraint, ce tout petit modèle mérite une sérieuse considération.

### Sous 2B : Gemma 4-E2B est le meilleur des petits

Dans la plus petite catégorie de poids (moins de 2B de paramètres), Gemma 4-E2B bat clairement Qwen 3.5-0.8B et 3.5-2B. Il atteint 82% d'accord au consensus là où les deux modèles Qwen sous 2B n'obtiennent que 43–49%. L'E2B a aussi la latence la plus rapide de tout le benchmark. Il n'est pas assez précis pour être utilisé sans supervision, mais si vous avez besoin d'un tout petit modèle pour du pré-filtrage ou du routage spéculatif sur du matériel très limité, Gemma 4-E2B est la seule option sous 2B qui vaille d'être considérée.

## Explorer les données brutes

Toutes les données du benchmark sont ouvertes. Le dépôt contient des tableurs et un explorateur HTML interactif qui permet de creuser les différences par tâche :

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Fichiers inclus :

- `llm_browser_agent_vs_consensus.xlsx` — benchmark de consensus complet avec détail par tâche
- `llm_browser_agent_vs_sonnet.xlsx` — comparaison avec Sonnet 4.6 avec détail par tâche
- `llm_browser_agent_vs_sonnet_simple.html` — classement interactif et matrice par tâche (à ouvrir localement dans un navigateur)

## Ce que nous en faisons

WebBrain utilise déjà Qwen 3.6-35B-A3B comme planificateur par défaut pour les déploiements auto-hébergés. Ce benchmark confirme ce choix pour un routage sûr par consensus. Nous explorons aussi une approche hybride : utiliser le MoE pour un routage rapide sur les prompts sans ambiguïté, et retomber sur le 27B dense (ou un appel API vers Sonnet) dans les cas ambigus où le jugement de pointe compte plus que la vitesse.

Les données par tâche ont aussi révélé des catégories de prompts précises où tous les modèles locaux divergent de Sonnet — ce sont des candidats à des prompts système améliorés ou à des exemples few-shot dans le pipeline d'appel d'outils.

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent
