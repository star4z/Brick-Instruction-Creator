[Brugervejledning](../README.md) › Kom godt i gang

# Import af modeller og importguiden

Indlæs BrickLink Studio- (`.io`), LDraw- (`.ldr` / `.mpd`) eller gemte `.biw`-projektfiler i **Brick Instruction Works**, og gennemgå dine projektstandarder før tringenerering.

---

## Understøttede filformater

| Format | Beskrivelse |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Fuld understøttelse af Studio-modeller, delmodeller, indlejrede brugerdefinerede dele og tryk (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Enkelt- og flerdelte LDraw-filer inklusive `!TEXMAP`- / `!DATA`-tryk og eksisterende `0 STEP`-markører. |
| **Brick Instruction Works-projekt (`.biw`)** | Bærbart projektarkiv med din model, trintilsidesættelser, kameravinkler, tilpassede temaer, skrifttyper og gemt delgeometri. |

### Sådan importerer du en fil

1. På velkomstskærmen skal du klikke på **Importér modelfil** eller trække og slippe en fil på arket.
2. Når en model allerede er åben, skal du klikke på **Importér model eller projekt…** i sidemenuen (eller trykke `Ctrl/⌘+O`).

> **Tip:** Import af en opdateret `.io`- / `.ldr`- / `.mpd`-fil oven i et åbent projekt udløser [Smart genimport-sammenligning](../library-and-export/saving-and-reimporting.md), som bevarer kameravinkler, sideskift og tilsidesættelser på uændrede trin.

---

## Tjek for manglende dele

Før trin analyseres, tjekker Brick Instruction Works om hver refereret delform og hvert tryk findes i din browsers lokale Klodsbibliotek. Hvis noget mangler, vises dialogen **Manglende dele**:

![Dialogen Manglende dele med liste over utilgængelige dele før tringenerering](../../../../images/guide/desktop/missing-parts.png)

Fra denne dialog kan du:

- **Hent manglende dele** — Download officielle og uofficielle LDraw-former automatisk fra onlinespejle (gemmes lokalt i din browser til fremtidige importer).
- **Spring over og fortsæt** — Fortsæt straks med rene pladsholderformer for manglende dele (du kan altid hente eller importere `.dat`-filer senere i [Klodsbiblioteket](../library-and-export/bricks-library.md)).
- **Annuller** — Afbryd importen uden at ændre et åbent projekt.

> **Bemærk:** Du kan ændre denne forespørgsel til **Hent automatisk** eller **Hent aldrig** i [Appindstillinger](../reference/app-settings.md).

---

## Importguiden

Ved import af nye modeller viser **Importguiden** en skrivebeskyttet oversigt over de projektstandarder, der anvendes på din nye manual:

![Importguiden med standarder for opdeling, tema, tekst og etiketter, gengivelsesstil og sideformat](../../../../images/guide/desktop/import-wizard.png)

Klik på en række for at tilpasse den, før trin genereres (hver opsætningsside har en `←`-pil øverst til venstre for at vende tilbage til guiden):

1. **Opdeling** — Åbner [Tringenerering](./step-generation.md) for at vælge byggestruktur og minifigurindstillinger.
2. **Tema** — Åbner [Temavælger og editor](../styling-and-layout/themes-and-styles.md) for at vælge en forudindstilling eller et tilpasset tema.
3. **Tekst og etiketter** — Åbner [Sideopsætning](../styling-and-layout/page-setup.md) for at skifte mellem **Ordløs** (officiel standardtilstand kun med ikoner) og **Med tekstetiketter**.
4. **Gengivelsesstil** — Åbner [Stil og temaer](../styling-and-layout/themes-and-styles.md) for at konfigurere belysning (`Flad`, `Standard`, `Studio`), delkonturer, nedtoning af tidligere dele og placeringspile.
5. **Sideformat** — Åbner [Sideopsætning](../styling-and-layout/page-setup.md) for at vælge `Tilpas til skærm` eller en fysisk papirstørrelse (`Letter`, `A4`, tilpasset) og retning.

Når alt ser rigtigt ud, skal du klikke på **Generér manual**.

> **Tip:** Vil du springe guiden over for enkle modeller eller altid hoppe direkte til arbejdsområdet? Konfigurér **Vis importguide ved import** (`Altid`, `Når nødvendigt` eller `Aldrig`) i [Appindstillinger](../reference/app-settings.md).

---

## Relaterede emner

- [Tringenerering og opdeling](./step-generation.md)
- [Klodsbibliotek](../library-and-export/bricks-library.md)
- [Lagring af projekter og smart genimport](../library-and-export/saving-and-reimporting.md)

---

[← Forrige: Velkomst og rundvisning i arbejdsområdet](./welcome-and-workspace.md) · [Brugervejledning](../README.md) · [Næste: Tringenerering og opdeling →](./step-generation.md)
