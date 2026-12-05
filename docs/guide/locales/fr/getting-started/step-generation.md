[Manuel d'utilisation](../README.md) › Démarrage

# Génération et découpage des étapes

Contrôlez la manière dont **Brick Instruction Works** divise votre modèle de briques en chapitres constructibles, sous-ensembles et instructions de minifigurines.

---

## Ouvrir la Génération d'étapes

- **Pendant l'importation :** Cliquez sur la ligne **Découpage** dans l'[Assistant d'importation](./importing-models.md).
- **Après l'importation :** Cliquez sur **Génération d'étapes** dans le menu latéral gauche pour réorganiser et régénérer les étapes à tout moment.

![Fenêtre Génération d'étapes avec aperçu 3D du modèle, options d'organisation du montage et réglages des minifigurines](../../../../images/guide/desktop/step-generation.png)

---

## Aperçu 3D interactif du découpage

La moitié gauche de la boîte de dialogue affiche un aperçu 3D en direct de votre modèle :

- **Glissez** pour pivoter, utilisez la **molette / pincement** pour zoomer et faites un **panoramique** pour inspecter chaque face.
- Lorsque vous choisissez une proposition multi-sections (pour les modèles grands ou allongés), les sections s'écartent légèrement afin de visualiser précisément les limites des chapitres.
- Cliquez sur le **bouton palette** en haut à droite de la vue 3D pour basculer entre **couleurs de section** (mettant en évidence chaque chapitre) et **couleurs de briques**.

---

## Options d'organisation du montage

Brick Instruction Works analyse le graphe d'assemblage physique de votre modèle (tenons, anti-tenons, tenons latéraux SNOT, barres, clips, axes/connecteurs Technic et charnières) et propose les modes les plus adaptés :

- **Montage continu unique** — Génère des étapes propres sans pièces flottantes en une seule séquence continue, en extrayant automatiquement les sous-ensembles répétés (`2×`, `4×`) et modules SNOT dans des encadrés.
- **Conserver les étapes du fichier** *(affiché si votre `.io`/`.ldr`/`.mpd` contient des marqueurs `STEP`)* — Préserve exactement les limites d'étapes enregistrées dans le fichier source sans redécoupage.
- **Propositions de subdivision automatique** *(affichées pour les modèles grands, hauts ou allongés)* — Selon la géométrie, vous pouvez également voir :
  - **Sous-ensembles détachables** — Sépare les sections modulaires naturelles reliées par un minimum de points d'accroche.
  - **Étages modulaires** — Découpe proprement les bâtiments multi-étages par niveau.
  - **Moitiés avant et arrière** ou **Quadrants au sol** — Divise les véhicules longs ou grands ensembles en chapitres maniables.
  - **Diviser par plaque de base** — Organise les constructions multi-plaques une plaque de base à la fois.

---

## Étapes et placement des minifigurines

Lorsque votre modèle inclut des minifigurines, deux réglages dédiés apparaissent sous Organisation du montage :

### Étapes de minifigurine

- **Vue éclatée** *(par défaut)* — Encadré officiel de minifigurine empilée avec flèches d'alignement centrées sur le tenon du cou.
- **Étape par étape** — Construit chaque minifigurine sur plusieurs étapes séquentielles.
- **Classique** — Assemblage compact de minifigurine en une seule étape.

### Placement des minifigurines

- **Au début** — Place le montage des minifigurines au début du manuel, comme dans les livrets officiels modernes.
- **Sachet / Section** *(par défaut)* — Regroupe chaque minifigurine avec sa section de montage ou sa plaque de base.
- **Avant la pose** — Insère le montage de chaque minifigurine juste avant l'étape où elle est placée dans la scène.

---

## Sujets connexes

- [Importation de modèles et assistant d'importation](./importing-models.md)
- [Sauts de page, fusion et notes d'étape](../editing/page-breaks-and-layout.md)
- [Dépannage et problèmes du modèle](../reference/troubleshooting.md)

---

[← Précédent : Importation de modèles et assistant d'importation](./importing-models.md) · [Manuel d'utilisation](../README.md) · [Suivant : Navigation dans les pages et les étapes →](./navigating-pages.md)
