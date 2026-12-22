---
title: >
  Quatre modèles de vision, une capture d'écran : lequel vaut vraiment la peine d'être exécuté en local pour un agent de navigateur ?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Nous avons benchmarké Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B et Qwen3.6-35B-A3B sur la même capture d'écran de navigateur en utilisant le prompt exact de la sous-appel de vision de WebBrain. Voici à quoi ressemblent les chiffres et pourquoi un modèle a changé notre recommandation par défaut.
excerpt: >
  Nous avons passé la même page de connexion Google dans Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B et Qwen3.6-35B-A3B en utilisant le system prompt exact livré avec la sous-appel de vision de WebBrain. L'écart en précision OCR, en latence et en coût de tokens est plus grand qu'on ne l'imaginait — et un modèle a discrètement changé notre avis sur l'architecture à privilégier.
titleTag: >
  Quatre modèles de vision, une capture d'écran : lequel vaut vraiment la peine d'être exécuté en local pour un agent de navigateur ? - Blog WebBrain
ogTitle: >
  Quatre modèles de vision, une capture d'écran — benchmark WebBrain
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B sur la même capture d'écran, même prompt. OCR, latence et coût de tokens — ce qui compte vraiment pour un agent de navigateur.
twitterTitle: >
  Quatre modèles de vision, une capture d'écran — benchmark WebBrain
twitterDescription: >
  Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B sur le prompt de vision d'un agent de navigateur.
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  Nous avons passé la même page de connexion Google dans quatre modèles de vision à poids ouverts en utilisant le system prompt exact livré avec la sous-appel de vision de WebBrain. L'écart en précision OCR, en latence et en coût de tokens est plus grand qu'on ne l'imaginait — et un modèle a discrètement changé notre avis sur l'architecture à privilégier.
---

## Pourquoi c'est important (et ce que nous mesurons vraiment)

WebBrain s'exécute entièrement dans votre navigateur et prend en charge une configuration de vision à *fournisseur séparé* : votre planificateur rapide (GPT-4o-mini, Sonnet, un Qwen local, peu importe) gère les appels d'outils, et un modèle de vision distinct lit les captures d'écran en un texte structuré concis qui est réinjecté dans le contexte du planificateur. C'est moins cher, moins latent et — surtout — cela vous permet de faire tourner la vision en local sur votre propre matériel tout en gardant le planificateur sur un modèle cloud plus intelligent.

Mais cela ne fonctionne que si le modèle de vision sait réellement *voir* la page. Pour un agent de navigateur, cela signifie trois choses, par ordre d'importance :

1. **OCR au mot à mot** — peut-il citer exactement le texte des boutons et des liens ? Parce que `click({text: "Next"})` ne se déclenche que si la description indiquait "Next", pas "next step" ou "continue button".
2. **Signaux d'état** — peut-il repérer les bordures rouges, les boutons désactivés, les textes d'erreur, les modales, les CAPTCHA ?
3. **Incertitude calibrée** — s'il n'arrive pas à lire quelque chose clairement, le dit-il, ou hallucine-t-il ?

Le system prompt de notre sous-appel de vision demande une description structurée en 6 sections couvrant exactement ces points. Nous avons construit une petite sonde CLI (`test/vision-probe.mjs` dans le dépôt) qui envoie le même prompt + la même image + les mêmes paramètres que l'extension, afin que vous puissiez comparer les modèles à conditions égales sur vos propres captures.

<div class="callout">
<strong>L'image de test.</strong> L'écran de saisie du mot de passe de Google pour un vrai compte Gmail, avec le champ du mot de passe laissé vide — la page affiche donc la bordure rouge d'erreur, une icône, le message <em>"Enter a password"</em> et le lien "Try another way". C'est un écran réaliste et riche en informations : 12 chaînes visibles distinctes, un champ en focus, une case à cocher, un état d'erreur, et une petite pastille d'e-mail avec une flèche de menu déroulant. Facile à décrire ; difficile d'en produire une qui n'omette rien ni n'hallucine.
</div>

## Les quatre candidats

