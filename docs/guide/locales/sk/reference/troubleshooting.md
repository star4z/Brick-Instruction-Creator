[Používateľská príručka](../README.md) › Nastavenia a referencia

# Riešenie problémov a problémy modelu

Diagnostikujte plávajúce dieliky, chýbajúce tvary LDraw a upozornenia na mierku tlače — a zistite, ako znova vygenerovať snímky obrazovky pre túto príručku.

---

## Inšpektor problémov modelu

Kedykoľvek Brick Instruction Works zistí diagnostické upozornenie — napríklad skutočne plávajúce (nepripojené) dieliky, chýbajúce tvary dielikov, upozornenia na toleranciu spojov alebo kroky príliš malé pre zvolený fyzický formát papiera — zobrazí sa odznak na tlačidle **Problémy modelu** v ľavom bočnom menu (a na ikone zbaleného menu).

Otvorte **Problémy modelu** a môžete:

- Zobraziť kategorizovaný zoznam každého zisteného problému.
- Preskočiť priamo na dotknutý krok alebo dielik.
- Otvoriť [Knižnicu kociek](../library-and-export/bricks-library.md) alebo [Nastavenie stránky](../styling-and-layout/page-setup.md) na vyriešenie upozornenia.

---

## Časté problémy a riešenia

### Dieliky vyzerajú hranato alebo chýbajú

Ak model odkazuje na zriedkavé, neoficiálne alebo novovydané dieliky, ktoré ešte nie sú uložené vo vašom prehliadači:

![Dialóg Chýbajúce dieliky so zoznamom nedostupných dielikov pred generovaním krokov](../../../../images/guide/desktop/missing-parts.png)

1. Kliknite na **Stiahnuť chýbajúce dieliky online** pri výzve počas importu, **alebo**
2. Otvorte **Knižnica kociek → Stiahnuť a importovať** na stiahnutie chýbajúcich dielikov pre aktívny model, stiahnutie štartovacích balíčkov alebo import lokálneho súboru LDraw `complete.zip` / `.dat`.

### Upozornenia na plávajúce dieliky

Brick Instruction Works zostavuje hybridný fyzický graf spojení (výstupky, spodné trubičky, bočné SNOT výstupky, tyče/spony, Technic kolíky/osi a pánty). Ak je dielik označený ako plávajúci:

- Skontrolujte v BrickLink Studio alebo v editore LDraw, či je dielik čisto pricvaknutý (nie posunutý o zlomok výstupku) a znova ho importujte cez [Inteligentný re-import](../library-and-export/saving-and-reimporting.md).
- Úmyselne oddelené doplnky alebo figúrky Brick Instruction Works automaticky rozdelí do vlastných usporiadaných krokov stavby.

### Kroky sú príliš malé pre tlač

Keď prepnete z režimu `Na obrazovku` na fyzický formát papiera (`Letter`, `A4` atď.), Nastavenie stránky skontroluje, či každý krok spĺňa pohodlnú tlačovú mierku výstupkov (`>= 0,5 cm` na výstupok). Ak sa zobrazí upozornenie:

- Znížte hustotu mriežky (napríklad na `1` alebo `2` kroky na stranu) globálne v [Nastavení stránky](../styling-and-layout/page-setup.md) alebo lokálne cez **Skupinu rozsahu krokov**, **alebo**
- Prepnite na väčší formát papiera (napríklad `Tabloid` alebo `A3`).

---

## Obnovenie snímok obrazovky príručky (pre prispievateľov)

Každá snímka obrazovky v `docs/images/manual/` sa zachytáva deterministicky zo živého produkčného buildu pomocou Playwright. Po zostavení (`npm run build`) obnovte všetkých 23 snímok obrazovky príkazom:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Súvisiace témy

- [Knižnica kociek](../library-and-export/bricks-library.md)
- [Nastavenie stránky a rozloženie brožúry](../styling-and-layout/page-setup.md)
- [Ukladanie projektov a inteligentný re-import](../library-and-export/saving-and-reimporting.md)

---

[← Predchádzajúce: Mobilné a dotykové ovládanie](./mobile-and-touch.md) · [Používateľská príručka](../README.md)
