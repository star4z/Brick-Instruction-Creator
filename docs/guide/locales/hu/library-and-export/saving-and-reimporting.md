[Felhasználói kézikönyv](../README.md) › Könyvtár, projektek és exportálás

# Projektek mentése és okos újraimportálás

Tartsd biztonságban a munkádat automatikusan a böngésződben, archiválj hordozható `.biw` projektfájlokat, és importálj újra frissített modelleket az útmutató elrendezésének elvesztése nélkül.

---

## Automatikus böngészős mentés

Munka közben a Brick Instruction Works automatikusan menti az aktív útmutatót a böngésző helyi **IndexedDB** tárhelyére. Ha frissíted az oldalt, vagy bezárod és újranyitod a lapot, az útmutató pontosan ott folytatódik, ahol abbahagytad.

> **Tipp:** A böngészős automatikus mentés kényelmes aktív munkamenetekhez, de hosszú távú biztonsági mentéshez vagy eszközök közötti megosztáshoz mindig exportálj `.biw` projektfájlt.

---

## `.biw` projektek exportálása és megnyitása

1. Kattints a **Projekt exportálása (.biw)** elemre a bal oldali menüben (vagy nyomd meg a `Ctrl/⌘+S` kombinációt).
2. Egy mentett projekt újranyitásához kattints a **Projekt importálása** gombra az üdvözlőképernyőn, válaszd a **Modell vagy projekt importálása…** opciót az oldalsó menüben (`Ctrl/⌘+O`), vagy húzd a `.biw` fájlt az ablakba.

### Mit tárol egy `.biw` fájl?

A `.biw` fájl egy önálló, hordozható archívum, amely tartalmazza:

- A forrásmodellt és a generált lépéshierarchiát.
- Minden szemantikus lépésenkénti felülírást (egyéni kameraszögek, nagyítás/kivágás, robbantott `X/Y/Z` elemeltolások, kényszerített/elrejtett elhelyezési nyilak, zsanérállások, rögzített oldaltörések és lépésjegyzetek).
- Az Oldalbeállítást, a Lépéstartomány-csoportokat, a Címlap/Hátlap metaadatait, az alkotói logókat és az aktív egyéni témát (beleértve a feltöltött egyéni betűtípusokat).
- A modell által használt beágyazott `.dat` elemformákat és nyomtatott mintákat, így a projekt egy másik gépen is gond nélkül megnyílik — akár offline is.

---

## Okos újraimportálás (Diffing)

Felfedeztél egy apró szerkezeti hibát a MOC-odban, miután egy órát töltöttél a kameraszögek és oldaltörések finomításával? Nem kell elölről kezdened:

1. Módosítsd és mentsd el az `.io`, `.ldr` vagy `.mpd` fájlt a BrickLink Studióban vagy az LDraw szerkesztődben.
2. Nyitott útmutató mellett a Brick Instruction Works alkalmazásban kattints a **Modell vagy projekt importálása…** (`Ctrl/⌘+O`) gombra, és válaszd ki a frissített fájlt.
3. A Brick Instruction Works szemantikusan párosítja a változatlan lépéseket az elemösszetételük alapján, és minden egyező lépésen megőrzi a kameraszögeket, oldaltöréseket, eltolásokat és témabeállításokat.

---

## Kapcsolódó témakörök

- [Modellek importálása és az Importálás varázsló](../getting-started/importing-models.md)
- [Exportálás és nyomtatás](./exporting-and-printing.md)
- [Lépéskamera és kivágás](../editing/camera-and-framing.md)

---

[← Előző: Exportálás és nyomtatás](./exporting-and-printing.md) · [Felhasználói kézikönyv](../README.md) · [Következő: Alkalmazásbeállítások →](../reference/app-settings.md)
