[Användarmanual](../README.md) › Kom igång

# Importera modeller och Importguiden

Ta in BrickLink Studio- (`.io`), LDraw- (`.ldr` / `.mpd`) eller sparade `.biw`-projektfiler i **Brick Instruction Works** och granska projektets standardval innan steg genereras.

---

## Filformat som stöds

| Format | Beskrivning |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Fullt stöd för Studio-modeller, delmodeller, inbäddade egna delar och tryck (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Enkel- och flerparts-LDraw-filer, inklusive `!TEXMAP` / `!DATA`-tryck och befintliga `0 STEP`-markeringar. |
| **Brick Instruction Works-projekt (`.biw`)** | Portabelt projektarkiv med din modell, stegändringar, kameravinklar, egna teman, typsnitt och cachad delgeometri. |

### Så importerar du en fil

1. Klicka på **Importera modellfil** på välkomstskärmen eller dra och släpp en fil på ytan.
2. När en modell redan är öppen klickar du på **Importera modell eller projekt…** i sidomenyn (eller trycker på `Ctrl/⌘+O`).

> **Tips:** Att importera en uppdaterad `.io`- / `.ldr`- / `.mpd`-fil över ett öppet projekt aktiverar [Smart återimport](../library-and-export/saving-and-reimporting.md), vilket bevarar kameravinklar, sidbrytningar och ändringar på oförändrade steg.

---

## Kontroll av saknade delar

Innan stegen analyseras kontrollerar Brick Instruction Works om alla refererade delformer och tryck finns i webbläsarens lokala Klossbibliotek. Om något saknas visas dialogrutan **Saknade delar**:

![Dialogrutan Saknade delar med lista över otillgängliga delar före steggenerering](../../../../images/guide/desktop/missing-parts.png)

Härifrån kan du:

- **Hämta saknade delar** — Ladda ned officiella och inofficiella LDraw-former automatiskt från speglar online (sparas lokalt i webbläsaren för framtida importer).
- **Hoppa över och fortsätt** — Fortsätt direkt med enkla platshållarformer för saknade delar (du kan alltid hämta eller importera `.dat`-filer senare i [Klossbiblioteket](../library-and-export/bricks-library.md)).
- **Avbryt** — Avbryt importen utan att ändra något öppet projekt.

> **Obs!** Du kan ändra denna fråga till **Hämta automatiskt** eller **Hämta aldrig** i [Appinställningar](../reference/app-settings.md).

---

## Importguiden

Vid nya modellimporter visar **Importguiden** en översikt av projektets standardval som kommer att tillämpas på den nya manualen:

![Importguiden med standardval för Uppdelning, Tema, Text och etiketter, Renderingsstil och Sidformat](../../../../images/guide/desktop/import-wizard.png)

Klicka på valfri rad för att anpassa den innan steg skapas (varje inställningssida har en `←`-pil uppe till vänster för att återvända till guiden):

1. **Uppdelning** — Öppnar [Steggenerering](./step-generation.md) för att välja Byggindelning och Minifigurval.
2. **Tema** — Öppnar [Temaväljare och -redigerare](../styling-and-layout/themes-and-styles.md) för att välja ett förval eller eget tema.
3. **Text och etiketter** — Öppnar [Sidinställningar](../styling-and-layout/page-setup.md) för att växla mellan **Ordlös** (officiellt ikonläge som standard) och **Med textetiketter**.
4. **Renderingsstil** — Öppnar [Stil och teman](../styling-and-layout/themes-and-styles.md) för att konfigurera belysning (`Platt`, `Standard`, `Studio`), delkonturer, toning av tidigare delar och placeringspilar.
5. **Sidformat** — Öppnar [Sidinställningar](../styling-and-layout/page-setup.md) för att välja `Skärmanpassad` eller en fysisk pappersstorlek (`Letter`, `A4`, egen) och riktning.

När allt ser bra ut klickar du på **Skapa manual**.

> **Tips:** Vill du hoppa över guiden för enkla modeller eller alltid gå direkt in i arbetsytan? Ställ in **Visa Importguide vid import** (`Alltid`, `Vid behov` eller `Aldrig`) i [Appinställningar](../reference/app-settings.md).

---

## Relaterade ämnen

- [Steggenerering och uppdelning](./step-generation.md)
- [Klossbibliotek](../library-and-export/bricks-library.md)
- [Spara projekt och smart återimport](../library-and-export/saving-and-reimporting.md)

---

[← Föregående: Välkommen och rundtur i arbetsytan](./welcome-and-workspace.md) · [Användarmanual](../README.md) · [Nästa: Steggenerering och uppdelning →](./step-generation.md)
