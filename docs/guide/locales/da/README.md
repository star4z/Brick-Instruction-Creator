# Brick Instruction Works — Brugervejledning

**Brick Instruction Works** konverterer BrickLink Studio- (`.io`) og LDraw-klodsmodeller (`.ldr` / `.mpd`) til rene, bygbare, trykklare byggevejledninger direkte i din browser. Hver kameravinkel, præsentationsforskydning, detaljeboks og hvert sideskift bindes til et stabilt semantisk trin-ID frem for et sideindeks—så redigering af et tidligt trin eller genimport af en opdateret model aldrig ødelægger efterfølgende sider.

> **Live Web App:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Sprog:** [English](../../README.md) · **Dansk** · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Forside i det aktive Brick Instruction Works-arbejdsområde](../../../images/guide/desktop/cover-page.png)

---

## Kom godt i gang

Lær arbejdsområdet at kende, indlæs en klodsmodel, vælg hvordan trin genereres, og navigér let gennem din manual.

- [Velkomst og rundvisning i arbejdsområdet](./getting-started/welcome-and-workspace.md) — Velkomstskærmen, den fastgjorte sidemenu, øverste handlingslinje og nederste dock.
- [Import af modeller og importguiden](./getting-started/importing-models.md) — Åbning af `.io`-, `.ldr`-, `.mpd`- og `.biw`-filer, håndtering af manglende dele og gennemgang af projektstandarder.
- [Tringenerering og opdeling](./getting-started/step-generation.md) — Organisering af store modeller i sektioner, bevarelse af eksisterende `STEP`-markører og opsætning af minifigurbyggeri.
- [Navigation mellem sider og trin](./getting-started/navigating-pages.md) — Bladre mellem sider, swipe, zoome og hoppe gennem oversigten Sider og trin.

## Redigering af din manual

Finjustér enkelte trin, kameraer, dele og forside-/afslutningssider ikke-destruktivt uden at ødelægge efterfølgende sider.

- [Trinkamera og beskæring](./editing/camera-and-framing.md) — Live 3D-rotation med træk, `−90°` / `+90°`-drejning, undersidespejling, beskæringstilstande og anvendelse af et kamera på flere trin.
- [Sideskift, sammenlægning og trinnoter](./editing/page-breaks-and-layout.md) — Fastgørelse af sideskift, sammenlægning af trin og tilføjelse af trinnoter eller detaljebokse.
- [Dele, forskydninger, pile og hængsler](./editing/parts-and-offsets.md) — Valg af dele i 3D, finjustering af eksploderede `X/Y/Z`-forskydninger, skift af placeringspile, bevægelse af hængsler og opdeling af trin.
- [Forside og Byggeri fuldført-sider](./editing/cover-and-complete-pages.md) — Beskæring af hovedvisninger og tilpasning af titler, underoverskrifter og skaberlogoer.

## Stil og sidelayout

Følg officielle manualkonventioner eller design din egen visuelle identitet, papirformat og stykliste.

- [Temaer og visuelle stilarter](./styling-and-layout/themes-and-styles.md) — Indbyggede forudindstillinger, temaeditoren, baggrunde, typografi, gengivelsesstilarter og `.biwtheme`-filer.
- [Sideopsætning og hæftelayout](./styling-and-layout/page-setup.md) — Papirstørrelser, Smart autogitter, trinadskillere, ordløs tilstand, hæftesidetal, inkluderede sider og trinintervalgrupper.
- [Opsætning af stykliste (BOM)](./styling-and-layout/parts-list-bom.md) — Gitter- vs. tabellayouts, automatisk flisestørrelse, sortering, del-ID'er og farveprøver.

## Bibliotek, projekter og eksport

Administrér dit lokale LDraw-delbibliotek, gem bærbare projekter og eksportér trykklare eller interaktive manualer.

- [Klodsbibliotek](./library-and-export/bricks-library.md) — Søgning blandt ~27.000+ dele, interaktiv 3D-delforhåndsvisning, startpakker og import af lokale `.zip`- / `.dat`-filer.
- [Eksport og udskrivning](./library-and-export/exporting-and-printing.md) — Streamet PDF 1.4, offline interaktiv 3D HTML-fremviser, browserudskrivning og LDraw `.mpd`- / Studio `.io`-eksport.
- [Lagring af projekter og smart genimport](./library-and-export/saving-and-reimporting.md) — Automatisk lagring i browseren, bærbare `.biw`-filer og genimport af opdaterede modeller uden at miste redigeringer.

## Indstillinger og reference

Tilpas standarder for arbejdsområdet, mestr tastatur- og berøringsstyring og løs modeldiagnostik.

- [Appindstillinger](./reference/app-settings.md) — Standarder for nye manualer, politik for importguiden, udseende, standard skaberlogo, måleenheder og politik for manglende dele.
- [Tastaturgenveje](./reference/keyboard-shortcuts.md) — Tilpasning af genveje og fuld standardoversigt for Windows/Linux og macOS.
- [Mobil og berøringsergonomi](./reference/mobile-and-touch.md) — Kompakt telefon-/tablet-brugerflade, hurtig knib-til-tilpasning, swipe-sideskift og tips til iOS Safari.
- [Fejlfinding og modelproblemer](./reference/troubleshooting.md) — Inspektion af svævende eller manglende dele, advarsler om udskriftsskala og opdatering af manualskærmbilleder.
