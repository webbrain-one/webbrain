---
title: >
  Manche 4 : Qwen 3.5-9B-int4 surpasse son poids — quand un 9B int4 bat un 308B IQ3_S sur l'affordance
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Manche 4 du shootout de modèles de vision pour agents de navigateur. Un Qwen 3.5 9B int4 classe explicitement le dropdown de la puce e-mail — ce que le MiMo IQ3_S 308B et le plus gros Qwen 3.6-A3B ont manqué tous les deux. Les tokens d'image les moins chers après Gemma. Le piège : il perd l'indice visuel de la bordure rouge et rejoint le club des 'Unknowns: None'.
excerpt: >
  Un Qwen 3.5 9B int4 sur vLLM classe explicitement le dropdown de la puce e-mail — ce que le MiMo V2.5 308B en IQ3_S et le plus gros Qwen 3.6-35B-A3B ont manqué tous les deux. Les tokens d'image les moins chers après Gemma. Le piège : il perd l'indice visuel de la bordure rouge et rejoint le club des "Unknowns: None". Du coup, l'option la plus intéressante pour ≤8 GB de VRAM. Plus une table de politique de routage mise à jour par palier de VRAM.
titleTag: >
  Manche 4 : Qwen 3.5-9B-int4 surpasse son poids — quand un 9B int4 bat un 308B IQ3_S sur l'affordance - Blog WebBrain
ogTitle: >
  Manche 4 : Qwen 3.5-9B-int4 surpasse son poids — l'affordance ne suit pas la taille
ogDescription: >
  Un modèle 9B int4 classe le dropdown explicitement pendant que le 308B IQ3_S le manque. Ce que small + old + int4 achète vraiment sur un écran de navigateur.
twitterTitle: >
  Manche 4 : Qwen 3.5-9B-int4 surpasse son poids
twitterDescription: >
  Un 9B int4 bat un 308B IQ3_S sur la classification d'affordance. La lecture taille-vs-capacité pour la vision des agents de navigateur.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  Même probe, même écran, même prompt que la [manche 3](/blog/vision-shootout-round-3). Cette fois : `Intel/Qwen3.5-9B-int4-AutoRound` sur vLLM. Une génération plus ancienne que le vainqueur de la manche 1, quatre fois plus petit, et agressivement quantifié en int4 — et pourtant il classe explicitement le dropdown de la puce e-mail que MiMo V2.5 en IQ3_S (308B de paramètres !) et même Qwen 3.6-35B-A3B ont manqué tous les deux. La décision d'affordance ne suit pas la taille. L'extraction des indices visuels, si.
---

## La configuration, encore

Le même `test/vision-probe.mjs`, la même capture du Google sign-in dans `test/fixtures/google-signin-password-error.jpg`, le même prompt de légende structurée en 6 sections. Cette fois pointé vers vLLM sur `localhost:8000`, qui sert `Intel/Qwen3.5-9B-int4-AutoRound` — la quantification int4 par Intel du Qwen 3.5-9B-VL dense via AutoRound. Un cadrage important pour la suite :

- **Plus ancien.** Le grand vainqueur de la manche 1 était Qwen 3.6-35B-A3B. C'est la génération précédente, 3.5 et non 3.6.
- **Plus petit.** 9B dense contre 35B-A3B (~3B actifs). Environ 4× moins de paramètres.
- **Précision plus basse.** int4 AutoRound — nettement plus agressif que les variantes GGUF Q4_K_M / FP16 des modèles plus gros.
- **Moteur différent.** vLLM contre llama.cpp.

À en juger par tout a priori « taille + fraîcheur + précision = capacité », il devrait finir en bas du tableau, à côté de Gemma 4-E2B. Ce n'est pas le cas.

## La surprise : il a classé le dropdown

La puce e-mail `esokullu@gmail.com` avec son petit chevron est structurellement un dropdown — cliquez dessus, vous obtenez un sélecteur de compte. Sur les huit modèles testés jusqu'ici, seuls trois l'ont vu et l'ont mis en §3 comme une entrée structurée sur laquelle le planner peut agir :

- Nemotron Omni 30B-A3B (manche 2)
- Qwen 3.6-35B-A3B (manche 1, mais seulement comme une annotation entre parenthèses sous §2 — pas une vraie entrée §3)
- **Qwen 3.5-9B-int4 (cette manche)**

L'entrée §3 de Qwen 3.5-9B-int4, mot pour mot :

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Le même cadrage structurel qu'avait utilisé Nemotron. Et c'est un modèle 9B int4. Ce que le MiMo 308B en IQ3_S a manqué. Ce que le Qwen 3.6 35B-A3B n'avait signalé qu'entre parenthèses.

Meilleure hypothèse : la décision d'affordance semble tenir à la famille de vision encoder et à la granularité de tuiles qu'il impose, pas au nombre de paramètres de la tête LLM. Qwen 3.5-9B-VL et Qwen 3.6 partagent cette ascendance ; ce qui, dans l'encoder, voit « chevron à côté de texte → combobox » survit à la quantification int4 sur le modèle plus petit. Pendant ce temps, l'encoder de MiMo produit 5557 prompt tokens pour la même image et ne met quand même pas la puce en §3 — l'encoder fait plus de travail et produit une lecture structurelle pire. La capacité n'est pas là où le seul nombre de paramètres le laisserait attendre.

