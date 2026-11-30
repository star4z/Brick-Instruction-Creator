[Brugervejledning](../README.md) › Bibliotek, projekter og eksport

# Lagring af projekter og smart genimport

Hold dit arbejde sikkert automatisk i browseren, arkivér bærbare `.biw`-projektfiler, og genimportér opdaterede modeller uden at miste dit manuallayout.

---

## Automatisk lagring i browseren

Mens du arbejder, gemmer Brick Instruction Works automatisk din aktive manual i browserens lokale **IndexedDB**-lager. Hvis du genindlæser siden eller lukker og genåbner fanen, åbner manualen præcis, hvor du slap.

> **Tip:** Automatisk lagring i browseren er praktisk til aktive sessioner, men eksportér altid en `.biw`-projektfil til langtidssikkerhedskopiering eller deling mellem enheder.

---

## Eksport og åbning af `.biw`-projekter

1. Klik på **Eksportér projekt (.biw)** i venstre sidemenu (eller tryk `Ctrl/⌘+S`).
2. For at genåbne et gemt projekt senere skal du klikke på **Importér projekt** på velkomstskærmen, klikke på **Importér model eller projekt…** i sidemenuen (`Ctrl/⌘+O`) eller trække og slippe `.biw`-filen ind i vinduet.

### Hvad gemmes i en `.biw`-fil?

En `.biw`-fil er et selvstændigt bærbart arkiv, der indeholder:

- Din oprindelige klodsmodel og det genererede trinhierarki.
- Enhver semantisk trintilsidesættelse (brugerdefinerede kameravinkler, zoom/beskæring, eksploderede `X/Y/Z`-delforskydninger, gennemtvungne/skjulte placeringspile, hængselstillinger, fastgjorte sideskift og trinnoter).
- Sideopsætning, trinintervalgrupper, metadata til forside/bagside, skaberlogoer og det aktive brugerdefinerede tema (inklusive uploadede skrifttyper).
- Indlejrede `.dat`-delformer og tryk brugt af modellen, så projektet åbner rent på en anden computer—også offline.

---

## Smart genimport-sammenligning

Opdagede du en lille konstruktionsrettelse i din MOC efter at have brugt en time på at finpudse kameravinkler og sideskift? Du behøver ikke starte forfra:

1. Opdatér og gem din `.io`-, `.ldr`- eller `.mpd`-fil i BrickLink Studio eller din LDraw-editor.
2. Med din eksisterende manual åben i Brick Instruction Works skal du klikke på **Importér model eller projekt…** (`Ctrl/⌘+O`) og vælge den opdaterede fil.
3. Brick Instruction Works matcher uændrede trin semantisk efter deres delsammensætning og bevarer dine kameravinkler, sideskift, præsentationsforskydninger og temaindstillinger på alle matchende trin.

---

## Relaterede emner

- [Import af modeller og importguiden](../getting-started/importing-models.md)
- [Eksport og udskrivning](./exporting-and-printing.md)
- [Trinkamera og beskæring](../editing/camera-and-framing.md)

---

[← Forrige: Eksport og udskrivning](./exporting-and-printing.md) · [Brugervejledning](../README.md) · [Næste: Appindstillinger →](../reference/app-settings.md)
