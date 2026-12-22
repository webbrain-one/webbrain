---
title: >
  Gemma 4 12B QAT est assez rapide pour WebBrain, mais Qwen 3.5 9B route encore un peu mieux
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  Nous avons testé google/gemma-4-12B-it-qat-w4a16-ct via vLLM contre le harnais gelé de premier appel d'outil de l'agent de navigation de WebBrain à la concurrence 8, puis exécuté la même sonde de vision utilisée dans les billets précédents sur les modèles locaux.
excerpt: >
  Gemma 4 12B QAT s'impose comme un planificateur local WebBrain très rapide : 92/100 appels analysés, 14% d'exactitude, 33% de correspondance de nom d'outil, 0.43s de médiane par requête, et une sonde de vision fonctionnelle mais imparfaite.
titleTag: >
  Benchmark du planificateur WebBrain Gemma 4 12B QAT - Blog WebBrain
ogTitle: >
  Gemma 4 12B QAT est un planificateur local WebBrain rapide
ogDescription: >
  Le run Gemma 12B QAT dépasse le résultat plus ancien de Gemma 4 12B Coder Fable5 Composer 2.5, mais Qwen 3.5 9B garde une légère avance en qualité de routage.
twitterTitle: >
  Benchmark du planificateur WebBrain Gemma 4 12B QAT
twitterDescription: >
  92 appels analysés, 14 premières actions exactes, 0.43s de médiane et une sonde de vision mitigée pour Gemma 4 12B QAT sur vLLM.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  Nous avons exécuté **google/gemma-4-12B-it-qat-w4a16-ct** via le harnais gelé de planificateur à premier appel d'outil de WebBrain sur le serveur vLLM local en cours d'exécution sur le port 8000. Le résultat constitue un niveau intermédiaire utile : bien plus rapide que l'ancien run de Gemma 4 12B Coder Fable5 Composer 2.5 et plus fort en routage, mais encore un petit cran derrière Qwen 3.5 9B sur la qualité stricte de la première action.
---

## Ce que nous avons exécuté

Le serveur vLLM en direct rapportait :

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

La commande du planificateur était le même harnais hérité gelé utilisé dans le billet récent sur Gemma 4 31B QAT, avec une différence opérationnelle importante : ce run utilisait la concurrence 8 parce que cette instance vLLM est actuellement configurée pour autoriser huit requêtes parallèles.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Cela signifie 100 prompts d'agent de navigation en un seul tour, le system prompt WebBrain de Claude Sonnet 4.6 du 23 mai et le schéma à 41 outils, la compatibilité héritée des appels texte, sans champ `tools` natif OpenAI, et jusqu'à huit requêtes actives à la fois.

La réexécution propre a terminé les 100 cas sans erreurs de transport en 7.7 secondes de temps réel. Les chiffres de latence ci-dessous restent des latences de réponse par cas, et non le temps réel divisé par 100.

Fichiers de résultats :

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## Le résultat

| Métrique | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels analysés | 92/100 |
| Correspondance exacte du premier appel | 14/100 |
| Correspondance du nom d'outil | 33/100 |
| Latence moyenne | 0.52s |
| Latence médiane | 0.43s |
| Latence p95 | 0.73s |
| Cas le plus lent | 2.70s |
| Temps réel du benchmark | 7.7s à la concurrence 8 |

Le modèle est décidé : seulement huit réponses sans outil, et aucune défaillance de requête dans le run final. Il garde l'habitude connue des planificateurs locaux de surlecture de la page avant d'agir : `get_accessibility_tree` a été le premier outil dans 43 cas.

## Le tableau des modèles locaux voisins

C'est le niveau de comparaison le plus utile pour le run 12B QAT. Le tableau utilise le même scoring strict `idealFirstToolCall` que le benchmark QAT précédent, plus l'alignement des noms d'outil par référence Sonnet utilisé par l'ancien leaderboard local.

| Modèle | Voie de serving | Appels analysés | Exact | Nom | Correspondance Sonnet | Sonnet outillé | Médiane | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

