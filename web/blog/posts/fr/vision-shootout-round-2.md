---
title: >
  Manche 2 : Nemotron Omni 30B contre Qwen 3.6 — les tokens d'image moins chers battent-ils l'incertitude calibrée ?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Une deuxième manche de benchmark de modèles de vision pour agents de navigateur. Le Nemotron Omni 30B-A3B-Reasoning de NVIDIA et le dense Qwen 3.6-27B entrent en lice — et l'un des deux coûte 17% de moins par image. Nous mesurons ce qui change pour une charge de travail réelle d'agent de navigateur, et ce qui ne change pas.
excerpt: >
  Une deuxième manche de benchmark de modèles de vision pour agents de navigateur. Le Nemotron Omni 30B-A3B-Reasoning de NVIDIA coûte 17% de moins par image et classe mieux les entrées que le Qwen 3.6-35B-A3B — mais il perd sur l'incertitude calibrée, et il est uniquement en anglais. Plus un face-à-face avec le dense Qwen 3.6-27B qui explique pourquoi MoE est la bonne architecture pour la vision auto-hébergée.
titleTag: >
  Manche 2 : Nemotron Omni 30B contre Qwen 3.6 — les tokens d'image moins chers battent-ils l'incertitude calibrée ? - Blog WebBrain
ogTitle: >
  Manche 2 : Nemotron Omni 30B contre Qwen 3.6 — duel de vision pour agents de navigateur
ogDescription: >
  Le Nemotron Omni 30B de NVIDIA coûte 17% de moins par image et classe mieux les entrées — mais il perd sur l'axe qui compte le plus pour un agent de navigateur. Et en plus : quel modèle gagne pour les utilisateurs non anglophones.
twitterTitle: >
  Manche 2 : duel de vision Nemotron Omni 30B contre Qwen 3.6
twitterDescription: >
  Tokens d'image moins chers contre incertitude calibrée — et un piège multilingue qui décide du vainqueur.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  La semaine dernière, nous avons lancé un [duel de modèles de vision à quatre](/blog/vision-model-shootout) et Qwen 3.6 35B-A3B a remporté la manche. Deux nouveaux prétendants sont apparus depuis : le **Nemotron Omni 30B-A3B-Reasoning** de NVIDIA, et le dense **Qwen 3.6-27B** pour une comparaison pomme-contre-MoE au sein de la même famille de modèles. Nemotron a deux vrais atouts sur Qwen — et un troisième axe où il perd lourdement. Plus un piège multilingue qui décide de la manche pour la plupart des lecteurs, sans qu'on touche un benchmark.
---

## Le dispositif, encore

Le même probe (`test/vision-probe.mjs` dans le dépôt), le même prompt (la légende structurée en 6 sections utilisée par le sous-appel de vision de WebBrain), la même image (l'écran de connexion Google avec un champ de mot de passe au focus, une bordure d'erreur rouge et une petite pastille d'e-mail avec un affordance de menu déroulant). Le probe envoie exactement le system prompt, le message utilisateur et les paramètres que le sous-appel de vision de notre extension envoie, contre n'importe quel endpoint compatible OpenAI.

Si vous avez manqué la manche 1 : nous avons testé Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B et Qwen 3.6-35B-A3B. Conclusion principale : la variante MoE de Qwen 3.6 battait le 27B dense sur tous les axes — même VRAM, meilleure qualité, latence plus faible. [Manche 1 ici](/blog/vision-model-shootout). Ce billet ajoute deux modèles en plus.

## Un détour sur la suppression du raisonnement, puis les chiffres

Premier test sur Nemotron : **18.4 secondes**. Pour un 30B-A3B avec 195 tokens de complétion, c'est anormal. Le probe définit `chat_template_kwargs.enable_thinking: false` — la porte style Qwen — mais Nemotron utilise `think: false`, notre indicateur était donc ignoré. Le modèle raisonnait en silence avant d'émettre la légende structurée.

Ajouter les deux clés (`enable_thinking: false` AND `think: false` — les serveurs ignorent les kwargs inconnus, donc mettre les deux est sans risque) l'a fait descendre à **12.0 secondes**. Nous avons aussi essayé `/no_think` en préfixe du system prompt selon la doc NVIDIA ; cela n'a pratiquement rien ajouté au-dessus du kwarg. Le probe du dépôt envoie désormais les trois clés (`enable_thinking`, `think`, `thinking` pour la famille DeepSeek) afin que les futurs modèles de raisonnement se conforment plus probablement sans chirurgie manuelle.

Une fois la porte bien réglée, la comparaison a cessé de porter sur l'attente et a porté sur la qualité des légendes. C'est là que ça est devenu intéressant.

## Les deux choses que Nemotron fait mieux

### 1. Il coûte 17% de moins par image que Qwen 3.6-A3B

Même capture d'écran, compte de tokens de prompt :

- Gemma 4-31B : **574**
- Nemotron Omni 30B : **3636**
- Qwen 3.6-35B-A3B : **4374** (+20% par rapport à Nemotron)
- Qwen 3.6-27B dense : **5570** (+53% par rapport à Nemotron)

Des familles d'encodeurs de vision complètement différentes — Nemotron-3-Nano a un budget de tuiles plus serré que Qwen2.5-VL. Peu importe si vous tournez ça en local sur une 5090 (vous payez en temps d'évaluation du prompt, pas en argent). Ça compte beaucoup si vous pointez le modèle de vision dédié vers un endpoint payant — Nemotron coûte 17–53% de moins que les variantes Qwen pour exactement la même entrée.

