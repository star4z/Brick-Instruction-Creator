[Manuel d'utilisation](../README.md) › Bibliothèque, projets et exportation

# Exportation et impression

Exportez votre manuel terminé en PDF prêt à imprimer, en visionneuse HTML 3D interactive hors ligne, via l'impression du navigateur ou en fichiers LDraw / Studio structurés par étapes.

---

## Ouvrir Exporter et imprimer

Cliquez sur **Exporter** dans la barre d'actions supérieure droite (ou sur **Exporter et imprimer** dans le menu latéral, ou appuyez sur `Ctrl/⌘+P`) :

![Fenêtre Exporter et imprimer affichant PDF, HTML 3D interactif, Aperçu visionneuse 3D, Imprimer, LDraw MPD et Studio IO](../../../../images/guide/desktop/export-modal.png)

L'en-tête affiche un récapitulatif en direct de votre format de papier actif, des dimensions, du nombre total de pages et des options de livret (comme la *pagination sur bord extérieur*).

---

## Formats d'exportation

### Exporter en PDF

Génère un document **PDF 1.4** haute résolution prêt à imprimer, écrit en flux continu directement dans le navigateur :

- Inclut les signets de table des matières PDF, des liens cliquables (y compris les mentions de couverture/quatrième de couverture) et du **texte recherchable avec `Ctrl+F`** (numéros d'étapes et IDs de pièces).
- Traite page par page pour rester économe en mémoire sur ordinateur comme sur iOS Safari / WebViews.
- Sur mobile, propose un bouton natif **Partager / Enregistrer / AirPrint** en plus du téléchargement direct.

### Exporter la visionneuse 3D interactive (HTML)

Exporte un unique fichier `.html` autonome fonctionnant hors ligne dans n'importe quel navigateur — sans installation ni connexion Internet :

- Déduplique les maillages WebGL et intègre les décors imprimés pour garder une taille de fichier compacte.
- Permet aux constructeurs de **pivoter, déplacer et zoomer librement en 3D** sur chaque page d'étapes, la couverture et la page de fin de montage, avec un **Chercheur de pièces** interactif.

### Aperçu de la visionneuse 3D interactive

Lance immédiatement cette visionneuse 3D interactive en plein écran dans Brick Instruction Works (également accessible depuis le menu latéral), avec un bouton **Télécharger HTML** en haut à droite.

### Imprimer

Déclenche la boîte d'impression native du navigateur avec une feuille `@media print` épurée qui masque l'interface d'édition et conserve les dimensions exactes des pages.

### LDraw (`.mpd`) et Studio (`.io`)

Réexporte votre modèle de briques avec toutes les étapes calculées, les chapitres de sous-modèles et l'organisation conservés pour poursuivre l'édition dans LDraw ou BrickLink Studio.

---

## Sujets connexes

- [Enregistrement de projets et réimportation intelligente](./saving-and-reimporting.md)
- [Mise en page et format livret](../styling-and-layout/page-setup.md)
- [Ergonomie mobile et tactile](../reference/mobile-and-touch.md)

---

[← Précédent : Bibliothèque de briques](./bricks-library.md) · [Manuel d'utilisation](../README.md) · [Suivant : Enregistrement de projets et réimportation intelligente →](./saving-and-reimporting.md)
