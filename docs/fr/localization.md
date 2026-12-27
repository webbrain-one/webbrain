# Localisation

---

## Fonctionnement

L'interface utilisateur (panneau latéral, paramètres, page des traces) est traduite via un système simple basé sur des clés dans `src/chrome/src/ui/i18n.js`. Elle fonctionne à l'identique dans Chrome et Firefox.

### Architecture

```
src/chrome/src/ui/
├── i18n.js                # Cœur : t(), setLocale(), applyDOMTranslations()
└── locales/
    ├── en.js              # Textes de base en anglais
    ├── ar.js              # Arabe
    ├── az.js              # Azéri
    ├── bg.js              # Bulgare
    ├── bn.js              # Bengali
    ├── de.js              # Allemand
    ├── el.js              # Grec
    ├── es.js              # Espagnol
    ├── fa.js              # Persan
    ├── fr.js              # Français
    ├── he.js              # Hébreu
    ├── hi.js              # Hindi
    ├── id.js              # Indonésien
    ├── ja.js              # Japonais
    ├── ka.js              # Géorgien
    ├── ko.js              # Coréen
    ├── ku.js              # Kurde (kurmandji)
    ├── ms.js              # Malais
    ├── nl.js              # Néerlandais
    ├── pl.js              # Polonais
    ├── pt.js              # Portugais
    ├── ro.js              # Roumain
    ├── ru.js              # Russe
    ├── th.js              # Thaï
    ├── tl.js              # Philippin
    ├── tr.js              # Turc
    ├── uk.js              # Ukrainien
    ├── vi.js              # Vietnamien
    └── zh.js              # Chinois
```

Le sélecteur de langue du panneau latéral propose les **29** langues de
`LANGUAGES` dans `i18n.js`. L’anglais et le chinois sont en tête, puis les
autres langues sont classées selon leur nom anglais. Les pages de paramètres
écoutent l’événement `wb-locale-changed`.

### Fonctions clés

```js
import { t, setLocale, getLocale, applyDOMTranslations, LANGUAGES } from './i18n.js';

// Traduire une clé
t('sp.btn.send')              // → "Envoyer"
t('sp.status.connected', { model: 'gpt-5' })  // → "Connecté (gpt-5)"

// Changer la locale
await setLocale('tr');

// Langues disponibles
LANGUAGES.map(({ code }) => code)  // → ['en', 'zh', 'ar', 'az', ...]
```

### Repli vers l'anglais

Si une clé manque dans le dictionnaire actif, `t()` consulte le dictionnaire anglais assemblé (`DICTS.en`).

```js
export function t(key, params) {
  const dict = DICTS[currentLocale] || DICTS.en;
  let s = dict[key];
  if (s == null) s = DICTS.en[key];  // Repli vers l'anglais
  if (s == null) return key;         // Dernier recours : retourner la clé brute
  if (params) {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? String(params[k]) : `{${k}}`));
  }
  return s;
}
```

Une chaîne vide compte comme une traduction. Pour afficher le texte anglais par défaut, omettez la clé manquante.

### Traduction du DOM

Les éléments HTML utilisent des attributs `data-i18n` :

```html
<button data-i18n="sp.btn.send">Envoyer</button>
<button data-i18n-title="sp.btn.settings" data-i18n-aria-label="sp.btn.settings">⚙</button>
<input data-i18n-placeholder="sp.input.ask_placeholder">
```

`applyDOMTranslations(root)` traite `data-i18n`, `data-i18n-html`,
`data-i18n-title`, `data-i18n-placeholder` et `data-i18n-aria-label`.

---

## Ajouter une nouvelle locale

### Étape 1 : Créer le fichier de traduction

Copiez `src/chrome/src/ui/locales/en.js` vers
`src/chrome/src/ui/locales/<code>.js` et traduisez les valeurs.

Le fichier exporte une map plate clé → chaîne :

