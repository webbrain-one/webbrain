---
title: >
  Étudier avec WebBrain : actions suggérées pour les leçons, Wikipédia, les tableaux de bord LMS et les vidéos de cours
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Ouvrez une leçon Khan Academy, un article Wikipédia, une page Coursera ou MIT OCW, ou votre tableau de bord Canvas/Classroom et le panneau latéral de WebBrain propose désormais des actions d'étude en un clic : expliquez simplement, créez des fiches mémo, testez-vous, résumez les travaux à rendre et les notes, élaborez un plan de révision, ou transformez une vidéo de cours en fiches mémo.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais un vertical étudiant. Sur les leçons et les articles Wikipédia, vous obtenez Expliquer simplement, Créer des fiches mémo et Testez-moi ; sur Google Classroom, Canvas, Schoology, D2L et Blackboard, vous obtenez Résumer les travaux à rendre et les notes et Élaborer un plan de révision ; et une vidéo de cours a droit à Fiches mémo de ce cours — le tout en lecture seule.
titleTag: >
  Étudier avec WebBrain : actions suggérées pour les leçons, Wikipédia, les tableaux de bord LMS et les vidéos de cours - Blog WebBrain
ogTitle: >
  WebBrain pour les étudiants : expliquer, fiches mémo, quiz et plans de révision
ogDescription: >
  En un clic : explication simple, fiches mémo, auto-évaluations, résumés des échéances et des notes du LMS, plans de révision et fiches mémo de cours — sur Chrome et Firefox.
twitterTitle: >
  WebBrain vous aide désormais à réviser
twitterDescription: >
  Khan, Wikipédia, Coursera, MIT OCW, Google Classroom, Canvas, D2L et les vidéos de cours ont désormais des actions en un clic pour expliquer, créer des fiches, tester et planifier les révisions. Chrome et Firefox.
keywords:
  - WebBrain
  - students
  - Khan Academy
  - Wikipedia
  - Coursera
  - edX
  - MIT OpenCourseWare
  - Google Classroom
  - Canvas
  - flashcards
  - study plan
  - browser agent
  - Chrome extension
tags:
  - Khan Academy
  - Wikipedia
  - Google Classroom
  - Canvas
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La troisième tranche de la [issue #335](https://github.com/webbrain-one/webbrain/issues/335) est destinée aux étudiants.** Ouvrez une leçon Khan Academy, un article Wikipédia, une page Coursera ou MIT OpenCourseWare, et le panneau latéral propose **Expliquer simplement**, **Créer des fiches mémo** et **Testez-moi**. Ouvrez votre tableau de bord Google Classroom, Canvas, Schoology, D2L ou Blackboard et vous obtenez **Résumer les travaux à rendre et les notes** et **Élaborer un plan de révision**. Vous regardez un cours enregistré ? **Fiches mémo de ce cours** transforme la transcription en jeu de cartes. Rien de tout cela ne rédige votre réponse, ne soumet un devoir ni ne modifie une page — chaque action est en lecture seule.
---

## Le même schéma, tourné vers l'apprentissage

Les verticaux scientifique et développeur ont montré qu'une action suggérée se résume à : reconnaître la page à partir de son URL, choisir ce qu'une personne veut le plus y faire, et donner au modèle un prompt qui nomme précisément les outils. Pour les étudiants, les outils sont presque toujours ceux déjà dans la boîte — `read_page` pour la leçon, `read_pdf` pour une lecture, `read_youtube_transcript` pour un cours — ce vertical n'a donc besoin d'aucune API externe. C'est le vertical le moins cher et le moins risqué à ce jour.

## Leçons et articles

Sur les pages de leçons de Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant et Udacity, et sur les articles Wikipédia :

- **Expliquer simplement** réenseigne l'idée en langage clair, avec une analogie concrète, définit les termes préalables que la page suppose acquis, et se termine par les deux ou trois choses à retenir.
- **Créer des fiches mémo** produit 10-15 paires question-réponse, classées du plus simple au plus difficile, prêtes à coller dans Anki ou sur papier.
- **Testez-moi** rédige 6-10 questions de rappel et d'application et place le corrigé **en dessous**, pour que vous puissiez vraiment vous tester avant de jeter un œil.

## Votre tableau de bord LMS

Sur Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace et Blackboard :

- **Résumer les travaux à rendre et les notes** lit les devoirs, dates et notes visibles et signale ce qui est en retard ou à risque.
- **Élaborer un plan de révision** transforme ces échéances en un calendrier jour par jour, en traitant d'abord le travail le plus lourd et le moins bien noté, et demande combien d'heures par jour vous avez avant de le finaliser.

## Vidéos de cours

Un cours enregistré bénéficie de **Fiches mémo de ce cours**, qui récupère la transcription avec `read_youtube_transcript` et en fait le même jeu de questions-réponses — à côté de l'action existante *Résumer cette vidéo*. Si une vidéo n'a pas de transcription, il le dit au lieu d'en inventer une.

## En lecture seule, délibérément

Chaque action étudiante s'exécute en mode Ask et ne soumet jamais, ne clique pas, ne tape pas et ne modifie pas la page — parce que la dernière chose que vous voulez, c'est un agent qui répond au quiz *à votre place* ou qui clique sur Submit pour un devoir. Il explique, il entraîne, il planifie ; c'est vous qui apprenez.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.9.0 et les versions ultérieures. C'est le vertical étudiant de la [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; les verticaux scientifique et développeur sont sortis avant lui, et juridique, finance, médical et brevets sont prévus ensuite sur le même schéma.
