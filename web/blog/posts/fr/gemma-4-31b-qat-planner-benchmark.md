---
title: >
  Gemma 4 31B QAT devient discrètement le meilleur planificateur Gemma local que nous ayons testé
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  Nous avons testé google/gemma-4-31B-it-qat-w4a16-ct via vLLM contre le harnais gelé de premier appel d'outil de l'agent navigateur de WebBrain. Il progresse par rapport à l'ancienne exécution Gemma 4 31B int4 et devance de justesse Qwen 3.6 27B en qualité stricte de première action tout en tournant bien plus vite.
excerpt: >
  Gemma 4 31B QAT n'est pas commercialisé comme une nouvelle génération, mais dans le bench des planificateurs locaux de WebBrain il se comporte comme une amélioration significative : 95/100 appels analysés, 19% d'exactitude, 37% de correspondance de nom d'outil et une latence médiane de 0.55s.
titleTag: >
  Gemma 4 31B QAT benchmark planificateur WebBrain - Blog WebBrain
ogTitle: >
  Gemma 4 31B QAT devient le meilleur planificateur Gemma local que nous ayons testé
ogDescription: >
  L'exécution QAT w4a16 de Gemma 4 31B améliore le résultat antérieur de Gemma 31B int4 et bat de justesse Qwen 3.6 27B en qualité stricte de première action.
twitterTitle: >
  Gemma 4 31B QAT benchmark planificateur WebBrain
twitterDescription: >
  QAT fait de Gemma 4 31B un planificateur local d'agent navigateur plus performant et plus rapide.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  Nous avons exécuté **google/gemma-4-31B-it-qat-w4a16-ct** dans le même harnais gelé de premier appel d'outil WebBrain que nous utilisons pour comparer les planificateurs locaux. Le résultat est modeste en marketing et grand en pratique : la build QAT améliore le résultat antérieur de Gemma 4 31B int4, devance de justesse Qwen 3.6 27B en qualité stricte de première action, et ce faire avec une latence médiane inférieure à la seconde.
---

## Ce que nous avons exécuté

Le point d'accès était un serveur vLLM local exposant :

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Nous avons utilisé le même harnais gelé de planificateur hérité que dans le dernier article sur les modèles locaux :

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Cela signifie 100 prompts mono-tour d'agent navigateur, le prompt système WebBrain de Claude Sonnet 4.6 du 23 mai et le schéma à 41 outils, la compatibilité héritée des appels texte, sans champ `tools` natif OpenAI, et une seule requête active à la fois.

Les fichiers de résultats sont dans :

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## Le résultat

| Métrique | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Appels analysés | 95/100 |
| Correspondance exacte du premier appel | 19/100 |
| Correspondance de nom d'outil | 37/100 |
| Latence moyenne | 0.67s |
| Latence médiane | 0.55s |
| Latence p95 | 1.07s |
| Cas le plus lent | 5.01s |
| Mémoire GPU observée | ~30.1 GB utilisés sur RTX 5090 |

C'est le meilleur résultat de planificateur local de la famille Gemma que nous ayons enregistré à ce jour.

L'ancienne exécution Gemma 4 31B int4 AutoRound était déjà utile, mais la build QAT améliore chaque métrique de première action qui compte ici :

| Modèle | Appels analysés | Exact | Nom | Médiane | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

L'amélioration n'est pas qu'un nettoyage de formatage. Le modèle QAT a réduit les réponses sans outil de 12 à 5, augmenté les correspondances exactes du premier appel de 5 points et légèrement réduit l'habitude trop prudente de `get_accessibility_tree`, de 45 appels à 41. Il inspecte encore souvent les pages, mais il est moins susceptible de caleter avant de faire un premier mouvement exploitable.

## La comparaison avec Qwen 3.6 27B

C'est la partie qui rend cette exécution intéressante au-delà de la famille Gemma.

| Modèle | Appels analysés | Exact | Nom | Latence médiane |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Donc oui : dans ce replay strict de première action, Gemma 4 31B QAT bat de justesse Qwen 3.6 27B en qualité. Ce n'est pas une dérouillée. C'est +3 appels analysés, +1 point d'exactitude et une égalité sur le score de noms d'outil. Mais la différence de latence n'a rien d'étroite : 0.55s de médiane contre 10.2s.

Cela lui donne un profil très différent du compromis habituel « plus gros modèle local est plus intelligent mais plus lent ». Ici, l'exécution Gemma QAT est à la fois légèrement meilleure et spectaculairement plus rapide dans cette configuration vLLM.

