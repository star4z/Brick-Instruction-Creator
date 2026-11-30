# Brick Instruction Works — Lietotāja rokasgrāmata

**Brick Instruction Works** tieši pārlūkprogrammā pārveido BrickLink Studio (`.io`) un LDraw (`.ldr` / `.mpd`) klucīšu modeļus skaidrās, uzbūvējamās, publicēšanai gatavās būvēšanas instrukcijās. Katrs kameras leņķis, prezentācijas nobīde, izsaukums un lapas pārtraukums ir piesaistīts stabilam semantiskajam soļa ID, nevis lapas indeksam — tāpēc agrīna soļa rediģēšana vai atjaunināta modeļa atkārtota importēšana nekad nesajauc turpmākās lapas.

> **Tiešsaistes tīmekļa lietotne:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Valodas:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · **Latviešu** · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Priekšējā vāka lapa aktīvajā Brick Instruction Works darbvietā](../../../images/guide/desktop/cover-page.png)

---

## Darba sākšana

Iepazīstiet darbvietu, importējiet klucīšu modeli, izvēlieties soļu ģenerēšanas veidu un ērti pārvietojieties pa savu instrukciju.

- [Iepazīšanās un darbvietas apskats](./getting-started/welcome-and-workspace.md) — Sākuma ekrāns, piestiprinātā sānu izvēlne, augšējā darbību josla un apakšējais panelis.
- [Modeļu importēšana un importēšanas vednis](./getting-started/importing-models.md) — `.io`, `.ldr`, `.mpd` un `.biw` failu atvēršana, trūkstošo detaļu apstrāde un projekta noklusējumu pārskatīšana.
- [Soļu ģenerēšana un sadalīšana](./getting-started/step-generation.md) — Lielu modeļu sakārtošana sadaļās, esošo `STEP` marķieru saglabāšana un minifigūriņu būves konfigurēšana.
- [Pārvietošanās pa lapām un soļiem](./getting-started/navigating-pages.md) — Lapu pāršķiršana, vilkšana, tālummaiņa un pārlēkšana, izmantojot pārskatu «Lapas un soļi».

## Instrukcijas rediģēšana

Nedestruktīvi pielāgojiet atsevišķus soļus, kameras, detaļas un titullapas, neietekmējot turpmākās lapas.

- [Soļa kamera un kadrējums](./editing/camera-and-framing.md) — Tiešā 3D pagriešana ar vilkšanu, pagriešana par `−90°` / `+90°`, apakšpuses apvēršana, kadrēšanas režīmi un kameras lietošana vairākiem soļiem.
- [Lapas pārtraukumi, apvienošana un soļu piezīmes](./editing/page-breaks-and-layout.md) — Lapas pārtraukumu piespraušana, soļu apvienošana un soļu piezīmju vai izsaukumu pievienošana.
- [Detaļas, nobīdes, bultiņas un eņģes](./editing/parts-and-offsets.md) — Detaļu atlase 3D skatā, izjaukto `X/Y/Z` nobīžu pielāgošana, novietošanas bultiņu pārslēgšana, eņģu kustība un soļu sadalīšana.
- [Priekšējais vāks un «Būve pabeigta» lapas](./editing/cover-and-complete-pages.md) — Galveno attēlu kadrēšana un virsrakstu, apakšvirsrakstu un autora logotipu pielāgošana.

## Stils un lapas izkārtojums

Atbilstība oficiālo instrukciju standartiem vai jūsu pašu vizuālās identitātes, papīra formāta un detaļu saraksta izveide.

- [Tēmas un vizuālie stili](./styling-and-layout/themes-and-styles.md) — Iebūvētās sagataves, Tēmu redaktors, foni, tipogrāfija, renderēšanas stili un `.biwtheme` faili.
- [Lapas iestatījumi un bukleta izkārtojums](./styling-and-layout/page-setup.md) — Papīra izmēri, Viedais automātiskais režģis, soļu atdalītāji, režīms bez teksta, bukleta lapu numuri, iekļautās lapas un soļu diapazonu grupas.
- [Detaļu saraksta (BOM) iestatījumi](./styling-and-layout/parts-list-bom.md) — Režģa un tabulas izkārtojums, automātiska flīžu izmēru pielāgošana, kārtošana, detaļu ID un krāsu paraugi.

## Bibliotēka, projekti un eksports

Pārvaldiet savu lokālo LDraw detaļu bibliotēku, saglabājiet pārnēsājamus projektus un eksportējiet drukāšanai gatavas vai interaktīvas instrukcijas.

- [Klucīšu bibliotēka](./library-and-export/bricks-library.md) — ~27 000+ detaļu meklēšana, interaktīvs 3D detaļu priekšskatījums, sākuma pakas un lokālo `.zip` / `.dat` failu importēšana.
- [Eksportēšana un drukāšana](./library-and-export/exporting-and-printing.md) — Straumētais PDF 1.4, bezsaistes interaktīvais 3D HTML skatītājs, pārlūkprogrammas drukāšana un LDraw `.mpd` / Studio `.io` eksports.
- [Projektu saglabāšana un viedā atkārtotā importēšana](./library-and-export/saving-and-reimporting.md) — Automātiskā saglabāšana pārlūkprogrammā, pārnēsājami `.biw` faili un atjauninātu modeļu atkārtota importēšana, nezaudējot rediģējumus.

## Iestatījumi un uzziņa

Pielāgojiet darbvietas noklusējumus, apgūstiet tastatūras un skārienvadības iespējas un risiniet modeļa diagnostikas brīdinājumus.

- [Lietotnes iestatījumi](./reference/app-settings.md) — Jaunu instrukciju noklusējumi, importēšanas vedņa politika, izskats, noklusējuma autora logotips, mērvienības un trūkstošo detaļu politika.
- [Tastatūras saīsnes](./reference/keyboard-shortcuts.md) — Saīšņu pielāgošana un pilna Windows/Linux un macOS noklusējuma taustiņu karte.
- [Mobilā un skārienvadības ergonomika](./reference/mobile-and-touch.md) — Kompakts tālruņa/planšetdatora interfeiss, ātrā savilkšana ietilpināšanai, lapu pāršķiršana ar vilkšanu un iOS Safari padomi.
- [Problēmu novēršana un modeļa problēmas](./reference/troubleshooting.md) — Nepiestiprinātu vai trūkstošu detaļu pārbaude, drukas mēroga brīdinājumi un rokasgrāmatas ekrānuzņēmumu atjaunošana.
