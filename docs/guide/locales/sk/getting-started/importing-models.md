[Používateľská príručka](../README.md) › Začíname

# Import modelov a Sprievodca importom

Načítajte súbory BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) alebo uložené projekty `.biw` do **Brick Instruction Works** a skontrolujte predvolené nastavenia projektu pred generovaním krokov.

---

## Podporované formáty súborov

| Formát | Popis |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Plná podpora modelov Studio, podmodelov, vložených vlastných dielikov a potlačí (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Jednoduché aj viacdielne súbory LDraw vrátane potlačí `!TEXMAP` / `!DATA` a existujúcich značiek `0 STEP`. |
| **Projekt Brick Instruction Works (`.biw`)** | Prenosný archív projektu obsahujúci váš model, úpravy krokov, uhly kamery, vlastné motívy, písma a uloženú geometriu dielikov. |

### Ako importovať súbor

1. Na uvítacej obrazovke kliknite na **Importovať súbor modelu** alebo presuňte súbor myšou na plochu.
2. Ak už máte model otvorený, kliknite na **Importovať model alebo projekt…** v bočnom menu (alebo stlačte `Ctrl/⌘+O`).

> **Tip:** Import upraveného súboru `.io`/`.ldr`/`.mpd` do otvoreného projektu spustí [inteligentný re-import](../library-and-export/saving-and-reimporting.md), ktorý zachová uhly kamery, zalomenia stránok a úpravy na nezmenených krokoch.

---

## Kontrola chýbajúcich dielikov

Pred analýzou krokov Brick Instruction Works skontroluje, či sú všetky použité tvary dielikov a potlače dostupné v lokálnej Knižnici kociek vo vašom prehliadači. Ak niečo chýba, zobrazí sa dialóg **Chýbajúce dieliky**:

![Dialóg Chýbajúce dieliky so zoznamom nedostupných dielikov pred generovaním krokov](../../../../images/guide/desktop/missing-parts.png)

V tomto dialógu môžete:

- **Stiahnuť chýbajúce dieliky** — Automaticky stiahne oficiálne a neoficiálne tvary LDraw z online zrkadiel (uložia sa lokálne v prehliadači pre budúce importy).
- **Preskočiť a pokračovať** — Okamžite pokračuje s čistou zástupnou geometriou pre chýbajúce dieliky (súbory `.dat` môžete kedykoľvek stiahnuť alebo importovať neskôr v [Knižnici kociek](../library-and-export/bricks-library.md)).
- **Zrušiť** — Zruší import bez úpravy aktuálne otvoreného projektu.

> **Poznámka:** Túto výzvu môžete zmeniť na **Sťahovať automaticky** alebo **Nikdy nesťahovať** v [Nastaveniach aplikácie](../reference/app-settings.md).

---

## Sprievodca importom

Pri novom importe modelu zobrazí **Sprievodca importom** prehľad predvolených nastavení na úrovni projektu, ktoré sa použijú pre váš nový návod:

![Sprievodca importom zobrazujúci predvoľby pre Delenie, Motív, Text a popisky, Štýl vykresľovania a Formát stránky](../../../../images/guide/desktop/import-wizard.png)

Kliknutím na ľubovoľný riadok ho môžete pred generovaním krokov upraviť (každá stránka nastavenia obsahuje vľavo hore šípku späť `←` pre návrat do sprievodcu):

1. **Delenie** — Otvorí [Generovanie krokov](./step-generation.md) pre výber organizácie stavby a možností minifigúrok.
2. **Motív** — Otvorí [Výber a editor motívu](../styling-and-layout/themes-and-styles.md) pre výber vizuálnej predvoľby alebo vlastného motívu.
3. **Text a popisky** — Otvorí [Nastavenie stránky](../styling-and-layout/page-setup.md) pre prepnutie medzi režimom **Bez textu** (predvolený oficiálny režim len s ikonami) a **S textovými popiskami**.
4. **Štýl vykresľovania** — Otvorí [Štýl a motívy](../styling-and-layout/themes-and-styles.md) pre nastavenie osvetlenia (`Ploché`, `Štandardné`, `Štúdio`), obrysov dielikov, stlmenia predchádzajúcich dielikov a šípok umiestnenia.
5. **Formát stránky** — Otvorí [Nastavenie stránky](../styling-and-layout/page-setup.md) pre výber `Na obrazovku` alebo fyzického formátu tlače (`Letter`, `A4`, vlastný) a orientácie.

Keď je všetko nastavené, kliknite na **Vygenerovať návod**.

> **Tip:** Chcete preskočiť sprievodcu pri jednoduchých modeloch alebo vždy skočiť priamo do pracovného priestoru? Nastavte **Zobraziť Sprievodcu importom pri importe** (`Vždy`, `Podľa potreby` alebo `Nikdy`) v [Nastaveniach aplikácie](../reference/app-settings.md).

---

## Súvisiace témy

- [Generovanie krokov a delenie modelu](./step-generation.md)
- [Knižnica kociek](../library-and-export/bricks-library.md)
- [Ukladanie projektov a inteligentný re-import](../library-and-export/saving-and-reimporting.md)

---

[← Predchádzajúce: Uvítanie a prehliadka pracovného priestoru](./welcome-and-workspace.md) · [Používateľská príručka](../README.md) · [Ďalej: Generovanie krokov a delenie modelu →](./step-generation.md)
