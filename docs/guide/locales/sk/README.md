# Brick Instruction Works — Používateľská príručka

**Brick Instruction Works** prevádza modely z BrickLink Studio (`.io`) a LDraw (`.ldr` / `.mpd`) na čisté, zostaviteľné a na tlač pripravené návody priamo vo vašom prehliadači. Každý uhol kamery, odsadenie dielika, výrez a zalomenie stránky je viazané na stabilné sémantické ID kroku namiesto čísla stránky — úprava skoršieho kroku alebo opätovný import aktualizovaného modelu tak nikdy nerozhádže nasledujúce stránky.

> **Živá webová aplikácia:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Jazyky:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · **Slovenčina** · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Predná obálka v živom pracovnom priestore Brick Instruction Works](../../../images/guide/desktop/cover-page.png)

---

## Začíname

Zoznámte sa s pracovným priestorom, importujte model, zvoľte spôsob generovania krokov a plynulo sa pohybujte vo svojom návode.

- [Uvítanie a prehliadka pracovného priestoru](./getting-started/welcome-and-workspace.md) — Uvítacia obrazovka, ukotvené bočné menu, horná lišta akcií a spodná lišta.
- [Import modelov a Sprievodca importom](./getting-started/importing-models.md) — Otváranie súborov `.io`, `.ldr`, `.mpd` a `.biw`, riešenie chýbajúcich dielikov a kontrola predvolených nastavení projektu.
- [Generovanie krokov a delenie modelu](./getting-started/step-generation.md) — Organizácia veľkých modelov do sekcií, zachovanie existujúcich značiek `STEP` a nastavenie stavby minifigúrok.
- [Navigácia po stránkach a krokoch](./getting-started/navigating-pages.md) — Listovanie stránkami, potiahnutie prstom, priblíženie a preskakovanie cez Prehľad stránok a krokov.

## Úprava návodu

Dolaďte jednotlivé kroky, kamery, dieliky a úvodné stránky nedeštruktívne bez narušenia nasledujúcich stránok.

- [Kamera kroku a orez](./editing/camera-and-framing.md) — Živé 3D otáčanie ťahaním, rotácia `−90°` / `+90°`, pohľad zospodu, režimy orezu a použitie kamery na viacero krokov.
- [Zalomenia stránok, zlučovanie a poznámky ku krokom](./editing/page-breaks-and-layout.md) — Pripnutie zalomení stránok, zlučovanie krokov a pridávanie poznámok alebo výrezov.
- [Dieliky, odsadenia, šípky a pánty](./editing/parts-and-offsets.md) — Výber dielikov v 3D, posúvanie rozložených odsadení `X/Y/Z`, prepínanie šípok umiestnenia, naklápanie pántov a delenie krokov.
- [Predná obálka a stránka Stavba dokončená](./editing/cover-and-complete-pages.md) — Nastavenie pohľadu hlavného modelu a úprava názvov, podtitulov a loga autora.

## Štýl a rozloženie stránky

Prispôsobte návod oficiálnym konvenciám alebo si vytvorte vlastný vizuálny štýl, formát papiera a zoznam dielikov (BOM).

- [Motívy a vizuálne štýly](./styling-and-layout/themes-and-styles.md) — Vstavané predvoľby, Editor motívu, pozadia, typografia, štýly vykresľovania a súbory `.biwtheme`.
- [Nastavenie stránky a rozloženie brožúry](./styling-and-layout/page-setup.md) — Veľkosti papiera, Inteligentná auto mriežka, oddeľovače krokov, režim Bez textu, číslovanie strán brožúry, zahrnuté stránky a Skupiny rozsahov krokov.
- [Nastavenie zoznamu dielikov (BOM)](./styling-and-layout/parts-list-bom.md) — Rozloženie Mriežka vs. Tabuľka, automatická veľkosť dlaždíc, triedenie, ID dielikov a vzorky farieb.

## Knižnica, projekty a export

Spravujte svoju lokálnu knižnicu dielikov LDraw, ukladajte prenosné projekty a exportujte návody pripravené na tlač alebo interaktívne prezeranie.

- [Knižnica kociek](./library-and-export/bricks-library.md) — Vyhľadávanie v ~27 000+ dielikoch, interaktívny 3D náhľad dielika, štartovacie balíčky a import lokálnych súborov `.zip` / `.dat`.
- [Export a tlač](./library-and-export/exporting-and-printing.md) — Streamovaný export PDF 1.4, offline interaktívny 3D HTML prehliadač, tlač v prehliadači a export LDraw `.mpd` / Studio `.io`.
- [Ukladanie projektov a inteligentný re-import](./library-and-export/saving-and-reimporting.md) — Automatické ukladanie v prehliadači, prenosné súbory `.biw` a opätovný import upravených modelov bez straty úprav.

## Nastavenia a referencia

Prispôsobte predvolené nastavenia pracovného priestoru, ovládnite klávesové skratky a dotykové gestá a vyriešte diagnostiku modelu.

- [Nastavenia aplikácie](./reference/app-settings.md) — Predvolené nastavenia nových návodov, správanie Sprievodcu importom, vzhľad, predvolené logo autora, jednotky merania a politika chýbajúcich dielikov.
- [Klávesové skratky](./reference/keyboard-shortcuts.md) — Prispôsobenie skratiek a kompletný prehľad predvolených skratiek pre Windows/Linux a macOS.
- [Mobilné a dotykové ovládanie](./reference/mobile-and-touch.md) — Kompaktné rozhranie pre telefóny/tablety, rýchle priblíženie na obrazovku, listovanie potiahnutím a tipy pre iOS Safari.
- [Riešenie problémov a problémy modelu](./reference/troubleshooting.md) — Kontrola plávajúcich alebo chýbajúcich dielikov, upozornenia mierky tlače a obnova snímok obrazovky príručky.
