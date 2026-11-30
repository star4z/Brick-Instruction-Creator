[Gebruikershandleiding](../README.md) › Instellingen en naslagwerk

# Probleemoplossing en modelproblemen

Spoor zwevende onderdelen, ontbrekende LDraw-vormen en waarschuwingen voor fysieke afdrukschaal op—en leer hoe je schermafbeeldingen voor deze handleiding opnieuw genereert.

---

## Inspecteur Modelproblemen

Zodra Brick Instruction Works een diagnostische waarschuwing detecteert—zoals echt zwevende (niet verbonden) onderdelen, ontbrekende vormen, kliktolerantie-waarschuwingen of stappen die te klein zijn voor het gekozen papierformaat—verschijnt er een badge op de knop **Modelproblemen** in het linker zijmenu (en op het samengevouwen menupictogram).

Open **Modelproblemen** om:

- Een gecategoriseerde lijst van elk gedetecteerd probleem te bekijken.
- Direct naar de betreffende stap of het onderdeel te springen.
- De [Stenenbibliotheek](../library-and-export/bricks-library.md) of [Pagina-instelling](../styling-and-layout/page-setup.md) te openen om de waarschuwing op te lossen.

---

## Veelvoorkomende problemen en oplossingen

### Onderdelen zien er blokkerig uit of ontbreken

Als een model verwijst naar zeldzame, niet-officiële of recent uitgebrachte onderdelen die nog niet in je browsercache staan:

![Venster Ontbrekende onderdelen met lijst van niet-beschikbare onderdelen vóór stapgeneratie](../../../../images/guide/desktop/missing-parts.png)

1. Klik op **Ontbrekende onderdelen online ophalen** wanneer dit tijdens het importeren wordt gevraagd, **of**
2. Open **Stenenbibliotheek → Ophalen en importeren** om ontbrekende onderdelen voor het actieve model op te halen, startpakketten te downloaden of een lokaal LDraw `complete.zip`- / `.dat`-bestand te importeren.

### Waarschuwingen voor zwevende onderdelen

Brick Instruction Works bouwt een hybride fysieke klikgraaf (noppen, anti-noppen, SNOT-zijnoppen, staven/clips, Technic-pinnen/assen en scharnieren). Als een onderdeel als zwevend wordt gemarkeerd:

- Controleer in BrickLink Studio of je LDraw-editor of het onderdeel exact vastklikt (niet een fractie van een nop verschoven) en importeer opnieuw via [Slim opnieuw importeren](../library-and-export/saving-and-reimporting.md).
- Voor opzettelijk losse accessoires of figuren plaatst Brick Instruction Works deze automatisch in eigen geordende bouwstappen.

### Stappen te klein om af te drukken

Wanneer je overschakelt van `Schermvullend` naar een fysiek papierformaat (`Letter`, `A4`, enz.), controleert Pagina-instelling of elke stap voldoet aan een prettige afdrukschaal (`>= 0,5 cm` per nop). Als er een waarschuwing verschijnt:

- Verlaag de rasterdichtheid (bijvoorbeeld `1-up` of `2-up`) globaal in [Pagina-instelling](../styling-and-layout/page-setup.md) of lokaal via een **Stapbereikgroep**, **of**
- Kies een groter papierformaat (zoals `Tabloid` of `A3`).

---

## Schermafbeeldingen van de handleiding vernieuwen (bijdragers)

Elke schermafbeelding in `docs/images/manual/` wordt deterministisch vastgelegd vanuit de live productiebuild met Playwright. Vernieuw na het bouwen (`npm run build`) alle 23 schermafbeeldingen met:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Gerelateerde onderwerpen

- [Stenenbibliotheek](../library-and-export/bricks-library.md)
- [Pagina-instelling en boekjeslay-out](../styling-and-layout/page-setup.md)
- [Projecten opslaan en slim opnieuw importeren](../library-and-export/saving-and-reimporting.md)

---

[← Vorige: Mobiel en touch-ergonomie](./mobile-and-touch.md) · [Gebruikershandleiding](../README.md)
