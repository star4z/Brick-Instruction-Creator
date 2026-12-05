[Felhasználói kézikönyv](../README.md) › Első lépések

# Lépések generálása és felosztás

Szabályozd, hogyan bontja a **Brick Instruction Works** a modellt megépíthető fejezetekre, részegységekre és minifigura-útmutatókra.

---

## A Lépések generálása megnyitása

- **Importálás közben:** Kattints a **Felosztás** sorra az [Importálás varázslóban](./importing-models.md).
- **Importálás után:** Kattints a **Lépések generálása** elemre a bal oldali menüben a lépések bármikori újraszervezéséhez és újragenerálásához.

![Lépések generálása ablak 3D modell-előnézettel, Építés felosztása opciókkal és minifigura-vezérlőkkel](../../../../images/guide/desktop/step-generation.png)

---

## Interaktív 3D felosztási előnézet

Az ablak bal oldala élő 3D előnézetet mutat a modellről:

- **Húzással** forgathatsz, **görgetéssel / csípéssel** nagyíthatsz, és **mozgatással** megvizsgálhatod minden oldalát.
- Több szakaszból álló javaslat kiválasztásakor (nagy vagy hosszúkás modelleknél) a szakaszok finoman szétcsúsznak, így pontosan láthatod a fejezethatárokat.
- A 3D nézet jobb felső sarkában lévő **paletta gombbal** válthatsz a **szakaszszínek** (minden fejezet kiemelve) és a **kockaszínek** között.

---

## Építés felosztási lehetőségek

A Brick Instruction Works elemzi a modell fizikai illesztési gráfját (bütykök, ellenbütykök, oldalsó SNOT bütykök, rudak, kapcsok, Technic csapok/tengelyek és zsanérok), és felkínálja a legmegfelelőbb felosztási módokat:

- **Egybefüggő építés** — Tiszta, lebegő elemektől mentes lépéseket generál egyetlen összefüggő sorozatban, automatikusan kiemelve az ismétlődő részegységeket (`2×`, `4×`) és SNOT modulokat.
- **Meglévő fájllépések megtartása** *(akkor jelenik meg, ha az `.io`/`.ldr`/`.mpd` fájl `STEP` jelöléseket tartalmaz)* — Megőrzi a forrásfájlban mentett pontos lépéshatárokat újrafelosztás nélkül.
- **Automatikus felosztási javaslatok** *(nagy, magas vagy hosszúkás modelleknél)* — A geometriától függően az alábbiak is megjelenhetnek:
  - **Leválasztható részegységek** — Különválasztja a minimális kapcsolódási ponttal illeszkedő természetes moduláris szakaszokat.
  - **Moduláris emeletek** — Szintenként tisztán felosztja a többszintes épületeket.
  - **Első és hátsó fél** vagy **Alaprajzi negyedek** — Áttekinthető fejezetekre bontja a hosszú járműveket vagy széles elrendezéseket.
  - **Felosztás alaplap szerint** — Több alaplapra épülő modelleket alaplapról alaplapra szervez.

---

## Minifigura-lépések és elhelyezés

Ha a modell minifigurákat is tartalmaz, két külön vezérlő jelenik meg az Építés felosztása alatt:

### Minifigura-lépések

- **Robbantott** *(alapértelmezett)* — Hivatalos függőleges minifigura-kiemelés nyakbütyökhöz igazított nyilakkal.
- **Lépésről lépésre** — Egymást követő lépésekben építi meg az egyes minifigurákat.
- **Klasszikus** — Kompakt, egylépéses minifigura-összeállítás.

### Minifigurák elhelyezése

- **Az elején** — A minifigurák építését az útmutató elejére helyezi a modern hivatalos füzetekhez hasonlóan.
- **Zacskó / Szakasz** *(alapértelmezett)* — Minden minifigurát a hozzá tartozó építési szakaszhoz vagy alaplaphoz csoportosít.
- **Elhelyezés előtt** — Közvetlenül azelőtt szúrja be a minifigura építését, mielőtt az a jelenetbe kerül.

---

## Kapcsolódó témakörök

- [Modellek importálása és az Importálás varázsló](./importing-models.md)
- [Oldaltörések, összevonás és lépésjegyzetek](../editing/page-breaks-and-layout.md)
- [Hibaelhárítás és modellhibák](../reference/troubleshooting.md)

---

[← Előző: Modellek importálása és az Importálás varázsló](./importing-models.md) · [Felhasználói kézikönyv](../README.md) · [Következő: Navigáció az oldalak és lépések között →](./navigating-pages.md)
