---
title: >
  WebBrain for Websites : le plugin WordPress est sorti
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites apporte l'assistant IA à votre site WordPress. Consultez l'annonce de sortie et les instructions d'installation, y compris les contrôles de consentement des visiteurs.
excerpt: >
  L'assistant IA pour votre site WordPress est disponible. Découvrez comment installer le ZIP mis à jour du plugin et configurer la barrière optionnelle de consentement des visiteurs.
titleTag: >
  WebBrain for Websites : le plugin WordPress est sorti - Blog WebBrain
ogTitle: >
  WebBrain for Websites : le plugin WordPress est sorti
ogDescription: >
  WebBrain for Websites installe un assistant IA sur votre site WordPress. Consultez la sortie et les instructions d'installation.
twitterTitle: >
  WebBrain for Websites : le plugin WordPress est sorti
twitterDescription: >
  L'assistant IA pour votre site WordPress est disponible. Consultez les instructions d'installation mises à jour du plugin.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain for Websites — l'assistant IA qui fonctionne sur votre propre site web — est désormais disponible en tant que plugin WordPress.** Le plugin initial est sorti le 23 décembre. Consultez les instructions d'installation manuelle mises à jour ci-dessous pendant que la fiche WordPress.org est en cours de révision.
---

D'abord, une clarification sur ce dont il s'agit. Ce n'est **pas** l'extension de navigateur. WebBrain for Websites est le produit qui place un assistant IA sur *votre* site : vos visiteurs lui posent des questions sur vos pages et il répond à partir de votre contenu. Le plugin WordPress est le moyen le plus simple de l'ajouter à un site WordPress.

## Installer le plugin mis à jour (le ZIP)

La fiche du plugin a été soumise au répertoire WordPress.org le 23 décembre. Pendant qu'elle est en cours d'examen, utilisez le ZIP mis à jour dès sa publication. Pour disposer de la barrière corrigée de consentement des visiteurs, attendez la version **1.0.1 ou ultérieure** plutôt que d'installer le paquet initial 1.0.0 :

1. Trouvez la version spécifique à WordPress sur la [page des versions](https://github.com/webbrain-one/webbrain/releases). Téléchargez `webbrain-ai-assistant-for-websites-1.0.1.zip` (ou une version ultérieure du plugin WordPress) lorsqu'elle sera disponible, et vérifiez-la à l'aide du fichier `SHA256SUMS` de cette publication. Si la version corrigée n'est pas encore listée, attendez sa sortie.
2. Dans votre administration WordPress, allez dans **Extensions → Ajouter une extension → Téléverser une extension**, envoyez le ZIP et activez-le.
3. Ouvrez **Réglages → WebBrain**, créez votre site sur [sites.webbrain.one](https://sites.webbrain.one/dashboard), collez votre Site ID, lisez la mention relative au traitement hébergé, cochez la case de consentement et activez.

Pour une première configuration, le mode **Questions uniquement** est le point de départ recommandé — l'assistant répond aux questions sur vos pages sans effectuer d'action.

## Ce que fait le plugin

- **Opt-in explicite uniquement.** Aucune requête externe n'a lieu avant que vous ne configuriez le plugin et ne donniez votre consentement dans l'administration. Votre site reste silencieux tant que vous n'en décidez pas autrement.
- **Chargeur officiel.** Il charge `https://sites.webbrain.one/embed.js` via les API de scripts WordPress (`data-site-id`, `defer`) — aucune balise script tierce glissée dans votre dos.
- **Ciblage des pages.** Affichez l'assistant sur toutes les pages publiques, uniquement sur les articles ou sur des pages choisies. Il ignore par défaut `wp-admin`, la connexion, les aperçus, les contenus privés ou protégés par mot de passe ainsi que les pages de commande et de compte WooCommerce.
- **Bouton Ask et code court.** Un bloc Gutenberg optionnel **WebBrain Ask Button** et un code court `[webbrain_ask]` vous permettent de placer l'assistant exactement là où vous le souhaitez. Aucun des deux ne déclenche de requête IA au chargement de la page.
- **Barrière de consentement.** Avec la barrière optionnelle de consentement des visiteurs activée en 1.0.1 ou ultérieure, la barrière locale attend un choix explicite du visiteur ou un consentement affirmatif de la WordPress Consent API en mode opt-in avant de charger l'intégration. Une autorisation par défaut ne vaut pas consentement. Purgez les caches de pages et de scripts après la mise à jour ; le retrait arrête l'assistant dès le chargement de page suivant.
- **Compatible Multisite.** Isolation des réglages par site pour WordPress Multisite et suppression propre des réglages du plugin à la désinstallation.

## Les réserves honnêtes

- La fiche WordPress.org a été soumise le 23 décembre et son approbation est distincte de la sortie GitHub. N'utilisez le ZIP mis à jour que lorsqu'il est disponible (les étapes ci-dessus).
- L'assistant utilise un **traitement hébergé** : les questions de vos visiteurs sont traitées par le service WebBrain. C'est précisément pour cela que la configuration vous demande de consulter une note d'information et de donner un consentement explicite avant de tout activer.
- La version 1.0.0 était la sortie initiale ; la 1.0.1 inclut la barrière optionnelle corrigée de consentement des visiteurs. Si vous avez installé la 1.0.0, mettez à jour dès que le nouveau ZIP est disponible. Si quelque chose ne fonctionne pas, veuillez [ouvrir un ticket](https://github.com/webbrain-one/webbrain/issues).

## Liens

- Code source : [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Documentation : [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Politique de confidentialité](https://www.webbrain.one/privacy) · [Conditions d'utilisation](https://www.webbrain.one/terms)

## En résumé

WebBrain for Websites apporte l'assistant IA aux sites WordPress, avec consentement explicite de l'administrateur, barrière optionnelle de consentement des visiteurs et isolation des réglages Multisite. Consultez la page des versions pour obtenir le ZIP WordPress corrigé (1.0.1 ou ultérieur) avant d'installer ou de mettre à jour.
