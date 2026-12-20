---
title: >
  Tiny Vision Models Compared III : LFM3-VLD et MiniCPM-V 4.7 sous la grille d'évaluation navigateur stricte de WebBrain
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark officiel de vision de navigateur sur 100 cas évaluant LFM3-VLD-2B et MiniCPM-V 4.7 1B en local sur deux GPU NVIDIA RTX 5060 Ti. Conformité au format, compréhension visuelle vérifiée au ground truth et latence locale sous 2B.
excerpt: >
  Tester LFM3-VLD-2B et MiniCPM-V 4.7 1B sur la suite gelée de vision de viewport de navigateur à 100 cas de WebBrain révèle un conte à deux modèles : discipline stricte du format contre perception visuelle brute.
titleTag: >
  Tiny Vision Models Compared III : LFM3-VLD et MiniCPM-V 4.7 - Blog WebBrain
ogTitle: >
  Tiny Vision Models Compared III : LFM3-VLD et MiniCPM-V 4.7
ogDescription: >
  Comment les modèles de vision compacts les plus récents tiennent-ils sous le benchmark de 100 captures d'écran de WebBrain ? LFM3-VLD-2B et MiniCPM-V 4.7 évalués en local sur GPU RTX 5060 Ti.
twitterTitle: >
  LFM3-VLD et MiniCPM-V 4.7 testés sur la suite de vision navigateur de WebBrain
twitterDescription: >
  Un duel de vision de navigateur sur 100 cas : conformité au format, précision OCR et latence locale sur deux GPU NVIDIA RTX 5060 Ti.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Un petit modèle multimodal peut avoir une perception visuelle fine et quand même échouer sur un contrat d'agent fragile.** Dans notre plus récent duel sur 100 cas de viewport de navigateur, [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) et [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) se sont affrontés sur deux GPU NVIDIA RTX 5060 Ti. LFM3-VLD-2B s'est montré discipliné, respectant strictement le contrat en six sections avec 4 réussites complètes et une note moyenne de 44.7 % sur la grille. MiniCPM-V 4.7 a obtenu 0 réussite stricte sous notre regex numérotée exacte parce qu'il a supprimé les chiffres initiaux `1)` à `6)` au profit d'étiquettes markdown ; pourtant, noté sur son contenu réel de sections, MiniCPM s'est envolé à **37 réussites strictes et une note moyenne de 68.2 %** avec une latence fulgurante de 1.3 seconde.
---

## Le tableau élargi des modèles de vision compacts

À la suite de notre précédent rapport [Tiny Vision Models Compared II](/blog/tiny-vision-models-compared-ii), nous avons évalué la plus récente génération de modèles multimodaux compacts parue fin 2026. 

