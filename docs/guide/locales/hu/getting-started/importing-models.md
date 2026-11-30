[Felhasználói kézikönyv](../README.md) › Első lépések

# Modellek importálása és az Importálás varázsló

Tölts be BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) vagy mentett `.biw` projektfájlokat a **Brick Instruction Works** alkalmazásba, és ellenőrizd a projekt-alapértékeket a lépések generálása előtt.

---

## Támogatott fájlformátumok

| Formátum | Leírás |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Teljes támogatás Studio modellekhez, almodellekhez, beágyazott egyedi elemekhez és nyomtatott mintákhoz (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Egy- és többrészes LDraw fájlok, beleértve a `!TEXMAP` / `!DATA` mintákat és a meglévő `0 STEP` jelöléseket. |
| **Brick Instruction Works projekt (`.biw`)** | Hordozható projektarchívum, amely tartalmazza a modellt, a lépésfelülírásokat, a kameraszögeket, az egyéni témákat, a betűtípusokat és a gyorsítótárazott elemgeometriát. |

### Fájl importálása

1. Az üdvözlőképernyőn kattints a **Modellfájl importálása** gombra, vagy húzz egy fájlt a felületre.
2. Ha már meg van nyitva egy modell, kattints a **Modell vagy projekt importálása…** elemre az oldalsó menüben (vagy nyomd meg a `Ctrl/⌘+O` kombinációt).

> **Tipp:** Egy módosított `.io`/`.ldr`/`.mpd` fájl importálása egy megnyitott projektre elindítja az [okos újraimportálást](../library-and-export/saving-and-reimporting.md), amely megőrzi a kameraszögeket, oldaltöréseket és felülírásokat a változatlan lépéseken.

---

## Hiányzó elemek ellenőrzése

A lépések elemzése előtt a Brick Instruction Works ellenőrzi, hogy minden hivatkozott elemforma és nyomtatott minta elérhető-e a böngésző helyi Kockakönyvtárában. Ha bármi hiányzik, megjelenik a **Hiányzó elemek** ablak:

![Hiányzó elemek ablak a nem elérhető elemek listájával lépésgenerálás előtt](../../../../images/guide/desktop/missing-parts.png)

Ebből az ablakból választhatod:

- **Hiányzó elemek letöltése** — Hivatalos és nem hivatalos LDraw formák automatikus letöltése online tükrökről (helyben tárolva a böngészőben a jövőbeni importálásokhoz).
- **Kihagyás és folytatás** — Azonnali folytatás tiszta helyettesítő geometriával a hiányzó elemekhez (később bármikor letölthetsz vagy importálhatsz `.dat` fájlokat a [Kockakönyvtárban](../library-and-export/bricks-library.md)).
- **Mégse** — Importálás megszakítása a megnyitott projekt módosítása nélkül.

> **Megjegyzés:** Ez a rákérdezés átállítható **Automatikus letöltés** vagy **Soha ne töltsön le** módra az [Alkalmazásbeállításokban](../reference/app-settings.md).

---

## Az Importálás varázsló

Új modell importálásakor az **Importálás varázsló** csak olvasható összefoglalót mutat az új útmutatóra alkalmazandó projektszintű alapértékekről:

![Importálás varázsló a Felosztás, Téma, Szöveg és feliratok, Renderelési stílus és Oldalformátum alapértékeivel](../../../../images/guide/desktop/import-wizard.png)

Kattints bármelyik sorra a lépések generálása előtti testreszabáshoz (minden beállítási oldal bal felső sarkában egy `←` vissza nyíl vezet vissza a varázslóba):

1. **Felosztás** — Megnyitja a [Lépések generálása](./step-generation.md) ablakot az építés felosztásának és a minifigura-beállításoknak a kiválasztásához.
2. **Téma** — Megnyitja a [Témaválasztó és -szerkesztő](../styling-and-layout/themes-and-styles.md) panelt vizuális előbeállítás vagy egyéni téma kiválasztásához.
3. **Szöveg és feliratok** — Megnyitja az [Oldalbeállítást](../styling-and-layout/page-setup.md) a **Szöveg nélkül** (alapértelmezett, csak ikonokat használó mód) és a **Szöveges feliratokkal** közötti váltáshoz.
4. **Renderelési stílus** — Megnyitja a [Stílus és témák](../styling-and-layout/themes-and-styles.md) ablakot a megvilágítás (`Lapos`, `Normál`, `Stúdió`), az elemkörvonalak, a korábbi elemek halványítása és az elhelyezési nyilak beállításához.
5. **Oldalformátum** — Megnyitja az [Oldalbeállítást](../styling-and-layout/page-setup.md) a `Képernyőhöz` vagy fizikai nyomtatási méret (`Letter`, `A4`, egyéni) és tájolás kiválasztásához.

Ha minden megfelelő, kattints az **Útmutató generálása** gombra.

> **Tipp:** Szeretnéd kihagyni a varázslót egyszerű modelleknél, vagy mindig egyből a munkaterületre ugrani? Állítsd be az **Importálás varázsló megjelenítése importáláskor** opciót (`Mindig`, `Szükség esetén` vagy `Soha`) az [Alkalmazásbeállításokban](../reference/app-settings.md).

---

## Kapcsolódó témakörök

- [Lépések generálása és felosztás](./step-generation.md)
- [Kockakönyvtár](../library-and-export/bricks-library.md)
- [Projektek mentése és okos újraimportálás](../library-and-export/saving-and-reimporting.md)

---

[← Előző: Üdvözlőképernyő és munkaterület bemutatása](./welcome-and-workspace.md) · [Felhasználói kézikönyv](../README.md) · [Következő: Lépések generálása és felosztás →](./step-generation.md)
