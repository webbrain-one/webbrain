---
title: >
  DiffusionGemma atteint une médiane de 0.35s dans le bench de planificateur local de WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code et VibeThinker-3B dans le harnais gelé de premier tool-call d'agent de navigateur de WebBrain.
excerpt: >
  Gemma 4 12B Coder, North Mini Code et DiffusionGemma ont tous terminé le bench hérité et gelé des tool-calls par des chemins de serving différents. DiffusionGemma a été la surprise de vitesse sous vLLM et a également réussi la sonde de vision, mais sa génération de type diffusion demande encore du travail de fiabilité spécifique à WebBrain. VibeThinker a confirmé son propre avertissement de fiche modèle : ce n'est pas un modèle de tool-calling pour agent de navigateur.
titleTag: >
  DiffusionGemma atteint une médiane de 0.35s dans le bench de planificateur local de WebBrain - Blog WebBrain
ogTitle: >
  DiffusionGemma atteint une médiane de 0.35s dans le bench de planificateur local de WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code et DiffusionGemma ont terminé l'exécution gelée du planificateur local de WebBrain ; DiffusionGemma est rapide mais pas encore assez fiable pour WebBrain, et VibeThinker n'est pas un modèle d'agent à tool-calling.
twitterTitle: >
  DiffusionGemma atteint une médiane de 0.35s dans le bench de planificateur local de WebBrain
twitterDescription: >
  Un passage pratique en serving local sur quatre nouveaux candidats planificateurs d'agent de navigateur pour WebBrain.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  Nous avons intégré quatre nouveaux candidats locaux au bench de WebBrain : **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** et **VibeThinker-3B**. Résultat pratique : Gemma et North ont tous deux terminé l'exécution héritée et gelée du premier tool-call en Q4, DiffusionGemma n'a pas pu emprunter le chemin normal du serveur llama.cpp mais a bel et bien terminé le harnais via vLLM à très grande vitesse, et VibeThinker a confirmé sa propre réserve : il n'est pas entraîné pour le tool-calling ni pour les agents autonomes. DiffusionGemma est prometteur, mais pas encore quelque chose que je mettrais dans le chemin par défaut de WebBrain.
---

## Ce que nous avons exécuté

Il ne s'agissait pas d'une course de classement. C'était une vérification de réalité du serving local : ces modèles peuvent-ils se placer derrière WebBrain comme planificateur de navigateur de première action ?

Pour les exécutions comparables, nous avons utilisé le harnais gelé de premier tool-call :

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Cela signifie :

- 100 prompts d'agent de navigateur en un seul tour.
- Le system prompt WebBrain de Claude Sonnet 4.6 du 23 mai et son schéma de 41 outils, gelés.
- Compatibilité héritée des appels en texte : aucun champ natif `tools` d'OpenAI n'est envoyé.
- Une seule requête active à la fois.
- Des GGUF `Q4_K_M` là où un chemin GGUF existe et peut tourner.

Les chiffres stricts ci-dessous ne notent que la première action du modèle. **Exact** signifie que le nom de l'outil et les arguments correspondent au premier appel attendu. **Name** signifie que le nom de l'outil correspond mais que les arguments diffèrent. **Parsed calls** mesure la fiabilité du format, pas l'exactitude.

## Résultats

| Modèle | Chemin de serving | Parsed calls | Exact | Name | Médiane | p95 | VRAM observée | Statut |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Exécution texte propre |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Exécution propre avec contournement du parser |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB réservées | Très rapide ; la sonde de vision fonctionne |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 séquences serveur | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB réservées | Noté, mais non recommandé |

Deux réserves sur la VRAM :