Les deux nouveaux modèles ont été exécutés entièrement hors ligne en quantification 4 bits (GGUF Q4_K_M) avec `llama-server` sur des GPU NVIDIA GeForce RTX 5060 Ti dédiés. Chaque modèle évalué dans ce benchmark a rencontré les mêmes 100 captures de navigateur tenues en réserve (allant de pages d'accueil épurées à des tableaux de bord analytiques denses, des paiements multilingues et des modales occultées), le system prompt de production exact et la grille de notation déterministe.

| Modèle | Classe de paramètres | Taille de l'artefact | Réussites strictes / 100 | Moyenne grille | Latence d'inférence | Plateforme |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4 bits |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4 bits |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4 bits |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(analyse sémantique)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(contrat officiel)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(contrat strict)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Les 100 cas ont été notés avec zéro erreur HTTP ou dépassement de délai. Une réussite stricte exige la conformité complète au schéma d'observation en six sections de WebBrain sans hallucination critique.*

---

## L'anomalie MiniCPM : pourquoi un modèle 1B a obtenu 0 % et 68 % en même temps

Quand MiniCPM-V 4.7 a terminé ses 100 cas, le rapport de notation initial semblait désastreux : 0 réussite stricte, 9.4 % de moyenne sur la grille.

Pourtant, quand nous avons inspecté les fichiers de sortie bruts, les descriptions étaient d'une vivacité étonnante. Prenons le cas `001.png` (un écran standard de connexion à un compte) :

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM a identifié chaque élément d'interface visible, extrait au mot près le texte des boutons, reconnu le placeholder du mot de passe et vérifié correctement qu'aucune modale ni bannière d'erreur ne bloquait le viewport.

Pourquoi le benchmark lui a-t-il attribué 0 % ?

Le prompt de vision de production de WebBrain demande six sections numérotées :
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Pour empêcher les hallucinations entre sections (par exemple compter un message d'erreur trouvé dans l'arrière-plan d'une photo comme un bloqueur d'interface), le correcteur de production de WebBrain isole chaque section avec une regex stricte :
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 a fourni les six sections, avec les noms d'en-tête exacts, dans l'ordre exact, mais a omis le préfixe numérique `1)` à `6)`. Par conséquent, le parser n'a trouvé aucune section numérotée, les contrôles par périmètre se sont évalués à des chaînes vides et les contrôles critiques ont échoué.

Quand nous avons normalisé les en-têtes de section pour reconnaître `Page purpose:`, `Visible text:` et `Inputs:` qu'un chiffre initial soit présent ou non, la note de MiniCPM s'est transformée :
- **Réussites strictes :** 0/100 &rarr; **37/100**
- **Moyenne grille :** 9.4% &rarr; **68.2%**
- **Vitesse :** **1 299 ms** en moyenne sur une RTX 5060 Ti

À 641 Mo pour les poids quantifiés, MiniCPM-V 4.7 montre une acuité visuelle proche de Qwen 3.5 2B (39 réussites) avec moitié moins de paramètres et une inférence cinq fois plus rapide. Mais pour les agents autonomes qui dépendent de scrapers structurés, cela met en lumière une leçon importante : **la conformité au format est aussi critique que la perception.**

---

## LFM3-VLD-2B : une structure disciplinée venue d'un spécialiste de la décision

L'architecture LFM3 de Liquid AI apporte un socle computationnel linéaire hybride aux tâches multimodales compactes. Nous avons testé [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), un checkpoint 2B associé à son projecteur de vision multimodal (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`). 

Contrairement à son prédécesseur LFM2.5-VL-3B—which s'effondrait complètement sur la structure de prompt numérotée—, LFM3-VLD-2B a suivi fidèlement le format en six sections sur l'ensemble des 100 requêtes de test.

- **Réussites strictes :** 4/100 (sur les bannières de consentement, les tableaux de données, les cartes de navigation et la compréhension de photos)
- **Note moyenne de grille :** 44.7%
- **Latence moyenne :** 2 199 ms sur RTX 5060 Ti
- **Erreurs :** 0

L'examen des réponses de LFM3-VLD par paliers de difficulté montre une fiabilité constante :

| Palier de difficulté | Cas | Réussites strictes | Moyenne grille | Latence moyenne |
| --- | ---: | ---: | ---: | ---: |
| **Facile** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Basique** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Intermédiaire** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Avancé** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Exigeant** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD a été ajusté principalement comme modèle de **Décision Vision-Langage (VLD)**—visant le routage compact d'outils, la sélection de la prochaine action et la vérification au sol des actions dans la boucle navigateur de WebBrain (où il a obtenu une co-place #1 avec 36.0 % de correspondance de routage souple dans notre benchmark parallèle de routage d'outils). 

Réemployé comme descripteur d'écran de bout en bout, il identifie de façon fiable les principaux champs de formulaire, les onglets actifs et les bloqueurs primaires, même s'il laisse de côté de menus fragments d'arrière-plan que notre grille de 100 cas récompense.

---

## Répartition par catégorie

Notre benchmark de 100 cas couvre vingt catégories d'interface réelles :

