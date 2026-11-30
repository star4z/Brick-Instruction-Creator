[Brukerhåndbok](../README.md) › Innstillinger og referanse

# Feilsøking og modellproblemer

Diagnostiser svevende deler, manglende LDraw-former og advarsler om fysisk utskriftsskala – og lær hvordan du genererer skjermbilder på nytt for denne håndboken.

---

## Inspektør for modellproblemer

Hver gang Brick Instruction Works oppdager en diagnostisk advarsel – for eksempel deler som virkelig svever (uten kobling), manglende delformer, koblingstoleranseadvarsler eller trinn som er for små for valgt fysisk papirstørrelse – vises et merke på knappen **Modellproblemer** i venstre sidemeny (og på det skjulte menyikonet).

Åpne **Modellproblemer** for å:

- Se en kategorisert liste over hvert oppdagede problem.
- Hoppe direkte til det berørte trinnet eller delen.
- Åpne [Klossebiblioteket](../library-and-export/bricks-library.md) eller [Sideoppsett](../styling-and-layout/page-setup.md) for å løse advarselen.

---

## Vanlige problemer og løsninger

### Deler ser firkantede ut eller mangler

Hvis en modell refererer til sjeldne, uoffisielle eller nylig utgitte deler som ennå ikke er lagret i nettleseren din:

![Dialog for manglende deler som viser utilgjengelige deler før trinngenerering](../../../../images/guide/desktop/missing-parts.png)

1. Klikk på **Hent manglende deler på nett** når du blir spurt under import, **eller**
2. Åpne **Klossebibliotek → Hent og importer** for å hente manglende deler for den aktive modellen, laste ned startpakker eller importere en lokal LDraw `complete.zip`- / `.dat`-fil.

### Advarsler om svevende deler

Brick Instruction Works bygger en hybrid fysisk koblingsgraf (knotter, antiknotter, SNOT-sideknotter, stenger/klips, Technic-pinner/aksler og hengsler). Hvis en del flagges som svevende:

- Kontroller i BrickLink Studio eller LDraw-redigereren at delen er koblet rent (ikke forskjøvet med en brøkdel av en knott) og re-importer via [Smart re-import](../library-and-export/saving-and-reimporting.md).
- For tilbehør eller figurer som med vilje er løse, skiller Brick Instruction Works dem automatisk ut i egne ordnede byggetrinn.

### Trinn for små for utskrift

Når du bytter fra `Skjermtilpasning` til en fysisk papirstørrelse (`Letter`, `A4` osv.), kontrollerer Sideoppsett at hvert trinn oppfyller behagelig utskriftsskala for knotter (`>= 0,5 cm` per knott). Hvis det vises en advarsel:

- Reduser rutenett-tettheten (for eksempel `1` eller `2` trinn per side) globalt i [Sideoppsett](../styling-and-layout/page-setup.md) eller lokalt via en **Trinnområdegruppe**, **eller**
- Bytt til et større papirformat (som `Tabloid` eller `A3`).

---

## Generere håndbok-skjermbilder på nytt (Bidragsytere)

Hvert skjermbilde i `docs/images/manual/` tas deterministisk fra det ferdige produksjonsbygget med Playwright. Etter bygging (`npm run build`) oppdaterer du alle 23 skjermbilder med:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Relaterte emner

- [Klossebibliotek](../library-and-export/bricks-library.md)
- [Sideoppsett og hefteformat](../styling-and-layout/page-setup.md)
- [Lagre prosjekter og smart re-import](../library-and-export/saving-and-reimporting.md)

---

[← Forrige: Mobil- og berøringsergonomi](./mobile-and-touch.md) · [Brukerhåndbok](../README.md)
