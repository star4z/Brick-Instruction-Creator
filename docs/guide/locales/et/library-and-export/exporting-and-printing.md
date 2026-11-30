[Kasutusjuhend](../README.md) › Kogu, projektid ja eksport

# Eksport ja printimine

Ekspordi valmis juhend trükivalmis PDF-ina, iseseisva võrguühenduseta interaktiivse 3D HTML-vaaturina, brauseri trükiväljundina või sammudega LDraw / Studio mudelifailidena.

---

## Akna „Eksport ja printimine“ avamine

Klõpsa ülemisel paremal toiminguribal **Eksport** (või külgmenüüs **Eksport ja printimine**, või vajuta `Ctrl/⌘+P`):

![Aken „Eksport ja printimine“ PDF, interaktiivse 3D HTML, 3D-vaaturi eelvaate, printimise, LDraw MPD ja Studio IO valikutega](../../../../images/guide/desktop/export-modal.png)

Päises kuvatakse reaalajas kokkuvõte aktiivsest paberiformaadist, mõõtmetest, lehtede koguarvust ja brošüüri seadetest (nt *Brošüüri välisserva leheküljenumbrid*).

---

## Ekspordivormingud

### Ekspordi PDF-ina

Loob otse brauseris kõrge eraldusvõimega trükivalmis voogesitatava **PDF 1.4** dokumendi:

- Sisaldab PDF-i sisukorra järjehoidjaid, klõpsatavaid linke (sh kaane/tagakaane viitelinke) ja **`Ctrl+F` abil otsitavat teksti** (sammu numbrid ja osade ID-d).
- Voogesitab leht lehe haaval, et püsida mälusäästlik nii töölauabrauserites kui ka iOS Safaris / WebView's.
- Mobiilseadmetes pakub otse allalaadimise kõrval ka süsteemset nuppu **Jaga / Salvesta / AirPrint**.

### Ekspordi interaktiivne 3D-vaatur (HTML)

Ekspordib ühe iseseisva võrguühenduseta `.html` faili, mille igaüks saab brauseris avada — paigaldust ega internetiühendust pole vaja:

- Eemaldab WebGL-osade võrkude duplikaadid ja manustab trükimustrid, hoides faili mahu väiksena.
- Võimaldab ehitajatel vabalt **3D-s pöörata, nihutada ja suumida** igal sammulehel, esikaanel ja „Ehitus valmis“ lehel ning sisaldab interaktiivset **Osade otsijat**.

### Interaktiivse 3D-vaaturi eelvaade

Käivitab täpselt sama interaktiivse 3D-vaaturi kohe täisekraanil Brick Instruction Worksi sees (saadaval ka otse külgmenüüst), ülemises paremas nurgas nupuga **Laadi HTML alla**.

### Prindi

Avab brauseri süsteemse printimisdialoogi puhaste `@media print` stiilidega, mis peidavad kogu redaktori liidese ja säilitavad täpsed lehemõõtmed.

### LDraw (`.mpd`) ja Studio (`.io`)

Ekspordib klotsimudeli tagasi koos kõigi arvutatud sammude, alammudelite peatükkide ja ülesehitusega, et saaksid jätkata redigeerimist LDraw tööriistades või BrickLink Studios.

---

## Seotud teemad

- [Projektide salvestamine ja nutikas uuesti importimine](./saving-and-reimporting.md)
- [Lehekülje seaded ja brošüüri paigutus](../styling-and-layout/page-setup.md)
- [Mobiili- ja puuteergonoomika](../reference/mobile-and-touch.md)

---

[← Eelmine: Klotside kogu](./bricks-library.md) · [Kasutusjuhend](../README.md) · [Järgmine: Projektide salvestamine ja nutikas uuesti importimine →](./saving-and-reimporting.md)
