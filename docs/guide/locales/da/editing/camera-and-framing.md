[Brugervejledning](../README.md) › Redigering af din manual

# Trinkamera og beskæring

Justér synsvinkel, undersidespejling, zoom og beskæring for et hvilket som helst trin—eller kopiér en kameravinkel på tværs af et trininterval—uden at påvirke efterfølgende sidelayouts.

---

## Automatisk kameraoptimering

Når din manual genereres, kører Brick Instruction Works global Viterbi-optimering for at vælge kanoniske 3/4 isometriske synsvinkler (inklusive undersidevisninger, når det er nødvendigt), som holder nyindsatte dele tydeligt synlige og samtidig minimerer unødvendige modelrotationer. Rotationsikoner vises automatisk, når synsvinklen ændres mellem trin.

---

## Justering af et enkelt trins kamera

1. Gå til en trinside og klik på **Trin** i den nederste tilstands-dock (eller tryk `3`).
2. På sider med flere trin skal du klikke på en trin-chip (`Trin 1`, `Trin 2`, …) eller trykke `[` / `]` for at vælge, hvilket trin der skal redigeres.
3. Sørg for, at fanen **Kamera** er valgt:

![Flydende kort i trintilstand med live 3D-rotation, Top/Bund-visning, rotationsknapper, zoom, beskæring og Anvend kamera på trin](../../../../images/guide/desktop/step-mode.png)

Fra fanen **Kamera** kan du:

- **Træk 3D-modellen for at rotere** — Klik og træk direkte på trinnets 3D-model for at låse en hvilken som helst brugerdefineret vinkel.
- **Visning (`Top` / `Bund`)** (`F`) — Skift mellem topvisning (`+30°`) og undersidevisning (`−30°`).
- **Rotér (`−90°` / `+90°`)** (`Q` / `E`) — Rotér glidende mellem kanoniske 90° isometriske synsvinkler.
- **Zoom (`−` / `+`)** — Zoom den aktive model tættere på eller længere væk i trinfeltet.
- **Beskæring** — Vælg mellem **Auto**, **Nærbillede**, **Områdebeskæring** (fokuserer tæt på det område, hvor nye dele monteres) eller **Fuld model**.
- **Nulstil** (`R`) — Vises ved siden af rotationsknapperne, når en brugerdefineret kameratilsidesættelse er aktiv, så du kan gendanne det automatiske kamera med ét klik.

> **Bemærk:** Læg mærke til mærket `Dette trin`—kameraredigeringer forbliver bundet til trinnets semantiske `StepId`, så tilføjelse eller opdeling af tidligere trin aldrig flytter din kameratilsidesættelse til et forkert trin.

---

## Anvendelse af et kamera på flere trin

For at bevare en ensartet vinkel over en række trin skal du klikke på **Anvend kamera på trin…** nederst i kamerakortet:

![Dialogen Anvend kamera på trin til kopiering af en synsvinkel over et trininterval](../../../../images/guide/desktop/apply-camera-range.png)

- Brug **skyderen med to håndtag**, hurtigvalgsknapperne (**Fra dette trin og frem**, **Denne delmodel**, **Alle trin**), eller klik / `Shift+klik` på enkelte trinrækker for at lave sammenhængende eller opdelte markeringer.
- Markér eventuelt **Kopiér også zoom og beskæring** for at overføre både synsvinkel og beskæring til de valgte trin.
- Klik på **Anvend kamera på N trin** for at anvende i én samlet handling, der kan fortrydes.

---

## Relaterede emner

- [Sideskift, sammenlægning og trinnoter](./page-breaks-and-layout.md)
- [Forside og Byggeri fuldført-sider](./cover-and-complete-pages.md)
- [Tastaturgenveje](../reference/keyboard-shortcuts.md)

---

[← Forrige: Navigation mellem sider og trin](../getting-started/navigating-pages.md) · [Brugervejledning](../README.md) · [Næste: Sideskift, sammenlægning og trinnoter →](./page-breaks-and-layout.md)