### 2. Il classe réellement la pastille d'e-mail comme un menu déroulant

La pastille d'e-mail de l'image de test — `esokullu@gmail.com` avec un petit chevron à côté — est visuellement un affordance de menu déroulant. Cliquez dessus, vous obtenez un sélecteur de compte. Ce n'est ni un titre, ni un lien, ni un bouton, ni un onglet, ni un élément de menu, même si son contenu principal est du texte.

Nemotron l'a bien classée :

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B a remarqué le même affordance, mais comme *métadonnée entre parenthèses* sous "visible text" plutôt que comme une entrée structurée :

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Pour un modèle de planification qui doit décider entre `click({text: "esokullu@gmail.com"})` (la lecture de Qwen → « cliquer sur le texte visible » → pas de comportement défini) et `click_ax({ref_id: "..."})` sur un rôle combobox (la lecture de Nemotron → clic pour basculer un sélecteur), la lecture de Nemotron est la bonne. Elle encode l'affordance directement là où le planificateur cherche les éléments actionnables.

Il y a un coût réel à cela : en classant la pastille comme une entrée, Nemotron *a techniquement violé la section 2 du prompt* (« liste les chaînes EXACTES des boutons, liens, titres, onglets et éléments de menu »). Il a omis l'e-mail de la liste du texte visible parce qu'il a décidé que la pastille n'était rien de tout cela. Lecture défendable — mais si le code en aval fait un contrôle `.includes("@")` sur la §2 pour trouver des adresses e-mail, Nemotron le manquera silencieusement. Qualifier cela de victoire dépend de si vous faites confiance à votre prompt ou à votre modèle.

## La seule chose que Nemotron fait moins bien — et pourquoi c'est important

La section 6 de notre prompt de vision demande une liste « Unknowns » — le texte que le modèle n'arrivait pas à lire clairement, les états ambigus, tout ce dont il n'est pas sûr. L'instruction est littérale :

> Si vous ne parvenez pas à lire quelque chose clairement, dites-le. Ne devinez pas les nombres, les noms ou les identifiants.

Sur tous les modèles que nous avons testés, c'est la puce à laquelle on obéit le moins. La plupart des modèles écrivent « None » par défaut même quand ils avaient des raisons visibles de douter. La conclusion principale de la manche 1 était que **Qwen 3.6-35B-A3B était le seul modèle à vraiment utiliser la section 6 honnêtement** — il a signalé la bordure rouge du champ de mot de passe comme ambiguë (ça pouvait signifier le focus, ça pouvait signifier une erreur), et noté que l'interprétation devait être recoupée avec le DOM.

Nemotron a lui aussi écrit « Unknowns: None » — alors qu'il avait la même ambiguïté de bordure rouge à signaler. Le Qwen 3.6-27B dense également.

Pour un agent de navigateur, c'est la puce qui décide de tout le reste. Une erreur de classification d'affordance est récupérable — le planificateur dispose de `get_accessibility_tree` pour vérifier si quelque chose est vraiment un combobox. Une erreur d'OCR est récupérable aussi — `verify_form` lit le DOM, pas les pixels. Mais **l'excès de confiance n'est pas récupérable.** Si le modèle de vision s'engage sur « c'est un indicateur de focus, pas une erreur » et que le planificateur le prend comme vérité terrain, vous finissez par agir sur un état halluciné sans signal que quoi que ce soit ne va. La section « Unknowns » est la trappe de sortie du planificateur — sans elle, la perception du modèle devient la vérité terrain.

