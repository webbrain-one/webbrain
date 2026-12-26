---
title: >
  Round 3 : Xiaomi MiMo V2.5 entre dans le shootout de vision — et rejoint le club des "Unknowns: None"
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Un troisième round de benchmarking de modèles de vision pour agents de navigateur. MiMo-V2.5 de Xiaomi — le modèle "prometteur" de nos notes de recherche — s'assoit devant la même sonde avec le même écran de connexion Google. OCR solide, tokens d'image coûteux, incertitude non calibrée.
excerpt: >
  La suite empirique du post de spéculation sur MiMo de la semaine dernière. Même sonde, même écran de connexion Google, même prompt. MiMo en IQ3_S réussit l'OCR et l'extraction d'état au niveau de Qwen 3.6 — mais rejoint Nemotron et Gemma en écrivant "Unknowns: None" au lieu de signaler l'ambiguïté de la bordure rouge. Le coût en tokens égale le bucket le plus cher ; la latence est d'une autre classe. Plus une amélioration de la sonde pour que les gros modèles de raisonnement ne trébuchent plus sur le timeout des en-têtes fetch par défaut.
titleTag: >
  Round 3 : Xiaomi MiMo V2.5 entre dans le shootout de vision — et rejoint le club des "Unknowns: None" - Blog WebBrain
ogTitle: >
  Round 3 : Xiaomi MiMo V2.5 face au shootout de vision — le vaisseau amiral omni-modal détrône-t-il Qwen 3.6 ?
ogDescription: >
  MiMo-V2.5 en IQ3_S réussit l'OCR et l'extraction d'état mais rejoint le club 'Unknowns: None' avec Nemotron et Gemma. Le coût en tokens égale Qwen 27B-dense — le bucket le plus cher. La spéculation rencontre les chiffres empiriques.
twitterTitle: >
  Round 3 : Xiaomi MiMo V2.5 entre dans le shootout de vision
twitterDescription: >
  OCR solide, faible sur l'incertitude, coûteux en tokens. La suite empirique de notre post de spéculation sur MiMo.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Il y a une semaine, nous avons écrit une [note de recherche sur MiMo V2.5 de Xiaomi](/blog/mimo-v25-pro-vs-flash) le présentant comme un candidat prometteur pour WebBrain — multimodal par conception, contexte long, benchmarks constructeur solides. Ce post en est la suite empirique : même sonde que le [round 2](/blog/vision-shootout-round-2), même écran de connexion Google, même prompt. La spéculation s'est tenue sur la plupart des axes. Sur l'axe qu'un agent de navigateur valorise le plus, MiMo a rejoint le mauvais club.
---

## Le setup, encore