```js
export default {
  'brand': 'WebBrain',
  'sp.btn.send': 'Envoyer',
  // ... toutes les clés de en.js
};
```

### Étape 2 : Enregistrer dans i18n.js

1. Importez le nouveau fichier et ajoutez son code à l’objet passé à
   `Object.entries` lors de la création de `DICTS`. Conservez la fusion des
   dictionnaires propres à chaque fonctionnalité.
2. Ajoutez une entrée complète à `LANGUAGES` en respectant l’ordre existant.
   Pour l’allemand, c’est `{ code: 'de', label: 'Deutsch', englishLabel: 'German', flagCode: 'de' }`.
3. Dans `locales/compass-quota-copy.mjs`, ajoutez une ligne avec une valeur par
   clé, dans le même ordre, en utilisant `|` comme séparateur. Au démarrage,
   `i18n.js` lit directement `quotaTranslations[code]['quota.used']`. Sans cette
   ligne, le module ne se charge pas.
4. Vérifiez les autres modules importés par le fichier de langue et `i18n.js`.
   Passez le nouveau code aux fonctions comme `getGenerativeMediaCopy` et traduisez
   les entrées correspondantes. Pour les écritures de droite à gauche, ajoutez le
   code à `RTL_LOCALES` aux côtés de `ar`, `fa` et `he`.

### Étape 3 : Miroir vers Firefox

Reportez le dictionnaire, son enregistrement et les traductions partagées
dans `src/firefox/src/ui/`. Conservez les imports propres à chaque navigateur.
Par exemple, les traductions du lecteur PDF intégré sont propres à Chrome.

### Étape 4 : Tester

1. Lancez `node --test test/onboarding-locale.mjs` pour vérifier la détection
   et la mémorisation de la langue dans les deux navigateurs.
2. Sélectionnez la langue dans le panneau latéral. Vérifiez le panneau, les
   paramètres et les traces, y compris les paramètres de substitution, le repli
   vers l’anglais et, le cas échéant, l’affichage de droite à gauche.
3. Lancez la suite complète avec `npm test`.

---

## Conseils de traduction

- **Conservez les espaces réservés intacts** : `{model}`, `{error}`, `{count}`
  doivent apparaître exactement comme dans le fichier anglais. Le code les
  remplace par des valeurs d'exécution.
- **Ne traduisez pas les noms de marque** : « WebBrain » est conservé en anglais
  dans toutes les locales.
- **Attention au HTML dans les valeurs** : Certaines clés contiennent du HTML
  (`data-i18n-html`). Préservez la structure HTML mais traduisez le contenu
  textuel.
- **Pluriels** : Le système n'a pas de formes plurielles. Utilisez le style
  `{n} élément(s)` ou une gestion des pluriels au niveau du code si nécessaire.
- **Étiquettes d'outils** : Les clés commençant par `tool.` sont utilisées comme
  étiquettes d'étape compactes dans le panneau latéral. Gardez-les courtes
  (2 à 4 mots).

### Conventions de nommage des clés

| Préfixe | Section |
|---|---|
| `sp.` | Interface du panneau latéral |
| `st.` | Page des paramètres |
| `tr.` | Page des traces |
| `tool.` | Étiquettes d'outils |
| `ob.` | Flux d'intégration |

---

## Maintenance

- Pour une chaîne de base, ajoutez la clé dans `locales/en.js` puis traduisez-la
  dans chaque fichier `locales/<code>.js`.
- Pour une fonctionnalité, vérifiez l’ordre de fusion dans `i18n.js`. Les dernières
  valeurs écrasent les précédentes. Pour les paramètres de décision, par exemple,
  modifiez `decisionEnglish` et `decisionTranslations` dans
  `locales/decision-copy.mjs`. Une clé dupliquée dans le fichier de base risque
  d’être écrasée.
- Reportez les changements communs dans les deux navigateurs. Signalez les
  modifications de l’anglais aux traducteurs. La synchronisation est manuelle.
