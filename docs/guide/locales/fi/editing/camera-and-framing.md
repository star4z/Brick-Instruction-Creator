[Käyttöopas](../README.md) › Ohjeen muokkaaminen

# Vaiheen kamera ja rajaus

Säädä minkä tahansa vaiheen kuvakulmaa, alapuolen kääntöä, zoomausta ja rajausta – tai kopioi kamerakulma useisiin vaiheisiin – vaikuttamatta myöhempien sivujen asetteluun.

---

## Automaattinen kameran optimointi

Kun ohje luodaan, Brick Instruction Works suorittaa globaalin Viterbi-optimoinnin valitakseen kanoniset 3/4-isometriset kuvakulmat (mukaan lukien alapuolen käännöt tarvittaessa), jotka pitävät uudet osat selkeästi näkyvissä ja minimoivat turhat mallin käännöt. Kääntömerkit ilmestyvät automaattisesti aina, kun kuvakulma vaihtuu vaiheiden välillä.

---

## Yksittäisen vaiheen kameran säätäminen

1. Siirry vaihesivulle ja napsauta alapalkin tilatelakassa **Vaihe** (tai paina `3`).
2. Monivaihesivuilla napsauta vaihepainiketta (`Vaihe 1`, `Vaihe 2`, …) tai paina `[` / `]` valitaksesi muokattavan vaiheen.
3. Varmista, että **Kamera**-välilehti on valittuna:

![Vaihe-tilan kelluva kortti, jossa on 3D-pyöritys, Ylhäältä/Alhaalta-näkymä, kiertopainikkeet, zoomaus, rajaus ja Käytä kameraa vaiheisiin](../../../../images/guide/desktop/step-mode.png)

**Kamera**-välilehdellä voit:

- **Pyörittää 3D-mallia vetämällä** — Napsauta ja vedä suoraan vaiheen 3D-mallin päällä lukitaksesi minkä tahansa mukautetun kulman.
- **Näkymä (`Ylhäältä` / `Alhaalta`)** (`F`) — Vaihda yläpuolen (`+30°`) ja alapuolen (`−30°`) kuvakulman välillä.
- **Kierrä (`−90°` / `+90°`)** (`Q` / `E`) — Kierrä sulavasti kanonisten 90° isometristen kulmien välillä.
- **Zoom (`−` / `+`)** — Lähennä tai loitonna aktiivista mallia vaiheruudussaan.
- **Rajaus** — Valitse **Auto**, **Lähikuva**, **Aluerajaus** (keskittyy tiukasti uusien osien kiinnitysalueeseen) tai **Koko malli**.
- **Palauta** (`R`) — Näkyy kiertopainikkeiden vieressä aina, kun mukautettu kameraohitus on käytössä, jotta voit palauttaa automaattisen kameran yhdellä napsautuksella.

> **Huom:** Huomaa `Tämä vaihe` -laajuusmerkki – kameramuokkaukset pysyvät sidottuina kyseisen vaiheen semanttiseen `StepId`-tunnukseen, joten aiempien vaiheiden lisääminen tai jakaminen ei koskaan siirrä kameraohitusta väärään vaiheeseen.

---

## Kameran käyttäminen useisiin vaiheisiin

Säilyttääksesi saman kuvakulman vaihesarjan läpi napsauta Kamera-kortin alaosassa **Käytä kameraa vaiheisiin…**:

![Käytä kameraa vaiheisiin -ikkuna kuvakulman kopioimiseksi vaihealueelle](../../../../images/guide/desktop/apply-camera-range.png)

- Käytä **kaksikahvaista alueen liukusäädintä**, pikavalintapainikkeita (**Tästä vaiheesta eteenpäin**, **Tämä alimalli**, **Kaikki vaiheet**) tai napsauta / `Shift+napsauta` yksittäisiä vaiherivejä luodaksesi yhtenäisiä tai epäyhtenäisiä valintoja.
- Valitse halutessasi **Kopioi myös zoomaus ja rajaus** kopioidaksesi sekä kuvakulman että rajauksen valituille vaiheille.
- Napsauta **Käytä kameraa N vaiheeseen** soveltaaksesi muutoksen yhdellä kumottavalla toiminnolla.

---

## Aiheeseen liittyvää

- [Sivunvaihdot, yhdistäminen ja vaihemuistiinpanot](./page-breaks-and-layout.md)
- [Etukansi ja Rakennus valmis -sivut](./cover-and-complete-pages.md)
- [Pikanäppäimet](../reference/keyboard-shortcuts.md)

---

[← Edellinen: Sivujen ja vaiheiden selaaminen](../getting-started/navigating-pages.md) · [Käyttöopas](../README.md) · [Seuraava: Sivunvaihdot, yhdistäminen ja vaihemuistiinpanot →](./page-breaks-and-layout.md)
