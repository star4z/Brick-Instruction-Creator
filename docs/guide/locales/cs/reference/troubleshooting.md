[Uživatelská příručka](../README.md) › Nastavení a přehledy

# Řešení potíží a problémy modelu

Diagnostikujte vznášející se dílky, chybějící tvary LDraw a upozornění na fyzické měřítko tisku — a zjistěte, jak znovu vygenerovat snímky obrazovky pro tuto příručku.

---

## Inspektor problémů modelu

Kdykoli Brick Instruction Works zjistí diagnostické upozornění — například skutečně se vznášející (nepřipojené) dílky, chybějící tvary dílků, varování tolerance spojů nebo kroky příliš malé pro zvolený fyzický formát papíru — zobrazí se odznak na tlačítku **Problémy modelu** v levé boční nabídce (a na sbalené ikoně nabídky).

Otevřete **Problémy modelu**, abyste mohli:

- Zobrazit kategorizovaný seznam všech zjištěných problémů.
- Skočit přímo na dotčený krok nebo dílek.
- Otevřít [Knihovnu kostek](../library-and-export/bricks-library.md) nebo [Nastavení stránky](../styling-and-layout/page-setup.md) a upozornění vyřešit.

---

## Časté problémy a jejich řešení

### Dílky vypadají hranatě nebo chybí

Pokud model odkazuje na vzácné, neoficiální nebo nově vydané dílky, které zatím nejsou v mezipaměti prohlížeče:

![Dialog Chybějící dílky se seznamem nedostupných dílků před generováním kroků](../../../../images/guide/desktop/missing-parts.png)

1. Klikněte na **Stáhnout chybějící dílky online**, když se během importu zobrazí výzva, **nebo**
2. Otevřete **Knihovna kostek → Stáhnout a importovat** a stáhněte chybějící dílky pro aktivní model, stáhněte startovací balíčky nebo importujte místní soubor LDraw `complete.zip` / `.dat`.

### Upozornění na vznášející se dílky

Brick Instruction Works vytváří hybridní fyzický graf spojů (výstupky, protikusy, boční výstupky SNOT, tyčky/klipy, piny/osy Technic a panty). Pokud je dílek označen jako vznášející se:

- Zkontrolujte v BrickLink Studio nebo editoru LDraw, zda je dílek čistě zacvaknutý (neposunutý o zlomek výstupku), a znovu jej importujte pomocí [chytrého opětovného importu](../library-and-export/saving-and-reimporting.md).
- U záměrně oddělených doplňků nebo figurek je Brick Instruction Works automaticky rozdělí do vlastních uspořádaných stavebních kroků.

### Kroky jsou příliš malé pro tisk

Když přepnete z `Přizpůsobit obrazovce` na fyzický formát papíru (`Letter`, `A4` atd.), Nastavení stránky zkontroluje, zda každý krok splňuje pohodlné tiskové měřítko výstupků (`>= 0,5 cm` na výstupek). Pokud se zobrazí varování:

- Snižte hustotu mřížky (např. `1` nebo `2` kroky na stránku) globálně v [Nastavení stránky](../styling-and-layout/page-setup.md) nebo lokálně pomocí **Skupiny rozsahu kroků**, **nebo**
- Přepněte na větší formát papíru (například `Tabloid` nebo `A3`).

---

## Obnovení snímků příručky (Přispěvatelé)

Každý snímek v `docs/images/manual/` je pořízen deterministicky z produkčního sestavení pomocí Playwright. Po sestavení (`npm run build`) obnovíte všech 23 snímků příkazem:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Související témata

- [Knihovna kostek](../library-and-export/bricks-library.md)
- [Nastavení stránky a rozvržení brožury](../styling-and-layout/page-setup.md)
- [Ukládání projektů a chytrý opětovný import](../library-and-export/saving-and-reimporting.md)

---

[← Předchozí: Ergonomie pro mobily a dotyk](./mobile-and-touch.md) · [Uživatelská příručka](../README.md)
