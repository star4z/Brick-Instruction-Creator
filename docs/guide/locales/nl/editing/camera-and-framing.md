[Gebruikershandleiding](../README.md) › Je handleiding bewerken

# Stapcamera en uitsnede

Pas de kijkhoek, onderaanzicht, zoom en uitsnede van elke stap aan—of kopieer een camerastandpunt naar een reeks stappen—zonder latere pagina-indelingen te beïnvloeden.

---

## Automatische camera-optimalisatie

Wanneer je handleiding wordt gegenereerd, voert Brick Instruction Works een globale Viterbi-optimalisatie uit om canonieke 3/4-isometrische kijkhoeken te kiezen (inclusief onderaanzichten wanneer nodig) zodat nieuw toegevoegde onderdelen duidelijk zichtbaar blijven met zo min mogelijk onnodige draaiingen. Draaipictogrammen verschijnen automatisch zodra de kijkhoek tussen stappen verandert.

---

## De camera van een enkele stap aanpassen

1. Ga naar een stappagina en klik op **Stap** in de onderste modusbalk (of druk op `3`).
2. Klik op meerstappagina's op een stapchip (`Stap 1`, `Stap 2`, …) of druk op `[` / `]` om de gewenste stap te kiezen.
3. Zorg dat het tabblad **Camera** is geselecteerd:

![Zwevende kaart van Stapmodus met live 3D-draaien, Boven-/Onderkantweergave, draaiknoppen, zoom, uitsnede en Camera toepassen op stappen](../../../../images/guide/desktop/step-mode.png)

Op het tabblad **Camera** kun je:

- **3D-model slepen om te draaien** — Klik en sleep direct op het 3D-model van de stap om een aangepaste hoek vast te leggen.
- **Weergave (`Boven` / `Onder`)** (`F`) — Wissel tussen bovenaanzicht (`+30°`) en onderaanzicht (`−30°`).
- **Draaien (`−90°` / `+90°`)** (`Q` / `E`) — Draai soepel tussen canonieke 90° isometrische kijkhoeken.
- **Zoom (`−` / `+`)** — Zoom het actieve model dichterbij of verder weg binnen zijn stapvak.
- **Uitsnede** — Kies uit **Auto**, **Close-up**, **Regio-uitsnede** (focust strak op het gebied waar nieuwe onderdelen vastklikken) of **Volledig model**.
- **Resetten** (`R`) — Verschijnt naast de draaiknoppen zodra een aangepaste camera actief is om de automatische camera met één klik te herstellen.

> **Opmerking:** Let op de badge `Deze stap`—camerabewerkingen blijven gekoppeld aan de semantische `StepId` van die stap, dus het toevoegen of splitsen van eerdere stappen verschuift je camera nooit naar de verkeerde stap.

---

## Een camera toepassen op meerdere stappen

Om een consistente hoek over een reeks stappen te behouden, klik je onderaan de Camerakaart op **Camera toepassen op stappen…**:

![Venster Camera toepassen op stappen om een kijkhoek te kopiëren naar een stapbereik](../../../../images/guide/desktop/apply-camera-range.png)

- Gebruik de **schuifregelaar met twee hendels**, de snelselectieknoppen (**Vanaf deze stap**, **Dit submodel**, **Alle stappen**) of klik / `Shift+klik` op losse staprijen voor aaneengesloten of losse selecties.
- Vink desgewenst **Ook zoom en uitsnede kopiëren** aan om zowel kijkhoek als uitsnede op de geselecteerde stappen toe te passen.
- Klik op **Camera toepassen op N stappen** om alles in één ongedaan te maken actie toe te passen.

---

## Gerelateerde onderwerpen

- [Pagina-einden, samenvoegen en stapnotities](./page-breaks-and-layout.md)
- [Voorkaft en pagina Bouw voltooid](./cover-and-complete-pages.md)
- [Sneltoetsen](../reference/keyboard-shortcuts.md)

---

[← Vorige: Navigeren door pagina's en stappen](../getting-started/navigating-pages.md) · [Gebruikershandleiding](../README.md) · [Volgende: Pagina-einden, samenvoegen en stapnotities →](./page-breaks-and-layout.md)