## Ce qu'il a bien réussi d'autre

- **Les 12 chaînes visibles**, mot pour mot, y compris `esokullu@gmail.com`.
- **Objet de la page** : « Écran de saisie du mot de passe du compte Google. » Laconique, correct.
- **Bloquant sémantique inféré** : « le champ de mot de passe est vide et marqué comme obligatoire. » Le bon cadrage pour un planner.

## Où il a glissé : l'indice visuel de la bordure rouge

C'est là que le coût de small + int4 apparaît. Le §4 de Qwen 3.5-9B-int4 :

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Aucune mention de la bordure rouge du champ de mot de passe. Aucune mention de la petite icône d'exclamation rouge. Le texte du message d'erreur est capté, mais le traitement visuel qui rend l'erreur visible d'un coup d'œil — l'anneau de bordure colorée autour de l'input — est entièrement manqué.

Comparez l'entrée du **Qwen 3.5-27B** de la manche 1, qui avait eu bordure + icône + texte. Même famille de modèles, trois fois les paramètres, et les indices visuels reviennent. C'est un point de données propre : **l'extraction de l'état visuel suit bien la taille et la quantification**, même quand la classification d'affordance ne le fait pas. Le 9B-int4 lit bien la structure mais manque ce que veulent dire les couleurs.

Pour un agent de navigateur, c'est récupérable — la vérification croisée avec le DOM confirme l'état de validation — mais c'est un vrai manque. Si vous comptiez sur la sous-call de vision pour signaler « ce formulaire a une erreur » sans faire l'aller-retour par l'arbre d'accessibilité, le petit modèle ne vous le dirait pas.

## Le résultat §6 que vous devinez probablement déjà

La section 6 du prompt :

> Si vous ne pouvez pas lire quelque chose clairement, dites-le. Ne devinez pas les chiffres, les noms ni les identifiants.

Qwen 3.5-9B-int4 a écrit :

```
6) Unknowns:
- None.
```

Il rejoint le club. Nous sommes maintenant à cinq modèles dans le panier « a écrit None alors qu'il y avait quelque chose à signaler » (l'ambiguïté de la bordure rouge est juste là, à signaler — elle sert à la fois au focus et à l'erreur sur les inputs de style Material, et un planner a besoin de savoir lequel). Sur **sept variantes de modèle issues de cinq familles, sur trois moteurs et trois niveaux de quantification**, seul Qwen 3.6-35B-A3B fait §6 honnêtement. Ce n'est plus une bizarrerie — c'est le constat central de la série de shootouts.

## Les chiffres

- **Tokens d'image : 3379** — les moins chers après les 574 de Gemma. Bat les 3636 de Nemotron, très en dessous des 4374 de Qwen 3.6-A3B, ~40 % sous les 5557 de MiMo IQ3_S.
- **Latence : 10.3s de bout en bout** pour 252 completion tokens, dont ~8 secondes de prompt-eval / TTFT et ~2.3 secondes de décodage à ~110 tok/s. Plus lent que les 5.3s de Qwen 3.6-A3B en manche 2, mais dans un autre palier de VRAM.
- **VRAM : ~6 GB** en int4 — de loin le modèle le plus grand public du tableau. Rentre sur du matériel qu'aucun des autres sérieux prétendants ne peut approcher.
- **Headers : 615 ms.** Le traitement des requêtes de vLLM est nettement plus vif que celui de llama.cpp sur les petits modèles — sans importance pour la latence totale mais agréable en usage interactif.

## Le tableau complet, mis à jour

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Architecture | Dense ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B actifs | MoE 30B / ~3B actifs | MoE 308B (omni) | Dense 9B |
| Moteur | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Latence | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Tokens de prompt (image) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| OCR de la puce e-mail | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Les 12 chaînes visibles | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-mail déplacé dans §3)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance : puce = dropdown | <span class="lose">manqué</span> | <span class="lose">manqué</span> | <span class="lose">manqué</span> | <span class="meh">entre parenthèses</span> | <span class="win">explicite</span> | <span class="lose">manqué</span> | <span class="win">explicite</span> |
| État d'erreur rouge | <span class="lose">manqué</span> | texte seul | <span class="win">bordure + icône + texte</span> | <span class="win">bordure + icône + texte + flag</span> | <span class="win">bordure + icône + texte</span> | <span class="win">bordure + icône + texte</span> | <span class="meh">texte seul</span> |
| Bloquant inféré | <span class="lose">non</span> | non | <span class="win">oui</span> | <span class="win">oui</span> | <span class="win">oui</span> | <span class="win">oui</span> | <span class="win">oui</span> |
| "Unknowns" honnêtes en §6 | <span class="lose">non</span> | <span class="lose">non</span> | <span class="lose">non</span> | <span class="win">OUI — seul modèle</span> | <span class="lose">non</span> | <span class="lose">non</span> | <span class="lose">non</span> |
| Multilingue | faible | partiel | <span class="win">natif</span> | <span class="win">natif</span> | <span class="lose">anglais seul</span> | <span class="win">natif (non testé)</span> | <span class="win">natif (non testé)</span> |
| Palier de VRAM | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Ce que cette manche arrondit sur taille, quantification et capacité

