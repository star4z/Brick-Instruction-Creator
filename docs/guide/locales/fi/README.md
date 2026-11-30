# Brick Instruction Works — Käyttöopas

**Brick Instruction Works** muuntaa BrickLink Studio- (`.io`) ja LDraw-palikkamallit (`.ldr` / `.mpd`) selkeiksi, rakennettaviksi ja painovalmiiksi rakennusohjeiksi suoraan selaimessasi. Jokainen kamerakulma, esityssiirto, nosto ja sivunvaihto sidotaan pysyvään semanttiseen vaihetunnukseen sivunumeron sijaan – joten aikaisen vaiheen muokkaaminen tai päivitetyn mallin uudelleentuonti ei koskaan sotke myöhempiä sivuja.

> **Verkkosovellus:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Kielet:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · **Suomi** · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Etukansi Brick Instruction Works -työtilassa](../../../images/guide/desktop/cover-page.png)

---

## Aloittaminen

Tutustu työtilaan, tuo palikkamalli, valitse vaiheiden luontitapa ja liiku sujuvasti ohjeessasi.

- [Tervetuloa ja työtilan esittely](./getting-started/welcome-and-workspace.md) — Tervetulonäkymä, telakoitu sivuvalikko, ylätoimintopalkki ja alatelakka.
- [Mallien tuonti ja ohjattu tuonti](./getting-started/importing-models.md) — `.io`-, `.ldr`-, `.mpd`- ja `.biw`-tiedostojen avaaminen, puuttuvien osien käsittely ja projektioletusten tarkistus.
- [Vaiheiden luonti ja ositus](./getting-started/step-generation.md) — Suurten mallien jäsentely osioihin, olemassa olevien `STEP`-merkintöjen säilyttäminen ja minihahmovaiheiden määritys.
- [Sivujen ja vaiheiden selaaminen](./getting-started/navigating-pages.md) — Sivujen kääntäminen, pyyhkäisy, zoomaus ja hyppääminen Sivut ja vaiheet -yleiskatsauksen kautta.

## Ohjeen muokkaaminen

Hienosäädä yksittäisiä vaiheita, kameroita, osia ja pääsivuja turvallisesti rikkomatta myöhempiä sivuja.

- [Vaiheen kamera ja rajaus](./editing/camera-and-framing.md) — Reaaliaikainen 3D-pyöritys, `−90°` / `+90°`-kierto, alapuolen kääntö, rajaustilat ja kameran käyttö useisiin vaiheisiin.
- [Sivunvaihdot, yhdistäminen ja vaihemuistiinpanot](./editing/page-breaks-and-layout.md) — Sivunvaihtojen kiinnittäminen, vaiheiden yhdistäminen ja huomautusten tai nostojen lisääminen.
- [Osat, siirrot, nuolet ja saranat](./editing/parts-and-offsets.md) — Osien valinta 3D-näkymässä, räjäytettyjen `X/Y/Z`-siirtojen säätö, sijoitusnuolet, saranoiden kääntö ja vaiheiden jakaminen.
- [Etukansi ja Rakennus valmis -sivut](./editing/cover-and-complete-pages.md) — Pääkuvien rajaus sekä otsikoiden, alaotsikoiden ja tekijälogojen mukauttaminen.

## Tyyli ja sivuasettelu

Noudata virallisten ohjeiden käytäntöjä tai suunnittele oma visuaalinen ilme, paperikoko ja osaluettelo.

- [Teemat ja visuaaliset tyylit](./styling-and-layout/themes-and-styles.md) — Sisäänrakennetut esiasetukset, teemaeditori, taustat, typografia, renderöintityylit ja `.biwtheme`-tiedostot.
- [Sivun asetukset ja vihkoasettelu](./styling-and-layout/page-setup.md) — Paperikoot, Älykäs automaattiruudukko, vaiheiden erottimet, Sanaton tila, vihkon sivunumerot, sisällytetyt sivut ja vaihealueen ryhmät.
- [Osaluettelon (BOM) asetukset](./styling-and-layout/parts-list-bom.md) — Ruudukko- ja taulukkoasettelu, automaattinen laattakoko, lajittelu, osatunnukset ja värinäytteet.

## Kirjasto, projektit ja vienti

Hallitse paikallista LDraw-osakirjastoa, tallenna siirrettäviä projekteja ja vie tulostusvalmiita tai interaktiivisia ohjeita.

- [Palikkakirjasto](./library-and-export/bricks-library.md) — ~27 000+ osan haku, interaktiivinen 3D-osaesikatselu, aloituspakkaukset ja paikallisten `.zip`- / `.dat`-tiedostojen tuonti.
- [Vienti ja tulostus](./library-and-export/exporting-and-printing.md) — Suoratoistettu PDF 1.4, offline-tilassa toimiva interaktiivinen 3D HTML -katselin, selaintulostus sekä LDraw `.mpd` / Studio `.io` -vienti.
- [Projektien tallennus ja älykäs uudelleentuonti](./library-and-export/saving-and-reimporting.md) — Selaimen automaattinen tallennus, siirrettävät `.biw`-tiedostot ja päivitettyjen mallien tuonti muokkauksia menettämättä.

## Asetukset ja viiteopas

Mukauta työtilan oletuksia, hallitse näppäimistö- ja kosketusohjaimet ja ratkaise mallin diagnostiikkailmoitukset.

- [Sovelluksen asetukset](./reference/app-settings.md) — Uuden ohjeen oletukset, ohjatun tuonnin käytäntö, ulkoasu, tekijän oletuslogo, mittayksiköt ja puuttuvien osien käytäntö.
- [Pikanäppäimet](./reference/keyboard-shortcuts.md) — Pikanäppäinten mukauttaminen sekä täydellinen Windows/Linux- ja macOS-oletusnäppäinkartta.
- [Mobiili- ja kosketusergonomia](./reference/mobile-and-touch.md) — Tiivis puhelin-/tablettinäkymä, pikakohennus nipistämällä, pyyhkäisykäännöt ja iOS Safari -vinkit.
- [Vianmääritys ja mallin ongelmat](./reference/troubleshooting.md) — Kelluvien tai puuttuvien osien tarkistus, tulostusmittakaavavaroitukset ja käyttöoppaan kuvakaappausten päivittäminen.
