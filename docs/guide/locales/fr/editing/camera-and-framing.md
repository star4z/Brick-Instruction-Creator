[Manuel d'utilisation](../README.md) › Édition de votre manuel

# Caméra d'étape et cadrage

Ajustez l'angle de vue, le retournement par-dessous, le zoom et le cadrage de n'importe quelle étape — ou copiez un point de vue sur une plage d'étapes — sans perturber la mise en page suivante.

---

## Optimisation automatique de la caméra

Lors de la génération du manuel, Brick Instruction Works exécute une optimisation globale de Viterbi pour choisir des vues isométriques 3/4 canoniques (y compris par-dessous si besoin) qui gardent les nouvelles pièces bien visibles tout en limitant les rotations inutiles. Des icônes de rotation apparaissent automatiquement à chaque changement d'angle entre deux étapes.

---

## Régler la caméra d'une seule étape

1. Ouvrez une page d'étapes et cliquez sur **Étape** dans la barre de modes inférieure (ou appuyez sur `3`).
2. Sur les pages multi-étapes, cliquez sur une pastille d'étape (`Étape 1`, `Étape 2`, …) ou appuyez sur `[` / `]` pour choisir l'étape à modifier.
3. Vérifiez que l'onglet **Caméra** est sélectionné :

![Carte flottante du mode Étape avec rotation 3D en direct, vue Dessus/Dessous, boutons de rotation, zoom, cadrage et Appliquer la caméra aux étapes](../../../../images/guide/desktop/step-mode.png)

Depuis l'onglet **Caméra**, vous pouvez :

- **Faire glisser le modèle 3D pour pivoter** — Cliquez et glissez directement sur le modèle 3D de l'étape pour verrouiller un angle personnalisé.
- **Vue (`Dessus` / `Dessous`)** (`F`) — Basculer entre la vue de dessus (`+30°`) et la vue de dessous (`−30°`).
- **Pivoter (`−90°` / `+90°`)** (`Q` / `E`) — Pivoter par paliers canoniques de 90° en vue isométrique.
- **Zoom (`−` / `+`)** — Rapprocher ou éloigner le modèle actif dans son cadre d'étape.
- **Cadrage** — Choisir entre **Auto**, **Gros plan**, **Cadrage régional** (centre étroitement la zone où les nouvelles pièces s'attachent) ou **Modèle complet**.
- **Réinitialiser** (`R`) — Apparaît près des boutons de rotation dès qu'une caméra personnalisée est active pour restaurer la caméra automatique en un clic.

> **Remarque :** Notez le badge `Cette étape` — les réglages de caméra restent liés au `StepId` sémantique de l'étape ; ajouter ou scinder des étapes plus tôt ne décale donc jamais votre caméra sur une mauvaise étape.

---

## Appliquer une caméra à plusieurs étapes

Pour conserver un angle cohérent sur une suite d'étapes, cliquez sur **Appliquer la caméra aux étapes…** en bas de la carte Caméra :

![Boîte Appliquer la caméra aux étapes permettant de copier un point de vue sur une plage d'étapes](../../../../images/guide/desktop/apply-camera-range.png)

- Utilisez le **curseur de plage à double poignée**, les boutons de sélection rapide (**À partir de cette étape**, **Ce sous-modèle**, **Toutes les étapes**), ou cliquez / `Shift+clic` sur des lignes individuelles pour des sélections continues ou discontinues.
- Cochez éventuellement **Copier aussi le zoom et le cadrage** pour répliquer à la fois l'angle et le cadrage.
- Cliquez sur **Appliquer la caméra à N étapes** pour appliquer le tout en une seule action annulable.

---

## Sujets connexes

- [Sauts de page, fusion et notes d'étape](./page-breaks-and-layout.md)
- [Couverture et pages de fin de montage](./cover-and-complete-pages.md)
- [Raccourcis clavier](../reference/keyboard-shortcuts.md)

---

[← Précédent : Navigation dans les pages et les étapes](../getting-started/navigating-pages.md) · [Manuel d'utilisation](../README.md) · [Suivant : Sauts de page, fusion et notes d'étape →](./page-breaks-and-layout.md)
