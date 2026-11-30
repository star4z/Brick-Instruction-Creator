[Manuel d'utilisation](../README.md) › Paramètres et référence

# Dépannage et problèmes du modèle

Diagnostiquez les pièces flottantes, les formes LDraw manquantes et les avertissements d'échelle d'impression physique — et découvrez comment régénérer les captures de ce manuel.

---

## Inspecteur des problèmes du modèle

Dès que Brick Instruction Works détecte un avertissement de diagnostic — comme des pièces réellement flottantes (non connectées), des formes manquantes, des avertissements de tolérance d'assemblage ou des étapes trop petites pour votre format de papier physique — un badge s'affiche sur le bouton **Problèmes du modèle** du menu latéral gauche (ainsi que sur l'icône du menu replié).

Ouvrez **Problèmes du modèle** pour :

- Consulter une liste catégorisée de chaque problème détecté.
- Accéder directement à l'étape ou à la pièce concernée.
- Ouvrir la [Bibliothèque de briques](../library-and-export/bricks-library.md) ou la [Mise en page](../styling-and-layout/page-setup.md) afin de corriger l'avertissement.

---

## Problèmes fréquents et solutions

### Certaines pièces apparaissent en blocs simples ou manquent

Si un modèle utilise des pièces rares, non officielles ou récentes qui ne sont pas encore en cache dans votre navigateur :

![Boîte Pièces manquantes listant les pièces indisponibles avant la génération des étapes](../../../../images/guide/desktop/missing-parts.png)

1. Cliquez sur **Récupérer les pièces manquantes en ligne** lorsque l'invite apparaît à l'import, **ou**
2. Ouvrez **Bibliothèque de briques → Récupérer et importer** pour télécharger les pièces manquantes du modèle actif, récupérer des packs de démarrage ou importer un fichier local LDraw `complete.zip` / `.dat`.

### Avertissements de pièces flottantes

Brick Instruction Works construit un graphe d'assemblage physique hybride (tenons, anti-tenons, tenons latéraux SNOT, barres/clips, axes/connecteurs Technic et charnières). Si une pièce est signalée comme flottante :

- Vérifiez dans BrickLink Studio ou votre éditeur LDraw que la pièce est correctement emboîtée (sans décalage d'une fraction de tenon), puis réimportez via la [Réimportation intelligente](../library-and-export/saving-and-reimporting.md).
- Pour les accessoires ou figurines volontairement détachés, Brick Instruction Works les sépare automatiquement dans leurs propres étapes ordonnées.

### Étapes trop petites pour l'impression

Lorsque vous passez d'`Ajuster à l'écran` à un format de papier physique (`Letter`, `A4`, etc.), la Mise en page vérifie que chaque étape respecte une échelle d'impression lisible (`>= 0,5 cm` par tenon). Si un avertissement apparaît :

- Réduisez la densité de la grille (par exemple `1 par page` ou `2 par page`) globalement dans la [Mise en page](../styling-and-layout/page-setup.md) ou localement via un **Groupe de plages d'étapes**, **ou**
- Passez à un format de papier plus grand (tel que `Tabloid` ou `A3`).

---

## Régénérer les captures du manuel (contributeurs)

Chaque capture dans `docs/images/manual/` est générée de manière déterministe depuis le build de production avec Playwright. Après compilation (`npm run build`), actualisez les 23 captures avec :

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Sujets connexes

- [Bibliothèque de briques](../library-and-export/bricks-library.md)
- [Mise en page et format livret](../styling-and-layout/page-setup.md)
- [Enregistrement de projets et réimportation intelligente](../library-and-export/saving-and-reimporting.md)

---

[← Précédent : Ergonomie mobile et tactile](./mobile-and-touch.md) · [Manuel d'utilisation](../README.md)