Donc même si Nemotron a des tokens d'image moins chers AND une meilleure classification des affordances, il perd sur le seul axe qu'un agent de navigateur valorise le plus. Deux victoires, une défaite — mais la défaite est structurelle, les victoires sont des conforts.

## L'inconvénient de Nemotron qui décide de la manche pour la plupart des lecteurs

**Nemotron Omni 30B est uniquement en anglais.**

Les utilisateurs de WebBrain en espagnol, français, turc, chinois, allemand, arabe, japonais, coréen, russe — tous ceux qui font tourner l'agent sur des pages dans leur propre langue — obtiendront de Nemotron des légendes inutilisables. Le texte de la page revient mutilé, à moitié traduit ou translittéré. La famille Qwen 3.x est multilingue par conception et traite nativement le texte non anglais.

Pour un agent anglophone sur des pages anglaises avec un endpoint de vision payant, la remise de 17% sur les tokens de Nemotron est un vrai argument. Pour tous les autres, ce n'est pas une option réelle, aussi bon marché soit-il par image.

## Le tableau complet

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Architecture | Dense, ~2B effectifs | Dense 31B | Dense 27B | MoE 35B / ~3B actifs | MoE 30B / ~3B actifs, raisonnement |
| Moteur testé | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Latence | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (après correction du raisonnement) |
| Tokens de prompt (image) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| OCR de la pastille d'e-mail | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Les 12 chaînes visibles | <span class="lose">5 sur 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 dans §2 (e-mail déplacé en §3 comme entrée)</span> |
| Classification de l'affordance (pastille d'e-mail = menu déroulant) | <span class="lose">manqué</span> | <span class="lose">manqué</span> | <span class="lose">manqué</span> | <span class="meh">noté entre parenthèses</span> | <span class="win"><code>Type: dropdown</code> explicite</span> |
| État d'erreur rouge remonté | <span class="lose">manqué</span> | texte seul | <span class="win">bordure + icône + texte</span> | <span class="win">bordure + icône + texte + signalement d'ambiguïté</span> | <span class="win">bordure + icône + texte</span> |
| Bloquant sémantique inféré | <span class="lose">non</span> | non | <span class="win">oui</span> | <span class="win">oui</span> | <span class="win">oui</span> |
| Section « Unknowns » honnête | <span class="lose">non</span> | <span class="lose">non</span> | <span class="lose">non</span> | <span class="win">OUI — seul modèle à l'avoir fait</span> | <span class="lose">non</span> |
| Multilingue | faible | partiel | <span class="win">natif</span> | <span class="win">natif</span> | <span class="lose">anglais uniquement</span> |

## Face-à-face : Qwen 3.6-35B-A3B contre Nemotron Omni 30B-A3B

Pour les deux MoE A3B qui sont réellement en concurrence pour le poste de modèle de vision dédié :

| Axe | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| Fidélité OCR (e-mail, etc.) | égalité | égalité — tous deux corrects |
| Extraction d'état (bordure rouge, erreur, focus) | égalité | égalité |
| Classification de l'affordance (pastille d'e-mail = menu déroulant ?) | annotation entre parenthèses | <span class="win"><code>Type: dropdown</code> explicite en §3 ← avantage Nemotron</span> |
| Incertitude calibrée (§6 Unknowns) | <span class="win">✓ ambigüité de la bordure rouge signalée ← avantage Qwen</span> | ❌ « None » |
| Coût des tokens d'image | 4374 | <span class="win">3636 (-17%) ← avantage Nemotron</span> |
| Latence (après correction du raisonnement) | <span class="win">5.3s ← avantage Qwen</span> | 12.0s |
| Texte de page multilingue | <span class="win">natif ← avantage Qwen</span> | anglais uniquement |

## Verdict pour les appareils grand public

**Qwen 3.6-35B-A3B reste le choix**, et la manche 2 renforce le dossier, ne l'affaiblit pas :

