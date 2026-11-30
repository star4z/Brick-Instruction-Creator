[Používateľská príručka](../README.md) › Knižnica, projekty a export

# Export a tlač

Exportujte hotový návod ako na tlač pripravené PDF, samostatný offline interaktívny 3D HTML prehliadač, tlač cez prehliadač alebo súbory modelov LDraw / Studio s rozdelenými krokmi.

---

## Otvorenie okna Export a tlač

Kliknite na **Export** v pravej hornej lište akcií (alebo **Export a tlač** v bočnom menu, prípadne stlačte `Ctrl/⌘+P`):

![Okno Export a tlač s možnosťami PDF, Interaktívne 3D HTML, Náhľad 3D prehliadača, Tlač, LDraw MPD a Studio IO](../../../../images/guide/desktop/export-modal.png)

Hlavička zobrazuje živý súhrn aktívneho formátu papiera, rozmerov, celkového počtu stránok a nastavení brožúry (napr. *Čísla strán na vonkajšom okraji*).

---

## Formáty exportu

### Exportovať do PDF

Vygeneruje vysokorozlišovací, na tlač pripravený streamovaný dokument **PDF 1.4** priamo v prehliadači:

- Obsahuje záložky obsahu PDF, klikateľné odkazy (vrátane odkazov na prednej/zadnej obálke) a **text vyhľadateľný cez `Ctrl+F`** (čísla krokov a ID dielikov).
- Streamuje stranu po strane, aby zostal pamäťovo bezpečný v desktopových prehliadačoch aj v iOS Safari / WebView.
- Na mobilných zariadeniach ponúka natívne tlačidlo **Zdieľať / Uložiť / AirPrint** popri priamom stiahnutí.

### Exportovať 3D interaktívny prehliadač (HTML)

Exportuje jediný samostatný, offline súbor `.html`, ktorý môže ktokoľvek otvoriť vo webovom prehliadači — bez inštalácie a pripojenia na internet:

- Deduplikuje WebGL 3D siete dielikov a vkladá potlače, takže veľkosť súboru zostáva kompaktná.
- Umožňuje staviteľom voľne **otáčať, posúvať a približovať v 3D** na každej stránke s krokmi, na obálke aj na stránke Stavba dokončená, a obsahuje interaktívny **Vyhľadávač dielikov**.

### Náhľad 3D interaktívneho prehliadača

Okamžite spustí presne rovnaký interaktívny 3D prehliadač v celoobrazovkovom náhľade priamo v Brick Instruction Works (dostupný aj z bočného menu) s tlačidlom **Stiahnuť HTML** v pravom hornom rohu.

### Tlačiť

Spustí natívny dialóg tlače prehliadača pomocou čistého štýlu `@media print`, ktorý skryje celé rozhranie editora a zachová presné rozmery stránky.

### LDraw (`.mpd`) a Studio (`.io`)

Exportuje váš model späť so všetkými vypočítanými krokmi, kapitolami podmodelov a organizáciou, aby ste mohli pokračovať v úpravách v nástrojoch LDraw alebo BrickLink Studio.

---

## Súvisiace témy

- [Ukladanie projektov a inteligentný re-import](./saving-and-reimporting.md)
- [Nastavenie stránky a rozloženie brožúry](../styling-and-layout/page-setup.md)
- [Mobilné a dotykové ovládanie](../reference/mobile-and-touch.md)

---

[← Predchádzajúce: Knižnica kociek](./bricks-library.md) · [Používateľská príručka](../README.md) · [Ďalej: Ukladanie projektov a inteligentný re-import →](./saving-and-reimporting.md)
