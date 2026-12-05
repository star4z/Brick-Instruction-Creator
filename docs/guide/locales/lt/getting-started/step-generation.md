[Naudotojo vadovas](../README.md) › Pradžia

# Žingsnių generavimas ir skaidymas

Valdykite, kaip **Brick Instruction Works** padalija jūsų kaladėlių modelį į surenkamus skyrius, mazgus ir minifigūrėlių instrukcijas.

---

## Žingsnių generavimo atidarymas

- **Importavimo metu:** Spustelėkite eilutę **Skaidymas** [Importavimo vedlyje](./importing-models.md).
- **Po importavimo:** Kairiajame šoniniame meniu spustelėkite **Žingsnių generavimas**, kad bet kada pertvarkytumėte ir iš naujo sugeneruotumėte žingsnius.

![Žingsnių generavimo langas su 3D modelio peržiūra, konstravimo organizavimo parinktimis ir minifigūrėlių valdikliais](../../../../images/guide/desktop/step-generation.png)

---

## Interaktyvi 3D skaidymo peržiūra

Kairioji lango pusė rodo tiesioginę 3D jūsų modelio peržiūrą:

- **Vilkite** sukimui, **slinkite / suspauskite** masteliui ir **slinkite vaizdą**, kad apžiūrėtumėte iš visų pusių.
- Pasirinkus kelių skyrių pasiūlymą (dideliems ar pailgiems modeliams), skyriai švelniai išsiskleidžia, kad tiksliai matytumėte, kur eina skyrių ribos.
- Spustelėkite **paletės mygtuką** viršutiniame dešiniajame 3D lango kampe, kad perjungtumėte tarp **skyrių spalvų** (išryškinančių kiekvieną skyrių) ir **kaladėlių spalvų**.

---

## Konstravimo organizavimo parinktys

**Brick Instruction Works** analizuoja fizinį modelio jungčių grafą (smeigtukus, apatinės pusės jungtis, SNOT šoninius smeigtukus, strypus, spaustukus, Technic kaiščius/ašis ir lankstus) ir pasiūlo tinkamiausius organizavimo režimus:

- **Vienas ištisinis konstravimas** — Generuoja švarius žingsnius be kabančių detalių viena ištisine seka, automatiškai išskirdamas pasikartojančius mazgus (`2×`, `4×`) ir SNOT modulius į išnašas.
- **Išsaugoti esamus failo žingsnius** *(rodoma, kai `.io` / `.ldr` / `.mpd` faile yra `STEP` žymeklių)* — Išsaugo tikslias šaltinio faile išsaugotas žingsnių ribas neskaidant iš naujo.
- **Automatiniai skaidymo pasiūlymai** *(rodoma dideliems, aukštiems arba pailgiems modeliams)* — Priklausomai nuo geometrijos, taip pat galite matyti:
  - **Atjungiami mazgai** — Atskira natūralias modulines dalis, sujungtas minimaliu jungčių skaičiumi.
  - **Moduliniai aukštai** — Tvarkingai suskaido daugiaaukščius pastatus pagal aukštus.
  - **Priekinė ir galinė pusės** arba **Pagrindo kvadrantai** — Padalija ilgus automobilius ar plačius maketus į patogius konstravimo skyrius.
  - **Skaidyti pagal pagrindo plokštes** — Organizuoja kelių pagrindo plokščių modelius po vieną plokštę.

---

## Minifigūrėlių žingsniai ir išdėstymas

Kai modelyje yra minifigūrėlių, po konstravimo organizavimo pasirodo du specialūs valdikliai:

### Minifigūrėlių žingsniai

- **Išskleistas** *(numatytasis)* — Oficiali sudėta minifigūrėlės išnaša su pagal kaklo smeigtuką išlygiuotomis rodyklėmis.
- **Žingsnis po žingsnio** — Surenka kiekvieną minifigūrėlę per kelis nuoseklius žingsnius.
- **Klasikinis** — Kompaktiškas vieno žingsnio minifigūrėlės surinkimas.

### Minifigūrėlių išdėstymas

- **Pradžioje** — Sudeda minifigūrėlių surinkimą instrukcijos pradžioje, kaip šiuolaikinėse oficialiose brošiūrose.
- **Maišelis / skyrius** *(numatytasis)* — Sugrupuoja kiekvieną minifigūrėlę su jai priklausančiu konstravimo skyriumi ar pagrindo plokšte.
- **Prieš dedant** — Įterpia kiekvienos minifigūrėlės surinkimą prieš pat žingsnį, kuriame ji įdedama į sceną.

---

## Susijusios temos

- [Modelių importavimas ir importavimo vedlys](./importing-models.md)
- [Puslapio lūžiai, sujungimas ir žingsnio pastabos](../editing/page-breaks-and-layout.md)
- [Trikčių šalinimas ir modelio problemos](../reference/troubleshooting.md)

---

[← Ankstesnis: Modelių importavimas ir importavimo vedlys](./importing-models.md) · [Naudotojo vadovas](../README.md) · [Kitas: Puslapių ir žingsnių naršymas →](./navigating-pages.md)
