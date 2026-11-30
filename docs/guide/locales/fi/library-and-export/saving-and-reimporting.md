[Käyttöopas](../README.md) › Kirjasto, projektit ja vienti

# Projektien tallennus ja älykäs uudelleentuonti

Pidä työsi turvassa automaattisesti selaimessa, arkistoi siirrettäviä `.biw`-projektitiedostoja ja tuo päivitetyt mallit uudelleen menettämättä ohjeen asettelua.

---

## Selaimen automaattinen tallennus

Työskennellessäsi Brick Instruction Works tallentaa aktiivisen ohjeen automaattisesti selaimesi paikalliseen **IndexedDB**-tallennustilaan. Jos päivität sivun tai suljet ja avaat välilehden uudelleen, ohje avautuu täsmälleen siitä, mihin jäit.

> **Vinkki:** Selaimen automaattinen tallennus on kätevä aktiivisiin istuntoihin, mutta vie aina `.biw`-projektitiedosto pitkäaikaista varmuuskopiointia tai laitteiden välistä jakamista varten.

---

## `.biw`-projektien vienti ja avaaminen

1. Napsauta vasemman sivuvalikon kohtaa **Vie projekti (.biw)** (tai paina `Ctrl/⌘+S`).
2. Avataksesi tallennetun projektin myöhemmin napsauta tervetulonäkymässä **Tuo projekti**, valitse sivuvalikosta **Tuo malli tai projekti…** (`Ctrl/⌘+O`) tai vedä ja pudota `.biw`-tiedosto ikkunaan.

### Mitä `.biw`-tiedosto sisältää?

`.biw`-tiedosto on itsenäinen, siirrettävä arkisto, joka sisältää:

- Alkuperäisen palikkamallin ja luodun vaihehierarkian.
- Jokaisen semanttisen vaihekohtaisen ohituksen (mukautetut kamerakulmat, zoomauksen/rajauksen, räjäytetyt `X/Y/Z`-osasiirrot, pakotetut/piilotetut sijoitusnuolet, sarana-asennot, kiinnitetyt sivunvaihdot ja vaihemuistiinpanot).
- Sivun asetukset, vaihealueen ryhmät, etu- ja takakannen metatiedot, tekijälogot sekä aktiivisen mukautetun teeman (mukaan lukien ladatut mukautetut fontit).
- Mallin käyttämät upotetut `.dat`-osamuodot ja painetut kuviot, jotta projekti avautuu puhtaasti toisella tietokoneella – myös ilman verkkoyhteyttä.

---

## Älykäs uudelleentuonti

Huomasitko pienen rakenteellisen korjauksen MOC-mallissasi käytettyäsi tunnin kamerakulmien ja sivunvaihtojen viimeistelyyn? Sinun ei tarvitse aloittaa alusta:

1. Päivitä ja tallenna `.io`-, `.ldr`- tai `.mpd`-tiedostosi BrickLink Studiossa tai LDraw-editorissasi.
2. Kun nykyinen ohje on auki Brick Instruction Worksissa, napsauta **Tuo malli tai projekti…** (`Ctrl/⌘+O`) ja valitse päivitetty tiedosto.
3. Brick Instruction Works tunnistaa muuttumattomat vaiheet semanttisesti niiden osakoostumuksen perusteella ja säilyttää kamerakulmat, sivunvaihdot, esityssiirrot sekä teema-asetukset jokaisessa vastaavassa vaiheessa.

---

## Aiheeseen liittyvää

- [Mallien tuonti ja ohjattu tuonti](../getting-started/importing-models.md)
- [Vienti ja tulostus](./exporting-and-printing.md)
- [Vaiheen kamera ja rajaus](../editing/camera-and-framing.md)

---

[← Edellinen: Vienti ja tulostus](./exporting-and-printing.md) · [Käyttöopas](../README.md) · [Seuraava: Sovelluksen asetukset →](../reference/app-settings.md)
