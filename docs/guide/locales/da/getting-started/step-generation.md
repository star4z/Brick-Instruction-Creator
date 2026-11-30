[Brugervejledning](../README.md) › Kom godt i gang

# Tringenerering og opdeling

Styr, hvordan **Brick Instruction Works** opdeler din klodsmodel i bygbare kapitler, delmontager og minifigurinstruktioner.

---

## Åbning af Tringenerering

- **Under import:** Klik på rækken **Opdeling** i [Importguiden](./importing-models.md).
- **Efter import:** Klik på **Tringenerering** i venstre sidemenu for at omorganisere og regenerere trin når som helst.

![Dialogen Tringenerering med 3D-modelforhåndsvisning, indstillinger for byggestruktur og minifigurkontroller](../../../../images/guide/desktop/step-generation.png)

---

## Interaktiv 3D-opdelingsforhåndsvisning

Venstre halvdel af dialogen gengiver en live 3D-forhåndsvisning af din model:

- **Træk** for at rotere, **rul / knib** for at zoome og **panorér** for at inspicere alle sider.
- Når du vælger et forslag med flere sektioner (til store eller aflange modeller), adskilles sektionerne let, så du kan se præcis, hvor kapitelgrænserne ligger.
- Klik på **paletknappen** i øverste højre hjørne af 3D-visningen for at skifte mellem **sektionsfarver** (fremhæver hvert kapitel) og **klodsfarver**.

---

## Indstillinger for byggestruktur

Brick Instruction Works analyserer modellens fysiske snap-graf (knopper, modknopper, SNOT-sideknopper, stænger, clips, Technic-stifter/-aksler og hængsler) og foreslår de mest velegnede opbygningstilstande:

- **Enkelt sammenhængende byggeri** — Genererer rene trin uden svævende dele i én samlet rækkefølge og udtrækker automatisk gentagne delmontager (`2×`, `4×`) samt SNOT-moduler til detaljebokse.
- **Behold eksisterende filtrin** *(vises når din `.io`- / `.ldr`- / `.mpd`-fil indeholder `STEP`-markører)* — Bevarer de nøjagtige tringrænser gemt i kildefilen uden ny opdeling.
- **Automatiske opdelingsforslag** *(vises for store, høje eller aflange modeller)* — Afhængigt af geometrien kan du også se:
  - **Aftagelige delmontager** — Adskiller naturlige modulære sektioner forbundet med få samlingspunkter.
  - **Modulære etager** — Opdeler fleretagers bygninger rent efter etageniveau.
  - **For- og baghalvdel** eller **Grundflade-kvadranter** — Deler lange køretøjer eller brede layouts i overskuelige byggekapitler.
  - **Opdel efter byggeplade** — Organiserer modeller med flere byggeplader én byggeplade ad gangen.

---

## Minifigurtrin og placering

Når din model indeholder minifigurer, vises to dedikerede indstillinger under Byggestruktur:

### Minifigurtrin

- **Eksploderet** *(standard)* — Officiel stablet minifigur-detaljeboks med justeringspile centreret over halsknoppen.
- **Trin for trin** — Bygger hver minifigur over fortløbende trin.
- **Klassisk** — Kompakt minifigursamling i ét trin.

### Placering af minifigurer

- **I begyndelsen** *(standard)* — Placerer minifigurbyggeri i starten af manualen som i moderne officielle hæfter.
- **Pose / Sektion** — Grupperer hver minifigur med dens tilhørende byggesektion eller byggeplade.
- **Før placering** — Indsætter hvert minifigurbyggeri umiddelbart før det placeres i modellen.

---

## Relaterede emner

- [Import af modeller og importguiden](./importing-models.md)
- [Sideskift, sammenlægning og trinnoter](../editing/page-breaks-and-layout.md)
- [Fejlfinding og modelproblemer](../reference/troubleshooting.md)

---

[← Forrige: Import af modeller og importguiden](./importing-models.md) · [Brugervejledning](../README.md) · [Næste: Navigation mellem sider og trin →](./navigating-pages.md)
