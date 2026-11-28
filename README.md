# L'Ombre sous les Arbres

Livre-jeu (« livre dont vous êtes le héros ») dans le Rhovanion du Troisième Âge, vers 2060. *Chroniques du Troisième Âge*, tome 1. Projet personnel, gratuit et non commercial, d'après l'univers de J.R.R. Tolkien.

Le jeu : **https://ritemo.github.io/ombre-sous-les-arbres/**. Sur le téléphone, menu de Chrome, puis *Ajouter à l'écran d'accueil* : il s'installe comme une appli et fonctionne sans réseau.

## Comment ça marche

```
histoire/ch1.json, ch2.json…   le texte du livre : un fichier par chapitre
src/                           le jeu : moteur (règles), dessins (scènes, silhouettes), écrans, style, page
pwa/                           l'appli installable : hors ligne, manifeste, icônes
art/polices, art/decor         polices embarquées et gravures du domaine public
      │  python3 build.py
      ▼
docs/                          le jeu assemblé, servi par GitHub Pages (ne pas modifier à la main)
```

| Dossier | Contenu |
| --- | --- |
| `histoire/` | Les chapitres. Chaque paragraphe a un texte (avec des variantes selon le héros ou ce qu'il a fait), des effets, des choix (avec conditions et raison affichée quand c'est grisé), un test de dés ou un combat |
| `src/moteur.js` | Les règles : conditions, effets, combat. Aussi utilisé par les tests |
| `src/dessins.js` | Les scènes dessinées (si une gravure manque), les silhouettes, la carte |
| `src/ecrans.js` | Tout ce qui s'affiche : accueil, héros, lecture, combat, feuille d'aventure, fins |
| `outils/decors.py` | Le robot Décors : télécharge et teinte les gravures (Wikimedia Commons) |
| `tests/` | Vérifications automatiques et robot d'écran |

Le secret de l'histoire n'est pas dans ce dépôt : il est dans la bible de l'auteur, à part.

## Mettre le jeu en ligne (une seule fois)

1. Dans Chrome (téléphone ou ordinateur), sur github.com, ouvrir le dépôt `ombre-sous-les-arbres`.
2. **Settings > Pages** : *Source* = *Deploy from a branch*, branche `main`, dossier `/docs`, puis **Save**. Sur téléphone, si le menu Settings n'apparaît pas : menu de Chrome, *Version pour ordinateur*.
3. Après une ou deux minutes, le jeu est en ligne à l'adresse ci-dessus.
4. Facultatif : **Settings > Secrets and variables > Actions > New repository secret** `NTFY_SUJET` (un sujet ntfy avec un suffixe aléatoire) pour être prévenu si les tests échouent.

## Sauvegarde

La partie est enregistrée sur le téléphone à chaque paragraphe, y compris en plein combat. Le jeu demande au téléphone de ne pas l'effacer.
Par sécurité : feuille d'aventure, onglet *Réglages*, bouton **Copier**. Le code commence par `OMB1:` ; le coller au même endroit puis **Restaurer** pour récupérer la partie.
Quand un chapitre est réécrit et qu'un paragraphe disparaît, la partie repart au début du chapitre en cours.

## Gestes courants

- **Modifier le jeu ou l'histoire** : changer les fichiers, puis `python3 build.py`, puis envoyer tout (y compris `docs/`). La version hors ligne change toute seule.
- **Vérifier** : `node tests/verifier.js` (liens de l'histoire), `node tests/lectures.js` (1 000 lectures au hasard par héros : aucune ne doit rester bloquée), `node tests/combat.js` (équilibrage), `python3 tests/robots/parcours.py 412 915` (robot d'écran : partie complète, débordements, reprise en plein combat, hors ligne).
- **Changer un décor** : modifier sa recherche dans `outils/decors.py`, supprimer `art/decor/<scène>.jpg`, envoyer. Le robot **Décors** se lance tout seul (ou *Actions > Décors > Run workflow*) et reconstruit le jeu.

## En cas d'alerte

Ouvrir l'onglet **Actions** du dépôt et cliquer sur l'exécution en rouge : le message dit ce qui a échoué. Le plus fréquent : `docs/` pas à jour ; lancer `python3 build.py` puis renvoyer.

## Crédits

Décors : œuvres du domaine public, via Wikimedia Commons (liste dans `art/decor/credits.json`). Polices EB Garamond et IM Fell English (licence SIL Open Font License, `art/polices/LICENCE-OFL.txt`).