- **Gemma 4-E2B-It** — le modèle de Google à 2B de paramètres effectifs, l'option de vision plausible la plus petite.
- **Gemma 4-31B-It** — même famille, 31B paramètres denses, quantification à haut débit.
- **Qwen3.5-27B** — le multimodal dense de 27B d'Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts : 35B au total, ~3B activés par token.

Les quatre servis en local via llama.cpp, même endpoint, même famille de quantification. Exactement le même prompt, la même température (0), les mêmes max_tokens (800), le même `chat_template_kwargs.enable_thinking: false`.

## Résultats

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Latence | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Tokens de fin | 187 | 183 | 262 | 311 |
| Tokens de prompt (image) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR de la pastille d'e-mail | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">correct</span> | <span class="win">correct</span> |
| Les 12 chaînes visibles | <span class="lose">5 sur 12</span> | <span class="win">12 sur 12</span> | <span class="win">12 sur 12</span> | <span class="win">12 sur 12</span> |
| État d'erreur rouge remonté | <span class="lose">non</span> | texte seul | texte + icône | <span class="win">bordure + icône + texte</span> |
| Bloqueur sémantique déduit | non | non | oui (1) | <span class="win">oui (2)</span> |
| Section Unknowns honnête | non | non | non | <span class="win">oui</span> |

## Ce que signifient les chiffres

### Gemma 4-E2B n'est pas un modèle de vision pour ce travail

Il est rapide — 1.5 secondes — et bon marché — 574 tokens de prompt par image — mais il hallucine l'e-mail (`emreillu@gmail.com` au lieu de `esokullu@gmail.com`), invente un bouton "I agree" inexistant, manque la plupart du texte visible et qualifie la connexion pleine page de "modal dialog". Ce ne sont pas des lacunes en OCR ; ce sont des échecs qui empoisonnent le planificateur. Un agent de navigateur nourri avec cette description raisonnerait sur un écran qui n'existe pas.

### Gemma 4-31B est utilisable mais présente une faiblesse circonscrite

Les 12 chaînes énumérées, le champ et l'erreur correctement identifiés, aucune étiquette inventée. Mais il continue de mal lire la pastille d'e-mail — une fois `ecookullu@gmail.com`, une fois `esokullullu@gmail.com`. Erreurs différentes, même problème structurel : la police petite de la pastille, plus la bulle d'avatar adjacente, plus la flèche de menu déroulant semblent perturber la passe OCR, et le modèle ne signale pas l'incertitude dans la section 6. Pour la plupart des tâches d'action (cliquer sur des boutons, saisir dans des champs), cela n'a pas d'importance, car `verify_form` basé sur le DOM reste la source de vérité. Mais si le planificateur vous relit un jour cette description (*"I've signed you in as ecookullu@gmail.com"*) ou s'en sert pour recouper un champ qu'il vient de saisir, vous avez un problème de corruption silencieuse. Prix d'entrée : seulement 574 tokens d'image et moins de 5 secondes.

### Qwen3.5-27B est solide mais se fait dominer par son propre successeur