- **Il est plus rapide.** 5.3s contre les 12s de Nemotron, même après correction de la porte de raisonnement de Nemotron.
- **Il est plus rapide que son propre frère dense.** Le Qwen 3.6-27B dense est à 5.9s — plus lent que le 35B-A3B plus gros du fait que MoE n'active qu'environ 3B de paramètres par token. Même enveloppe VRAM quand les deux sont quantifiés de façon comparable, mais le MoE gagne sur le coût d'inférence.
- **C'est le seul modèle qui signale l'incertitude**, ce qu'un agent de navigateur valorise plus que tous les conforts de Nemotron.
- **Il est multilingue.** WebBrain a des utilisateurs en espagnol, turc, français, chinois — le plafond anglais-uniquement de Nemotron l'écarte pour n'importe lequel d'entre eux, aussi bon marché soit-il par image.

Raisonnement + vision + plus rapide que le 27B dense + multilingue : une combinaison remarquable sur un seul 35B-A3B qui tient sur du matériel grand public. La 5090 sur laquelle nous avons testé le fait tourner confortablement ; une 4090 aussi, avec la bonne quantification. Pour la vision d'un agent de navigateur auto-hébergé, c'est le modèle à battre.

### Là où Nemotron a quand même du sens

Si vous cochez tout cela :

- Vous travaillez en anglais, exclusivement sur des pages en anglais.
- Vous payez une API de vision par token d'image (la remise de 17% apparaît vraiment sur une facture).
- Vous êtes prêt à renoncer à la trappe de sortie de l'incertitude calibrée.
- Vous pouvez composer avec la tendance de Nemotron à pousser les éléments interactifs de §2 vers §3.

Alors Nemotron est un vrai argument. Sinon, c'est un point de données intéressant — pas un choix par défaut.

## Où atterrit Gemma 4

La manche 1 n'était déjà pas tendre avec Gemma. La manche 2 ne change rien — Gemma 4-E2B et Gemma 4-31B sont nettement derrière toutes les variantes de Qwen et Nemotron sur les métriques qui comptent pour un agent de navigateur. Le principal atout de Gemma, ce sont ses 574 tokens d'image (bien moins chers que la plage 3636–5570 de Qwen / Nemotron), mais l'OCR continue d'abîmer les identifiants (`esokullu` → `esokullullu`, `emreillu`, etc.) et la section 6 est toujours « None ». Pour un agent de navigateur qui doit agir sur ce qu'il lit, ce n'est pas un compromis — c'est rédhibitoire. Gemma convient très bien pour détecter l'objectif général d'une page si vous n'avez pas besoin de précision sur les noms, les ID ou les montants en dollars. Pour un agent qui remplit de vrais formulaires ou gère des écrans de connexion, aucune variante n'est compétitive.

## La suite

Nous allons continuer à faire tourner ce probe contre les nouveaux modèles à mesure qu'ils apparaissent — en nous concentrant spécifiquement sur ce qui tient sur des GPU grand public (8–32 GB VRAM) avec une latence utilisable. L'écart entre Gemma et le reste est désormais assez large pour que nous cessons probablement d'inclure Gemma dans les tableaux principaux, sauf changement majeur de ce côté.

L'autre dimension que nous voulons verrouiller : **les effets de la quantification et du moteur d'inférence.** Quelques questions auxquelles nous n'avons pas encore répondu proprement :

- Est-ce que le même modèle sur llama.cpp contre vLLM contre LM Studio produit la même qualité de légende pour le même compte de tokens de prompt ? Ou les moteurs prétraitent-ils les images différemment et déplacent-ils le coût ?
- Quelle part de l'échec `esokullullu` de Gemma vient du modèle et quelle part de la quantification ? Q8 corrige-t-il ça ? FP16 corrige-t-il ça ?
- Pour Qwen 3.6-35B-A3B en particulier : quelle est la plus petite quantification qui préserve son comportement d'incertitude calibrée ? À quel moment §6 retombe-t-il à « None » ?
- NVFP4 est-il réellement plus rapide qu'int4 AutoRound sur une 5090, ou est-ce à égalité / derrière en pratique ?

Ce sont les prochains billets. Le probe reste où il est — petit, reproductible, le même prompt à chaque fois. Si vous voulez faire vos propres comparaisons, c'est trois lignes :

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Avertissement méthodologique.</strong> Une capture d'écran est un seul point de données — le même avertissement que pour la manche 1. Des pages différentes révéleront des faiblesses différentes selon les modèles. Le probe est la façon la plus économique de comparer les modèles sur les pages qui vous intéressent vraiment ; si un modèle candidat réussit sur un écran de connexion Google mais échoue sur un tableau de bord Stripe, cela vaut la peine de le savoir avant de l'intégrer. Faites-le tourner sur vos propres écrans avant de vous engager.
</div>
