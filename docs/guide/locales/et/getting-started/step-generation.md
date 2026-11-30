[Kasutusjuhend](../README.md) › Alustamine

# Sammude loomine ja jaotamine

Määra, kuidas **Brick Instruction Works** jagab sinu klotsimudeli ehitatavateks jaotisteks, alamsõlmedeks ja minifiguuride juhenditeks.

---

## Sammude loomise avamine

- **Importimise ajal:** Klõpsa [Impordiviisardis](./importing-models.md) real **Jaotamine**.
- **Pärast importimist:** Klõpsa vasakus külgmenüüs **Sammude loomine**, et samme igal ajal ümber korraldada ja uuesti luua.

![Sammude loomise aken 3D-mudeli eelvaate, ehituse ülesehituse ja minifiguuride juhtnuppudega](../../../../images/guide/desktop/step-generation.png)

---

## Interaktiivne 3D-jaotamise eelvaade

Dialoogi vasak pool renderdab sinu mudelist reaalajas 3D-eelvaate:

- **Lohista** pööramiseks, **keri / näpista** suumimiseks ja **nihuta**, et mudelit igast küljest vaadata.
- Kui valid mitme jaotisega ettepaneku (suurte või piklike mudelite puhul), nihkuvad jaotised õrnalt lahku, et näeksid täpselt, kust peatükkide piirid kulgevad.
- Klõpsa 3D-vaate ülemises paremas nurgas **paletinuppu**, et lülituda **jaotise värvide** (mis tõstavad iga peatüki esile) ja **osade värvide** vahel.

---

## Ehituse ülesehituse valikud

Brick Instruction Works analüüsib sinu mudeli füüsilist ühendusgraafi (nupud, vastasnupud, SNOT külgmised nupud, vardad, klambrid, Technic tihvtid/teljed ja hinged) ning pakub sobivaimaid režiime:

- **Üks pidev ehitus** — Loob ühes pidevas jadas puhtad, hõljuvate osadeta sammud ning eraldab korduvad alamsõlmed (`2×`, `4×`) ja SNOT-moodulid automaatselt viitekastidesse.
- **Säilita olemasolevad failisammud** *(kuvatakse, kui `.io`/`.ldr`/`.mpd` sisaldab `STEP`-märke)* — Säilitab lähtefailis salvestatud täpsed sammupiirid ilma uuesti jaotamata.
- **Automaatsed jaotusettepanekud** *(kuvatakse suurte, kõrgete või piklike mudelite puhul)* — Sõltuvalt geomeetriast võid näha ka järgmisi valikuid:
  - **Eraldatavad alamsõlmed** — Eraldab loomulikud moodulosad, mis on ühendatud minimaalsete kinnituspunktidega.
  - **Modulaarsed korrused** — Jagab mitmekorruselised hooned puhtalt korruste kaupa.
  - **Esi- ja tagapool** või **Aluspinna veerandid** — Jagab pikad sõidukid või laiad stseenid hallatavateks ehitusjaotisteks.
  - **Jaota alusplaatide kaupa** — Korraldab mitme alusplaadiga ehitused ühe alusplaadi kaupa.

---

## Minifiguuride sammud ja paigutus

Kui mudel sisaldab minifiguure, ilmuvad ehituse ülesehituse alla kaks spetsiaalset juhtelementi:

### Minifiguuri sammud

- **Lahtivõetud** *(vaikimisi)* — Ametlik virnastatud minifiguuri viitekast kaelanupu järgi joondatud nooltega.
- **Samm-sammult** — Ehitab iga minifiguuri järjestikuste sammudena.
- **Klassikaline** — Kompaktne ühesammuline minifiguuri kokkupanek.

### Minifiguuride paigutus

- **Alguses** *(vaikimisi)* — Paigutab minifiguuride ehituse juhendi algusse, nagu tänapäevastes ametlikes brošüürides.
- **Kott / Jaotis** — Rühmitab iga minifiguuri vastava ehitusjaotise või alusplaadiga.
- **Enne paigutamist** — Lisab iga minifiguuri ehituse vahetult enne sammu, kus see mudelisse paigutatakse.

---

## Seotud teemad

- [Mudelite importimine ja Impordiviisard](./importing-models.md)
- [Leheküljepiirid, ühendamine ja sammu märkmed](../editing/page-breaks-and-layout.md)
- [Tõrkeotsing ja mudeli probleemid](../reference/troubleshooting.md)

---

[← Eelmine: Mudelite importimine ja Impordiviisard](./importing-models.md) · [Kasutusjuhend](../README.md) · [Järgmine: Lehtedel ja sammudel liikumine →](./navigating-pages.md)
