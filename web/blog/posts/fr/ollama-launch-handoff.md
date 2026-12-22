---
title: >
  WebBrain dispose désormais d'un relais de lancement d'Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Un nouveau relais de lancement d'Ollama peut configurer WebBrain pour un modèle Ollama local depuis une seule commande de terminal. L'intégration n'est pas encore upstream dans Ollama, mais elle est dès aujourd'hui disponible depuis la branche esokullu/ollama pendant que nous travaillons vers une intégration officielle.
excerpt: >
  WebBrain peut désormais être configuré depuis une commande de lancement d'Ollama : choisissez un modèle local, ouvrez la page de relais de WebBrain, confirmez l'invite du navigateur, et l'extension bascule automatiquement sur Ollama. Ce n'est pas encore dans l'Ollama upstream, mais vous pouvez l'essayer dès aujourd'hui depuis la branche.
titleTag: >
  WebBrain dispose désormais d'un relais de lancement d'Ollama - Blog WebBrain
ogTitle: >
  WebBrain dispose désormais d'un relais de lancement d'Ollama
ogDescription: >
  Essayez le nouveau relais de WebBrain depuis une branche dérivée d'Ollama pendant que nous travaillons vers l'intégration upstream dans Ollama.
twitterTitle: >
  WebBrain dispose désormais d'un relais de lancement d'Ollama
twitterDescription: >
  Une seule commande peut transmettre un modèle Ollama local à WebBrain et l'activer dans l'extension de navigateur.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  Nous disposons d'un premier relais WebBrain fonctionnel pour le **lancement d'Ollama**. Depuis une compilation locale d'Ollama, vous pouvez exécuter une commande, choisir un modèle, approuver une invite du navigateur WebBrain, et WebBrain basculera son fournisseur local vers ce modèle Ollama. Ce n'est pas encore intégré dans l'Ollama upstream. Pour l'instant, vous pouvez l'installer depuis [la branche codex/ollama-webbrain-launch-handoff de esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Nous espérons qu'Ollama l'intégrera en amont.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Le logo WebBrain, un cœur et le logo Ollama pour l'annonce du relais de lancement">
  <figcaption>WebBrain peut désormais recevoir les informations de configuration locale d'Ollama depuis une commande de lancement d'Ollama.</figcaption>
</figure>

## Ce que fait le relais

WebBrain prend déjà en charge Ollama comme fournisseur local compatible avec OpenAI. Le nouveau relais supprime les contraintes de la page de réglages autour de cette configuration.

Au lieu d'ouvrir les réglages de WebBrain, de saisir une URL de base locale, de choisir un modèle et de vérifier la fenêtre de contexte à la main, Ollama peut ouvrir une URL de lancement WebBrain avec les bonnes valeurs déjà jointes :

- le modèle Ollama sélectionné
- l'URL de base locale compatible avec OpenAI, comme `http://127.0.0.1:11434/v1`
- la fenêtre de contexte détectée
- un marqueur de source pour que WebBrain sache que cela vient d'Ollama

WebBrain demande ensuite une confirmation dans le navigateur avant de mettre à jour le fournisseur Ollama local et de l'activer.

## Essayez-le depuis la branche

Au moment de cette publication, l'intégration ne fait pas partie des compilations officielles d'Ollama en amont. Pour l'essayer maintenant, compilez depuis la branche :

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Démarrez Ollama en autorisant les origines des extensions de navigateur. C'est nécessaire parce que WebBrain s'exécute depuis une origine `chrome-extension://` ou `moz-extension://`, et qu'Ollama protège son API HTTP locale par une liste blanche d'origines :

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Puis, dans un autre terminal :

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Vous devriez voir une sortie comme celle-ci :

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## À quoi cela ressemble

L'URL de lancement ouvre WebBrain et demande s'il faut configurer l'extension pour le modèle Ollama sélectionné.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Boîte de confirmation WebBrain pour configurer le modèle Ollama qwen3.5:9b">
  <figcaption>WebBrain reçoit le modèle, l'URL du fournisseur et la fenêtre de contexte du relais de lancement d'Ollama.</figcaption>
</figure>

Après confirmation, WebBrain affiche un message de succès sur la page.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Message de succès de configuration WebBrain après acceptation du relais Ollama">
  <figcaption>L'extension confirme que le modèle Ollama est configuré et prêt.</figcaption>
</figure>

Ouvrez le panneau WebBrain et le fournisseur actif est désormais `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Panneau latéral WebBrain utilisant le fournisseur local Ollama pendant sa réponse">
  <figcaption>WebBrain utilise le fournisseur Ollama local depuis le panneau latéral.</figcaption>
</figure>

Puis le modèle répond depuis votre serveur Ollama local.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Panneau latéral WebBrain affichant une réponse du modèle Ollama local qwen3.5:9b">
  <figcaption>Un modèle Ollama local répond dans WebBrain après le relais.</figcaption>
</figure>

## Pourquoi c'est important

Les agents de navigateur locaux doivent rester locaux jusqu'au bout. Si vous avez déjà des modèles Ollama installés, WebBrain ne devrait pas vous obliger à copier des URL de fournisseurs ni à faire correspondre les noms de modèles à la main. Le relais fait d'Ollama l'endroit où vous choisissez le modèle et de WebBrain l'endroit où vous l'utilisez dans le navigateur.

C'est aussi une meilleure boucle open source : Ollama sert le modèle, WebBrain pilote le navigateur, et l'utilisateur garde les deux éléments inspectables et auto-hébergeables.

L'implémentation actuelle se trouve sur la [branche codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Nous espérons qu'elle pourra rejoindre Ollama proprement dit, afin que la configuration de WebBrain devienne pour tous un parcours normal `ollama launch webbrain --model ...`.
