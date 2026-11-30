# Brick Instruction Works — Manuel d'utilisation

**Brick Instruction Works** transforme les modèles de briques BrickLink Studio (`.io`) et LDraw (`.ldr` / `.mpd`) en manuels d'instructions clairs, constructibles et prêts à publier directement dans votre navigateur. Chaque angle de caméra, décalage de présentation, encadré de détail et saut de page est lié à un identifiant d'étape sémantique stable plutôt qu'à un numéro de page — modifier une première étape ou réimporter un modèle mis à jour ne décale donc jamais les pages suivantes.

> **Application Web en ligne :** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Langues :** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · **Français** · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Page de couverture dans l'espace de travail actif de Brick Instruction Works](../../../images/guide/desktop/cover-page.png)

---

## Démarrage

Découvrez l'espace de travail, importez un modèle de briques, choisissez comment les étapes sont générées et parcourez facilement votre manuel.

- [Bienvenue et visite de l'espace de travail](./getting-started/welcome-and-workspace.md) — Écran d'accueil, menu latéral ancré, barre d'actions supérieure et barre inférieure.
- [Importation de modèles et assistant d'importation](./getting-started/importing-models.md) — Ouverture de fichiers `.io`, `.ldr`, `.mpd` et `.biw`, gestion des pièces manquantes et révision des réglages par défaut.
- [Génération et découpage des étapes](./getting-started/step-generation.md) — Organisation des grands modèles en sections, conservation des marqueurs `STEP` existants et configuration du montage des minifigurines.
- [Navigation dans les pages et les étapes](./getting-started/navigating-pages.md) — Tourner les pages, balayer, zoomer et accéder directement via la vue d'ensemble Pages et étapes.

## Édition de votre manuel

Affinez chaque étape, caméra, pièce et page principale de manière non destructive sans perturber les pages suivantes.

- [Caméra d'étape et cadrage](./editing/camera-and-framing.md) — Rotation 3D en direct par glisser-déposer, rotation `−90°` / `+90°`, vue de dessous, modes de cadrage et application d'une caméra à plusieurs étapes.
- [Sauts de page, fusion et notes d'étape](./editing/page-breaks-and-layout.md) — Épingler des sauts de page, fusionner des étapes et ajouter des notes ou encadrés de détail.
- [Pièces, décalages, flèches et charnières](./editing/parts-and-offsets.md) — Sélectionner des pièces en 3D, ajuster les décalages éclatés `X/Y/Z`, activer les flèches de placement, articuler les charnières et scinder des étapes.
- [Couverture et pages de fin de montage](./editing/cover-and-complete-pages.md) — Cadrer les rendus principaux et personnaliser titres, sous-titres et logos de créateur.

## Style et mise en page

Suivez les conventions des manuels officiels ou créez votre propre identité visuelle, format de papier et liste de pièces.

- [Thèmes et styles visuels](./styling-and-layout/themes-and-styles.md) — Préréglages intégrés, éditeur de thème, arrière-plans, typographie, styles de rendu et fichiers `.biwtheme`.
- [Mise en page et format livret](./styling-and-layout/page-setup.md) — Formats de papier, grille auto intelligente, séparateurs d'étapes, mode sans texte, pagination de livret, pages incluses et groupes de plages d'étapes.
- [Configuration de la liste de pièces (BOM)](./styling-and-layout/parts-list-bom.md) — Dispositions Grille vs Tableau, dimensionnement automatique des vignettes, tri, IDs de pièce et pastilles de couleur.

## Bibliothèque, projets et exportation

Gérez votre bibliothèque locale de pièces LDraw, enregistrez des projets portables et exportez des manuels prêts à imprimer ou interactifs.

- [Bibliothèque de briques](./library-and-export/bricks-library.md) — Recherche parmi plus de 27 000 pièces, aperçu 3D interactif, packs de démarrage et importation de fichiers locaux `.zip` / `.dat`.
- [Exportation et impression](./library-and-export/exporting-and-printing.md) — PDF 1.4 en flux continu, visionneuse HTML 3D interactive hors ligne, impression navigateur et exportation LDraw `.mpd` / Studio `.io`.
- [Enregistrement de projets et réimportation intelligente](./library-and-export/saving-and-reimporting.md) — Sauvegarde automatique du navigateur, fichiers `.biw` portables et réimportation de modèles révisés sans perdre vos modifications.

## Paramètres et référence

Personnalisez les valeurs par défaut de l'espace de travail, maîtrisez le clavier et le tactile, et résolvez les diagnostics de modèle.

- [Paramètres de l'application](./reference/app-settings.md) — Réglages des nouveaux manuels, politique de l'assistant d'importation, apparence, logo de créateur par défaut, unités de mesure et politique des pièces manquantes.
- [Raccourcis clavier](./reference/keyboard-shortcuts.md) — Personnalisation des raccourcis et liste complète par défaut pour Windows/Linux et macOS.
- [Ergonomie mobile et tactile](./reference/mobile-and-touch.md) — Interface compacte smartphone/tablette, pincement rapide pour ajuster, changement de page par balayage et conseils iOS Safari.
- [Dépannage et problèmes du modèle](./reference/troubleshooting.md) — Inspection des pièces flottantes ou manquantes, avertissements d'échelle d'impression et mise à jour des captures du manuel.
