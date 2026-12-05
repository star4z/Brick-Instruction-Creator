[Používateľská príručka](../README.md) › Začíname

# Generovanie krokov a delenie modelu

Určite, ako **Brick Instruction Works** rozdelí váš model na zostaviteľné kapitoly, podzostavy a návody na minifigúrky.

---

## Otvorenie Generovania krokov

- **Počas importu:** Kliknite na riadok **Delenie** v [Sprievodcovi importom](./importing-models.md).
- **Po importe:** Kliknite na **Generovanie krokov** v ľavom bočnom menu pre reorganizáciu a opätovné vygenerovanie krokov kedykoľvek.

![Okno Generovanie krokov s 3D náhľadom modelu, možnosťami Organizácie stavby a ovládaním minifigúrok](../../../../images/guide/desktop/step-generation.png)

---

## Interaktívny 3D náhľad delenia

Ľavá polovica dialógu zobrazuje živý 3D náhľad vášho modelu:

- **Potiahnutím** otáčajte, **kolieskom / štipnutím** približujte a **posúvajte** pre kontrolu každej strany.
- Keď vyberiete návrh s viacerými sekciami (pri veľkých alebo predĺžených modeloch), sekcie sa jemne odsunú od seba, aby ste presne videli hranice kapitol.
- Kliknutím na **tlačidlo palety** v pravom hornom rohu 3D náhľadu prepínajte medzi **farbami sekcií** (zvýraznenie každej kapitoly) a **farbami kociek**.

---

## Možnosti organizácie stavby

Brick Instruction Works analyzuje fyzický graf spojení modelu (výstupky, spodné trubičky, bočné SNOT výstupky, tyče, spony, Technic kolíky/osi a pánty) a ponúkne najvhodnejšie režimy organizácie:

- **Jedna súvislá stavba** — Vygeneruje čisté kroky bez plávajúcich dielikov v jednej súvislej postupnosti, pričom automaticky vyčlení opakujúce sa podzostavy (`2×`, `4×`) a SNOT moduly do výrezov.
- **Zachovať existujúce kroky súboru** *(zobrazí sa, ak váš súbor `.io`/`.ldr`/`.mpd` obsahuje značky `STEP`)* — Zachová presné hranice krokov uložené v zdrojovom súbore bez nového delenia.
- **Automatické návrhy rozdelenia** *(zobrazujú sa pre veľké, vysoké alebo predĺžené modely)* — Podľa geometrie môžete vidieť aj:
  - **Oddeliteľné podzostavy** — Oddelí prirodzené modulárne sekcie spojené minimálnym počtom bodov.
  - **Modulárne poschodia** — Čisto rozdelí viacposchodové budovy podľa úrovní poschodí.
  - **Predná a zadná polovica** alebo **Kvadranty pôdorysu** — Rozdelí dlhé vozidlá alebo rozľahlé modely na prehľadné kapitoly.
  - **Rozdeliť podľa podložky** — Zorganizuje modely na viacerých podložkách po jednej podložke.

---

## Kroky a umiestnenie minifigúrok

Keď váš model obsahuje minifigúrky, pod sekciou Organizácia stavby sa zobrazia dva vyhradené ovládacie prvky:

### Kroky minifigúrok

- **Rozložený** *(predvolené)* — Oficiálny stĺpcový výrez minifigúrky so šípkami zarovnania na stred krčného výstupku.
- **Krok za krokom** — Postaví každú minifigúrku v postupných krokoch.
- **Klasický** — Kompaktná jednokroková montáž minifigúrky.

### Umiestnenie minifigúrok

- **Na začiatku** — Umiestni stavbu minifigúrok na začiatok návodu podľa moderných oficiálnych brožúr.
- **Vrecko / Sekcia** *(predvolené)* — Priradí každú minifigúrku k jej príslušnej sekcii stavby alebo podložke.
- **Pred umiestnením** — Vloží stavbu každej minifigúrky tesne pred krok, v ktorom sa umiestni do scény.

---

## Súvisiace témy

- [Import modelov a Sprievodca importom](./importing-models.md)
- [Zalomenia stránok, zlučovanie a poznámky ku krokom](../editing/page-breaks-and-layout.md)
- [Riešenie problémov a problémy modelu](../reference/troubleshooting.md)

---

[← Predchádzajúce: Import modelov a Sprievodca importom](./importing-models.md) · [Používateľská príručka](../README.md) · [Ďalej: Navigácia po stránkach a krokoch →](./navigating-pages.md)
