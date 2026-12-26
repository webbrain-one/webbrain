---
title: >
  WebMCP : des sites web comme outils pour les agents IA, et pourquoi cela nous enthousiasme
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP permet aux sites web d'exposer des outils structurés aux agents IA. Une conversation avec l'équipe Gemini-in-Chrome de Google nous pousse vers l'intégration, et nous ne pourrions pas être plus enthousiastes.
excerpt: >
  Un nouveau standard de navigateur permet aux sites web de remettre aux agents IA un menu d'actions au lieu de les forcer à plisser les yeux devant des captures d'écran. Une issue GitHub a déclenché une conversation qui pourrait changer la façon dont WebBrain travaille avec le web.
titleTag: >
  WebMCP : des sites web comme outils pour les agents IA, et pourquoi cela nous enthousiasme - Blog WebBrain
ogTitle: >
  WebMCP : des sites web comme outils pour les agents IA, et pourquoi cela nous enthousiasme
ogDescription: >
  WebMCP permet aux sites web d'exposer des outils structurés aux agents IA. Une conversation avec l'équipe Gemini-in-Chrome de Google nous pousse vers l'intégration.
twitterTitle: >
  WebMCP + WebBrain : enthousiastes pour le web agentique
twitterDescription: >
  WebMCP permet aux sites web d'exposer des outils structurés aux agents IA. Une conversation sur GitHub avec l'équipe Gemini-in-Chrome de Google nous fait repenser la façon dont WebBrain interagit avec le web.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

En ce moment, si vous observez un agent IA interagir avec un site web, vous verrez quelque chose d'absurde : un modèle d'un milliard de paramètres qui plisse les yeux devant des captures d'écran, devine quel rectangle bleu est le bouton d'envoi, extrait des éléments du DOM et espère que rien n'a bougé depuis le dernier rafraîchissement. Ça fonctionne, à peu près. Mais c'est l'équivalent de dicter une lettre en décrivant la forme de chaque caractère à un calligraphe.

Il existe une meilleure façon, et elle arrive dans le navigateur.

## Qu'est-ce que WebMCP ?

[WebMCP](https://github.com/webmachinelearning/webmcp) est un standard web proposé — co-rédigé par des ingénieurs de Google et Microsoft, incubé au sein du Web Machine Learning Community Group du W3C — qui permet aux sites web d'exposer directement des « outils » structurés aux agents IA exécutés dans le navigateur.

Au lieu qu'un agent procède à l'envers pour décrypter l'interface d'une page et comprendre comment chercher, filtrer, réserver ou acheter, la page elle-même déclare ce qu'elle sait faire : voici les outils, voici leurs entrées, voici les sorties. L'agent lit le menu et appelle les fonctions. Pas de captures d'écran. Pas de devinettes. Pas de sélecteurs CSS fragiles qui se cassent à chaque fois que le site sort une refonte.

La surface de l'API est épurée. Une page enregistre des outils via `document.modelContext.registerTool()` — des fonctions JavaScript avec des noms, des descriptions et des définitions d'entrées en JSON Schema. Un agent les découvre, fait correspondre l'intention de l'utilisateur au bon outil et l'invoque. Le navigateur sert d'intermédiaire pour tout le processus.

## L'origin trial

WebMCP est arrivé dans Chrome 146 Canary début 2026, et depuis juin 2026 Chrome 149 propose un [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) ouvert. La spécification reste un Community Group Draft — pas encore sur la piste formelle des standards W3C — mais la trajectoire est claire. Angular dispose d'un support expérimental. Cloudflare Browser Run le prend en charge. L'écosystème avance.

Les premiers benchmarks montrent une réduction d'environ 67 % de la surcharge de calcul par rapport à l'interaction d'agent basée sur les captures d'écran. L'utilisation de tokens chute de façon spectaculaire — certaines estimations la disent 89 % plus efficace que les approches basées sur les pixels. Ce n'est pas une amélioration marginale. C'est la différence entre un modèle local qui peut réellement aider et un modèle qui se noie dans le contexte avant de cliquer sur un seul bouton.

## Pourquoi c'est important pour WebBrain

WebBrain lit le DOM et l'arbre d'accessibilité. Il ne prend pas de captures d'écran. Cela nous place déjà dans une meilleure position que les agents basés sur les pixels, mais nous restons confrontés à un problème fondamental : la page a été conçue pour des yeux humains, pas pour un modèle de langage qui essaie de deviner avec quel élément interagir.

WebMCP change la donne. Si une page expose ses capacités sous forme d'outils structurés, notre modèle planificateur n'a pas besoin d'interpréter des états d'interface ambigus pour agir — il lui suffit de choisir le bon outil et de remplir les paramètres. C'est plus rapide, moins cher, plus fiable et plus sûr, parce que l'agent opère au sein d'une surface définie au lieu d'avoir carte blanche sur chaque élément de la page.

## La conversation qui a tout commencé

Le 8 juillet, [Dominic Farolino](https://github.com/domfarolino) — l'une des forces motrices derrière WebMCP et l'équipe Gemini-in-Chrome — a ouvert l'[issue #305](https://github.com/webbrain-one/webbrain/issues/305) sur notre repo. La proposition était simple : WebBrain pourrait trouver les outils WebMCP via le Chrome DevTools Protocol et les charger dans le contexte du modèle, offrant à l'agent une vue structurée de ce que la page peut faire avant même qu'il essaie de faire quoi que ce soit.

C'est exactement le genre de conversation que nous aimons. Une équipe externe avec une profonde expérience de la plateforme navigateur, qui regarde WebBrain et demande : comment faire mieux ? L'intégration pourrait être simple — découvrir les outils via CDP, les présenter au planificateur, laisser le modèle choisir — mais les implications sont importantes. Cela signifie que WebBrain pourrait opérer à deux niveaux : le repli polyvalent consistant à lire le DOM quand rien d'autre n'est disponible, et la voie rapide consistant à utiliser les outils déclarés quand la page les offre.

Nous sommes enthousiastes à ce sujet. Vraiment.

## Une invitation

Voici ce qui se passe quand des gens venus des quatre coins de l'écosystème entrent en collision. Dominic construit l'IA native du navigateur chez Google. Nous construisons des agents de navigateur local-first. WebMCP est le pont entre eux, et le fait que quelqu'un de ce monde-là ait fait le premier pas vers nous nous dit que nous résolvons tous le même problème depuis des angles différents.

Nous voulons plus de ces collisions.

Si vous travaillez sur quelque chose de proche des agents de navigateur — qu'il s'agisse d'une extension de navigateur, d'un modèle local, d'un outil d'accessibilité, d'un serveur MCP ou d'un produit qui repose sur l'automatisation web — venez parler avec nous. Ouvrez une issue. Lancez une discussion. Partagez vos idées « faydali » : les utiles, les étranges, celles auxquelles vous n'arrivez pas à cesser de penser.

Le web agentique ne se construira pas tout seul. Mais il se construira peut-être tout seul si assez de gens tenant différentes pièces du puzzle commencent à comparer leurs notes.

[Rejoignez la conversation sur GitHub](https://github.com/webbrain-one/webbrain/issues/305) — et apportez vos idées les plus folles.