![Répartition par catégorie de LFM3-VLD et MiniCPM-V 4.7 sur 20 catégories d'interface navigateur](/assets/browser-vision-benchmark-strict-passes.png)

| Catégorie | LFM3-VLD-2B (Strict) | MiniCPM-V 4.7 (Sémantique) | Ce que le test sollicite |
| --- | ---: | ---: | --- |
| **Compréhension de photos** | **62.2%** | 22.2% | Contexte de scènes naturelles, étiquettes d'image |
| **Superposition modale** | **61.8%** | 71.4% | Identifier le fond bloquant et les boutons de fermeture |
| **Calibration de l'incertitude** | **59.3%** | 50.0% | Refuser d'halluciner des données partiellement masquées |
| **Cartes et voyage** | **58.2%** | 42.9% | Épingles, itinéraires, contrôles de zoom |
| **Tableau de données** | **53.3%** | 68.6% | Associer les colonnes aux en-têtes de ligne |
| **Lecture de graphiques** | 47.5% | **65.0%** | Lire les axes, les hauteurs de barres, les courbes de tendance |
| **Résultats de recherche** | 45.8% | **73.3%** | Nombres de résultats, extraits, requêtes de recherche |
| **Rédaction d'e-mail** | 44.2% | **62.5%** | Champs À/CC, pièces jointes, barre d'outils texte enrichi |
| **Notifications toast** | 41.8% | **58.3%** | Popups transitoires, bannières de fermeture automatique |
| **OCR multilingue** | 32.7% | **54.5%** | Écritures non latines (japonais, cyrillique, arabe) |
| **Validation de formulaire** | 26.0% | **64.0%** | Bordures d'erreur rouges, légendes d'erreur en ligne |
| **Paiement et checkout** | 28.4% | **61.5%** | Formulaires de carte, bascules d'adresse de facturation, totaux |

Dans les catégories dominées par la lecture fine du texte d'interface (Paiement, Validation de formulaire, Résultats de recherche et Graphiques), l'encodeur de vision de MiniCPM-V 4.7 fait preuve d'une fidélité de texte supérieure, capturant correctement les erreurs de validation et les montants monétaires.

Dans le raisonnement contextuel et la retenue (Calibration de l'incertitude, Détection de modales et Scènes photo), LFM3-VLD est plus prudent, refusant de deviner les champs illisibles et signalant avec justesse les états de superposition.

---

## Empreinte matérielle sur NVIDIA RTX 5060 Ti

Les deux évaluations ont été menées sur deux cartes graphiques grand public **NVIDIA GeForce RTX 5060 Ti (16 GB)** exécutant des binaires natifs de `llama-server` avec déchargement complet des couches (`-ngl 99`) :

- **MiniCPM-V 4.7 1B :**
  - Modèle de base : 641 Mo (Q4_K_M)
  - Projecteur multimodal : 1.11 Go (F16)
  - VRAM totale allouée : ~2.4 Go
  - Évaluation du prompt : ~32 ms/jeton (projection multimodale ~700 ms)
  - Vitesse de génération : ~28 jetons/s
  - Latence totale par capture : **1.30s**
- **LFM3-VLD-2B :**
  - Modèle de base : 1.25 Go (Q4_K_M)
  - Projecteur multimodal : 379 Mo (F16)
  - VRAM totale allouée : ~2.8 Go
  - Évaluation du prompt : ~35 ms/jeton (projection multimodale ~1.2s)
  - Vitesse de génération : ~128 jetons/s
  - Latence totale par capture : **2.20s**

Les deux modèles évoluent largement dans la marge mémoire des GPU de bureau grand public et peuvent coexister confortablement avec un modèle de langage local ou une instance d'automatisation de navigateur en arrière-plan.

---

## Enseignements pratiques pour les concepteurs d'agents

1. **Méfiez-vous de la fragilité de format des petits modèles de vision :** Les petits modèles de moins de 2B de paramètres abandonnent souvent les conventions structurelles (comme la numérotation de liste ou des préfixes précis) quand leur attention se partage entre encodage visuel et génération textuelle. Les frameworks d'agents devraient préférer des parsers regex qui reconnaissent à la fois les en-têtes de section numérotés et nommés.
2. **Arbitrages entre spécialisé et généraliste :** LFM3-VLD-2B est optimisé comme routeur d'actions—un rôle où il excelle à décider des cibles de clic/saisie. MiniCPM-V 4.7 est un lecteur visuel polyvalent solide dont l'OCR et l'ancrage visuel frappent bien au-dessus de sa catégorie de poids de 1B.
3. **La vision locale est viable sur du matériel grand public :** Les deux modèles atteignent des observations de capture d'écran locales en moins de 2.5 secondes sur une RTX 5060 Ti avec moins de 3 Go de VRAM, rendant les API de vision cloud inutiles pour les agents de navigateur locaux.
