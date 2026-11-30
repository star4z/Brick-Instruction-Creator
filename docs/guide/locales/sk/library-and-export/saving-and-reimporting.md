[Používateľská príručka](../README.md) › Knižnica, projekty a export

# Ukladanie projektov a inteligentný re-import

Uchovávajte svoju prácu v bezpečí automaticky v prehliadači, archivujte prenosné súbory projektov `.biw` a znova importujte aktualizované modely bez straty rozloženia návodu.

---

## Automatické ukladanie v prehliadači

Počas práce Brick Instruction Works automaticky ukladá aktívny návod do lokálneho úložiska **IndexedDB** vo vašom prehliadači. Ak obnovíte stránku alebo zavriete a znova otvoríte kartu prehliadača, návod sa otvorí presne tam, kde ste skončili.

> **Tip:** Automatické ukladanie v prehliadači je pohodlné pre aktívnu prácu, ale na dlhodobé zálohy alebo zdieľanie medzi zariadeniami si vždy exportujte súbor projektu `.biw`.

---

## Export a otváranie projektov `.biw`

1. Kliknite na **Exportovať projekt (.biw)** v ľavom bočnom menu (alebo stlačte `Ctrl/⌘+S`).
2. Na neskoršie otvorenie uloženého projektu kliknite na **Importovať projekt** na uvítacej obrazovke, kliknite na **Importovať model alebo projekt…** v bočnom menu (`Ctrl/⌘+O`) alebo presuňte súbor `.biw` do okna.

### Čo je uložené v súbore `.biw`?

Súbor `.biw` je samostatný prenosný archív obsahujúci:

- Váš zdrojový model a vygenerovanú hierarchiu krokov.
- Všetky sémantické úpravy jednotlivých krokov (vlastné uhly kamery, priblíženie/orez, rozložené odsadenia `X/Y/Z`, vynútené/skryté šípky umiestnenia, polohy pántov, pripnuté zalomenia stránok a poznámky ku krokom).
- Nastavenie stránky, Skupiny rozsahov krokov, metadáta prednej/zadnej obálky, logá autora a aktívny vlastný motív (vrátane nahraných vlastných písiem).
- Vložené tvary `.dat` a potlače použité v modeli, aby sa projekt bez problémov otvoril na inom počítači — aj offline.

---

## Inteligentný re-import (Diffing)

Objavili ste drobnú konštrukčnú opravu vo svojom MOC po tom, ako ste hodinu ladili uhly kamery a zalomenia stránok? Nemusíte začínať odznova:

1. Upravte a uložte súbor `.io`, `.ldr` alebo `.mpd` v BrickLink Studio alebo v editore LDraw.
2. Keď máte pôvodný návod otvorený v Brick Instruction Works, kliknite na **Importovať model alebo projekt…** (`Ctrl/⌘+O`) a vyberte aktualizovaný súbor.
3. Brick Instruction Works sémanticky spáruje nezmenené kroky podľa ich zloženia dielikov a zachová vaše uhly kamery, zalomenia stránok, odsadenia aj nastavenia motívu na každom zhodnom kroku.

---

## Súvisiace témy

- [Import modelov a Sprievodca importom](../getting-started/importing-models.md)
- [Export a tlač](./exporting-and-printing.md)
- [Kamera kroku a orez](../editing/camera-and-framing.md)

---

[← Predchádzajúce: Export a tlač](./exporting-and-printing.md) · [Používateľská príručka](../README.md) · [Ďalej: Nastavenia aplikácie →](../reference/app-settings.md)
