[Gebruikershandleiding](../README.md) › Aan de slag

# Modellen importeren en de Importwizard

Importeer BrickLink Studio- (`.io`), LDraw- (`.ldr` / `.mpd`) of opgeslagen `.biw`-projectbestanden in **Brick Instruction Works** en controleer je projectstandaarden voordat stappen worden gegenereerd.

---

## Ondersteunde bestandsformaten

| Formaat | Beschrijving |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Volledige ondersteuning voor Studio-modellen, submodellen, ingesloten eigen onderdelen en bedrukkingen (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Enkelvoudige en meervoudige LDraw-bestanden, inclusief `!TEXMAP` / `!DATA`-bedrukkingen en bestaande `0 STEP`-markeringen. |
| **Brick Instruction Works-project (`.biw`)** | Draagbaar projectarchief met je model, stapuitzonderingen, camerahoeken, aangepaste thema's, lettertypen en gecachte onderdeelvormen. |

### Een bestand importeren

1. Klik in het welkomstscherm op **Modelbestand importeren** of sleep een bestand op het scherm.
2. Als er al een model open is, klik je op **Model of project importeren…** in het zijmenu (of druk op `Ctrl/⌘+O`).

> **Tip:** Een bijgewerkt `.io`- / `.ldr`- / `.mpd`-bestand importeren over een geopend project activeert [Slim opnieuw importeren](../library-and-export/saving-and-reimporting.md), waarbij camerahoeken, pagina-einden en bewerkingen op ongewijzigde stappen behouden blijven.

---

## Controle op ontbrekende onderdelen

Voordat stappen worden geanalyseerd, controleert Brick Instruction Works of elke gebruikte onderdeelvorm en bedrukking beschikbaar is in de lokale Stenenbibliotheek van je browser. Als er iets ontbreekt, verschijnt het venster **Ontbrekende onderdelen**:

![Venster Ontbrekende onderdelen met lijst van niet-beschikbare onderdelen vóór stapgeneratie](../../../../images/guide/desktop/missing-parts.png)

Vanuit dit venster kun je:

- **Ontbrekende onderdelen ophalen** — Download officiële en niet-officiële LDraw-vormen automatisch van online mirrors (lokaal opgeslagen in je browser voor toekomstige imports).
- **Overslaan en doorgaan** — Ga direct verder met nette tijdelijke vormen voor ontbrekende onderdelen (je kunt later altijd `.dat`-bestanden ophalen of importeren in de [Stenenbibliotheek](../library-and-export/bricks-library.md)).
- **Annuleren** — Breek de import af zonder een geopend project te wijzigen.

> **Opmerking:** Je kunt dit gedrag wijzigen naar **Automatisch ophalen** of **Nooit ophalen** in [App-instellingen](../reference/app-settings.md).

---

## De Importwizard

Bij nieuwe modelimports toont de **Importwizard** een overzicht van de projectstandaarden die op je nieuwe handleiding worden toegepast:

![Importwizard met standaarden voor Indeling, Thema, Tekst en labels, Renderstijl en Paginaformaat](../../../../images/guide/desktop/import-wizard.png)

Klik op een rij om deze aan te passen vóór stapgeneratie (elk instellingenscherm heeft linksboven een `←`-pijl om terug te keren naar de wizard):

1. **Indeling** — Opent [Stapgeneratie](./step-generation.md) om Bouwindeling en Minifiguur-opties te kiezen.
2. **Thema** — Opent [Themakiezer en -editor](../styling-and-layout/themes-and-styles.md) om een ingebouwd of aangepast thema te kiezen.
3. **Tekst en labels** — Opent [Pagina-instelling](../styling-and-layout/page-setup.md) om te schakelen tussen **Woordloos** (standaard officiële pictogrammodus) en **Met tekstlabels**.
4. **Renderstijl** — Opent [Stijl en thema's](../styling-and-layout/themes-and-styles.md) om belichting (`Vlak`, `Standaard`, `Studio`), omtreklijnen, vervaging van eerdere onderdelen en plaatsingspijlen in te stellen.
5. **Paginaformaat** — Opent [Pagina-instelling](../styling-and-layout/page-setup.md) om `Schermvullend` of een fysiek afdrukformaat (`Letter`, `A4`, aangepast) en afdrukstand te kiezen.

Klik op **Handleiding genereren** zodra alles naar wens is.

> **Tip:** Wil je de wizard overslaan voor eenvoudige modellen of altijd direct naar de werkruimte gaan? Stel **Importwizard tonen bij import** (`Altijd`, `Indien nodig` of `Nooit`) in bij [App-instellingen](../reference/app-settings.md).

---

## Gerelateerde onderwerpen

- [Stapgeneratie en indeling](./step-generation.md)
- [Stenenbibliotheek](../library-and-export/bricks-library.md)
- [Projecten opslaan en slim opnieuw importeren](../library-and-export/saving-and-reimporting.md)

---

[← Vorige: Welkom en rondleiding door de werkruimte](./welcome-and-workspace.md) · [Gebruikershandleiding](../README.md) · [Volgende: Stapgeneratie en indeling →](./step-generation.md)
