[Användarmanual](../README.md) › Redigera din manual

# Stegkamera och beskärning

Justera betraktningsvinkel, underifrånvy, zoom och beskärning för valfritt steg—eller kopiera en kameravinkel till ett stegintervall—utan att påverka efterföljande sidlayouter.

---

## Automatisk kameraoptimering

När manualen genereras kör Brick Instruction Works global Viterbi-optimering för att välja kanoniska 3/4-isometriska vinklar (inklusive underifrånvyer vid behov) som håller nytillagda delar tydligt synliga och minimerar onödiga rotationer. Rotationsikoner visas automatiskt när vinkeln ändras mellan steg.

---

## Justera kameran för ett enskilt steg

1. Gå till en stegsida och klicka på **Steg** i den nedre lägeslisten (eller tryck på `3`).
2. På flerstegssidor klickar du på en stegknapp (`Steg 1`, `Steg 2`, …) eller trycker på `[` / `]` för att välja steg.
3. Kontrollera att fliken **Kamera** är vald:

![Flytande kort i Stegläge med direkt 3D-rotation, Topp-/Botten-vy, rotationsknappar, zoom, beskärning och Använd kamera på steg](../../../../images/guide/desktop/step-mode.png)

På fliken **Kamera** kan du:

- **Dra 3D-modellen för att rotera** — Klicka och dra direkt på stegets 3D-modell för att låsa valfri egen vinkel.
- **Vy (`Ovanifrån` / `Underifrån`)** (`F`) — Växla mellan ovanifrånvy (`+30°`) och underifrånvy (`−30°`).
- **Rotera (`−90°` / `+90°`)** (`Q` / `E`) — Rotera mjukt mellan kanoniska 90° isometriska vinklar.
- **Zoom (`−` / `+`)** — Zooma modellen närmare eller längre bort i stegrutan.
- **Beskärning** — Välj mellan **Auto**, **Närbild**, **Regional beskärning** (fokuserar tätt på området där nya delar fästs) eller **Hela modellen**.
- **Återställ** (`R`) — Visas bredvid rotationsknapparna när en egen kamera är aktiv så att du kan återställa den automatiska kameran med ett klick.

> **Obs!** Lägg märke till etiketten `Detta steg`—kameraändringar är kopplade till stegets semantiska `StepId`, så nya eller uppdelade tidigare steg flyttar aldrig kameran till fel steg.

---

## Använda en kamera på flera steg

För att behålla samma vinkel över en serie steg klickar du på **Använd kamera på steg…** längst ned på Kamerakortet:

![Dialogrutan Använd kamera på steg för att kopiera en vy till ett stegintervall](../../../../images/guide/desktop/apply-camera-range.png)

- Använd **dubbelreglaget**, snabbvalsknapparna (**Från detta steg**, **Denna delmodell**, **Alla steg**) eller klicka / `Shift+klicka` på enskilda stegrader för sammanhängande eller utspridda urval.
- Markera valfritt **Kopiera även zoom och beskärning** för att föra över både vinkel och beskärning till valda steg.
- Klicka på **Använd kamera på N steg** för att tillämpa i en enda ångerbar åtgärd.

---

## Relaterade ämnen

- [Sidbrytningar, sammanslagning och steganteckningar](./page-breaks-and-layout.md)
- [Framsida och sidan Bygge klart](./cover-and-complete-pages.md)
- [Kortkommandon](../reference/keyboard-shortcuts.md)

---

[← Föregående: Navigera bland sidor och steg](../getting-started/navigating-pages.md) · [Användarmanual](../README.md) · [Nästa: Sidbrytningar, sammanslagning och steganteckningar →](./page-breaks-and-layout.md)