- Les chiffres llama.cpp sont des relevés observés sur un poste avec une RTX 5090, pas des mesures de laboratoire isolées. Ils incluent le contexte 32k, le déchargement complet sur GPU, flash attention quand il est disponible, le KV en q4 et un seul slot.
- Les chiffres vLLM ne sont pas les besoins mémoire minimaux des modèles. Le point de terminaison de DiffusionGemma a réservé presque toute la RTX 5090, et le serveur de VibeThinker était configuré avec un contexte de 64k et 8 séquences concurrentes.

## Gemma 4 12B Coder

Modèle : [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Fichier local :

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma a été l'exécution llama.cpp la plus propre de ce lot.

| Métrique | Valeur |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Parsed calls | 94/100 |
| Correspondance exacte du premier appel | 9/100 |
| Correspondance du nom d'outil | 26/100 |
| Latence moyenne | 2.34s |
| Latence médiane | 1.91s |
| Latence p95 | 2.81s |
| Cas le plus lent | 40.5s |
| VRAM observée | ~8.8-9.0 GB |

Le bon point est la fiabilité du format. Sous le chemin hérité gelé, Gemma a émis des appels analysables dans 94 cas sans erreurs de transport. Il a aussi été rapide : la plupart des requêtes tournaient autour de deux secondes.

La faiblesse est le choix de la première action. Il a appelé `get_accessibility_tree` 57 fois sur 100. C'est souvent un comportement sûr dans une vraie session de navigateur, mais ce benchmark attend l'action première attendue. Quand l'utilisateur demande explicitement d'aller quelque part, de chercher quelque chose ou d'ouvrir une page connue, « inspecter l'onglet vide actuel » est généralement trop conservateur.

Nous avons aussi exécuté `test/vision-probe.mjs` contre le même serveur. La sonde a échoué avec :

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Donc ce GGUF particulier n'est qu'un candidat planificateur texte dans la configuration actuelle.

## North Mini Code

Modèle : [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), GGUF Q4 issu de [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Fichier local :

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North s'est chargé avec succès dans la build llama.cpp actuelle préparée en étape :

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Mais le premier test de fumée a buté sur un problème de la couche de serving. Avec le template natif, North a généré une action pertinente :

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

Le point de terminaison OpenAI de llama.cpp l'a rejetée avant de renvoyer une réponse normale :

```text
The model produced output that does not match the expected peg-native format
```

Pour l'exécution comparable, nous avons relancé le serveur avec `--skip-chat-parsing` et ajouté dans le runner un extracteur d'actions brutes restreint au JSON de style North/Cohere. Le prompt est resté le même prompt hérité gelé, et aucun outil OpenAI structuré n'a été envoyé.

| Métrique | Valeur |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Parsed calls | 93/100 |
| Correspondance exacte du premier appel | 9/100 |
| Correspondance du nom d'outil | 24/100 |
| Latence moyenne | 3.30s |
| Latence médiane | 3.19s |
| Latence p95 | 4.02s |
| Cas le plus lent | 5.16s |
| VRAM observée | ~19.5 GB |

North était plus lent et beaucoup plus lourd que Gemma, mais plus stable que ne le laissait craindre le premier échec de template. Comme Gemma, il a fortement préféré `get_accessibility_tree` : 59 de ses 93 appels analysés utilisaient cet outil. Il a eu 7 réponses sans outil.

La sonde de vision a échoué de la même façon qu'avec Gemma :

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Donc North est également uniquement texte dans cette exécution locale.

## DiffusionGemma

Modèle : [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), point de terminaison vLLM basé sur `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. Nous avons aussi testé le GGUF Q4 de [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) pour la compatibilité llama.cpp locale.

Fichier local :

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma a été la surprise à la une.

L'attente en partant était simple : si le modèle peut conserver à peu près la même qualité d'action que Gemma 4 26B-A4B en tournant beaucoup plus vite, l'équilibre de l'agent local change. C'est globalement ce qui s'est passé. Il n'a pas battu l'ancienne exécution de Gemma 26B en qualité stricte d'action, mais il s'en est approché assez pour être intéressant et a été spectaculairement plus rapide une fois le serveur vLLM chaud.

| Métrique | Valeur |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Parsed calls | 79/100 |
| Correspondance exacte du premier appel | 10/100 |
| Correspondance du nom d'outil | 26/100 |
| Latence moyenne | 0.38s |
| Latence médiane | 0.35s |
| Latence p95 | 0.65s |
| Cas le plus lent | 0.88s |
| VRAM observée | ~32.0 GB réservées par vLLM |

Le premier test de fumée d'un seul cas a pris 8.8s et a choisi `about:extensions` au lieu du `about:addons` attendu par Firefox. Après ce chauffage, l'exécution complète des 100 cas s'est achevée en 37.8s de temps réel, la plupart des cas entre 200ms et 650ms. C'est la partie tape-à-l'œil : il se comporte comme un grand modèle local, mais le chemin vLLM chaud faisait davantage penser à un routeur léger.

La qualité était plus contrastée. Par rapport à l'exécution sauvegardée précédente de Gemma 4 26B-A4B, DiffusionGemma a :

- un score exact légèrement meilleur que Gemma 4 12B Coder et North Mini Code,
- le même score de nom d'outil de 26% que Gemma 4 12B Coder,
- une analysabilité inférieure à Gemma 26B, avec 21 réponses sans outil,
- une latence bien meilleure que toutes les autres exécutions locales de grande classe de ce tableau.

La réserve est importante : DiffusionGemma ne semble pas encore assez fiable pour le planificateur par défaut de WebBrain. En usage interactif, il peut parfois se comporter comme si une action avait déjà eu lieu alors qu'elle n'a pas encore été réellement engagée. Notre hypothèse de travail est que le chemin de génération par diffusion fait partie de ce mode de défaillance : il est moins déterministe pas à pas qu'un planificateur autorégressif normal, et l'automatisation de navigateur punit vite ce genre de dérive d'état. La vitesse est réelle ; la calibration de l'état des actions demande encore du travail.

L'autre surprise est la vision. Contrairement aux GGUF Q4 de Gemma 4 12B Coder et de North, le point de terminaison vLLM de DiffusionGemma a accepté la capture d'écran de `vision-probe.mjs` et a produit une légende structurée utile de la page d'erreur de mot de passe de Google. Il a correctement identifié l'objet de la page, le texte visible, le champ de mot de passe focalisé et l'état d'erreur "Enter a password". Cela en fait plus qu'une curiosité de planificateur texte.

Il reste une scission de serving à garder en tête. Les `llama-server` et `llama-cli` standards n'ont pas chargé le GGUF Q4 dans les trois builds que nous avons vérifiées :

- la build `G:\llama` existante, datant d'avril,
- `G:\llama-b9286`,
- la build officielle Windows CUDA `b9714` préparée en étape.

Toutes ont échoué avec la même erreur d'architecture :

```text
unknown model architecture: 'diffusion-gemma'
```

C'est attendu pour l'instant. DiffusionGemma n'est pas un modèle autorégressif normal, et les notes du GGUF renvoient à la PR llama.cpp de DiffusionGemma et au runner dédié `llama-diffusion-cli`. La discussion Hugging Face du GGUF Unsloth note aussi que ce chemin est uniquement CLI pour l'instant, sans support de `llama-server` à ce jour.

Nous avons donc compilé la branche de la PR en local :

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Commande de test de fumée :

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Cela a fonctionné. Il a produit une réponse cohérente d'une phrase et a culminé autour de 21.3 GB de mémoire totale de la 5090 lors du test de fumée. La CLI a déclaré environ 1.3s de temps de génération total pour le canevas de 256 tokens, en utilisant l'arrêt anticipé borné par l'entropie.

Mais le score WebBrain ci-dessus vient de vLLM, pas du chemin CLI du GGUF. Pour les utilisateurs locaux de llama.cpp, ce n'est toujours pas une solution prête à l'emploi. Pour les utilisateurs de vLLM disposant d'assez de VRAM, c'est soudain l'un des candidats les plus intéressants du lot.

## VibeThinker

Modèle : [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

Nous avons essayé VibeThinker de deux façons.

D'abord, nous avons récupéré un GGUF `Q4_K_M` et nous l'avons fait tourner via llama.cpp. Ces chiffres sont écartés. L'exécution Q4 a montré des réponses répétitives, des réponses sans fin, une latence élevée et un comportement faible en tool-call. Pour un modèle de 3B, cette quantification est peut-être tout simplement trop destructive pour ce cas d'usage.

Puis nous avons relancé le modèle BF16 via vLLM sur le port 8000. Cela a donné un point de données plus propre :

| Métrique | Valeur |
| --- | ---: |
| Cas terminés | 100/100 |
| Erreurs de transport | 0 |
| Parsed calls | 84/100 |
| Correspondance exacte du premier appel | 2/100 |
| Correspondance du nom d'outil | 19/100 |
| Latence moyenne | 6.20s |
| Latence médiane | 4.97s |
| Latence p95 | 15.13s |
| Cas le plus lent | 24.4s |
| VRAM observée | ~26.8 GB réservées par vLLM |

Cette exécution plus propre confirme malgré tout l'avertissement en amont. La fiche modèle de VibeThinker indique qu'il n'a pas été entraîné sur des données de tool-calling ni de programmation agentique et ne le recommande pas pour le function calling, l'orchestration d'API ou les agents de code autonomes. Elle recommande plutôt des tâches de type programmation compétitive.

Cela s'est vu ici. VibeThinker a émis des appels la plupart du temps, mais le routage de première action était faible, les réponses sans outil étaient fréquentes, et le modèle choisissait souvent un comportement générique de lecture/inspection là où le harnais attendait une action concrète de navigateur.

L'interprétation honnête est donc étroite : VibeThinker peut rester intéressant pour des prompts de raisonnement ou de programmation compétitive, mais ces résultats de planificateur WebBrain ne doivent pas servir de preuve pour ou contre son cas d'usage prévu.

## Ce que je continuerais de tester

Les candidats locaux pratiques de ce lot sont DiffusionGemma sur vLLM, Gemma 4 12B Coder et North Mini Code.

Gemma est plus léger et plus rapide dans la voie llama.cpp. North est plus lourd, un peu plus lent et a eu besoin d'un contournement du parser, mais une fois les actions brutes autorisées à passer, il a terminé l'exécution complète proprement. Les deux ont le même score de correspondance exacte, et les deux abusent de `get_accessibility_tree`.

Cela suggère que la prochaine expérience utile est du côté du prompt, pas du modèle :

- renforcer les instructions de navigation directe,
- décourager l'inspection quand l'onglet actuel est manifestement hors sujet,
- conserver le chemin du parser hérité gelé pour une comparaison à conditions égales,
- relancer Gemma et North après le changement de prompt.

DiffusionGemma est la voie de la vitesse. C'est le modèle le plus inhabituel du lot, et l'exécution vLLM a montré pourquoi les gens en sont enthousiastes : un comportement de grand modèle avec une latence de routage à chaud sous la seconde. La question restante est de savoir si des changements de prompt peuvent réduire son taux de réponses sans outil sans perdre cette vitesse.

VibeThinker devrait rester hors du tableau des planificateurs d'agent de navigateur tant qu'une variante entraînée sur les outils n'apparaît pas.

## Comparaison avec les exécutions précédentes du planificateur

Pour le contexte, voici la même comparaison stricte du premier tool-call sur les exécutions sauvegardées que nous avions déjà testées. Ce n'est pas la même grille de notation que l'article de benchmark de mai, qui comparait les modèles au consensus et à Sonnet. Ce tableau rejoue chaque résultat sauvegardé contre le premier appel idéal actuel de `expected/NNN.json` : exact signifie nom plus arguments, name signifie uniquement le nom de l'outil.

| Modèle | Parsed calls | Exact | Name | Latence médiane |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

La comparaison la plus utile est par classe.

### Denses intermédiaires : Gemma 4 12B Coder contre Qwen 3.5 9B

Gemma 4 12B Coder est ce qui se rapproche le plus de Qwen 3.5 9B dans l'esprit : des planificateurs locaux denses de taille moyenne qui devraient tenir à l'aise sous le palier des modèles géants.

| Modèle | Parsed calls | Exact | Name | Latence médiane |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma l'emporte sur l'analysabilité, mais Qwen 3.5 9B reste le meilleur routeur de première action dans ce rejeu strict sauvegardé. La faiblesse de Gemma n'est pas le format. C'est le choix d'action : trop d'appels `get_accessibility_tree` sûrs mais génériques là où Qwen choisit plus souvent directement l'outil attendu.

### Classe mini : VibeThinker 3B contre Gemma 4 E4B contre Qwen 3.5 4B

La comparaison des petits modèles est l'endroit où VibeThinker doit prouver qu'il peut transférer son raisonnement vers l'usage d'outils d'un agent de navigateur. Face aux exécutions mini précédentes, il n'y parvient pas.

| Modèle | Parsed calls | Exact | Name | Latence médiane |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Cela rend la conclusion sur VibeThinker plus nette. Même en BF16/vLLM au lieu de la mauvaise exécution GGUF Q4, il reste très derrière Gemma 4 E4B et Qwen 3.5 4B en correspondance exacte et en correspondance de nom seul. Cela concorde avec l'avertissement de la fiche modèle : VibeThinker est peut-être un modèle de raisonnement/programmation compétitive, mais ce n'est pas un modèle de planificateur d'agent de navigateur.

### Classe MoE grande : North contre Qwen 3.6 35B-A3B contre Gemma 4 26B

North appartient au palier local lourd, où la question est de savoir si un modèle plus lourd offre un meilleur routage que les anciens candidats MoE grands.

| Modèle | Parsed calls | Exact | Name | Latence médiane |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North est prometteur sur le plan opérationnel parce qu'il s'est chargé, a tenu en mémoire et a produit des actions analysables après le contournement `--skip-chat-parsing`. Mais il ne bat pas les anciens modèles locaux grands sur la qualité de première action. Qwen 3.6 35B-A3B reste la référence de sélection d'action du palier grand. Gemma 4 26B-A4B garde dans ce rejeu sauvegardé une qualité de routage stricte supérieure à celle de DiffusionGemma, mais DiffusionGemma est l'anomalie de vitesse : 0.35s de médiane contre 1.4s pour Gemma 26B et 10.3s pour Qwen 35B.

Cette latence de Qwen ne doit pas être lue comme le dernier mot sur le modèle. À environ dix secondes, elle est bien plus lente que l'exécution d'environ une seconde de Gemma 4 26B et que le chemin vLLM à chaud sous la seconde de DiffusionGemma, mais je pense qu'il reste de la marge pour améliorer Qwen 3.6 35B-A3B avec une meilleure configuration vLLM. Le signal de qualité est assez fort pour que la pile de serving mérite plus de réglage avant que nous traitions l'écart de latence comme permanent.

Les nouveaux modèles n'ont pas battu les leaders précédents en exactitude stricte de première action. Leur signal le plus fort est opérationnel : DiffusionGemma est réellement rapide via vLLM et doué de vision, Gemma 4 12B Coder est léger et analysable, et North Mini Code est lourd mais lui aussi analysable une fois son format d'action natif autorisé à passer. Les trois ont besoin d'un travail sur les prompts avant de pouvoir défier les anciennes exécutions Qwen, MiniMax, Sonnet ou Nemotron sur la sélection d'action.
