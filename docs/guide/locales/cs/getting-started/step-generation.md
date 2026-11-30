[Uživatelská příručka](../README.md) › Začínáme

# Generování a dělení kroků

Určete, jak **Brick Instruction Works** rozdělí váš model z kostek na sestavitelné kapitoly, podsestavy a návody pro minifigurky.

---

## Otevření generování kroků

- **Během importu:** Klikněte na řádek **Dělení** v [Průvodci importem](./importing-models.md).
- **Po importu:** Klikněte na **Generování kroků** v levé boční nabídce, chcete-li kdykoli reorganizovat a přegenerovat kroky.

![Dialog Generování kroků s 3D náhledem modelu, možnostmi organizace stavby a nastavením minifigurek](../../../../images/guide/desktop/step-generation.png)

---

## Interaktivní 3D náhled dělení

Levá polovina dialogu zobrazuje živý 3D náhled vašeho modelu:

- **Tažením** otáčejte, **kolečkem / sevřením** přibližujte a **posunem** prohlédněte každou stranu.
- Když vyberete vícesekční návrh (u velkých nebo protáhlých modelů), sekce se lehce rozestoupí, abyste přesně viděli, kde leží hranice kapitol.
- Kliknutím na **tlačítko palety** v pravém horním rohu 3D náhledu přepínáte mezi **barvami sekcí** (zvýrazňujícími každou kapitolu) a **barvami kostek**.

---

## Možnosti organizace stavby

Brick Instruction Works analyzuje fyzický graf spojů vašeho modelu (výstupky, protikusy, boční výstupky SNOT, tyčky, klipy, piny/osy Technic a panty) a nabídne nejvhodnější režimy organizace:

- **Jedna souvislá stavba** — Vygeneruje čisté kroky bez vznášejících se dílků v jedné souvislé sekvenci a automaticky vyčlení opakující se podsestavy (`2×`, `4×`) i SNOT moduly do výřezů.
- **Zachovat existující kroky ze souboru** *(zobrazí se, když `.io`/`.ldr`/`.mpd` obsahuje značky `STEP`)* — Zachová přesné hranice kroků uložené ve zdrojovém souboru bez nového dělení.
- **Automatické návrhy dělení** *(zobrazí se u velkých, vysokých nebo protáhlých modelů)* — Podle geometrie můžete dále vidět:
  - **Odnímatelné podsestavy** — Oddělí přirozené modulární sekce spojené minimem bodů.
  - **Modulární patra** — Čistě rozdělí vícepatrové budovy podle jednotlivých podlaží.
  - **Přední a zadní polovina** nebo **Kvadranty půdorysu** — Rozdělí dlouhá vozidla nebo rozlehlé scény na přehledné kapitoly.
  - **Rozdělit podle podložek** — Uspořádá stavby s více podložkami po jedné podložce.

---

## Kroky a umístění minifigurek

Pokud váš model obsahuje minifigurky, pod sekcí Organizace stavby se objeví dvě vyhrazené volby:

### Kroky minifigurek

- **Rozložený** *(výchozí)* — Oficiální svislý výřez minifigurky s vyrovnávacími šipkami vystředěnými na krční výstupek.
- **Krok za krokem** — Sestaví každou minifigurku v po sobě jdoucích krocích.
- **Klasický** — Kompaktní sestavení minifigurky v jednom kroku.

### Umístění minifigurek

- **Na začátku** *(výchozí)* — Umístí stavbu minifigurek na začátek návodu podle moderních oficiálních brožur.
- **Sáček / sekce** — Seskupí každou minifigurku s odpovídající stavební sekcí nebo podložkou.
- **Před umístěním** — Vloží sestavení každé minifigurky bezprostředně před krok, který ji umístí do scény.

---

## Související témata

- [Import modelů a průvodce importem](./importing-models.md)
- [Zalomení stránek, slučování a poznámky kroků](../editing/page-breaks-and-layout.md)
- [Řešení potíží a problémy modelu](../reference/troubleshooting.md)

---

[← Předchozí: Import modelů a průvodce importem](./importing-models.md) · [Uživatelská příručka](../README.md) · [Další: Navigace mezi stránkami a kroky →](./navigating-pages.md)
