[Kasutusjuhend](../README.md) › Alustamine

# Mudelite importimine ja Impordiviisard

Too BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) või salvestatud `.biw` projektifailid rakendusse **Brick Instruction Works** ja vaata enne sammude loomist üle projekti vaikeväärtused.

---

## Toetatud failivormingud

| Vorming | Kirjeldus |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Täielik tugi Studio mudelitele, alammudelitele, manustatud kohandatud osadele ja trükimustritele (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Ühe- ja mitmeosalised LDraw failid, sealhulgas `!TEXMAP` / `!DATA` kleebised ja olemasolevad `0 STEP` märgid. |
| **Brick Instruction Works projekt (`.biw`)** | Teisaldatav projektiarhiiv, mis sisaldab mudelit, sammude muudatusi, kaameranurki, kohandatud teemasid, fonte ja vahemällu salvestatud osade geomeetriat. |

### Kuidas faili importida

1. Klõpsa tervitusekraanil **Impordi mudelifail** või lohista fail lehele.
2. Kui mudel on juba avatud, klõpsa külgmenüüs **Impordi mudel või projekt…** (või vajuta `Ctrl/⌘+O`).

> **Vihje:** Muudetud `.io`/`.ldr`/`.mpd` faili importimine avatud projekti peale käivitab [Nutika uuesti importimise võrdluse](../library-and-export/saving-and-reimporting.md), säilitades muutumatute sammude kaameranurgad, leheküljepiirid ja muudatused.

---

## Puuduvate osade kontroll

Enne sammude analüüsimist kontrollib Brick Instruction Works, kas kõik viidatud osade kujundid ja trükimustrid on sinu brauseri kohalikus Klotside kogus olemas. Kui midagi puudub, kuvatakse dialoog **Puuduvad osad**:

![Dialoog „Puuduvad osad“, mis loetleb puuduvad osad enne sammude loomist](../../../../images/guide/desktop/missing-parts.png)

Sellest dialoogist saad valida:

- **Laadi puuduvad osad** — Laadi ametlikud ja mitteametlikud LDraw kujundid automaatselt veebipeeglitest alla (salvestatakse kohalikult brauserisse tulevaste importide jaoks).
- **Jäta vahele ja jätka** — Jätka kohe puhaste kohatäite-kujunditega puuduvate osade asemel (saad `.dat` faile alati hiljem [Klotside kogus](../library-and-export/bricks-library.md) alla laadida või importida).
- **Tühista** — Katkesta import ilma avatud projekti muutmata.

> **Märkus:** Seda küsitlust saad [Rakenduse seadetes](../reference/app-settings.md) muuta valikuks **Laadi automaatselt** või **Ära laadi**.

---

## Impordiviisard

Uute mudelite importimisel kuvab **Impordiviisard** kirjutuskaitstud kokkuvõtte projektitaseme vaikeväärtustest, mis uuele juhendile rakendatakse:

![Impordiviisard jaotuse, teema, teksti ja siltide, renderdusstiili ning lehevormingu vaikeväärtustega](../../../../images/guide/desktop/import-wizard.png)

Klõpsa suvalisel real, et seda enne sammude loomist kohandada (igal seadistuslehel on ülal vasakul tagasinoole nupp `←`, millega naasta viisardisse):

1. **Jaotamine** — Avab [Sammude loomise](./step-generation.md), et valida ehituse ülesehitus ja minifiguuride seaded.
2. **Teema** — Avab [Teemavalija ja redaktori](../styling-and-layout/themes-and-styles.md), et valida visuaalne eelseade või kohandatud teema.
3. **Tekst ja sildid** — Avab [Lehekülje seaded](../styling-and-layout/page-setup.md), et lülituda **Sõnadeta** (ametlik ainult ikoonidega vaikerežiim) ja **Tekstisiltidega** režiimi vahel.
4. **Renderdusstiil** — Avab [Stiili ja teemad](../styling-and-layout/themes-and-styles.md), et seadistada valgustust (`Lame`, `Standard`, `Stuudio`), osade piirjooni, varasemate osade hajutamist ja paigutusnooli.
5. **Lehe vorming** — Avab [Lehekülje seaded](../styling-and-layout/page-setup.md), et valida `Ekraanile sobiv` või füüsiline trükisuurus (`Letter`, `A4`, kohandatud) ja suund.

Kui kõik näeb sobiv välja, klõpsa **Loo juhend**.

> **Vihje:** Kas soovid lihtsate mudelite puhul viisardi vahele jätta või alati otse tööruumi minna? Seadista [Rakenduse seadetes](../reference/app-settings.md) valik **Näita importimisel impordiviisardit** (`Alati`, `Vajadusel` või `Mitte kunagi`).

---

## Seotud teemad

- [Sammude loomine ja jaotamine](./step-generation.md)
- [Klotside kogu](../library-and-export/bricks-library.md)
- [Projektide salvestamine ja nutikas uuesti importimine](../library-and-export/saving-and-reimporting.md)

---

[← Eelmine: Tervitusekraan ja tööruumi tutvustus](./welcome-and-workspace.md) · [Kasutusjuhend](../README.md) · [Järgmine: Sammude loomine ja jaotamine →](./step-generation.md)
