[Kasutusjuhend](../README.md) › Juhendi redigeerimine

# Sammu kaamera ja kadreerimine

Reguleeri mis tahes sammu vaatenurka, alumise vaate pööramist, suumi ja kärpimist — või kopeeri kaameranurk sammuvahemikule — ilma järgmiste lehtede paigutust mõjutamata.

---

## Automaatne kaamera optimeerimine

Juhendi loomisel käivitab Brick Instruction Works globaalse Viterbi optimeerimise, et valida kanoonilised 3/4 isomeetrilised vaatenurgad (sh vajadusel alumised vaated), mis hoiavad lisatavad osad selgelt nähtaval ja minimeerivad mudeli tarbetut pööramist. Pööramismärgid ilmuvad automaatselt alati, kui vaatenurk sammude vahel muutub.

---

## Ühe sammu kaamera reguleerimine

1. Liigu sammulehele ja klõpsa alumisel režiimidokil **Samm** (või vajuta `3`).
2. Mitme sammuga lehtedel klõpsa sammu kiibil (`Samm 1`, `Samm 2`, …) või vajuta `[` / `]`, et valida muudetav samm.
3. Veendu, et valitud on vahekaart **Kaamera**:

![Sammurežiimi hõljuv kaart 3D-pööramise, ülemise/alumise vaate, pööramisnuppude, suumi, kadreerimise ja „Rakenda kaamera sammudele“ nupuga](../../../../images/guide/desktop/step-mode.png)

Vahekaardil **Kaamera** saad teha järgmist:

- **Lohista 3D-mudelit pööramiseks** — Klõpsa ja lohista otse sammu 3D-mudelil, et lukustada mis tahes kohandatud nurk.
- **Vaade (`Ülevalt` / `Alt`)** (`F`) — Lülitu ülemise (`+30°`) ja alumise (`−30°`) vaatenurga vahel.
- **Pööra (`−90°` / `+90°`)** (`Q` / `E`) — Pööra sujuvalt kanooniliste 90° isomeetriliste vaadete vahel.
- **Suum (`−` / `+`)** — Suumi aktiivset mudelit sammu lahtris lähemale või kaugemale.
- **Kadreerimine** — Vali **Automaatne**, **Lähivaade**, **Piirkondlik kärpimine** (keskendub täpselt uute osade kinnitusalale) või **Täismudel**.
- **Lähtesta** (`R`) — Ilmub pööramisnuppude kõrvale alati, kui kohandatud kaamera on aktiivne, võimaldades automaatse kaamera ühe klõpsuga taastada.

> **Märkus:** Pane tähele ulatuse märki `See samm` — kaameramuudatused jäävad seotuks selle sammu semantilise `StepId`-ga, nii et varasemate sammude lisamine või poolitamine ei nihuta kunagi kaamera seadet valele sammule.

---

## Kaamera rakendamine mitmele sammule

Ühtse vaatenurga hoidmiseks sammude jadas klõpsa kaamerakaardi allosas **Rakenda kaamera sammudele…**:

![Dialoog „Rakenda kaamera sammudele“ vaatenurga kopeerimiseks sammuvahemikule](../../../../images/guide/desktop/apply-camera-range.png)

- Kasuta **kahe käepidemega vahemikuliugurit**, kiirvalikunuppe (**Sellest sammust edasi**, **See alammudel**, **Kõik sammud**) või klõpsa / `Shift+klõps` üksikutel sammuridadel, et koostada järjestikuseid või katkendlikke valikuid.
- Soovi korral märgi **Kopeeri ka suum ja kadreering**, et kopeerida valitud sammudele nii vaatenurk kui ka kadreering.
- Klõpsa **Rakenda kaamera N sammule**, et rakendada muudatus ühe tagasivõetava toiminguna.

---

## Seotud teemad

- [Leheküljepiirid, ühendamine ja sammu märkmed](./page-breaks-and-layout.md)
- [Esikaas ja „Ehitus valmis“ lehed](./cover-and-complete-pages.md)
- [Kiirklahvid](../reference/keyboard-shortcuts.md)

---

[← Eelmine: Lehtedel ja sammudel liikumine](../getting-started/navigating-pages.md) · [Kasutusjuhend](../README.md) · [Järgmine: Leheküljepiirid, ühendamine ja sammu märkmed →](./page-breaks-and-layout.md)
