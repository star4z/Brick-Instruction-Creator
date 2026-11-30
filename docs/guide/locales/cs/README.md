# Brick Instruction Works — Uživatelská příručka

**Brick Instruction Works** převádí modely z kostek BrickLink Studio (`.io`) a LDraw (`.ldr` / `.mpd`) na přehledné, sestavitelné a k tisku připravené návody přímo ve vašem prohlížeči. Každý úhel kamery, prezentační odsazení, výřez i zalomení stránky je vázáno na stabilní sémantické ID kroku, nikoli na číslo stránky — úprava dřívějšího kroku nebo opětovný import aktualizovaného modelu tak nikdy nerozhází následující stránky.

> **Webová aplikace:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Jazyky:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · **Čeština** · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Přední obálka v živém pracovním prostoru Brick Instruction Works](../../../images/guide/desktop/cover-page.png)

---

## Začínáme

Seznamte se s pracovním prostorem, importujte model z kostek, zvolte způsob generování kroků a plynule se pohybujte v návodu.

- [Uvítací obrazovka a prohlídka pracovního prostoru](./getting-started/welcome-and-workspace.md) — Uvítací obrazovka, ukotvená boční nabídka, horní lišta akcí a spodní dok.
- [Import modelů a průvodce importem](./getting-started/importing-models.md) — Otevírání souborů `.io`, `.ldr`, `.mpd` a `.biw`, řešení chybějících dílků a kontrola výchozích nastavení projektu.
- [Generování a dělení kroků](./getting-started/step-generation.md) — Rozdělení velkých modelů do sekcí, zachování existujících značek `STEP` a nastavení stavby minifigurek.
- [Navigace mezi stránkami a kroky](./getting-started/navigating-pages.md) — Otáčení stránek, gesta přejetí, přiblížení a skákání přes přehled Stránky a kroky.

## Úpravy návodu

Laděte jednotlivé kroky, kamery, dílky a hlavní stránky nedestruktivně, aniž byste narušili pozdější stránky.

- [Kamera kroku a záběr](./editing/camera-and-framing.md) — Živé otáčení ve 3D tažením, otočení o `−90°` / `+90°`, převrácení spodní strany, režimy záběru a použití kamery na více kroků.
- [Zalomení stránek, slučování a poznámky kroků](./editing/page-breaks-and-layout.md) — Připínání zalomení stránek, slučování kroků a přidávání poznámek nebo výřezů.
- [Dílky, odsazení, šipky a panty](./editing/parts-and-offsets.md) — Výběr dílků ve 3D, úprava rozložených odsazení `X/Y/Z`, přepínání šipek umístění, natáčení pantů a rozdělování kroků.
- [Přední obálka a stránka Stavba dokončena](./editing/cover-and-complete-pages.md) — Kompozice hlavních obrázků a úprava názvů, podtitulů a log autora.

## Styl a rozvržení stránky

Přibližte se oficiálním konvencím návodů nebo si navrhněte vlastní vizuální identitu, formát papíru a seznam dílků.

- [Motivy a vizuální styly](./styling-and-layout/themes-and-styles.md) — Vestavěné předvolby, editor motivů, pozadí, typografie, styly vykreslování a soubory `.biwtheme`.
- [Nastavení stránky a rozvržení brožury](./styling-and-layout/page-setup.md) — Formáty papíru, Chytrá automatická mřížka, oddělovače kroků, režim beze slov, číslování brožury, zahrnuté stránky a skupiny rozsahů kroků.
- [Nastavení seznamu dílků (BOM)](./styling-and-layout/parts-list-bom.md) — Rozvržení mřížky a tabulky, automatická velikost dlaždic, řazení, ID dílků a vzorky barev.

## Knihovna, projekty a export

Spravujte místní knihovnu dílků LDraw, ukládejte přenosné projekty a exportujte návody připravené k tisku nebo interaktivní prohlížení.

- [Knihovna kostek](./library-and-export/bricks-library.md) — Vyhledávání mezi ~27 000+ dílky, interaktivní 3D náhled dílku, startovací balíčky a import místních souborů `.zip` / `.dat`.
- [Export a tisk](./library-and-export/exporting-and-printing.md) — Streamované PDF 1.4, offline interaktivní 3D HTML prohlížeč, tisk z prohlížeče a export LDraw `.mpd` / Studio `.io`.
- [Ukládání projektů a chytrý opětovný import](./library-and-export/saving-and-reimporting.md) — Automatické ukládání v prohlížeči, přenosné soubory `.biw` a opětovný import upravených modelů bez ztráty změn.

## Nastavení a přehledy

Přizpůsobte výchozí hodnoty pracovního prostoru, ovládněte klávesové zkratky i dotyková gesta a řešte diagnostiku modelů.

- [Nastavení aplikace](./reference/app-settings.md) — Výchozí hodnoty nových návodů, chování průvodce importem, vzhled, výchozí logo autora, měrné jednotky a pravidla pro chybějící dílky.
- [Klávesové zkratky](./reference/keyboard-shortcuts.md) — Přizpůsobení zkratek a kompletní výchozí mapa kláves pro Windows/Linux a macOS.
- [Ergonomie pro mobily a dotyk](./reference/mobile-and-touch.md) — Kompaktní rozhraní pro telefony a tablety, rychlé sevření pro přizpůsobení, otáčení stránek přejetím a tipy pro iOS Safari.
- [Řešení potíží a problémy modelu](./reference/troubleshooting.md) — Kontrola vznášejících se nebo chybějících dílků, upozornění na měřítko tisku a obnovení snímků příručky.
