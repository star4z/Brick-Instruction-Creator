[Naudotojo vadovas](../README.md) › Pradžia

# Modelių importavimas ir importavimo vedlys

Įkelkite BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) arba išsaugotus `.biw` projektų failus į **Brick Instruction Works** ir peržiūrėkite projekto numatytuosius nustatymus prieš generuodami žingsnius.

---

## Palaikomi failų formatai

| Formatas | Aprašymas |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Visas Studio modelių, pomodelių, įterptųjų pasirinktinių detalių ir atspausdintų lipdukų (`PE_TEX_PATH` / `PE_TEX_INFO`) palaikymas. |
| **LDraw (`.ldr`, `.mpd`)** | Vieno failo ir kelių dalių LDraw failai, įskaitant `!TEXMAP` / `!DATA` lipdukus ir esamus `0 STEP` žymeklius. |
| **Brick Instruction Works projektas (`.biw`)** | Perkeliamas projekto archyvas su jūsų modeliu, žingsnių išimtimis, kameros kampais, pasirinktinėmis temomis, šriftais ir talpykloje išsaugota detalių geometrija. |

### Kaip importuoti failą

1. Pradiniame ekrane spustelėkite **Importuoti modelio failą** arba nuvilkite failą į šią sritį.
2. Kai modelis jau atidarytas, šoniniame meniu spustelėkite **Importuoti modelį arba projektą…** (arba paspauskite `Ctrl/⌘+O`).

> **Patarimas:** Importuojant pakeistą `.io` / `.ldr` / `.mpd` failą ant jau atidaryto projekto, įjungiamas [Išmanusis pakartotinis importavimas](../library-and-export/saving-and-reimporting.md), išsaugantis kameros kampus, puslapio lūžius ir išimtis nepakitusiuose žingsniuose.

---

## Trūkstamų detalių patikra

Prieš analizuodama žingsnius, **Brick Instruction Works** patikrina, ar kiekviena nurodyta detalės forma ir atspausdintas lipdukas yra jūsų naršyklės vietinėje kaladėlių bibliotekoje. Jei ko nors trūksta, pasirodo langas **Trūkstamos detalės**:

![Trūkstamų detalių langas su nepasiekiamų detalių sąrašu prieš žingsnių generavimą](../../../../images/guide/desktop/missing-parts.png)

Šiame lange galite:

- **Atsisiųsti trūkstamas detales** — Automatiškai atsisiųsti oficialias ir neoficialias LDraw formas iš internetinių veidrodžių (išsaugoma vietinėje naršyklės talpykloje būsimiems importavimams).
- **Praleisti ir tęsti** — Iš karto tęsti naudojant švarią pakaitinę geometriją trūkstamoms detalėms (`.dat` failus visada galite atsisiųsti ar importuoti vėliau [Kaladėlių bibliotekoje](../library-and-export/bricks-library.md)).
- **Atšaukti** — Nutraukti importavimą nekeičiant jokio atidaryto projekto.

> **Pastaba:** Šią užklausą galite pakeisti į **Atsisiųsti automatiškai** arba **Niekada neatsisiųsti** skiltyje [Programos nustatymai](../reference/app-settings.md).

---

## Importavimo vedlys

Importuojant naują modelį, **Importavimo vedlys** parodo tik skaitymui skirtą projekto lygio numatytųjų nustatymų, kurie bus pritaikyti naujai instrukcijai, santrauką:

![Importavimo vedlys, rodantis skaidymo, temos, teksto ir etikečių, atvaizdavimo stiliaus ir puslapio formato numatytuosius nustatymus](../../../../images/guide/desktop/import-wizard.png)

Spustelėkite bet kurią eilutę, kad ją pritaikytumėte prieš generuojant žingsnius (kiekviename sąrankos puslapyje viršuje kairėje yra rodyklė `←` grįžimui į vedlį):

1. **Skaidymas** — Atidaro [Žingsnių generavimą](./step-generation.md), kur galite pasirinkti konstravimo organizavimą ir minifigūrėlių parinktis.
2. **Tema** — Atidaro [Temos parinkiklį ir redaktorių](../styling-and-layout/themes-and-styles.md) vizualiniam šablonui arba pasirinktinei temai pasirinkti.
3. **Tekstas ir etiketės** — Atidaro [Puslapio sąranką](../styling-and-layout/page-setup.md), kad perjungtumėte tarp **Be teksto** (numatytasis oficialus piktogramų režimas) ir **Rodyti tekstą**.
4. **Atvaizdavimo stilius** — Atidaro [Stilius ir temos](../styling-and-layout/themes-and-styles.md) apšvietimui (`Plokščias`, `Standartinis`, `Studija`), detalių kontūrams, ankstesnių detalių blukinimui ir montavimo rodyklėms konfigūruoti.
5. **Puslapio formatas** — Atidaro [Puslapio sąranką](../styling-and-layout/page-setup.md), kur galite pasirinkti `Pagal ekraną` arba fizinį spausdinimo dydį (`Letter`, `A4`, pasirinktinį) ir orientaciją.

Kai viskas tinka, spustelėkite **Generuoti instrukciją**.

> **Patarimas:** Norite praleisti vedlį paprastiems modeliams arba visada pereiti tiesiai į darbo sritį? Sukonfigūruokite **Rodyti importavimo vedlį importuojant** (`Visada`, `Kai reikia` arba `Niekada`) skiltyje [Programos nustatymai](../reference/app-settings.md).

---

## Susijusios temos

- [Žingsnių generavimas ir skaidymas](./step-generation.md)
- [Kaladėlių biblioteka](../library-and-export/bricks-library.md)
- [Projektų išsaugojimas ir išmanusis pakartotinis importavimas](../library-and-export/saving-and-reimporting.md)

---

[← Ankstesnis: Pasveikinimas ir darbo srities apžvalga](./welcome-and-workspace.md) · [Naudotojo vadovas](../README.md) · [Kitas: Žingsnių generavimas ir skaidymas →](./step-generation.md)
