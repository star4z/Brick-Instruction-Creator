[Användarmanual](../README.md) › Inställningar och referens

# Felsökning och modellproblem

Diagnostisera svävande delar, saknade LDraw-former och varningar för fysisk utskriftsskala—och lär dig hur du återskapar skärmbilder för denna manual.

---

## Inspektören Modellproblem

När Brick Instruction Works upptäcker en diagnostisk varning—som verkligt svävande (ofästa) delar, saknade delformer, kopplingstoleransvarningar eller steg som blir för små för vald fysisk pappersstorlek—visas en bricka på knappen **Modellproblem** i vänstra sidomenyn (och på den ihopfällda menyikonen).

Öppna **Modellproblem** för att:

- Visa en kategoriserad lista över alla upptäckta problem.
- Hoppa direkt till det berörda steget eller delen.
- Öppna [Klossbiblioteket](../library-and-export/bricks-library.md) eller [Sidinställningar](../styling-and-layout/page-setup.md) för att lösa varningen.

---

## Vanliga problem och lösningar

### Delar ser kantiga ut eller saknas

Om en modell använder ovanliga, inofficiella eller nyligen släppta delar som ännu inte finns i webbläsarens cache:

![Dialogrutan Saknade delar med lista över otillgängliga delar före steggenerering](../../../../images/guide/desktop/missing-parts.png)

1. Klicka på **Hämta saknade delar online** när frågan visas under import, **eller**
2. Öppna **Klossbibliotek → Hämta och importera** för att hämta saknade delar för aktiv modell, ladda ned startpaket eller importera en lokal LDraw `complete.zip`- / `.dat`-fil.

### Varningar om svävande delar

Brick Instruction Works bygger en hybrid fysisk kopplingsgraf (knoppar, motknoppar, SNOT-sidoknoppar, stänger/klämmor, Technic-pinnar/axlar och gångjärn). Om en del flaggas som svävande:

- Kontrollera i BrickLink Studio eller din LDraw-redigerare att delen sitter exakt fast (inte förskjuten en bråkdel av en knopp) och återimportera via [Smart återimport](../library-and-export/saving-and-reimporting.md).
- Avsiktligt lösa tillbehör eller figurer separeras automatiskt till egna ordnade byggsteg av Brick Instruction Works.

### Steg för små för utskrift

När du byter från `Skärmanpassad` till en fysisk pappersstorlek (`Letter`, `A4` osv.) kontrollerar Sidinställningar att varje steg uppfyller en bekväm utskriftsskala (`>= 0,5 cm` per knopp). Om en varning visas:

- Minska rutnätstätheten (till exempel `1-up` eller `2-up`) globalt i [Sidinställningar](../styling-and-layout/page-setup.md) eller lokalt via en **Stegintervallgrupp**, **eller**
- Byt till ett större pappersformat (som `Tabloid` eller `A3`).

---

## Återskapa manualens skärmbilder (bidragsgivare)

Varje skärmbild i `docs/images/manual/` tas deterministiskt från den skarpa produktionsbyggnaden med Playwright. Efter att du har byggt (`npm run build`) uppdaterar du alla 23 skärmbilder med:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Relaterade ämnen

- [Klossbibliotek](../library-and-export/bricks-library.md)
- [Sidinställningar och häfteslayout](../styling-and-layout/page-setup.md)
- [Spara projekt och smart återimport](../library-and-export/saving-and-reimporting.md)

---

[← Föregående: Mobil och pekergonomi](./mobile-and-touch.md) · [Användarmanual](../README.md)
