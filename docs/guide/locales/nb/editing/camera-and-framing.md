[Brukerhåndbok](../README.md) › Redigere veiledningen

# Trinnkamera og utsnitt

Juster synsvinkel, snuing til underside, zoom og beskjæring for ethvert trinn – eller kopier et kameraperspektiv over et område med trinn – uten å påvirke sideoppsettet senere i veiledningen.

---

## Automatisk kameraoptimalisering

Når veiledningen genereres, kjører Brick Instruction Works global Viterbi-optimalisering for å velge kanoniske 3/4 isometriske synsvinkler (inkludert snuing til underside ved behov) som holder nylig tillagte deler godt synlige samtidig som unødvendige modellrotasjoner minimeres. Rotasjonsikoner vises automatisk når synsvinkelen endres mellom trinn.

---

## Justere kameraet for ett enkelt trinn

1. Gå til en trinnside og klikk på **Trinn** i den nederste modusdokken (eller trykk `3`).
2. På flertrinnssider klikker du på en trinnknapp (`Trinn 1`, `Trinn 2`, …) eller trykker `[` / `]` for å velge hvilket trinn du vil redigere.
3. Pass på at fanen **Kamera** er valgt:

![Flytende kort i Trinn-modus med direkte 3D-rotering, Topp/Bunn-visning, rotasjonsknapper, zoom, utsnitt og Bruk kamera på trinn](../../../../images/guide/desktop/step-mode.png)

Fra fanen **Kamera** kan du:

- **Dra 3D-modellen for å rotere** — Klikk og dra direkte på trinnets 3D-bygg for å låse en valgfri vinkel.
- **Visning (`Topp` / `Bunn`)** (`F`) — Veksle mellom overside (`+30°`) og underside (`−30°`).
- **Roter (`−90°` / `+90°`)** (`Q` / `E`) — Roter jevnt mellom kanoniske 90° isometriske vinkler.
- **Zoom (`−` / `+`)** — Zoom den aktive modellen nærmere eller lenger bort innenfor trinnfeltet.
- **Utsnitt** — Velg mellom **Auto**, **Nærbilde**, **Regionalt utsnitt** (fokuserer tett på området der nye deler festes) eller **Hel modell**.
- **Tilbakestill** (`R`) — Vises ved siden av rotasjonsknappene når en egendefinert kameraoverstyring er aktiv, slik at du kan gjenopprette automatisk kamera med ett klikk.

> **Merk:** Legg merke til omfangsmerket `Dette trinnet` – kameraredigeringer forblir knyttet til trinnets semantiske `StepId`, så det å legge til eller dele tidligere trinn forskyver aldri kameraoverstyringen til feil trinn.

---

## Bruke et kamera på flere trinn

For å beholde en konsekvent vinkel over en sekvens med trinn klikker du på **Bruk kamera på trinn…** nederst i Kamera-kortet:

![Dialogen Bruk kamera på trinn for å kopiere et perspektiv til et trinnområde](../../../../images/guide/desktop/apply-camera-range.png)

- Bruk **glidebryteren med to håndtak**, hurtigvalgknappene (**Fra dette trinnet og utover**, **Denne delmodellen**, **Alle trinn**), eller klikk / `Shift+klikk` på enkelttrinn for å bygge sammenhengende eller usammenhengende utvalg.
- Merk eventuelt av for **Kopier også zoom og utsnitt** for å kopiere både synsvinkel og utsnitt til de valgte trinnene.
- Klikk på **Bruk kamera på N trinn** for å bruke endringen i én angrebar handling.

---

## Relaterte emner

- [Sideskift, sammenslåing og trinnnotater](./page-breaks-and-layout.md)
- [Forside og Bygg ferdig-side](./cover-and-complete-pages.md)
- [Hurtigtaster](../reference/keyboard-shortcuts.md)

---

[← Forrige: Navigere mellom sider og trinn](../getting-started/navigating-pages.md) · [Brukerhåndbok](../README.md) · [Neste: Sideskift, sammenslåing og trinnnotater →](./page-breaks-and-layout.md)
