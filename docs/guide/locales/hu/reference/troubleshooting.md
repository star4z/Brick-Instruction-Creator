[Felhasználói kézikönyv](../README.md) › Beállítások és referencia

# Hibaelhárítás és modellhibák

Vizsgáld meg a lebegő elemeket, a hiányzó LDraw formákat és a fizikai nyomtatási lépték figyelmeztetéseit — és tudd meg, hogyan frissítheted a kézikönyv képernyőképeit.

---

## Modellhibák vizsgálója

Amikor a Brick Instruction Works diagnosztikai figyelmeztetést észlel — például valóban lebegő (nem csatlakozó) elemeket, hiányzó elemformákat, illesztési tűréshatár-figyelmeztetéseket vagy a választott fizikai papírmérethez túl kicsi lépéseket — jelvény jelenik meg a bal oldali menü **Modellhibák** gombján (és az összecsukott menüikonon).

Nyisd meg a **Modellhibák** ablakot, ahol:

- Kategorizált listát láthatsz minden észlelt hibáról.
- Közvetlenül az érintett lépésre vagy elemre ugorhatsz.
- Megnyithatod a [Kockakönyvtárat](../library-and-export/bricks-library.md) vagy az [Oldalbeállítást](../styling-and-layout/page-setup.md) a figyelmeztetés megoldásához.

---

## Gyakori hibák és megoldások

### Az elemek dobozszerűek vagy hiányoznak

Ha egy modell ritka, nem hivatalos vagy újonnan megjelent elemekre hivatkozik, amelyek még nincsenek a böngésződ gyorsítótárában:

![Hiányzó elemek ablak a nem elérhető elemek listájával lépésgenerálás előtt](../../../../images/guide/desktop/missing-parts.png)

1. Kattints a **Hiányzó elemek letöltése online** gombra az importáláskori kérdésnél, **vagy**
2. Nyisd meg a **Kockakönyvtár → Letöltés és importálás** fület az aktív modell hiányzó elemeinek letöltéséhez, kezdőcsomagok letöltéséhez vagy helyi LDraw `complete.zip` / `.dat` fájl importálásához.

### Lebegő elemek figyelmeztetései

A Brick Instruction Works hibrid fizikai illesztési gráfot épít (bütykök, ellenbütykök, oldalsó SNOT bütykök, rudak/kapcsok, Technic csapok/tengelyek és zsanérok). Ha egy elem lebegőként van megjelölve:

- Ellenőrizd a BrickLink Studióban vagy az LDraw szerkesztődben, hogy az elem pontosan illeszkedik-e (nincs-e egy bütyök töredékével elcsúszva), majd importáld újra az [Okos újraimportálással](../library-and-export/saving-and-reimporting.md).
- A szándékosan különálló kiegészítőket vagy figurákat a Brick Instruction Works automatikusan saját rendezett építési lépésekbe választja szét.

### A lépések túl kicsik a nyomtatáshoz

Amikor `Képernyőhöz` módról fizikai papírméretre (`Letter`, `A4` stb.) váltasz, az Oldalbeállítás ellenőrzi, hogy minden lépés eléri-e a kényelmes nyomtatási bütyökléptéket (`>= 0,5 cm` bütykönként). Ha figyelmeztetés jelenik meg:

- Csökkentsd a rácssűrűséget (például `1` vagy `2` lépésre oldalanként) globálisan az [Oldalbeállításban](../styling-and-layout/page-setup.md) vagy helyileg egy **Lépéstartomány-csoporttal**, **vagy**
- Válts nagyobb papírformátumra (például `Tabloid` vagy `A3`).

---

## Kézikönyv képernyőképeinek újragenerálása (közreműködőknek)

A `docs/images/manual/` mappában található minden képernyőkép determinisztikusan készül az élő éles buildből Playwright segítségével. Buildelés (`npm run build`) után mind a 23 képernyőképet frissítheted az alábbi paranccsal:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Kapcsolódó témakörök

- [Kockakönyvtár](../library-and-export/bricks-library.md)
- [Oldalbeállítás és füzetelrendezés](../styling-and-layout/page-setup.md)
- [Projektek mentése és okos újraimportálás](../library-and-export/saving-and-reimporting.md)

---

[← Előző: Mobil és érintéses használat](./mobile-and-touch.md) · [Felhasználói kézikönyv](../README.md)
