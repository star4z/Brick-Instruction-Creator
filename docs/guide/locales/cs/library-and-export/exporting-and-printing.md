[Uživatelská příručka](../README.md) › Knihovna, projekty a export

# Export a tisk

Exportujte hotový návod jako PDF připravené k tisku, samostatný offline interaktivní 3D HTML prohlížeč, tisk z prohlížeče nebo soubory modelů LDraw / Studio s rozdělením na kroky.

---

## Otevření dialogu Export a tisk

Klikněte na **Exportovat** v horní pravé liště akcí (nebo **Export a tisk** v boční nabídce, případně stiskněte `Ctrl/⌘+P`):

![Dialog Export a tisk s možnostmi exportu PDF, interaktivního 3D HTML, náhledu 3D prohlížeče, tisku, LDraw MPD a Studio IO](../../../../images/guide/desktop/export-modal.png)

Záhlaví zobrazuje živý souhrn aktivního formátu papíru, rozměrů, celkového počtu stránek a nastavení brožury (například *Čísla stránek na vnějším okraji brožury*).

---

## Formáty exportu

### Exportovat do PDF

Vygeneruje vysoce kvalitní, k tisku připravený streamovaný dokument **PDF 1.4** přímo v prohlížeči:

- Obsahuje záložky obsahu PDF, klikací odkazy (včetně odkazů na přední a zadní obálce) a **text vyhledatelný přes `Ctrl+F`** (čísla kroků a ID dílků).
- Streamuje stránku po stránce, aby zůstal paměťově bezpečný na počítačových prohlížečích i v iOS Safari / WebViews.
- Na mobilních zařízeních nabízí nativní tlačítko **Sdílet / Uložit / AirPrint** vedle přímého stažení.

### Exportovat interaktivní 3D prohlížeč (HTML)

Exportuje jediný samostatný offline soubor `.html`, který může kdokoli otevřít ve webovém prohlížeči — bez instalace i bez připojení k internetu:

- Deduplikuje WebGL sítě dílků a vkládá potisky, takže velikost souboru zůstává kompaktní.
- Umožňuje stavitelům volně **otáčet, posouvat a přibližovat ve 3D** na každé stránce kroku, obálce i stránce Stavba dokončena a obsahuje interaktivní **vyhledávač dílků**.

### Náhled interaktivního 3D prohlížeče

Spustí přesně stejný interaktivní 3D prohlížeč okamžitě v celoobrazovkovém náhledu uvnitř Brick Instruction Works (dostupný i přímo z boční nabídky) s tlačítkem **Stáhnout HTML** v pravém horním rohu.

### Tisk

Otevře nativní tiskový dialog prohlížeče s čistým stylem `@media print`, který skryje všechny ovládací prvky editoru a zachová přesné rozměry stránek.

### LDraw (`.mpd`) a Studio (`.io`)

Exportuje model z kostek zpět se všemi vypočtenými kroky, kapitolami podmodelů a organizací, takže můžete pokračovat v úpravách v nástrojích LDraw nebo BrickLink Studio.

---

## Související témata

- [Ukládání projektů a chytrý opětovný import](./saving-and-reimporting.md)
- [Nastavení stránky a rozvržení brožury](../styling-and-layout/page-setup.md)
- [Ergonomie pro mobily a dotyk](../reference/mobile-and-touch.md)

---

[← Předchozí: Knihovna kostek](./bricks-library.md) · [Uživatelská příručka](../README.md) · [Další: Ukládání projektů a chytrý opětovný import →](./saving-and-reimporting.md)