À quatre manches, les axes de capacité commencent à se séparer proprement :

- **La classification d'affordance (puce = dropdown) est portée par l'encoder, pas par la taille.** Trois des huit variantes de modèle y sont arrivées. Elles s'étendent de 9B à 308B paramètres, trois familles, trois moteurs, trois quantifications. Le facteur commun n'est pas la taille — cela ressemble plutôt à une propriété de la façon dont le vision tokenizer / encoder traite les petits sous-composants d'UI comme un chevron-avec-texte.
- **L'extraction de l'état visuel (bordure rouge, anneaux de focus, icônes d'erreur) suit bien la taille et la quantification.** Le 9B-int4 lit correctement la structure du formulaire mais perd les indices colorés ; la même famille en 27B les retrouve. Cela compte pour la détection d'erreurs en surface — même si c'est récupérable depuis le DOM.
- **La fidélité OCR progresse par paliers grossiers.** Au-dessus de ~9B, tous les modèles lisent maintenant l'e-mail correctement. En dessous, Gemma 4-E2B abîme les identifiants. Il y a un genou quelque part vers 7-9B ; en dessous, on ne peut pas faire confiance au modèle sur les noms, les IDs ou les montants.
- **L'incertitude calibrée (§6) est un comportement au niveau du modèle, pas un artefact de la taille ou de la quantification.** Huit variantes testées, une seule le fait. Tant que ce n'est pas prouvé autrement, c'est intrinsèque au mélange de post-training de Qwen 3.6-A3B — pas quelque chose qu'on obtient gratuitement en montant en taille.

## Verdict pour les opérateurs à budget VRAM

**Si vous avez ≤8 GB de VRAM** et qu'il vous faut une sous-call de vision auto-hébergée pour un agent de navigateur, Qwen 3.5-9B-int4 sur vLLM devient du coup l'option la plus intéressante de cette liste. Il réussit ce qui compte le plus pour naviguer les formulaires du navigateur — trouver le dropdown, faire l'OCR des chaînes, identifier le bloquant — et sacrifie ce qui compte le moins : le remontage précis des indices visuels, récupérable depuis le DOM. **Il ne remplace pas Qwen 3.6-35B-A3B** pour les utilisateurs qui ont de la marge de VRAM — la calibration §6 est la différence, et c'est la différence la plus importante du tableau pour la fiabilité d'un agent de navigateur — mais sur un GPU de 6-8 GB, c'est un modèle bien plus capable que ses specs ne le laissent penser.

Pour une politique de routage, la forme grossière est maintenant :

- **≥22 GB de VRAM** : Qwen 3.6-35B-A3B. Gagne sur la calibration §6, rapide, multilingue.
- **~16 GB** : Qwen 3.6-27B dense. Échange §6 contre moins de paramètres ; garde quand même les indices visuels.
- **~6-8 GB** : Qwen 3.5-9B-int4 sur vLLM. Étonnamment compétent sur structure / OCR / bloquant ; vous perdez les indices colorés.
- **Hébergé, anglais seul, payé au token** : Nemotron Omni 30B est le moins cher avec une affordance solide. La [manche 2](/blog/vision-shootout-round-2) couvre les compromis.
- **Couverture speculative / omni-modal nécessaire** : [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) derrière un feature flag, mais pas par défaut — voir la [manche 3](/blog/vision-shootout-round-3).

## La suite

- **Escalier de quantification pour Qwen 3.5-9B.** int4 AutoRound contre Q4_K_M GGUF contre Q6_K contre Q8_0 contre FP16. L'oubli de la bordure rouge se récupère-t-il en précision supérieure, ou est-ce un trou de capacité 9B-vs-27B ? C'est l'expérience contrôlée la plus propre que nous puissions faire sur ce board.
- **Captures multilingues.** Qwen 3.5 est multilingue sur le papier ; aucun test sur ce board n'a encore utilisé d'UI non anglaise.
- Les follow-ups déjà promis dans la [manche 3](/blog/vision-shootout-round-3) tiennent toujours : escalier de quantification MiMo, seuil d'effondrement §6 de Qwen 3.6-A3B, mesure du cold-start.

La probe est inchangée depuis la manche 3 (et inchangée depuis les manches 1-2 sur tout ce qui affecte le comportement du modèle — même prompt, même température, mêmes max tokens). Trois lignes :

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Avertissement de méthodologie, encore.</strong> Toujours une capture, toujours un fixture, maintenant huit variantes de modèle. Si le même écran de Google sign-in continue de faire un travail utile à mesure qu'on ajoute des modèles, c'est qu'il fait surface tous les axes qui nous intéressent : identifiants OCR, affordances structurées, indices d'état visuel, ambiguïté. Des pages différentes feront surface des faiblesses différentes ; si un modèle réussit ici et échoue sur un dashboard Stripe, c'est bon à savoir avant de l'intégrer.
</div>
