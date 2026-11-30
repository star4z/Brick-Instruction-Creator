[Manuel d'utilisation](../README.md) › Bibliothèque, projets et exportation

# Enregistrement de projets et réimportation intelligente

Protégez automatiquement votre travail dans le navigateur, archivez des fichiers de projet portables `.biw` et réimportez des modèles révisés sans perdre votre mise en page.

---

## Sauvegarde automatique dans le navigateur

Pendant que vous travaillez, Brick Instruction Works enregistre automatiquement votre manuel actif dans le stockage local **IndexedDB** du navigateur. Si vous actualisez la page ou rouvrez l'onglet, vous reprenez exactement là où vous vous êtes arrêté.

> **Astuce :** La sauvegarde automatique est pratique au quotidien, mais exportez toujours un fichier de projet `.biw` pour vos sauvegardes durables ou pour transférer le projet sur un autre appareil.

---

## Exporter et ouvrir des projets `.biw`

1. Cliquez sur **Exporter le projet (.biw)** dans le menu latéral gauche (ou appuyez sur `Ctrl/⌘+S`).
2. Pour rouvrir un projet ultérieurement, cliquez sur **Importer un projet** sur l'écran d'accueil, sur **Importer un modèle ou projet…** dans le menu latéral (`Ctrl/⌘+O`), ou glissez-déposez le fichier `.biw` dans la fenêtre.

### Que contient un fichier `.biw` ?

Un fichier `.biw` est une archive portable autonome regroupant :

- Votre modèle de briques source et la hiérarchie d'étapes générée.
- Chaque personnalisation sémantique par étape (angles de caméra, zoom/cadrage, décalages éclatés `X/Y/Z`, flèches de placement forcées/masquées, positions de charnières, sauts de page épinglés et notes d'étape).
- La mise en page, les groupes de plages d'étapes, les métadonnées de couverture/quatrième de couverture, les logos de créateur et le thème personnalisé actif (y compris les polices importées).
- Les formes `.dat` intégrées et décors imprimés utilisés par le modèle afin que le projet s'ouvre proprement sur un autre ordinateur — même hors ligne.

---

## Réimportation intelligente

Vous avez repéré une petite retouche structurelle dans votre MOC après avoir passé une heure à peaufiner les caméras et les sauts de page ? Inutile de recommencer :

1. Modifiez et enregistrez votre fichier `.io`, `.ldr` ou `.mpd` dans BrickLink Studio ou votre éditeur LDraw.
2. Avec votre manuel existant ouvert dans Brick Instruction Works, cliquez sur **Importer un modèle ou projet…** (`Ctrl/⌘+O`) et sélectionnez le fichier mis à jour.
3. Brick Instruction Works reconnaît sémantiquement les étapes inchangées d'après leur composition en pièces et conserve vos angles de caméra, sauts de page, décalages de présentation et réglages de thème sur chaque étape correspondante.

---

## Sujets connexes

- [Importation de modèles et assistant d'importation](../getting-started/importing-models.md)
- [Exportation et impression](./exporting-and-printing.md)
- [Caméra d'étape et cadrage](../editing/camera-and-framing.md)

---

[← Précédent : Exportation et impression](./exporting-and-printing.md) · [Manuel d'utilisation](../README.md) · [Suivant : Paramètres de l'application →](../reference/app-settings.md)
