[Uživatelská příručka](../README.md) › Začínáme

# Import modelů a průvodce importem

Importujte soubory BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) nebo uložené projekty `.biw` do **Brick Instruction Works** a před vygenerováním kroků zkontrolujte výchozí nastavení projektu.

---

## Podporované formáty souborů

| Formát | Popis |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Plná podpora modelů Studio, podmodelů, vložených vlastních dílků a potisků (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Jednodílné i vícedílné soubory LDraw včetně potisků `!TEXMAP` / `!DATA` a existujících značek `0 STEP`. |
| **Projekt Brick Instruction Works (`.biw`)** | Přenosný archiv projektu obsahující váš model, úpravy kroků, úhly kamery, vlastní motivy, písma a uloženou geometrii dílků. |

### Jak importovat soubor

1. Na uvítací obrazovce klikněte na **Importovat soubor modelu** nebo přetáhněte soubor na plochu.
2. Pokud je již model otevřený, klikněte v boční nabídce na **Importovat model nebo projekt…** (nebo stiskněte `Ctrl/⌘+O`).

> **Tip:** Import upraveného souboru `.io`/`.ldr`/`.mpd` přes otevřený projekt spustí [chytrý opětovný import](../library-and-export/saving-and-reimporting.md), který zachová úhly kamery, zalomení stránek a přepsání u nezměněných kroků.

---

## Kontrola chybějících dílků

Před analýzou kroků Brick Instruction Works zkontroluje, zda je každý použitý tvar dílku a potisk dostupný v místní Knihovně kostek vašeho prohlížeče. Pokud něco chybí, zobrazí se dialog **Chybějící dílky**:

![Dialog Chybějící dílky se seznamem nedostupných dílků před generováním kroků](../../../../images/guide/desktop/missing-parts.png)

V tomto dialogu můžete:

- **Stáhnout chybějící dílky** — Automaticky stáhne oficiální i neoficiální tvary LDraw z online zrcadel (uloží se lokálně v prohlížeči pro budoucí importy).
- **Přeskočit a pokračovat** — Pokračuje okamžitě s čistou zástupnou geometrií pro chybějící dílky (soubory `.dat` můžete kdykoli později stáhnout nebo importovat v [Knihovně kostek](../library-and-export/bricks-library.md)).
- **Zrušit** — Přeruší import beze změny otevřeného projektu.

> **Poznámka:** Toto chování můžete změnit na **Stahovat automaticky** nebo **Nikdy nestahovat** v [Nastavení aplikace](../reference/app-settings.md).

---

## Průvodce importem

Při importu nového modelu zobrazí **Průvodce importem** přehled výchozích nastavení projektu, která se použijí na váš nový návod:

![Průvodce importem s výchozími nastaveními dělení, motivu, textu a popisků, stylu vykreslování a formátu stránky](../../../../images/guide/desktop/import-wizard.png)

Kliknutím na libovolný řádek jej můžete před vygenerováním kroků upravit (každá stránka nastavení obsahuje vlevo nahoře šipku zpět `←` pro návrat do průvodce):

1. **Dělení** — Otevře [Generování kroků](./step-generation.md) pro volbu organizace stavby a nastavení minifigurek.
2. **Motiv** — Otevře [Výběr a editor motivů](../styling-and-layout/themes-and-styles.md) pro volbu vizuální předvolby nebo vlastního motivu.
3. **Text a popisky** — Otevře [Nastavení stránky](../styling-and-layout/page-setup.md) pro přepnutí mezi režimem **Beze slov** (výchozí oficiální režim ikon) a **S textovými popisky**.
4. **Styl vykreslování** — Otevře [Styl a motivy](../styling-and-layout/themes-and-styles.md) pro nastavení osvětlení (`Plochý`, `Standardní`, `Studio`), obrysů dílků, ztlumení dřívějších dílků a šipek umístění.
5. **Formát stránky** — Otevře [Nastavení stránky](../styling-and-layout/page-setup.md) pro výběr `Přizpůsobit obrazovce` nebo fyzického formátu tisku (`Letter`, `A4`, vlastní) a orientace.

Jakmile je vše nastaveno, klikněte na **Vygenerovat návod**.

> **Tip:** Chcete průvodce u jednoduchých modelů přeskakovat nebo vždy skočit rovnou do pracovního prostoru? Nastavte **Zobrazovat průvodce importem při importu** (`Vždy`, `Podle potřeby` nebo `Nikdy`) v [Nastavení aplikace](../reference/app-settings.md).

---

## Související témata

- [Generování a dělení kroků](./step-generation.md)
- [Knihovna kostek](../library-and-export/bricks-library.md)
- [Ukládání projektů a chytrý opětovný import](../library-and-export/saving-and-reimporting.md)

---

[← Předchozí: Uvítací obrazovka a prohlídka pracovního prostoru](./welcome-and-workspace.md) · [Uživatelská příručka](../README.md) · [Další: Generování a dělení kroků →](./step-generation.md)
