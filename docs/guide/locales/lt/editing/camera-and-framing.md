[Naudotojo vadovas](../README.md) › Instrukcijos redagavimas

# Žingsnio kamera ir kadravimas

Reguliuokite bet kurio žingsnio žiūrėjimo kampą, apvertimą apačia į viršų, mastelį ir apkarpymą – arba nukopijuokite kameros rakursą keliems žingsniams – nepaveikdami vėlesnių puslapių maketo.

---

## Automatinis kameros optimizavimas

Generuojant instrukciją, **Brick Instruction Works** atlieka globalų Viterbi optimizavimą, kad parinktų kanoninius 3/4 izometrinius rakursus (įskaitant apvertimą apačia į viršų, kai to reikia), kurie aiškiai parodo naujai pridedamas detales ir kartu sumažina nereikalingų modelio pasukimų skaičių. Pasukimo indikatoriaus piktogramos rodomos automatiškai kiekvieną kartą, kai tarp žingsnių pasikeičia rakursas.

---

## Vieno žingsnio kameros reguliavimas

1. Pereikite į žingsnio puslapį ir apatinėje režimų juostoje spustelėkite **Žingsnis** (arba paspauskite `3`).
2. Kelių žingsnių puslapiuose spustelėkite žingsnio žetoną (`1 žingsnis`, `2 žingsnis`, …) arba paspauskite `[` / `]`, kad pasirinktumėte, kurį žingsnį redaguoti.
3. Įsitikinkite, kad pasirinktas skirtukas **Kamera**:

![Žingsnio režimo plūduriuojanti kortelė su tiesioginiu 3D sukimu velkant, viršaus / apačios vaizdu, pasukimo mygtukais, masteliu, kadravimu ir kameros taikymu žingsniams](../../../../images/guide/desktop/step-mode.png)

Skirtuke **Kamera** galite:

- **Vilkti 3D modelį sukimui** — Spustelėkite ir vilkite tiesiai ant žingsnio 3D modelio, kad užfiksuotumėte bet kokį pasirinktinį kampą.
- **Vaizdas (`Viršus` / `Apačia`)** (`F`) — Perjunkite tarp viršutinio (`+30°`) ir apatinio (`−30°`) rakursų.
- **Pasukti (`−90°` / `+90°`)** (`Q` / `E`) — Sklandžiai sukite tarp kanoninių 90° izometrinių rakursų.
- **Mastelis (`−` / `+`)** — Priartinkite arba atitolinkite aktyvų modelį jo žingsnio langelyje.
- **Kadravimas** — Pasirinkite tarp **Auto**, **Stambus planas**, **Srities apkarpymas** (glaudžiai sufokusuoja sritį, kurioje tvirtinamos naujos detalės) arba **Visas modelis**.
- **Atstatyti** (`R`) — Pasirodo šalia pasukimo mygtukų, kai aktyvi pasirinktinė kameros išimtis, kad vienu spustelėjimu atkurtumėte automatinę kamerą.

> **Pastaba:** Atkreipkite dėmesį į srities ženkliuką `Šis žingsnis` – kameros pakeitimai lieka susieti su to žingsnio semantiniu `StepId`, todėl ankstesnių žingsnių pridėjimas ar skaidymas niekada neperkelia kameros išimties į netinkamą žingsnį.

---

## Kameros taikymas keliems žingsniams

Norėdami išlaikyti vienodą kampą keliuose žingsniuose iš eilės, kameros kortelės apačioje spustelėkite **Taikyti kamerą žingsniams…**:

![Kameros taikymo žingsniams dialogo langas rakursui kopijuoti per žingsnių intervalą](../../../../images/guide/desktop/apply-camera-range.png)

- Naudokite **dviejų rankenėlių intervalo slankiklį**, greitojo pasirinkimo mygtukus (**Nuo šio žingsnio**, **Šis pomodelis**, **Visi žingsniai**) arba spustelėkite / `Shift+spustelėjimas` atskiras žingsnių eilutes, kad sudarytumėte vientisą ar atskirą pasirinkimą.
- Pasirinktinai pažymėkite **Taip pat kopijuoti mastelį ir kadravimą**, kad pasirinktiems žingsniams būtų pritaikytas tiek rakursas, tiek kadravimas.
- Spustelėkite **Taikyti kamerą N žingsniams**, kad pritaikytumėte vienu atšaukiamu veiksmu.

---

## Susijusios temos

- [Puslapio lūžiai, sujungimas ir žingsnio pastabos](./page-breaks-and-layout.md)
- [Priekinio viršelio ir baigimo puslapiai](./cover-and-complete-pages.md)
- [Spartieji klavišai](../reference/keyboard-shortcuts.md)

---

[← Ankstesnis: Puslapių ir žingsnių naršymas](../getting-started/navigating-pages.md) · [Naudotojo vadovas](../README.md) · [Kitas: Puslapio lūžiai, sujungimas ir žingsnio pastabos →](./page-breaks-and-layout.md)
