[Naudotojo vadovas](../README.md) › Biblioteka, projektai ir eksportavimas

# Eksportavimas ir spausdinimas

Eksportuokite paruoštą instrukciją kaip spaudai parengtą PDF, savarankišką neprisijungus veikiančią interaktyvią 3D HTML peržiūros priemonę, naršyklės spausdinimo vaizdą arba į žingsnius suskirstytus LDraw / Studio modelio failus.

---

## Eksportavimo ir spausdinimo atidarymas

Viršutinėje dešiniojoje veiksmų juostoje spustelėkite **Eksportuoti** (arba **Eksportuoti ir spausdinti** šoniniame meniu, arba paspauskite `Ctrl/⌘+P`):

![Eksportavimo ir spausdinimo langas, rodantis PDF, interaktyvaus 3D HTML, 3D peržiūros priemonės, spausdinimo, LDraw MPD ir Studio IO eksportavimo parinktis](../../../../images/guide/desktop/export-modal.png)

Antraštėje rodoma tiesioginė aktyvaus popieriaus formato, matmenų, bendro puslapių skaičiaus ir brošiūros nustatymų (pvz., *brošiūros išorinių puslapių numerių*) santrauka.

---

## Eksportavimo formatai

### Eksportuoti į PDF

Tiesiogiai naršyklėje sugeneruoja didelės raiškos, spaudai paruoštą srautinį **PDF 1.4** dokumentą:

- Apima PDF turinio žymes, spustelėjamas nuorodas (įskaitant priekinio ir galinio viršelio autorystės nuorodas) ir **`Ctrl+F` ieškomą tekstą** (žingsnių numerius ir detalių ID).
- Generuoja po vieną puslapį, kad saugiai naudotų atmintį tiek darbalaukio naršyklėse, tiek iOS Safari / WebViews.
- Mobiliuosiuose įrenginiuose šalia tiesioginio atsisiuntimo siūlo vietinį mygtuką **Bendrinti / Išsaugoti / AirPrint**.

### Eksportuoti 3D interaktyvią peržiūrą (HTML)

Eksportuoja vieną savarankišką, neprisijungus veikiantį `.html` failą, kurį bet kas gali atidaryti naršyklėje – nereikia jokio diegimo ar interneto ryšio:

- Pašalina pasikartojančius WebGL detalių tinklus ir įterpia atspausdintus lipdukus, kad failo dydis išliktų kompaktiškas.
- Leidžia konstruotojams laisvai **sukti, slinkti ir keisti mastelį 3D erdvėje** kiekviename žingsnių, viršelio ir baigimo puslapyje, taip pat turi interaktyvią **Detalių paiešką**.

### Peržiūrėti 3D interaktyvią peržiūrą

Iškart paleidžia tikslią interaktyvią 3D peržiūros priemonę viso ekrano perdangoje pačioje **Brick Instruction Works** programoje (taip pat pasiekiama tiesiogiai iš šoninio meniu), su mygtuku **Atsisiųsti HTML** viršutiniame dešiniajame kampe.

### Spausdinti

Atidaro jūsų naršyklės vietinį spausdinimo langą su švariu `@media print` puslapio stiliumi, kuris paslepia visus redaktoriaus elementus ir išsaugo tikslius puslapio matmenis.

### LDraw (`.mpd`) ir Studio (`.io`)

Eksportuoja jūsų kaladėlių modelį atgal su visais apskaičiuotais žingsniais, pomodelių skyriais ir išsaugota struktūra, kad galėtumėte tęsti redagavimą LDraw įrankiuose arba BrickLink Studio.

---

## Susijusios temos

- [Projektų išsaugojimas ir išmanusis pakartotinis importavimas](./saving-and-reimporting.md)
- [Puslapio sąranka ir brošiūros maketas](../styling-and-layout/page-setup.md)
- [Mobilusis ir lietimo patogumas](../reference/mobile-and-touch.md)

---

[← Ankstesnis: Kaladėlių biblioteka](./bricks-library.md) · [Naudotojo vadovas](../README.md) · [Kitas: Projektų išsaugojimas ir išmanusis pakartotinis importavimas →](./saving-and-reimporting.md)