E-mail correct, 12 chaînes sur 12, décomposition de l'erreur correcte, et il a même déduit que le bouton *Next* ferait probablement échouer la soumission. Le compromis : 4374 tokens d'image (7.6× le taux de Gemma à cause de la résolution en tuiles de l'encodeur de vision de Qwen) et 7.9 secondes de latence. Bonne qualité, mais nous verrons dans un instant pourquoi vous voudrez probablement le A3B à la place.

### Qwen3.6-35B-A3B est le vainqueur discret

C'est le modèle qui a changé notre avis. L'architecture MoE (35B paramètres au total, ~3B activés par token) livre :

- **Plus rapide que le 27B dense** — 5.3s contre 7.9s — parce que le passe avant ne touche que les experts actifs.
- **Une meilleure qualité de description que le 27B dense**, pas pire. C'est le *seul* modèle de ce duel qui : a remarqué la flèche de menu déroulant sur la pastille d'e-mail, a décrit l'ambiguïté de la bordure rouge entre « le champ est en focus » et « le champ est en erreur » au lieu de s'engager sur une lecture, et a réellement utilisé la section 6 (*Unknowns*) comme notre prompt le demande — pour signaler ce qu'il ne peut pas vérifier à partir des seuls pixels — au lieu de confabuler et d'affirmer "None".
- **Le même coût en tokens de prompt que le 27B dense** (4374 tokens d'image), parce que l'encodage de la vision a lieu avant la pile de langage.

Ce troisième point compte plus qu'il n'y paraît. « Honest uncertainty » est la règle de notre prompt de vision qui a été le moins respectée par tous les modèles que nous avons testés. Obtenir une description qui dit *"Whether the password field is currently focused (visually indicated by red border, but not confirmed via DOM)"* est exactement ce que le planificateur veut — il peut désormais décider de relire le DOM au lieu d'agir sur une mauvaise perception. Tous les autres modèles ont soit ignoré la section 6, soit écrit "None" alors même qu'ils avaient des raisons visibles de douter.

## La leçon MoE pour la vision locale

Si vous choisissiez vos modèles de vision selon le nombre de paramètres denses — « 27B est plus petit que 35B, donc ce sera moins cher à exécuter » — ce duel rappelle que MoE bouleverse cette heuristique. Pour à peu près la même VRAM (les quantifications 4 bits de la même famille tombent dans la fourchette 18–22 GB pour les deux), la variante A3B surpasse le 27B dense sur *tous* les axes : latence, qualité de description et incertitude calibrée. Vous payez 35B de paramètres au chargement et obtenez une latence d'environ 3B par token à l'inférence.

Les captures d'écran de l'agent de navigateur partent souvent — une après chaque appel d'outil modifiant l'état dans le mode `state_change` de WebBrain — donc la latence par image compose vite. Cinq secondes par auto-capture contre huit, c'est une différence d'UX sensible sur une tâche de 10 étapes.

## Ce que cela change dans WebBrain

Rien dans le code, mais quelque chose dans la configuration recommandée. Si vous définissez le modèle de vision dédié dans **Settings → Models → Vision** :

- **Si vous avez la VRAM (~20 GB pour une quantification correcte) :** Qwen3.6-35B-A3B est la nouvelle recommandation par défaut.
- **Si vous êtes limité en VRAM ou sensible à la latence :** Gemma 4-31B à 574 tokens de prompt par image est séduisant, mais vous voudrez probablement durcir la formulation de la section 6 du prompt — la faire passer de *"say so"* à un « if any text is a username, email, dollar amount, date, or ID and you are even slightly unsure of a single character, list it in Unknowns verbatim and leave it out of section 2 » explicite — pour que son mode de défaillance sur l'OCR des identifiants se signale lui-même au lieu de confabuler.
- **N'utilisez pas Qwen3.5-27B sauf si vous ne pouvez pas exécuter le A3B.** Même coût, qualité moindre, plus lent.
- **Gemma 4-E2B n'est pas une option sérieuse** pour ce travail. Servez-vous-en pour le décodage spéculatif, pas pour la compréhension de pages.

## Reproduire ce test

La sonde est `test/vision-probe.mjs` dans le dépôt. Elle envoie le même system prompt, le même texte utilisateur et les mêmes paramètres que l'extension, contre n'importe quel endpoint compatible OpenAI :

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Pointez-la vers vos propres captures. Si la description reformule le texte des boutons, invente des étiquettes ou écrit "Unknowns: None" pour une image pleine de petite typographie, vous venez de reproduire exactement ce avec quoi le planificateur travaillerait. C'est cela, le test.

<div class="callout">
<strong>Réserve.</strong> Une capture d'écran est un seul point de données. La faiblesse d'OCR des e-mails de Gemma est peut-être spécifique à certains glyphes (la pastille a une petite typographie presque italique et une bulle d'avatar qui la serre). D'autres faiblesses apparaîtront sur d'autres écrans. Ce qui est transposable, c'est la méthodologie — même prompt, mêmes paramètres, même image. Lancez-la contre les pages que <em>vous</em> voulez réellement faire traiter par l'agent avant de vous engager sur un modèle.
</div>
