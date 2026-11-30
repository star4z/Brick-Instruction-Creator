[Brugervejledning](../README.md) › Indstillinger og reference

# Fejlfinding og modelproblemer

Diagnosticér svævende dele, manglende LDraw-former og advarsler om fysisk udskriftsskala—og lær hvordan man gendanner skærmbilleder til denne manual.

---

## Inspektør for modelproblemer

Når Brick Instruction Works opdager en diagnostisk advarsel—f.eks. helt svævende (ikke-forbundne) dele, manglende delformer, snap-toleranceadvarsler eller trin, der er for små til din valgte fysiske papirstørrelse—vises et mærke på knappen **Modelproblemer** i venstre sidemenu (og på det skjulte menuikon).

Åbn **Modelproblemer** for at:

- Se en kategoriseret liste over alle fundne problemer.
- Hoppe direkte til det berørte trin eller den berørte del.
- Åbne [Klodsbiblioteket](../library-and-export/bricks-library.md) eller [Sideopsætning](../styling-and-layout/page-setup.md) for at løse advarslen.

---

## Almindelige problemer og løsninger

### Dele ser firkantede ud eller mangler

Hvis en model refererer til sjældne, uofficielle eller nyudgivne dele, som endnu ikke er gemt i din browser:

![Dialogen Manglende dele med liste over utilgængelige dele før tringenerering](../../../../images/guide/desktop/missing-parts.png)

1. Klik på **Hent manglende dele online**, når du bliver spurgt under import, **eller**
2. Åbn **Klodsbibliotek → Hent og importér** for at hente manglende dele til den aktive model, downloade startpakker eller importere en lokal LDraw `complete.zip`- / `.dat`-fil.

### Advarsler om svævende dele

Brick Instruction Works opbygger en hybrid fysisk snap-graf (knopper, modknopper, SNOT-sideknopper, stænger/clips, Technic-stifter/-aksler og hængsler). Hvis en del markeres som svævende:

- Kontrollér i BrickLink Studio eller din LDraw-editor, at delen sidder præcist fast (ikke forskudt en brøkdel af en knop), og genimportér via [Smart genimport](../library-and-export/saving-and-reimporting.md).
- Bevidst løst tilbehør eller figurer adskilles automatisk af Brick Instruction Works i deres egne ordnede byggetrin.

### Trin er for små til udskrivning

Når du skifter fra `Tilpas til skærm` til en fysisk papirstørrelse (`Letter`, `A4` osv.), kontrollerer Sideopsætning, at hvert trin opfylder behagelig udskriftsskala (`>= 0,5 cm` pr. knop). Hvis en advarsel vises:

- Reducér gittertætheden (f.eks. `1 pr. side` eller `2 pr. side`) globalt i [Sideopsætning](../styling-and-layout/page-setup.md) eller lokalt via en **Trinintervalgruppe**, **eller**
- Skift til et større papirformat (f.eks. `Tabloid` eller `A3`).

---

## Gendannelse af manualskærmbilleder (bidragydere)

Hvert skærmbillede i `docs/images/manual/` tages deterministisk fra det byggede produktionssite med Playwright. Efter build (`npm run build`) opdateres alle 23 skærmbilleder med:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Relaterede emner

- [Klodsbibliotek](../library-and-export/bricks-library.md)
- [Sideopsætning og hæftelayout](../styling-and-layout/page-setup.md)
- [Lagring af projekter og smart genimport](../library-and-export/saving-and-reimporting.md)

---

[← Forrige: Mobil og berøringsergonomi](./mobile-and-touch.md) · [Brugervejledning](../README.md)
