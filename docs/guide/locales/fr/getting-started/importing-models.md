[Manuel d'utilisation](../README.md) › Démarrage

# Importation de modèles et assistant d'importation

Importez des fichiers BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) ou des projets `.biw` enregistrés dans **Brick Instruction Works** et vérifiez vos réglages par défaut avant de générer les étapes.

---

## Formats de fichiers pris en charge

| Format | Description |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Prise en charge complète des modèles Studio, sous-modèles, pièces personnalisées intégrées et décors imprimés (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Fichiers LDraw simples et multi-modèles, incluant les décors `!TEXMAP` / `!DATA` et les marqueurs `0 STEP` existants. |
| **Projet Brick Instruction Works (`.biw`)** | Archive de projet portable contenant votre modèle, remplacements d'étapes, angles de caméra, thèmes personnalisés, polices et géométries en cache. |

### Comment importer un fichier

1. Depuis l'écran d'accueil, cliquez sur **Importer un fichier de modèle** ou glissez-déposez un fichier sur la feuille.
2. Si un modèle est déjà ouvert, cliquez sur **Importer un modèle ou projet…** dans le menu latéral (ou appuyez sur `Ctrl/⌘+O`).

> **Astuce :** Importer un fichier `.io`/`.ldr`/`.mpd` révisé par-dessus un projet ouvert déclenche la [Réimportation intelligente](../library-and-export/saving-and-reimporting.md), qui conserve les angles de caméra, sauts de page et ajustements sur les étapes inchangées.

---

## Vérification des pièces manquantes

Avant d'analyser les étapes, Brick Instruction Works vérifie si chaque forme de pièce et décor référencé existe dans votre Bibliothèque de briques locale. S'il manque des éléments, la boîte **Pièces manquantes** s'affiche :

![Boîte Pièces manquantes listant les pièces indisponibles avant la génération des étapes](../../../../images/guide/desktop/missing-parts.png)

Depuis cette boîte, vous pouvez :

- **Récupérer les pièces manquantes** — Télécharger automatiquement les formes LDraw officielles et non officielles depuis les miroirs en ligne (mises en cache localement pour vos prochains imports).
- **Ignorer et continuer** — Poursuivre immédiatement avec des formes de substitution propres (vous pourrez toujours récupérer ou importer des fichiers `.dat` plus tard dans la [Bibliothèque de briques](../library-and-export/bricks-library.md)).
- **Annuler** — Interrompre l'importation sans modifier le projet ouvert.

> **Remarque :** Vous pouvez régler cette invite sur **Récupérer automatiquement** ou **Ne jamais récupérer** dans les [Paramètres de l'application](../reference/app-settings.md).

---

## L'assistant d'importation

Lors d'une nouvelle importation, l'**Assistant d'importation** présente un récapitulatif en lecture seule des réglages par défaut qui seront appliqués à votre nouveau manuel :

![Assistant d'importation affichant les réglages par défaut de découpage, thème, texte et étiquettes, style de rendu et format de page](../../../../images/guide/desktop/import-wizard.png)

Cliquez sur n'importe quelle ligne pour la personnaliser avant de générer les étapes (chaque page de réglage dispose d'une flèche `←` en haut à gauche pour revenir à l'assistant) :

1. **Découpage** — Ouvre [Génération d'étapes](./step-generation.md) pour choisir l'organisation du montage et les options de minifigurines.
2. **Thème** — Ouvre le [Sélecteur et éditeur de thèmes](../styling-and-layout/themes-and-styles.md) pour choisir un préréglage ou un thème personnalisé.
3. **Texte et étiquettes** — Ouvre la [Mise en page](../styling-and-layout/page-setup.md) pour basculer entre **Sans texte** (mode officiel par défaut uniquement en icônes) et **Avec étiquettes texte**.
4. **Style de rendu** — Ouvre [Style et thèmes](../styling-and-layout/themes-and-styles.md) pour configurer l'éclairage (`Plat`, `Standard`, `Studio`), les contours, l'estompage des pièces précédentes et les flèches de placement.
5. **Format de page** — Ouvre la [Mise en page](../styling-and-layout/page-setup.md) pour choisir `Ajuster à l'écran` ou un format papier physique (`Letter`, `A4`, personnalisé) et son orientation.

Lorsque tout vous convient, cliquez sur **Générer le manuel**.

> **Astuce :** Vous souhaitez ignorer l'assistant pour les modèles simples ou accéder toujours directement à l'espace de travail ? Réglez **Afficher l'assistant à l'importation** (`Toujours`, `Si nécessaire` ou `Jamais`) dans les [Paramètres de l'application](../reference/app-settings.md).

---

## Sujets connexes

- [Génération et découpage des étapes](./step-generation.md)
- [Bibliothèque de briques](../library-and-export/bricks-library.md)
- [Enregistrement de projets et réimportation intelligente](../library-and-export/saving-and-reimporting.md)

---

[← Précédent : Bienvenue et visite de l'espace de travail](./welcome-and-workspace.md) · [Manuel d'utilisation](../README.md) · [Suivant : Génération et découpage des étapes →](./step-generation.md)
