[Käyttöopas](../README.md) › Aloittaminen

# Vaiheiden luonti ja ositus

Hallitse, miten **Brick Instruction Works** jakaa palikkamallisi rakennettaviin lukuihin, alikokoonpanoihin ja minihahmo-ohjeisiin.

---

## Vaiheiden luonnin avaaminen

- **Tuonnin aikana:** Napsauta **Ositus**-riviä [Ohjatussa tuonnissa](./importing-models.md).
- **Tuonnin jälkeen:** Napsauta vasemman sivuvalikon kohtaa **Vaiheiden luonti** järjestelläksesi ja luodaksesi vaiheet uudelleen milloin tahansa.

![Vaiheiden luonti -ikkuna, jossa näkyvät 3D-mallin esikatselu, rakentamisen jäsentelyvaihtoehdot ja minihahmosäätimet](../../../../images/guide/desktop/step-generation.png)

---

## Interaktiivinen 3D-osituksen esikatselu

Valintaikkunan vasen puolisko renderöi reaaliaikaisen 3D-esikatselun mallistasi:

- **Vedä** pyörittääksesi, **vieritä / nipistä** zoomataksesi ja **panoroi** tutkiaksesi kaikki sivut.
- Kun valitset moniosaisen ehdotuksen (suurille tai pitkänomaisille malleille), osiot irtoavat hieman toisistaan, jotta näet tarkalleen, mihin lukurajat osuvat.
- Napsauta 3D-näkymän oikeassa yläkulmassa olevaa **palettipainiketta** vaihtaaksesi **osiovärien** (joka korostaa kunkin luvun) ja **palikkavärien** välillä.

---

## Rakentamisen jäsentelyvaihtoehdot

Brick Instruction Works analysoi mallisi fyysisen liitosgraafin (nupit, vastanupit, SNOT-sivunupit, tangot, klipsit, Technic-tapit/akselit ja saranat) ja tarjoaa sopivimmat jäsentelytilat:

- **Yksi yhtenäinen rakennus** — Luo siistit, kellumattomat vaiheet yhdessä yhtenäisessä järjestyksessä ja erottaa automaattisesti toistuvat alikokoonpanot (`2×`, `4×`) sekä SNOT-moduulit nostoihin.
- **Säilytä tiedoston nykyiset vaiheet** *(näkyy, kun `.io`-/`.ldr`-/`.mpd`-tiedosto sisältää `STEP`-merkintöjä)* — Säilyttää lähdetiedostoon tallennetut tarkat vaiherajat ilman uudelleenositusta.
- **Automaattiset ositusehdotukset** *(näkyvät suurille, korkeille tai pitkänomaisille malleille)* — Geometriasta riippuen voit nähdä myös:
  - **Irrotettavat alikokoonpanot** — Erottaa luonnolliset modulaariset osiot, joita yhdistää vain muutama liitospiste.
  - **Modulaariset kerrokset** — Jakaa monikerroksiset rakennukset siististi kerrostasoittain.
  - **Etu- ja takapuoliskot** tai **Pohja-alan neljännekset** — Jakaa pitkät ajoneuvot tai leveät kokonaisuudet hallittaviin rakennuslukuihin.
  - **Jako pohjalevyittäin** — Jäsentää usean pohjalevyn rakennelmat pohjalevy kerrallaan.

---

## Minihahmovaiheet ja sijoittelu

Kun mallisi sisältää minihahmoja, Rakentamisen jäsentelyn alle ilmestyy kaksi erillistä säädintä:

### Minihahmovaiheet

- **Räjäytetty** *(oletus)* — Virallinen pinottu minihahmonosto kaulanuppiin kohdistetuilla kohdistusnuolilla.
- **Vaihe vaiheelta** — Rakentaa kunkin minihahmon peräkkäisissä vaiheissa.
- **Klassinen** — Tiivis yksivaiheinen minihahmon kokoaminen.

### Minihahmojen sijoittelu

- **Alussa** *(oletus)* — Sijoittaa minihahmojen rakentamisen ohjeen alkuun nykyaikaisten virallisten vihkojen tapaan.
- **Pussi / osio** — Ryhmittelee kunkin minihahmon vastaavaan rakennusosioon tai pohjalevyyn.
- **Ennen sijoitusta** — Lisää kunkin minihahmon rakennusvaiheen välittömästi ennen sen asettamista malliin.

---

## Aiheeseen liittyvää

- [Mallien tuonti ja ohjattu tuonti](./importing-models.md)
- [Sivunvaihdot, yhdistäminen ja vaihemuistiinpanot](../editing/page-breaks-and-layout.md)
- [Vianmääritys ja mallin ongelmat](../reference/troubleshooting.md)

---

[← Edellinen: Mallien tuonti ja ohjattu tuonti](./importing-models.md) · [Käyttöopas](../README.md) · [Seuraava: Sivujen ja vaiheiden selaaminen →](./navigating-pages.md)
