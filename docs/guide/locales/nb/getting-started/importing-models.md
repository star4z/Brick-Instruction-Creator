[Brukerhåndbok](../README.md) › Kom i gang

# Importere modeller og importveiviseren

Importer BrickLink Studio- (`.io`), LDraw- (`.ldr` / `.mpd`) eller lagrede `.biw`-prosjektfiler til **Brick Instruction Works** og se over prosjektstandardene før du genererer trinn.

---

## Støttede filformater

| Format | Beskrivelse |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Full støtte for Studio-modeller, delmodeller, innebygde egendefinerte deler og trykte mønstre (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Enkelt- og flerdelte LDraw-filer, inkludert `!TEXMAP` / `!DATA`-mønstre og eksisterende `0 STEP`-markører. |
| **Brick Instruction Works-prosjekt (`.biw`)** | Flyttbart prosjektarkiv som inneholder modellen din, trinnoverstyringer, kameravinkler, egendefinerte temaer, skrifter og hurtigbufret delgeometri. |

### Slik importerer du en fil

1. Klikk på **Importer modellfil** fra velkomstskjermen, eller dra og slipp en fil på arket.
2. Når en modell allerede er åpen, klikk på **Importer modell eller prosjekt…** i sidemenyen (eller trykk `Ctrl/⌘+O`).

> **Tips:** Hvis du importerer en revidert `.io`-/`.ldr`-/`.mpd`-fil over et åpent prosjekt, utløses [Smart re-import](../library-and-export/saving-and-reimporting.md), som bevarer kameravinkler, sideskift og overstyringer på uendrede trinn.

---

## Sjekk av manglende deler

Før trinnene analyseres, sjekker Brick Instruction Works om hver refererte delform og hvert trykte mønster finnes i nettleserens lokale Klossebibliotek. Hvis noe mangler, vises dialogen **Manglende deler**:

![Dialog for manglende deler som viser utilgjengelige deler før trinngenerering](../../../../images/guide/desktop/missing-parts.png)

Fra denne dialogen kan du:

- **Hent manglende deler** — Last ned offisielle og uoffisielle LDraw-former automatisk fra nettspeil (lagres lokalt i nettleseren for fremtidige importer).
- **Hopp over og fortsett** — Gå videre umiddelbart med ryddig plassholdergeometri for manglende deler (du kan alltid hente eller importere `.dat`-filer senere i [Klossebiblioteket](../library-and-export/bricks-library.md)).
- **Avbryt** — Avbryt importen uten å endre et åpent prosjekt.

> **Merk:** Du kan endre denne oppførselen til **Hent automatisk** eller **Hent aldri** i [Appinnstillinger](../reference/app-settings.md).

---

## Importveiviseren

Ved import av en ny modell viser **Importveiviseren** en skrivebeskyttet oppsummering av prosjektstandardene som vil bli brukt på den nye veiledningen:

![Importveiviser som viser standarder for oppdeling, tema, tekst og etiketter, rendringsstil og sideformat](../../../../images/guide/desktop/import-wizard.png)

Klikk på en hvilken som helst rad for å tilpasse den før trinn genereres (hver oppsettside har en `←`-tilbakepil øverst til venstre for å vende tilbake til veiviseren):

1. **Oppdeling** — Åpner [Trinngenerering](./step-generation.md) for å velge byggeorganisering og minifigurvalg.
2. **Tema** — Åpner [Temavelger og -redigerer](../styling-and-layout/themes-and-styles.md) for å velge et visuelt forhåndsvalg eller egendefinert tema.
3. **Tekst og etiketter** — Åpner [Sideoppsett](../styling-and-layout/page-setup.md) for å bytte mellom **Ordløs** (standard offisiell ikonmodus) og **Med tekstetiketter**.
4. **Rendringsstil** — Åpner [Stil og temaer](../styling-and-layout/themes-and-styles.md) for å konfigurere belysning (`Flat`, `Standard`, `Studio`), delkonturer, nedtoning av tidligere deler og plasseringspiler.
5. **Sideformat** — Åpner [Sideoppsett](../styling-and-layout/page-setup.md) for å velge `Skjermtilpasning` eller en fysisk utskriftsstørrelse (`Letter`, `A4`, egendefinert) og retning.

Når alt ser bra ut, klikk på **Generer veiledning**.

> **Tips:** Vil du hoppe over veiviseren for enkle modeller eller alltid hoppe rett inn i arbeidsområdet? Konfigurer **Vis importveiviser ved import** (`Alltid`, `Ved behov` eller `Aldri`) i [Appinnstillinger](../reference/app-settings.md).

---

## Relaterte emner

- [Trinngenerering og oppdeling](./step-generation.md)
- [Klossebibliotek](../library-and-export/bricks-library.md)
- [Lagre prosjekter og smart re-import](../library-and-export/saving-and-reimporting.md)

---

[← Forrige: Velkomstskjerm og arbeidsområde](./welcome-and-workspace.md) · [Brukerhåndbok](../README.md) · [Neste: Trinngenerering og oppdeling →](./step-generation.md)
