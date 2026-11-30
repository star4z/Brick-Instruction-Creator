[Brukerhåndbok](../README.md) › Bibliotek, prosjekter og eksport

# Lagre prosjekter og smart re-import

Hold arbeidet ditt trygt automatisk i nettleseren, arkiver flyttbare `.biw`-prosjektfiler og re-importer oppdaterte modeller uten å miste veiledningsoppsettet.

---

## Automatisk nettleserlagring

Mens du arbeider, lagrer Brick Instruction Works automatisk den aktive veiledningen i nettleserens lokale **IndexedDB**-lagring. Hvis du oppdaterer siden eller lukker og åpner nettleserfanen igjen, åpnes veiledningen akkurat der du slapp.

> **Tips:** Automatisk nettleserlagring er praktisk for aktive økter, men eksporter alltid en `.biw`-prosjektfil for langsiktig sikkerhetskopi eller deling mellom enheter.

---

## Eksportere og åpne `.biw`-prosjekter

1. Klikk på **Eksporter prosjekt (.biw)** i venstre sidemeny (eller trykk `Ctrl/⌘+S`).
2. For å åpne et lagret prosjekt senere klikker du på **Importer prosjekt** på velkomstskjermen, klikker på **Importer modell eller prosjekt…** i sidemenyen (`Ctrl/⌘+O`), eller drar og slipper `.biw`-filen inn i vinduet.

### Hva lagres inne i en `.biw`-fil?

En `.biw`-fil er et selvstendig, flyttbart arkiv som inneholder:

- Kildeklossemodellen din og det genererte trinnhierarkiet.
- Hver semantisk trinnoverstyring (egendefinerte kameravinkler, zoom/utsnitt, eksploderte `X/Y/Z`-delforskyvninger, tvungne/skjulte plasseringspiler, hengselposisjoner, festede sideskift og trinnnotater).
- Sideoppsett, trinnområdegrupper, metadata for forside/bakside, skaperlogoer og aktivt egendefinert tema (inkludert opplastede skrifter).
- Innebygde `.dat`-delformer og trykte mønstre som brukes av modellen, slik at prosjektet åpnes rent på en annen datamaskin – selv frakoblet.

---

## Smart re-import-sammenligning

Oppdaget du en liten konstruksjonsfeil i MOC-en din etter å ha brukt en time på å finpusse kameravinkler og sideskift? Du trenger ikke å begynne på nytt:

1. Oppdater og lagre `.io`-, `.ldr`- eller `.mpd`-filen i BrickLink Studio eller LDraw-redigereren din.
2. Med den eksisterende veiledningen åpen i Brick Instruction Works klikker du på **Importer modell eller prosjekt…** (`Ctrl/⌘+O`) og velger den oppdaterte filen.
3. Brick Instruction Works matcher uendrede trinn semantisk etter delkomposisjon og bevarer kameravinkler, sideskift, presentasjonsforskyvninger og temainnstillinger på hvert samsvarende trinn.

---

## Relaterte emner

- [Importere modeller og importveiviseren](../getting-started/importing-models.md)
- [Eksportere og skrive ut](./exporting-and-printing.md)
- [Trinnkamera og utsnitt](../editing/camera-and-framing.md)

---

[← Forrige: Eksportere og skrive ut](./exporting-and-printing.md) · [Brukerhåndbok](../README.md) · [Neste: Appinnstillinger →](../reference/app-settings.md)
