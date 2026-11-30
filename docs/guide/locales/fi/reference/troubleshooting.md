[Käyttöopas](../README.md) › Asetukset ja viiteopas

# Vianmääritys ja mallin ongelmat

Selvitä kelluvat osat, puuttuvat LDraw-muodot ja fyysisen tulostusmittakaavan varoitukset – ja opi luomaan tämän käyttöoppaan kuvakaappaukset uudelleen.

---

## Mallin ongelmien tarkastaja

Aina kun Brick Instruction Works havaitsee diagnostiikkavaroituksen – kuten todella kelluvat (kiinnittämättömät) osat, puuttuvat osamuodot, liitostoleranssivaroitukset tai valitulle fyysiselle paperikoolle liian pienet vaiheet – vasemman sivuvalikon **Mallin ongelmat** -painikkeeseen (ja pienennettyyn valikkokuvakkeeseen) ilmestyy merkki.

Avaa **Mallin ongelmat** tehdäksesi seuraavat:

- Tarkastele luokiteltua luetteloa kaikista havaituista ongelmista.
- Hyppää suoraan kyseiseen vaiheeseen tai osaan.
- Avaa [Palikkakirjasto](../library-and-export/bricks-library.md) tai [Sivun asetukset](../styling-and-layout/page-setup.md) varoituksen ratkaisemiseksi.

---

## Yleiset ongelmat ja ratkaisut

### Osat näyttävät laatikkomaisilta tai puuttuvat

Jos malli viittaa harvinaisiin, epävirallisiin tai hiljattain julkaistuihin osiin, joita ei vielä ole selaimesi välimuistissa:

![Puuttuvat osat -ikkuna, jossa luetellaan puuttuvat osat ennen vaiheiden luontia](../../../../images/guide/desktop/missing-parts.png)

1. Napsauta **Hae puuttuvat osat verkosta** kysyttäessä tuonnin aikana, **tai**
2. Avaa **Palikkakirjasto → Hae ja tuo** hakeaksesi puuttuvat osat aktiiviselle mallille, ladataksesi aloituspakkauksia tai tuodaksesi paikallisen LDraw `complete.zip` / `.dat` -tiedoston.

### Kelluvien osien varoitukset

Brick Instruction Works rakentaa fyysisen hybridiliitosgraafin (nupit, vastanupit, SNOT-sivunupit, tangot/klipsit, Technic-tapit/akselit ja saranat). Jos osa merkitään kelluvaksi:

- Tarkista BrickLink Studiossa tai LDraw-editorissa, että osa on kiinnitetty puhtaasti (ei nupin murto-osan verran sivussa), ja tuo malli uudelleen [älykkäällä uudelleentuonnilla](../library-and-export/saving-and-reimporting.md).
- Tarkoituksella irtonaiset tarvikkeet tai hahmot Brick Instruction Works erottaa automaattisesti omiksi järjestyksessä oleviksi rakennusvaiheikseen.

### Vaiheet liian pieniä tulostukseen

Kun vaihdat tilasta `Sovita ruutuun` fyysiseen paperikokoon (`Letter`, `A4` jne.), Sivun asetukset tarkistaa, että jokainen vaihe täyttää mukavan tulostusmittakaavan (`>= 0,5 cm` per nuppi). Jos varoitus ilmestyy:

- Vähennä ruudukkotiheyttä (esimerkiksi `1` tai `2` vaihetta sivulla) yleisesti [Sivun asetuksissa](../styling-and-layout/page-setup.md) tai paikallisesti **Vaihealueen ryhmällä**, **tai**
- Vaihda suurempaan paperikokoon (kuten `Tabloid` tai `A3`).

---

## Käyttöoppaan kuvakaappausten uudelleenluonti (Kehittäjät)

Jokainen `docs/images/manual/`-kansion kuvakaappaus otetaan deterministisesti tuotantokäännöksestä Playwrightilla. Käännöksen (`npm run build`) jälkeen voit päivittää kaikki 23 kuvakaappausta komennolla:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Aiheeseen liittyvää

- [Palikkakirjasto](../library-and-export/bricks-library.md)
- [Sivun asetukset ja vihkoasettelu](../styling-and-layout/page-setup.md)
- [Projektien tallennus ja älykäs uudelleentuonti](../library-and-export/saving-and-reimporting.md)

---

[← Edellinen: Mobiili- ja kosketusergonomia](./mobile-and-touch.md) · [Käyttöopas](../README.md)
