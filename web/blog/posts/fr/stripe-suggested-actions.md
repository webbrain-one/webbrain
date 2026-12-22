---
title: >
  WebBrain est désormais un copilote Stripe : churn, coupons, tarifs et relances
slug: stripe-suggested-actions
sortOrder: -510
date: 2026-12-14
readTime: 5 min read
description: >
  Ouvrez le tableau de bord Stripe et le panneau latéral de WebBrain suggère désormais des actions de facturation concrètes et à fort levier pour la vue où vous vous trouvez : optimiser les réglages pour réduire le churn, trouver les e-mails des clients résiliés, ajouter un produit ou un coupon, mettre à jour un tarif immuable, rédiger un e-mail de relance sur un ton décontracté ou strict, et assurer le suivi des factures en retard — en lecture seule pour la rédaction, avec approbation pour les modifications.
excerpt: >
  Les actions suggérées de WebBrain couvrent désormais Stripe. Au lieu de simples brouillons d'e-mails génériques, il agit comme un copilote de la facturation : optimisation du churn, listes de reconquête, création de produits et de coupons, mise à jour de tarifs immuables, e-mails de relance avec options de ton, et suivis de factures — en lecture seule quand c'est possible, et en demandant toujours avant de toucher à l'argent.
titleTag: >
  WebBrain est désormais un copilote Stripe : churn, coupons, tarifs et relances - Blog WebBrain
ogTitle: >
  WebBrain est désormais un copilote Stripe
ogDescription: >
  Des actions de facturation en un clic et adaptées au contexte sur dashboard.stripe.com — optimisation du churn, listes de reconquête, coupons, mises à jour de tarifs, e-mails de relance et suivis de factures. Lecture seule ou avec approbation. Chrome et Firefox.
twitterTitle: >
  WebBrain est désormais un copilote Stripe
twitterDescription: >
  Actions du tableau de bord Stripe : réduire le churn, trouver les clients résiliés, ajouter des produits et des coupons, mettre à jour les tarifs, rédiger des e-mails de relance, relancer les factures. Avec approbation. Chrome et Firefox.
keywords:
  - WebBrain
  - Stripe
  - billing
  - churn
  - dunning
  - smart retries
  - coupon
  - payment link
  - subscriptions
  - invoices
  - browser agent
  - Chrome extension
tags:
  - Stripe
  - billing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Une nouvelle tranche de la [issue #335](https://github.com/webbrain-one/webbrain/issues/335) amène WebBrain dans Stripe — et il ne s'agit pas de brouillons d'e-mails génériques.** Sur `dashboard.stripe.com`, le panneau latéral suggère désormais les actions concrètes et à fort levier pour la vue exacte où vous vous trouvez : **Optimiser la facturation pour réduire le churn** (Smart Retries, e-mails de renouvellement et de carte en échec, intervalles de relance, prévention des résiliations du Customer Portal), **Trouver les e-mails des clients résiliés** pour une liste de reconquête, et **Ajouter un nouveau produit**. Sur un produit : **Ajouter un coupon**, **Mettre à jour le tarif de ce produit** (les tarifs Stripe sont immuables, donc WebBrain archive l'ancien et définit le nouveau par défaut), et **Créer un lien de paiement**. Sur un client ou un abonnement : **Rédiger un e-mail de relance / de reconquête** sur un ton décontracté et amical ou strict et formel, **Proposer une remise pour éviter le churn**, et **Prolonger l'essai ou mettre l'abonnement en pause**. Sur une facture : **Assurer le suivi d'une facture en retard** et **Annuler ou passer en perte la facture**. Tout ce qui lit ou rédige est une exécution Ask en lecture seule ; tout ce qui modifie l'argent s'exécute en mode Act et vous montre la modification exacte, en attendant votre approbation avant de créer, enregistrer, débiter ou créditer quoi que ce soit.
---

## Des brouillons au copilote

Le retour récurrent sur la issue #335 était qu'un tableau de bord de paiement mérite mieux que « rédiger un e-mail générique ». Stripe est l'endroit où une entreprise lutte réellement contre le churn et encaisse l'argent, alors WebBrain se comporte désormais comme un copilote des opérations : il lit la vue actuelle et propose l'action précise et à forte valeur que cette vue appelle.

La détection est façonnée par les routes sur `dashboard.stripe.com` — l'accueil du tableau de bord et les réglages de facturation, `/products/*`, `/customers/*`, `/subscriptions/*` et `/invoices/*` affichent chacun leurs propres cartes. Le site marketing et les hôtes similaires ne reçoivent rien.

## Ce qu'il suggère, écran par écran

- **Tableau de bord et réglages de facturation** — *Optimiser la facturation pour réduire le churn* vous guide à travers Smart Retries, les e-mails clients pour les renouvellements à venir et les cartes en échec, des intervalles de relance/réessai sensés, et les options de prévention des résiliations et de mise en pause du Customer Portal. *Trouver les e-mails des clients résiliés* analyse les abonnements récemment résiliés et produit un tableau de reconquête (e-mail, formule, montant, date de résiliation, revenus à risque). *Ajouter un nouveau produit* crée le produit, son tarif et un lien de paiement.
- **Un produit** — *Ajouter un coupon / code promo* (pourcentage ou montant fixe, une fois / récurrent / à vie), *Mettre à jour le tarif de ce produit* — qui gère les tarifs immuables de Stripe en archivant l'ancien tarif, en créant le nouveau et en le définissant par défaut — et *Créer un lien de paiement*.
- **Un client ou un abonnement** — *Rédiger un e-mail de relance / de reconquête* sur deux tons au choix : **décontracté et amical** pour le grand public/SaaS, **strict et formel** pour l'entreprise ; *Proposer une remise pour éviter le churn* ; et *Prolonger l'essai ou mettre l'abonnement en pause*.
- **Une facture** — *Assurer le suivi d'une facture en retard* avec le montant, la date d'échéance et le lien de paiement hébergé, et *Annuler ou passer en perte la facture*.

## Lecture seule quand c'est possible, avec approbation sinon

Les actions d'analyse et de rédaction (trouver les e-mails des clients résiliés, rédiger un e-mail de relance ou de facture) sont des exécutions Ask en lecture seule : WebBrain lit le tableau de bord avec `read_page` et n'envoie, ne rembourse ni ne clique jamais. Les modifications guidées (optimiser les réglages, ajouter un produit ou un coupon, mettre à jour un tarif, appliquer une remise, prolonger ou mettre en pause, annuler une facture) s'exécutent en mode Act — et chacune vous indique la valeur actuelle, la modification exacte et le clic sur le point d'être effectué, puis **attend votre approbation** avant que quoi que ce soit soit créé, enregistré, débité ou crédité. L'argent reste votre décision.

## Disponibilité

Chrome et Firefox, dans WebBrain 50 et les versions ultérieures. C'est la tranche Stripe de la [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; les tranches scientifique, développeur, étudiant, juridique, médicale, finance, brevets, emploi, immobilier, actualités, voyage et support sont sorties avant elle.