Le nommage est aussi rafraîchissant de littéralité. Cette amélioration aurait pu s'appeler « Gemma 4.1 31B » si elle avait été publiée comme une actualisation classique de checkpoint. Google a plutôt nommé le mécanisme : QAT. C'est probablement plus honnête. Le modèle ne prétend pas être une nouvelle génération ; c'est une variante orientée serving à quantification consciente qui se comporte comme une vraie amélioration de planificateur.

L'analogie avec le saut de Qwen 3.5 à Qwen 3.6 est utile, mais avec une réserve : nous n'avons pas d'exécution Qwen 3.5 27B enregistrée dans ce jeu de résultats WebBrain. Ce n'est donc pas un avant/après mesuré à la manière Qwen. C'est une analogie comportementale : la même famille de base semble soudain plus utile pour le routage d'agents parce que la variante déployée a déplacé la frontière pratique qualité-vitesse.

## Sonnet 4.6 comme référence

Le replay strict du premier appel idéal est utile, mais l'ancien benchmark WebBrain utilisait une autre référence : traiter Claude Sonnet 4.6 comme la vérité et demander à quelle fréquence chaque modèle a choisi le même premier outil.

Voici cette vue mise à jour avec les exécutions plus récentes. Les lignes originales de mai proviennent de l'export Sonnet publié. Les nouvelles lignes ont été notées contre les mêmes 100 choix de noms d'outil de Sonnet de cet export, donc ce tableau porte sur l'alignement du premier outil, pas sur l'égalité des arguments.

| # | Modèle | Correspondance totale | Correspondance quand Sonnet a utilisé un outil | Taux d'appels d'outil | Taux de noms valides | Médiane |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

C'est la version la plus forte du résultat QAT. Dans le tableau de référence Sonnet, Gemma 4 31B QAT égale le meilleur score tous cas du benchmark précédent et remporte le départage sur les 92 prompts où Sonnet appelait réellement un outil. Ce n'est qu'une petite avance en qualité, mais elle s'accompagne d'un énorme écart de latence : 0.55s de médiane pour QAT contre 10.2s pour Qwen 3.6 27B.

Les exécutions récentes de petits modèles spécialisés prennent aussi plus de sens avec cet angle. DiffusionGemma reste une histoire de vitesse, pas d'alignement maximal avec Sonnet. Gemma 4 12B Coder et North sont très analysables mais moins semblables à Sonnet dans le choix du premier outil. VibeThinker reste près du bas du classement, ce qui correspond à l'avertissement de sa propre fiche modèle sur l'appel d'outils et l'usage d'agents autonomes. Molmo2 8B n'est de fait pas un planificateur d'appels d'outils texte dans ce harnais.

## Sonde de vision

La sonde de vision a aussi réussi.

Face à la capture de vérification du mot de passe Google, Gemma 4 31B QAT a correctement identifié :

- la page de vérification du mot de passe du compte Google,
- le texte visible du compte,
- le champ de mot de passe et sa valeur vide,
- la case « Show password »,
- l'état d'erreur « Enter a password ».

Les mesures de temps étaient également solides :

| Métrique de la sonde de vision | Valeur |
| --- | ---: |
| TTFT | 1.31s |
| Temps total | 3.50s |
| Tokens de prompt | 595 |
| Tokens de complétion | 152 |

Un petit manquement : le modèle a indiqué "Blockers: None" alors qu'une invite d'authentification est évidemment un bloqueur pour continuer. Pour WebBrain, c'est le genre de détail qu'un ajustement ultérieur du prompt peut généralement resserrer. L'important est que le point d'accès a accepté l'entrée image et produit une légende structurée exploitable par le planificateur.

## Ce que cela change

Pour le tableau actuel des planificateurs locaux de WebBrain, Gemma 4 31B QAT se place désormais au-dessus de l'ancienne exécution Gemma 31B int4 et juste au-dessus de Qwen 3.6 27B en qualité stricte de première action.

Le classement général compte encore des routeurs d'actions plus forts. MiniMax M2.7, Sonnet 4.6 et Qwen 3.6 35B-A3B le devancent toujours en correspondance exacte ou par nom seul dans les exécutions enregistrées. Mais Gemma 4 31B QAT offre le meilleur équilibre que nous ayons vu dans un Gemma local : une analysabilité élevée, une sélection de première action compétitive, une vision fonctionnelle et une latence qui garde la boucle du navigateur interactive.

La conclusion nette : ce n'est pas seulement un fichier plus petit ou une astuce de serving plus rapide. Dans ce harnais, QAT a fait de Gemma 4 31B un meilleur planificateur d'agent navigateur.
