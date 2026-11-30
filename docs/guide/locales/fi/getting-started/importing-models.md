[Käyttöopas](../README.md) › Aloittaminen

# Mallien tuonti ja ohjattu tuonti

Tuo BrickLink Studio- (`.io`), LDraw- (`.ldr` / `.mpd`) tai tallennetut `.biw`-projektitiedostot **Brick Instruction Works** -sovellukseen ja tarkista projektin oletusasetukset ennen vaiheiden luontia.

---

## Tuetut tiedostomuodot

| Muoto | Kuvaus |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Täysi tuki Studio-malleille, alimalleille, upotetuille mukautetuille osille ja painetuille kuvioille (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Yksi- ja moniosaiset LDraw-tiedostot, mukaan lukien `!TEXMAP` / `!DATA`-kuviot ja valmiit `0 STEP` -merkinnät. |
| **Brick Instruction Works -projekti (`.biw`)** | Siirrettävä projektiarkisto, joka sisältää mallin, vaihekohtaiset ohitukset, kamerakulmat, mukautetut teemat, fontit ja välimuistiin tallennetun osageometrian. |

### Tiedoston tuominen

1. Napsauta tervetulonäkymässä **Tuo mallitiedosto** tai vedä ja pudota tiedosto arkille.
2. Kun malli on jo avoinna, napsauta sivuvalikossa **Tuo malli tai projekti…** (tai paina `Ctrl/⌘+O`).

> **Vinkki:** Päivitetyn `.io`-/`.ldr`-/`.mpd`-tiedoston tuominen avoimen projektin päälle käynnistää [älykkään uudelleentuonnin](../library-and-export/saving-and-reimporting.md), joka säilyttää kamerakulmat, sivunvaihdot ja ohitukset muuttumattomissa vaiheissa.

---

## Puuttuvien osien tarkistus

Ennen vaiheiden analysointia Brick Instruction Works tarkistaa, löytyvätkö kaikki viitatut osamuodot ja painetut kuviot selaimesi paikallisesta Palikkakirjastosta. Jos jotain puuttuu, näyttöön tulee **Puuttuvat osat** -valintaikkuna:

![Puuttuvat osat -ikkuna, jossa luetellaan puuttuvat osat ennen vaiheiden luontia](../../../../images/guide/desktop/missing-parts.png)

Tästä ikkunasta voit:

- **Hae puuttuvat osat** — Lataa viralliset ja epäviralliset LDraw-muodot automaattisesti verkkopeileistä (tallennetaan paikallisesti selaimen välimuistiin tulevia tuonteja varten).
- **Ohita ja jatka** — Jatka heti siistillä paikkamerkkigeometrialla puuttuville osille (voit aina hakea tai tuoda `.dat`-tiedostoja myöhemmin [Palikkakirjastossa](../library-and-export/bricks-library.md)).
- **Peruuta** — Keskeytä tuonti muuttamatta avointa projektia.

> **Huom:** Voit vaihtaa tämän kyselyn tilaan **Hae automaattisesti** tai **Älä hae koskaan** [Sovelluksen asetuksissa](../reference/app-settings.md).

---

## Ohjattu tuonti

Uusia malleja tuotaessa **Ohjattu tuonti** näyttää vain luku -yhteenvedon projektitason oletuksista, joita käytetään uudessa ohjeessasi:

![Ohjattu tuonti, jossa näkyvät osituksen, teeman, tekstin ja merkintöjen, renderöintityylin sekä sivumuodon oletukset](../../../../images/guide/desktop/import-wizard.png)

Napsauta mitä tahansa riviä mukauttaaksesi sitä ennen vaiheiden luontia (jokaisen asetussivun vasemmassa yläkulmassa on `←`-paluunuoli takaisin ohjattuun tuontiin):

1. **Ositus** — Avaa [Vaiheiden luonnin](./step-generation.md) rakentamisen jäsentelyn ja minihahmovalintojen säätöön.
2. **Teema** — Avaa [Teemavalitsimen ja -editorin](../styling-and-layout/themes-and-styles.md) visuaalisen esiasetuksen tai mukautetun teeman valintaan.
3. **Teksti ja merkinnät** — Avaa [Sivun asetukset](../styling-and-layout/page-setup.md) vaihtaaksesi **Sanattoman** (oletusarvoinen virallinen kuvaketila) ja **Tekstimerkinnöillä** -tilan välillä.
4. **Renderöintityyli** — Avaa [Tyyli ja teemat](../styling-and-layout/themes-and-styles.md) valaistuksen (`Litteä`, `Vakio`, `Studio`), osien ääriviivojen, aiempien osien häivytyksen ja sijoitusnuolten määrittämiseen.
5. **Sivumuoto** — Avaa [Sivun asetukset](../styling-and-layout/page-setup.md) valitaksesi `Sovita ruutuun` tai fyysisen tulostuskoon (`Letter`, `A4`, mukautettu) ja suunnan.

Kun kaikki näyttää hyvältä, napsauta **Luo ohje**.

> **Vinkki:** Haluatko ohittaa ohjatun tuonnin yksinkertaisissa malleissa tai siirtyä aina suoraan työtilaan? Määritä **Näytä ohjattu tuonti tuotaessa** (`Aina`, `Tarvittaessa` tai `Ei koskaan`) [Sovelluksen asetuksissa](../reference/app-settings.md).

---

## Aiheeseen liittyvää

- [Vaiheiden luonti ja ositus](./step-generation.md)
- [Palikkakirjasto](../library-and-export/bricks-library.md)
- [Projektien tallennus ja älykäs uudelleentuonti](../library-and-export/saving-and-reimporting.md)

---

[← Edellinen: Tervetuloa ja työtilan esittely](./welcome-and-workspace.md) · [Käyttöopas](../README.md) · [Seuraava: Vaiheiden luonti ja ositus →](./step-generation.md)
