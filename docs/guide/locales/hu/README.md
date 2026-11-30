# Brick Instruction Works — Felhasználói kézikönyv

A **Brick Instruction Works** közvetlenül a böngésződben alakítja át a BrickLink Studio (`.io`) és LDraw (`.ldr` / `.mpd`) modelleket tiszta, megépíthető, nyomtatásra kész építési útmutatókká. Minden kameraszög, megjelenítési eltolás, kiemelés és oldaltörés stabil, szemantikus lépésazonosítóhoz kötődik oldalszám helyett — így egy korai lépés szerkesztése vagy egy frissített modell újraimportálása sosem keveri össze a későbbi oldalakat.

> **Élő webalkalmazás:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Nyelvek:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · **Magyar** · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Címlap az élő Brick Instruction Works munkaterületen](../../../images/guide/desktop/cover-page.png)

---

## Első lépések

Ismerd meg a munkaterületet, tölts be egy modellt, válaszd ki a lépések generálási módját, és mozogj gördülékenyen az útmutatóban.

- [Üdvözlőképernyő és munkaterület bemutatása](./getting-started/welcome-and-workspace.md) — Üdvözlőképernyő, dokkolt oldalsó menü, felső műveletsáv és alsó vezérlősáv.
- [Modellek importálása és az Importálás varázsló](./getting-started/importing-models.md) — `.io`, `.ldr`, `.mpd` és `.biw` fájlok megnyitása, hiányzó elemek kezelése és projekt-alapértékek áttekintése.
- [Lépések generálása és felosztás](./getting-started/step-generation.md) — Nagy modellek szakaszokra bontása, meglévő `STEP` jelölések megőrzése és minifigura-építés beállítása.
- [Navigáció az oldalak és lépések között](./getting-started/navigating-pages.md) — Lapozás, húzás, nagyítás és ugrás az Oldalak és lépések áttekintővel.

## Az útmutató szerkesztése

Finomítsd az egyes lépéseket, kamerákat, elemeket és kiemelt oldalakat roncsolásmentesen, a későbbi oldalak elrontása nélkül.

- [Lépéskamera és kivágás](./editing/camera-and-framing.md) — Élő 3D forgatás húzással, `−90°` / `+90°` elforgatás, alulnézet, kivágási módok és kamera alkalmazása több lépésre.
- [Oldaltörések, összevonás és lépésjegyzetek](./editing/page-breaks-and-layout.md) — Oldaltörések rögzítése, lépések összevonása és megjegyzések vagy kiemelések hozzáadása.
- [Elemek, eltolások, nyilak és zsanérok](./editing/parts-and-offsets.md) — Elemek kijelölése 3D-ben, robbantott `X/Y/Z` eltolások, elhelyezési nyilak kapcsolása, zsanérok döntése és lépések szétválasztása.
- [Címlap és Építés kész oldal](./editing/cover-and-complete-pages.md) — Főmodell nézetének beállítása, valamint címek, alcímek és alkotói logók testreszabása.

## Stílus és oldalelrendezés

Igazodj a hivatalos útmutatók szabályaihoz, vagy tervezd meg saját vizuális arculatodat, papírméretedet és alkatrészlistádat (BOM).

- [Témák és vizuális stílusok](./styling-and-layout/themes-and-styles.md) — Beépített előbeállítások, Témaszerkesztő, hátterek, tipográfia, renderelési stílusok és `.biwtheme` fájlok.
- [Oldalbeállítás és füzetelrendezés](./styling-and-layout/page-setup.md) — Papírméretek, Okos automatikus rács, lépéselválasztók, Szöveg nélküli mód, füzetoldalszámok, tartalmazott oldalak és Lépéstartomány-csoportok.
- [Alkatrészlista (BOM) beállítása](./styling-and-layout/parts-list-bom.md) — Rács és Táblázat elrendezés, automatikus csempeméretezés, rendezés, elem-azonosítók és színminták.

## Könyvtár, projektek és exportálás

Kezeld a helyi LDraw elemkönyvtáradat, ments hordozható projekteket, és exportálj nyomtatásra kész vagy interaktív útmutatókat.

- [Kockakönyvtár](./library-and-export/bricks-library.md) — Keresés ~27 000+ elem között, interaktív 3D elem-előnézet, kezdőcsomagok és helyi `.zip` / `.dat` fájlok importálása.
- [Exportálás és nyomtatás](./library-and-export/exporting-and-printing.md) — Streamelt PDF 1.4, offline interaktív 3D HTML megjelenítő, böngészős nyomtatás és LDraw `.mpd` / Studio `.io` exportálás.
- [Projektek mentése és okos újraimportálás](./library-and-export/saving-and-reimporting.md) — Böngészős automatikus mentés, hordozható `.biw` fájlok és módosított modellek újraimportálása a szerkesztések elvesztése nélkül.

## Beállítások és referencia

Szabd testre a munkaterület alapértékeit, sajátítsd el a billentyűparancsokat és érintőgesztusokat, és oldd meg a modelldiagnosztikai hibákat.

- [Alkalmazásbeállítások](./reference/app-settings.md) — Új útmutatók alapértékei, Importálás varázsló szabályai, megjelenés, alapértelmezett alkotói logó, mértékegységek és hiányzó elemek kezelése.
- [Billentyűparancsok](./reference/keyboard-shortcuts.md) — Parancsok testreszabása és teljes Windows/Linux, valamint macOS alapértelmezett billentyűkiosztás.
- [Mobil és érintéses használat](./reference/mobile-and-touch.md) — Kompakt telefon/tablet felület, gyors csípéses illesztés, lapozás húzással és iOS Safari tippek.
- [Hibaelhárítás és modellhibák](./reference/troubleshooting.md) — Lebegő vagy hiányzó elemek vizsgálata, nyomtatási lépték figyelmeztetések és kézikönyv-képernyőképek frissítése.