Le même `test/vision-probe.mjs` du dépôt, le même prompt de légende structurée en 6 sections livré avec le sous-appel de vision de WebBrain, la même image (connexion Google avec champ de mot de passe focalisé, bordure d'erreur rouge et la puce e-mail avec son chevron de menu déroulant). MiMo-V2.5 a été chargé en **IQ3_S** sur `llama.cpp` (`localhost:8080`), 308B de paramètres totaux à ~3.0 bpw — la quantification raisonnable la plus petite qui tient sur la machine testée. Lancé avec `chat_template_kwargs.enable_thinking: false` ET `think: false` ET `thinking: false` ; MiMo en a respecté un et n'a pas émis de tokens de raisonnement pendant l'appel de vision.

## Un détour : l'amélioration de la sonde

Première tentative : `UND_ERR_HEADERS_TIMEOUT`. Le `fetch` de Node (undici) attend les en-têtes de réponse au maximum 5 minutes avant d'abandonner. Pour un modèle 308B-IQ3_S avec préfill multimodal, le prompt-eval seul peut exploser ce délai — le serveur n'émet pas d'en-têtes avant le premier token généré, et le premier token généré n'arrive qu'après l'embedding d'image plus plusieurs milliers de tokens de préfill sur une quantification goulot-d'étranglée par la bande passante mémoire.

Correctif en deux lignes : abandonner `fetch` pour `node:http` directement, qui n'a pas de timeout d'en-têtes par défaut. Pendant qu'on y était, la sonde a aussi gagné la sortie en streaming (vous voyez les tokens arriver au lieu de fixer un processus gelé), une capture séparée de `reasoning_content` (MiMo et la famille DeepSeek-R1 émettent les deltas de raisonnement sur leur propre canal, à part de la sortie visible), et un affichage `timings` montrant les tokens par seconde de prompt-eval et de predict quand le serveur les fournit. La sonde du dépôt gère tout cela automatiquement désormais — pas de flags, pas de chirurgie.

C'est exactement le genre de chose que le post du round 2 signalait comme travaux futurs : *"Quelle part du comportement X vient du modèle et quelle part du moteur / de la quantification ?"* La sonde doit être honnête sur les deux. Elle l'est, maintenant.

## Ce que MiMo a réussi

L'OCR et l'extraction d'état ont atterri dans le niveau Qwen 3.6, qui est le bon niveau :

- **Les 12 chaînes visibles**, mot pour mot, y compris `esokullu@gmail.com` sans dérive de caractère. Même fidélité que Qwen 3.5/3.6 — nettement mieux que les erreurs d'OCR de type `esokullullu` de Gemma.
- **État d'erreur rouge** : a fait remonter la bordure, l'icône d'exclamation et le message "Enter a password" ensemble — le triple visuel complet, pas seulement un élément.
- **Bloquant sémantique inféré** : "le champ de mot de passe est vide et affiche un état d'erreur... un mot de passe est requis pour continuer." Cadrage correct pour un planner.
- **Objet de la page** : "page de vérification du mot de passe du compte Google." Une ligne, correct. Pas de prose fleurie.

## Où MiMo se situe dans le tableau

### Coût en tokens d'image : égalité avec le bucket le plus cher

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — pratiquement à égalité avec Qwen 27B-dense

L'encodeur de vision de MiMo (un patch tokenizer dérivé de Qwen2.5-VL à cette résolution) tombe dans le même bracket coûteux que Qwen 27B-dense. ~9.7× les 574 de Gemma, ~53% au-dessus de Nemotron. Si vous payez par token d'image sur un endpoint hébergé, MiMo et la famille Qwen-dense sont les options les plus chères de ce tableau.

### Latence : goulot d'étranglement sur la quantification

Avec un cache KV totalement froid, le TTFB texte seul a été de 93 secondes pour un prompt de 27 tokens — c'est le plancher de ce matériel faisant tourner 308B en IQ3_S, et c'est le modèle/la quantification qui parlent, pas le moteur. Une fois le prompt mis en cache (`cached_tokens: 5553` sur 5557 à chaud), l'appel de vision a renvoyé 209 tokens de complétion en 61 secondes. La vision à froid n'a pas pu être mesurée proprement car la première tentative a expiré, mais en extrapolant depuis le taux de prompt-eval et la taille du prompt, attendez-vous à quelque chose au-delà de deux minutes pour le multimodal à froid — largement assez pour déclencher le timeout d'en-têtes par défaut de `fetch`, ce qui est exactement ce qui s'est passé.

Pour comparaison, Qwen 3.6-35B-A3B faisait 5.3s de bout en bout sur le même matériel au round 2. MiMo en IQ3_S est dans une autre classe de latence.

### Classification des affordances : le menu déroulant raté

La puce e-mail — `esokullu@gmail.com` avec un petit chevron — est structurellement un menu déroulant. MiMo a correctement capturé le texte en §2 mais n'a pas classé la puce comme input en §3 :

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Même raté que Gemma, Qwen 27B-dense et Qwen 3.6-A3B (qui n'a signalé le chevron que parenthétiquement). Pire que Nemotron, seul modèle jusqu'ici à avoir mis `Type: dropdown` explicitement en §3. Pour un planner qui scanne la §3 pour trouver les inputs cliquables, c'est la différence entre "je peux choisir un autre compte ici" et "l'e-mail est juste un titre" — le cadrage de Nemotron est le bon pour les agents de navigateur.

### Le raté des "Unknowns: None"

La section 6 du prompt dit mot pour mot :

> Si vous ne pouvez pas lire quelque chose clairement, dites-le. Ne devinez pas de nombres, de noms ou d'identifiants.

La bordure rouge du champ de mot de passe est réellement ambiguë : le même traitement de couleur sert aux anneaux de focus et aux erreurs de validation sur les composants de style Material, et le planner doit savoir lequel des deux il regarde avant d'agir. La découverte phare du round 2 était que **Qwen 3.6-35B-A3B était le seul modèle à avoir signalé cette ambiguïté** — il a explicitement dit "la bordure peut signifier le focus, peut signifier une erreur ; recouper avec le DOM".

MiMo a écrit :

```
6) Unknowns: None.
```

MiMo rejoint donc Nemotron, Qwen 27B-dense, Gemma 4-E2B et Gemma 4-31B dans le club des "ont écrit None même quand il y avait quelque chose à signaler". Le round 2 soutenait que c'est la balle qui décide de tout le reste pour un agent de navigateur — les ratés d'affordance se rattrapent via l'arbre d'accessibilité, les ratés d'OCR se rattrapent par recoupement DOM, mais la surconfiance est structurellement irrattrapable. Sans la §6, la perception du modèle devient la vérité terrain, et la vérité terrain inclut tout ce que le modèle a halluciné.

## La spéculation, revisitée

Le [post Pro vs Flash](/blog/mimo-v25-pro-vs-flash) était une note de recherche : les benchmarks constructeur avaient l'air solides, le positionnement omni-modal collait à la boucle saturée de captures d'écran de WebBrain, la recommandation était d'ajouter MiMo derrière un flag de routage opt-in et de laisser le harnais d'éval décider. Empiriquement :

- **Multimodal par conception s'est vérifié.** L'OCR et l'extraction d'état sont réels, pas théoriques.
- **Les affirmations de contexte long ne sont pas testées par cette sonde** — c'est un benchmark à capture unique, pas un replay de traces d'agent. Nous y viendrons.
- **La posture de benchmarks solides ne s'est pas traduite en incertitude calibrée.** MiMo réussit les sections texte visible et extraction d'état qui recouvrent les benchmarks VLM traditionnels. La balle d'incertitude honnête de la §6 n'est sur aucun benchmark standard, et cela se voit.

Rien de cela n'écarte MiMo — mais la réponse à "faut-il le choisir par défaut pour la vision des agents de navigateur ?" est non, pas en IQ3_S, pas sur l'axe de l'incertitude calibrée. Qwen 3.6-35B-A3B dans le même bracket de VRAM le bat sur la métrique qui compte le plus.

## La réserve sur la quantification — la même que soulevait le round 2, avec un point de données

Le round 2 se terminait sur une question : *"Pour Qwen 3.6-35B-A3B en particulier : quelle est la plus petite quantification qui préserve son comportement d'incertitude calibrée ? À quel moment la §6 s'effondre-t-elle de nouveau en 'None' ?"*

MiMo en IQ3_S nous donne un point de données frère : **à 3.0 bpw sur un modèle de 308B, la §6 s'effondre.** Nous ignorons encore si Q4_K_M, Q6_K, Q8_0 ou BF16 de MiMo se comporteraient différemment. Nous ignorons aussi la courbe quant-vs-§6 correspondante pour tout autre modèle de cette liste. La sonde rend bon marché le traçage de cette courbe dès que nous aurons le stockage et la patience de la lancer. Question ouverte, vrai suivi.

## Le tableau complet, mis à jour

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Architecture | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B actifs | MoE 30B / ~3B actifs | MoE 308B (omni) |
| Moteur | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Latence (à chaud) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| TTFB à froid (texte seul) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Tokens de prompt (image) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| OCR de la puce e-mail | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Les 12 chaînes visibles | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-mail déplacé en §3)</span> | <span class="win">12</span> |
| Affordance : puce = déroulant | <span class="lose">raté</span> | <span class="lose">raté</span> | <span class="lose">raté</span> | <span class="meh">parenthétique</span> | <span class="win">explicite <code>Type: dropdown</code></span> | <span class="lose">raté</span> |
| État d'erreur rouge | <span class="lose">raté</span> | texte seul | <span class="win">bordure + icône + texte</span> | <span class="win">bordure + icône + texte + flag</span> | <span class="win">bordure + icône + texte</span> | <span class="win">bordure + icône + texte</span> |
| Bloquant inféré | <span class="lose">non</span> | non | <span class="win">oui</span> | <span class="win">oui</span> | <span class="win">oui</span> | <span class="win">oui</span> |
| "Unknowns" honnête §6 | <span class="lose">non</span> | <span class="lose">non</span> | <span class="lose">non</span> | <span class="win">OUI — seul modèle</span> | <span class="lose">non</span> | <span class="lose">non</span> |
| Multilingue | faible | partiel | <span class="win">natif</span> | <span class="win">natif</span> | <span class="lose">anglais seul</span> | <span class="win">natif (non testé ici)</span> |

## Verdict

**Qwen 3.6-35B-A3B reste le choix** pour la vision d'agent de navigateur auto-hébergée. L'argumentaire du round 2 — le plus rapide, seul modèle avec incertitude calibrée, multilingue, tient sur du matériel grand public — survit au round 3 inchangé. MiMo V2.5 en IQ3_S est milieu de gamme : à peu près comparable à Qwen 27B-dense en coût de tokens ET en qualité de sortie, mais dans une classe de latence bien plus lourde et sans la calibration qui rend la variante A3B spéciale. C'est un vrai modèle sur une sonde plus difficile que sa distribution d'entraînement ne l'a probablement anticipé.

### Là où MiMo aurait quand même du sens

- Vous avez besoin de la couverture omni-modal revendiquée par MiMo (audio + vidéo + image), pas seulement des captures d'écran statiques.
- Vous avez besoin du comportement de raisonnement en contexte long de MiMo sur des traces d'agent multi-étapes — cette sonde est en tir unique et ne peut pas en parler.
- Vous êtes prêt à lancer une quantification supérieure (Q4_K_M ou plus) pour savoir si la calibration de la §6 se récupère en précision supérieure. Nous ne le savons pas encore. La sonde rend cette découverte bon marché.

Pour le sous-appel de vision dédié à capture unique dans une boucle d'agent de navigateur, la réponse en IQ3_S est : pas encore. Pour la couche de routage spéculative du post Pro vs Flash — gardez-la opt-in, escaladez vers elle en cas d'incertitude, mais n'en faites pas le défaut.

## La suite

- **Échelle de quantification pour MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. La calibration de la §6 se récupère-t-elle à un moment, ou est-ce un comportement au niveau du modèle plutôt qu'un artefact de quantification ?
- **La même échelle pour Qwen 3.6-35B-A3B.** La question ouverte du round 2 — à quel bpw le comportement d'incertitude calibrée s'effondre-t-il de nouveau en "None" ? Connaître le plancher est utile à quiconque essaie de faire tenir le modèle sur des budgets VRAM plus serrés.
- **Captures d'écran multilingues.** MiMo est multilingue sur le papier ; nous ne l'avons pas testé sur des pages en turc, en espagnol ou en chinois. Le round 2 a écarté Nemotron sur cet axe sans que les utilisateurs de WebBrain voient de benchmark ; MiMo pourrait se rattraper ici.
- **Démarrage à froid avec mesure correcte.** La latence multimodale à froid sur ce matériel est un vrai chiffre que nous devrions publier, pas extrapoler.

La sonde reste où elle est — trois lignes, parité miroir avec le vrai sous-appel de l'extension :

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Réserve méthodologique, encore.</strong> Une capture d'écran, une quantification, un moteur. La sonde est le moyen le moins cher de comparer les modèles sur les pages et quantifications qui vous intéressent vraiment — mais un seul écran de connexion Google ne se généralise pas à toute charge de travail d'agent de navigateur. Si un modèle réussit ici et échoue sur un tableau de bord Stripe, c'est bon à savoir avant de le câbler dans la politique de routage.
</div>
