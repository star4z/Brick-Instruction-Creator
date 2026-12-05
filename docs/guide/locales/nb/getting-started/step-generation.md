[Brukerhåndbok](../README.md) › Kom i gang

# Trinngenerering og oppdeling

Styr hvordan **Brick Instruction Works** deler opp klossemodellen din i byggbare kapitler, delmonteringer og minifigurveiledninger.

---

## Åpne trinngenerering

- **Under import:** Klikk på raden **Oppdeling** inne i [Importveiviseren](./importing-models.md).
- **Etter import:** Klikk på **Trinngenerering** i venstre sidemeny for å omorganisere og generere trinn på nytt når som helst.

![Dialog for trinngenerering med 3D-modellforhåndsvisning, valg for byggeorganisering og minifigurkontroller](../../../../images/guide/desktop/step-generation.png)

---

## Interaktiv 3D-oppdelingsforhåndsvisning

Venstre halvdel av dialogen viser en direkte 3D-forhåndsvisning av modellen din:

- **Dra** for å rotere, **rull / klyp** for å zoome og **panorer** for å inspisere alle sider.
- Når du velger et flerseksjonsforslag (for store eller langstrakte modeller), spres seksjonene forsiktig fra hverandre slik at du ser nøyaktig hvor kapittelgrensene går.
- Klikk på **palettknappen** øverst til høyre i 3D-visningen for å bytte mellom **seksjonsfarger** (som uthever hvert kapittel) og **klossefarger**.

---

## Valg for byggeorganisering

Brick Instruction Works analyserer modellens fysiske koblingsgraf (knotter, antiknotter, SNOT-sideknotter, stenger, klips, Technic-pinner/aksler og hengsler) og tilbyr de mest egnede organiseringsmodusene:

- **Enkelt sammenhengende bygg** — Genererer ryddige trinn uten svevende deler i én sammenhengende byggesekvens, og trekker automatisk ut gjentatte delmonteringer (`2×`, `4×`) og SNOT-moduler i uthevingsbokser.
- **Behold eksisterende filtrinn** *(vises når `.io`-/`.ldr`-/`.mpd`-filen inneholder `STEP`-markører)* — Bevarer de nøyaktige trinngrensene som er lagret i kildefilen uten ny oppdeling.
- **Automatiske oppdelingsforslag** *(vises for store, høye eller langstrakte modeller)* — Avhengig av geometrien kan du også se:
  - **Avtakbare delmonteringer** — Skiller naturlige modulære seksjoner som holdes sammen av få koblingspunkter.
  - **Modulære etasjer** — Deler fleretages bygninger rent etter etasjenivå.
  - **Fremre og bakre halvdel** eller **Kvadrantoppdeling** — Deler lange kjøretøy eller brede oppsett inn i håndterlige byggekapitler.
  - **Del etter bunnplate** — Organiserer bygg med flere bunnplater én bunnplate om gangen.

---

## Minifigurtrinn og plassering

Når modellen din inneholder minifigurer, vises to egne kontroller under Byggeorganisering:

### Minifigurtrinn

- **Eksplodert** *(standard)* — Offisiell stablet minifigurutheving med justeringspiler sentrert over halsknotten.
- **Trinn for trinn** — Bygger hver minifigur over påfølgende trinn.
- **Klassisk** — Kompakt minifigurmontering i ett trinn.

### Minifigurplassering

- **Ved starten** — Plasserer minifigurbyggingen i starten av veiledningen, i tråd med moderne offisielle hefter.
- **Pose / seksjon** *(standard)* — Grupperer hver minifigur med tilhørende byggeseksjon eller bunnplate.
- **Før plassering** — Setter inn byggingen av hver minifigur rett før den plasseres i scenen.

---

## Relaterte emner

- [Importere modeller og importveiviseren](./importing-models.md)
- [Sideskift, sammenslåing og trinnnotater](../editing/page-breaks-and-layout.md)
- [Feilsøking og modellproblemer](../reference/troubleshooting.md)

---

[← Forrige: Importere modeller og importveiviseren](./importing-models.md) · [Brukerhåndbok](../README.md) · [Neste: Navigere mellom sider og trinn →](./navigating-pages.md)