La lecture claire :

- Face à **Qwen 3.5 9B**, Gemma 4 12B QAT est plus rapide et compte deux appels analysés de plus, mais Qwen gagne encore la qualité stricte d'action de justesse : +1 correspondance exacte, +2 correspondances de nom d'outil et +3 points de référence Sonnet.
- Face à **Gemma 4 12B Coder Fable5 Composer 2.5**, le modèle QAT est le meilleur planificateur d'agent de navigation : +5 correspondances exactes, +7 correspondances de nom d'outil, +6 points de référence Sonnet et une latence médiane environ 4.4x plus basse.
- Face à **Gemma 4 31B QAT**, le modèle 12B est clairement le niveau inférieur. Il est plus rapide dans ce run à la concurrence 8, mais le modèle 31B garde une vraie avance en qualité : +5 correspondances exactes, +4 correspondances de nom d'outil et +10 points de référence Sonnet.

Le checkpoint 12B QAT n'est donc pas le nouveau leader local du routage. C'est le meilleur petit planificateur Gemma.

## Ce que change la concurrence 8

Le run a été volontairement saturé. Avec `--concurrency 8`, le harnais garde jusqu'à huit requêtes de chat-completion en vol, ce qui explique que le replay complet des 100 cas se termine en 7.7 secondes et que l'utilisation du GPU paraisse plus élevée que dans une boucle de navigation WebBrain normale.

C'est utile pour tester le débit, mais ce n'est pas le comportement habituel d'un onglet d'extension interactif. Pour le ressenti produit, la latence médiane par cas compte davantage : 0.43s ici est confortablement interactif. Pour le dimensionnement du serveur, le temps réel compte : vLLM avale le replay gelé très vite quand il regroupe les prompts parallèles.

## Sonde de vision

La même capture fixe de vérification de mot de passe Google a été envoyée via `test/vision-probe.mjs` :

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Chronométrage :

| Métrique de la sonde de vision | Valeur |
| --- | ---: |
| TTFT | 1.90s |
| Temps total | 3.49s |
| Tokens de prompt | 595 |
| Tokens de complétion | 176 |

Ce qu'il a bien vu :

- la page de vérification du mot de passe du compte Google,
- le champ de mot de passe et sa valeur vide,
- la case "Show password",
- les actions "Try another way" et "Next",
- l'état d'erreur de mot de passe en rouge et le texte "Enter a password".

Ce qu'il a manqué :

- Il a mal lu `esokullu@gmail.com` en `ewakullu@gmail.com`.
- Il a quand même écrit `Blockers: None`, alors qu'un champ de mot de passe vide sur un écran de vérification bloque évidemment la progression.

Cela rend le résultat de vision exploitable pour la conscience de l'état de la page, mais pas assez propre pour un routage sensible aux identifiants. Comparé au run de vision précédent de Qwen 3.5 9B, l'endpoint Gemma 12B QAT coûte beaucoup moins cher en tokens d'image et est plus rapide de bout en bout, mais l'OCR d'interface et la classification de la puce de compte de Qwen restent plus forts. Comparé à Gemma 4 31B QAT, le temps total est presque identique, mais le modèle 12B perd la chaîne du compte.

## Ce que cela change

Gemma 4 12B QAT est désormais le résultat local Gemma que j'utiliserais quand le modèle 31B est trop gros et que la build 12B Coder plus ancienne est l'alternative. Il est nettement meilleur que ce run Coder pour le routage de la première action et assez rapide pour que la boucle de navigation paraisse immédiate.

Il ne détrône pas Qwen 3.5 9B comme petit planificateur local au profil de routage le plus propre. Qwen fait encore de légèrement meilleurs choix de premier outil dans ce replay sauvegardé. La raison de choisir Gemma 4 12B QAT est la vitesse, la cohérence de la famille Gemma et une voie de vision fonctionnelle économe en tokens. La raison de choisir Qwen 3.5 9B est un meilleur comportement affordance/OCR et un avantage petit mais réel en qualité de première action.
