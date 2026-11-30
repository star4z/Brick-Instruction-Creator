# Brick Instruction Works — Användarmanual

**Brick Instruction Works** omvandlar BrickLink Studio- (`.io`) och LDraw-modeller (`.ldr` / `.mpd`) till rena, byggbara och tryckklara byggmanualer direkt i webbläsaren. Varje kameravinkel, presentationsförskjutning, delruta och sidbrytning kopplas till ett stabilt semantiskt steg-ID i stället för ett sidnummer—så att redigering av ett tidigt steg eller återimport av en uppdaterad modell aldrig förskjuter efterföljande sidor.

> **Live-webbapp:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Språk:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · **Svenska** · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Framsidan i Brick Instruction Works arbetsyta](../../../images/guide/desktop/cover-page.png)

---

## Kom igång

Lär känna arbetsytan, importera en klossmodell, välj hur steg genereras och navigera smidigt genom din manual.

- [Välkommen och rundtur i arbetsytan](./getting-started/welcome-and-workspace.md) — Välkomstskärmen, dockad sidomeny, övre åtgärdsfält och nedre panel.
- [Importera modeller och Importguiden](./getting-started/importing-models.md) — Öppna `.io`-, `.ldr`-, `.mpd`- och `.biw`-filer, hantera saknade delar och granska projektstandarder.
- [Steggenerering och uppdelning](./getting-started/step-generation.md) — Dela in stora modeller i sektioner, behåll befintliga `STEP`-markeringar och ställ in minifigurbyggen.
- [Navigera bland sidor och steg](./getting-started/navigating-pages.md) — Bläddra, svep, zooma och hoppa snabbt via översikten Sidor och steg.

## Redigera din manual

Finjustera enskilda steg, kameror, delar och omslagssidor icke-destruktivt utan att rubba senare sidor.

- [Stegkamera och beskärning](./editing/camera-and-framing.md) — Direkt 3D-rotation genom att dra, `−90°` / `+90°` rotation, underifrånvy, beskärningslägen och att använda samma kamera på flera steg.
- [Sidbrytningar, sammanslagning och steganteckningar](./editing/page-breaks-and-layout.md) — Fäst sidbrytningar, slå ihop steg och lägg till anteckningar eller delrutor.
- [Delar, förskjutningar, pilar och gångjärn](./editing/parts-and-offsets.md) — Markera delar i 3D, flytta sprängvy-förskjutningar i `X/Y/Z`, växla placeringspilar, vinkla gångjärn och dela upp steg.
- [Framsida och sidan Bygge klart](./editing/cover-and-complete-pages.md) — Rama in huvudrenderingar och anpassa titlar, underrubriker och skaparlogotyper.

## Stil och sidlayout

Följ officiella manualkonventioner eller skapa din egen visuella stil, pappersstorlek och dellista (BOM).

- [Teman och visuella stilar](./styling-and-layout/themes-and-styles.md) — Inbyggda förval, Temaredigeraren, bakgrunder, typografi, renderingsstilar och `.biwtheme`-filer.
- [Sidinställningar och häfteslayout](./styling-and-layout/page-setup.md) — Pappersstorlekar, Smart autorutnät, stegavdelare, Ordlöst läge, häftessidnummer, inkluderade sidor och Stegintervallgrupper.
- [Inställningar för dellista (BOM)](./styling-and-layout/parts-list-bom.md) — Rutnäts- kontra tabellayout, automatisk rutstorlek, sortering, del-ID:n och färgprover.

## Bibliotek, projekt och export

Hantera ditt lokala LDraw-delbibliotek, spara portabla projekt och exportera tryckklara eller interaktiva manualer.

- [Klossbibliotek](./library-and-export/bricks-library.md) — Sök bland ~27 000+ delar, interaktiv 3D-delförhandsvisning, startpaket och import av lokala `.zip`- / `.dat`-filer.
- [Export och utskrift](./library-and-export/exporting-and-printing.md) — Strömmande PDF 1.4, offline interaktiv 3D HTML-visare, webbläsarutskrift och LDraw `.mpd` / Studio `.io`-export.
- [Spara projekt och smart återimport](./library-and-export/saving-and-reimporting.md) — Automatisk sparning i webbläsaren, portabla `.biw`-filer och återimport av uppdaterade modeller utan att förlora redigeringar.

## Inställningar och referens

Anpassa arbetsytans standardval, bemästra kortkommandon och pekgester samt lös modelldiagnostik.

- [Appinställningar](./reference/app-settings.md) — Standardval för nya manualer, Importguidens beteende, utseende, standardlogotyp, måttenheter och policy för saknade delar.
- [Kortkommandon](./reference/keyboard-shortcuts.md) — Anpassa kortkommandon och fullständig standardtabell för Windows/Linux och macOS.
- [Mobil och pekergonomi](./reference/mobile-and-touch.md) — Kompakt mobil-/surfplatteyta, snabb nypning för anpassning, svep för sidbyte och iOS Safari-tips.
- [Felsökning och modellproblem](./reference/troubleshooting.md) — Granska svävande eller saknade delar, varningar för utskriftsskala och uppdatering av manualens skärmbilder.
