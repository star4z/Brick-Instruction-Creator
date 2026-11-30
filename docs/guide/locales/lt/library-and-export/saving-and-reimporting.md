[Naudotojo vadovas](../README.md) › Biblioteka, projektai ir eksportavimas

# Projektų išsaugojimas ir išmanusis pakartotinis importavimas

Automatiškai saugokite savo darbą naršyklėje, archyvuokite perkeliamus `.biw` projektų failus ir iš naujo importuokite atnaujintus modelius neprarasdami instrukcijos maketo.

---

## Automatinis išsaugojimas naršyklėje

Kol dirbate, **Brick Instruction Works** automatiškai išsaugo aktyvią instrukciją vietinėje naršyklės **IndexedDB** saugykloje. Jei atnaujinsite puslapį arba uždarysite ir vėl atidarysite naršyklės kortelę, jūsų instrukcija vėl atsidarys toje pačioje vietoje.

> **Patarimas:** Naršyklės automatinis išsaugojimas patogus aktyviems seansams, tačiau ilgalaikėms atsarginėms kopijoms arba dalijimuisi tarp įrenginių visada eksportuokite `.biw` projekto failą.

---

## `.biw` projektų eksportavimas ir atidarymas

1. Kairiajame šoniniame meniu spustelėkite **Eksportuoti projektą (.biw)** (arba paspauskite `Ctrl/⌘+S`).
2. Norėdami vėliau vėl atidaryti išsaugotą projektą, pradiniame ekrane spustelėkite **Importuoti projektą**, šoniniame meniu spustelėkite **Importuoti modelį arba projektą…** (`Ctrl/⌘+O`) arba nuvilkite `.biw` failą į langą.

### Kas saugoma `.biw` faile?

`.biw` failas yra savarankiškas perkeliamas archyvas, kuriame saugoma:

- Jūsų šaltinio kaladėlių modelis ir sugeneruota žingsnių hierarchija.
- Visos semantinės atskirų žingsnių išimtys (pasirinktiniai kameros kampai, mastelis / kadravimas, išskleisti `X/Y/Z` detalių atitraukimai, priverstinai rodomos / paslėptos montavimo rodyklės, lankstų padėtys, prifiksuoti puslapio lūžiai ir žingsnių pastabos).
- Puslapio sąranka, žingsnių intervalų grupės, priekinio / galinio viršelio metaduomenys, kūrėjo logotipai ir aktyvi pasirinktinė tema (įskaitant įkeltus pasirinktinius šriftus).
- Įterptos `.dat` detalių formos ir atspausdinti lipdukai, naudojami modelyje, kad projektas švariai atsidarytų kitame kompiuteryje – net ir neprisijungus.

---

## Išmanusis pakartotinis importavimas

Pastebėjote nedidelį konstrukcinį pataisymą savo modelyje po to, kai valandą derinote kameros kampus ir puslapio lūžius? Jums nereikia pradėti iš naujo:

1. Atnaujinkite ir išsaugokite `.io`, `.ldr` arba `.mpd` failą programoje BrickLink Studio arba savo LDraw redaktoriuje.
2. Kai esama instrukcija atidaryta programoje **Brick Instruction Works**, spustelėkite **Importuoti modelį arba projektą…** (`Ctrl/⌘+O`) ir pasirinkite atnaujintą failą.
3. **Brick Instruction Works** semantiškai sugretina nepakitusius žingsnius pagal jų detalių sudėtį ir kiekviename atitinkančiame žingsnyje išsaugo jūsų kameros kampus, puslapio lūžius, pateikimo atitraukimus ir temos nustatymus.

---

## Susijusios temos

- [Modelių importavimas ir importavimo vedlys](../getting-started/importing-models.md)
- [Eksportavimas ir spausdinimas](./exporting-and-printing.md)
- [Žingsnio kamera ir kadravimas](../editing/camera-and-framing.md)

---

[← Ankstesnis: Eksportavimas ir spausdinimas](./exporting-and-printing.md) · [Naudotojo vadovas](../README.md) · [Kitas: Programos nustatymai →](../reference/app-settings.md)
