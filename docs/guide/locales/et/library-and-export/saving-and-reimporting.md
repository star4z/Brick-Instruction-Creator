[Kasutusjuhend](../README.md) › Kogu, projektid ja eksport

# Projektide salvestamine ja nutikas uuesti importimine

Hoia oma töö brauseris automaatselt kaitstuna, arhiveeri teisaldatavaid `.biw` projektifaile ja impordi muudetud mudeleid uuesti ilma juhendi paigutust kaotamata.

---

## Brauseri automaatsalvestus

Töötamise ajal salvestab Brick Instruction Works aktiivse juhendi automaatselt brauseri kohalikku **IndexedDB** mällu. Kui värskendad lehte või sulged ja avad vahelehe uuesti, avaneb juhend täpselt sealt, kus pooleli jäid.

> **Vihje:** Brauseri automaatsalvestus on mugav aktiivsete seansside jaoks, kuid pikaajaliseks varundamiseks või seadmete vahel jagamiseks ekspordi alati `.biw` projektifail.

---

## `.biw` projektide eksportimine ja avamine

1. Klõpsa vasakus külgmenüüs **Ekspordi projekt (.biw)** (või vajuta `Ctrl/⌘+S`).
2. Salvestatud projekti hilisemaks avamiseks klõpsa tervitusekraanil **Impordi projekt**, vali külgmenüüst **Impordi mudel või projekt…** (`Ctrl/⌘+O`) või lohista `.biw` fail aknasse.

### Mis on salvestatud `.biw` faili sisse?

`.biw` fail on iseseisev teisaldatav arhiiv, mis sisaldab:

- Lähtemudelit ja loodud sammude hierarhiat.
- Kõiki semantilisi sammu seadeid (kohandatud kaameranurgad, suum/kadreering, lahtivõetud `X/Y/Z` osanihked, sunnitud/peidetud paigutusnooled, hingede asendid, kinnitatud leheküljepiirid ja sammu märkmed).
- Lehekülje seadeid, sammuvahemike gruppe, kaane/tagakaane metaandmeid, autori logosid ja aktiivset kohandatud teemat (sh üles laaditud fonte).
- Mudelis kasutatavaid manustatud `.dat` osakujundeid ja trükimustreid, nii et projekt avaneb puhtalt ka teises arvutis — isegi võrguühenduseta.

---

## Nutikas uuesti importimise võrdlus

Avastasid oma mudelis väikese konstruktsioonilise paranduse pärast seda, kui olid tund aega kaameranurki ja leheküljepiire viimistlenud? Sul ei ole vaja otsast alustada:

1. Uuenda ja salvesta `.io`, `.ldr` või `.mpd` fail BrickLink Studios või LDraw redaktoris.
2. Kui senine juhend on Brick Instruction Worksis avatud, klõpsa **Impordi mudel või projekt…** (`Ctrl/⌘+O`) ja vali uuendatud fail.
3. Brick Instruction Works sobitab muutumatud sammud semantiliselt nende osade koostise järgi ning säilitab igal sobival sammul sinu kaameranurgad, leheküljepiirid, nihked ja teemaseaded.

---

## Seotud teemad

- [Mudelite importimine ja Impordiviisard](../getting-started/importing-models.md)
- [Eksport ja printimine](./exporting-and-printing.md)
- [Sammu kaamera ja kadreerimine](../editing/camera-and-framing.md)

---

[← Eelmine: Eksport ja printimine](./exporting-and-printing.md) · [Kasutusjuhend](../README.md) · [Järgmine: Rakenduse seaded →](../reference/app-settings.md)
