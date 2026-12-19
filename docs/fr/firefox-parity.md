# Parité Firefox

WebBrain distribue deux builds depuis une même base de code agent partagée : un
build Chromium (`src/chrome/`, Manifest V3) et un build Firefox
(`src/firefox/`, Manifest V2). Pour l'agent lui-même — la boucle, les outils,
les adaptateurs de sites, les fournisseurs, le routage Ask/Act/Dev, le Plan
before Act, la détection de boucle, la gestion du contexte et le sous-système
arbre d'accessibilité — les deux sont architecturalement identiques. Les
différences portent toutes sur la couche de transport du navigateur, car
Firefox n'a pas accès au Chrome DevTools Protocol (CDP).

## Ce qui est identique sur Firefox

- Le même constructeur d'arbre d'accessibilité et les quatre outils AX
  (`get_accessibility_tree`, `click_ax`, `type_ax`, `set_field`) sur le même
  registre `ref_id` (parité fonctionnelle atteinte en v3.6.x).
- La boucle de l'agent, le jeu d'outils du niveau Compact, les fournisseurs
  LLM, les adaptateurs de sites, la détection par vision, la détection de
  boucle, la boucle de capture automatique, les tâches planifiées,
  l'enregistreur de traces et les prompts système.
- Les captures d'écran du viewport, y compris d'un onglet d'exécution inactif,
  via `browser.tabs.captureTab()`.

## Saisie approuvée (trusted) via le compagnon BiDi

La saisie Firefox standard utilise des événements synthétiques
(`isTrusted=false`), donc quelques gestionnaires React/Vue qui exigent une
saisie approuvée peuvent ne pas se déclencher. Le
**[compagnon BiDi Firefox](../../src/firefox-companion/README.md)** facultatif et
expérimental comble cet écart : il ajoute le clic, le survol, la saisie de
texte, les touches prises en charge, la pièce jointe de champ de fichier et la
gestion native des boîtes de dialogue JavaScript, via WebDriver BiDi. Il
nécessite une petite application locale et l'automatisation à distance de
Firefox, et c'est un transport propre à Firefox — pas un adaptateur CDP — donc
les autres outils gardent leurs implémentations existantes.

## Différences restantes

Certaines sont comblées par le compagnon BiDi facultatif (notées en ligne) ;
les autres sont réellement propres à Chromium.

| Capacité | Chrome | Firefox |
|---|---|---|
| Événements de saisie | Approuvés via CDP (`isTrusted=true`) | Synthétiques par défaut ; approuvés via le compagnon BiDi |
| Captures d'écran | CDP `Page.captureScreenshot`, y compris pixel-perfect et pleine page | Capture du viewport `tabs.captureTab()` par défaut (fonctionne sur les onglets inactifs) ; PNG pleine page via `/screenshot --full-page` quand le compagnon BiDi est installé |
| Shadow DOM | Perce les racines fermées ; `shadow_dom_query` | Racines ouvertes uniquement |
| Document offscreen | Oui (proxy fetch, enregistreur, WebGPU local) | Non disponible |
| CORS localhost | Repli proxy fetch offscreen | Le serveur doit envoyer des en-têtes CORS permissifs |
| Modèle WebGPU sans endpoint | Oui | Non disponible |
| Enregistrement onglet/écran, upload CDP, correctifs Dev réversibles, diagnostics console/réseau | Oui | Pas encore disponible |
| Garde anti-double-soumission | Oui | Oui — `guardRecentSubmitClick` tourne sur les deux builds |

## Gestion des PDF (différence de plateforme voulue)

Firefox n'a pas d'équivalent à la route globale de gestionnaire MIME de Chrome,
il garde donc son visionneuse PDF native par défaut et propose une entrée de
menu contextuel explicite pour la visionneuse PDF WebBrain. Le réglage
automatique de la visionneuse PDF, propre à Chrome, ne s'applique pas à Firefox.
La route Firefox est basée sur URL/GET et ne peut pas rejouer une navigation
POST arbitraire ; ces documents restent donc dans la visionneuse native sauf si
une URL PDF stable est disponible.

## Applications monopages

Certaines applications monopages peuvent ne pas déclencher la réinjection du
content-script après une navigation côté client sur Firefox.

## Voir aussi

- [Architecture — différences clés entre Chrome et Firefox](architecture.md#différences-clés-entre-chrome-et-firefox)
- [Compagnon Firefox](../../src/firefox-companion/README.md)
