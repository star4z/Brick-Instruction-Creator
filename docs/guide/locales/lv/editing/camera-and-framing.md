[Lietotāja rokasgrāmata](../README.md) › Instrukcijas rediģēšana

# Soļa kamera un kadrējums

Pielāgojiet skata leņķi, apakšpuses apvēršanu, tālummaiņu un apgriešanu jebkuram solim — vai kopējiet kameras skatpunktu uz soļu diapazonu —, neietekmējot turpmāko lapu izkārtojumu.

---

## Automātiskā kameras optimizācija

Ģenerējot instrukciju, Brick Instruction Works veic globālu Viterbi optimizāciju, lai izvēlētos kanoniskus 3/4 izometriskos skatpunktus (ieskaitot apakšpuses apvēršanu, kad nepieciešams), kas skaidri parāda jaunpievienotās detaļas un samazina liekas modeļa pagriešanas. Pagriešanas indikatora ikonas parādās automātiski ikreiz, kad skatpunkts starp soļiem mainās.

---

## Viena soļa kameras pielāgošana

1. Pārejiet uz soļu lapu un apakšējā režīmu panelī noklikšķiniet uz **Solis** (vai nospiediet `3`).
2. Vairāku soļu lapās noklikšķiniet uz soļa birkas (`1. solis`, `2. solis`, …) vai nospiediet `[` / `]`, lai izvēlētos rediģējamo soli.
3. Pārliecinieties, ka ir atlasīta cilne **Kamera**:

![Soļa režīma peldošā kartīte ar tiešo 3D pagriešanu ar vilkšanu, Augšas/Apakšas skatu, pagriešanas pogām, tālummaiņu, kadrējumu un pogu «Lietot kameru soļiem»](../../../../images/guide/desktop/step-mode.png)

Cilnē **Kamera** varat:

- **Vilkt 3D modeli, lai pagrieztu** — Noklikšķiniet un velciet tieši uz soļa 3D būves, lai fiksētu jebkuru pielāgotu leņķi.
- **Skats (`Augša` / `Apakša`)** (`F`) — Pārslēdzieties starp augšas (`+30°`) un apakšpuses (`−30°`) skatpunktu.
- **Pagriezt (`−90°` / `+90°`)** (`Q` / `E`) — Vienmērīgi pagrieziet starp kanoniskajiem 90° izometriskajiem skatpunktiem.
- **Tālummaiņa (`−` / `+`)** — Tuviniet vai tāliniet aktīvo modeli tā soļa laukumā.
- **Kadrējums** — Izvēlieties starp **Automātiski**, **Tuvplāns**, **Apgabala kadrējums** (cieši fokusējas uz vietu, kur pievienojas jaunās detaļas) vai **Pilns modelis**.
- **Atiestatīt** (`R`) — Parādās blakus pagriešanas pogām, kad ir aktīva pielāgota kameras pārrakstīšana, ļaujot ar vienu klikšķi atjaunot automātisko kameru.

> **Piezīme:** Pievērsiet uzmanību darbības jomas birkai `Šis solis` — kameras izmaiņas paliek piesaistītas šī soļa semantiskajam `StepId`, tāpēc agrāku soļu pievienošana vai sadalīšana nekad nepārvieto jūsu kameras iestatījumu uz nepareizu soli.

---

## Kameras lietošana vairākiem soļiem

Lai saglabātu vienotu leņķi vairāku soļu virknē, kameras kartītes apakšā noklikšķiniet uz **Lietot kameru soļiem…**:

![Dialogs «Lietot kameru soļiem» skatpunkta kopēšanai uz soļu diapazonu](../../../../images/guide/desktop/apply-camera-range.png)

- Izmantojiet **divu rokturu diapazona slīdni**, ātrās atlases pogas (**No šī soļa uz priekšu**, **Šis apakšmodelis**, **Visi soļi**) vai noklikšķiniet / `Shift+klikšķis` uz atsevišķām soļu rindām, lai izveidotu secīgu vai nesecīgu atlasi.
- Pēc izvēles atzīmējiet **Kopēt arī tālummaiņu un kadrējumu**, lai atlasītajiem soļiem pārkopētu gan skatpunktu, gan kadrējumu.
- Noklikšķiniet uz **Lietot kameru N soļiem**, lai pielietotu izmaiņas vienā atsaucamā darbībā.

---

## Saistītās tēmas

- [Lapas pārtraukumi, apvienošana un soļu piezīmes](./page-breaks-and-layout.md)
- [Priekšējais vāks un «Būve pabeigta» lapas](./cover-and-complete-pages.md)
- [Tastatūras saīsnes](../reference/keyboard-shortcuts.md)

---

[← Iepriekšējā: Pārvietošanās pa lapām un soļiem](../getting-started/navigating-pages.md) · [Lietotāja rokasgrāmata](../README.md) · [Nākamā: Lapas pārtraukumi, apvienošana un soļu piezīmes →](./page-breaks-and-layout.md)
