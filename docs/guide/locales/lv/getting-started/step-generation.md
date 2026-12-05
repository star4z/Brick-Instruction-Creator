[Lietotāja rokasgrāmata](../README.md) › Darba sākšana

# Soļu ģenerēšana un sadalīšana

Kontrolējiet, kā **Brick Instruction Works** sadala jūsu klucīšu modeli uzbūvējamās nodaļās, apakšmezglos un minifigūriņu instrukcijās.

---

## Soļu ģenerēšanas atvēršana

- **Importēšanas laikā:** Noklikšķiniet uz rindas **Soļu sadalīšana** [Importēšanas vednī](./importing-models.md).
- **Pēc importēšanas:** Kreisajā Sānu izvēlnē noklikšķiniet uz **Soļu ģenerēšana**, lai jebkurā laikā pārkārtotu un no jauna ģenerētu soļus.

![Soļu ģenerēšanas logs ar 3D modeļa priekšskatījumu, būves organizācijas opcijām un minifigūriņu vadīklām](../../../../images/guide/desktop/step-generation.png)

---

## Interaktīvs 3D sadalīšanas priekšskatījums

Dialoga kreisajā pusē tiek renderēts tiešs modeļa 3D priekšskatījums:

- **Velciet**, lai pagrieztu, **ritiniet / savelciet**, lai tuvinātu vai tālinātu, un **pārbīdiet**, lai apskatītu visas puses.
- Izvēloties vairāku sadaļu priekšlikumu (lieliem vai gariem modeļiem), sadaļas viegli atdalās cita no citas, lai varētu skaidri redzēt nodaļu robežas.
- Noklikšķiniet uz **paletes pogas** 3D skata augšējā labajā stūrī, lai pārslēgtos starp **sadaļu krāsām** (izceļot katru nodaļu) un **detaļu krāsām**.

---

## Būves organizācijas opcijas

Brick Instruction Works analizē modeļa fizisko savienojumu grafu (izciļņus, pretizciļņus, SNOT sānu izciļņus, stieņus, skavas, Technic tapas/asis un eņģes) un piedāvā piemērotākos organizēšanas režīmus:

- **Viena nepārtraukta būve** — Ģenerē tīrus soļus bez nepiestiprinātām detaļām vienā nepārtrauktā secībā, automātiski izdalot atkārtotos apakšmezglus (`2×`, `4×`) un SNOT moduļus izsaukumos.
- **Saglabāt esošos faila soļus** *(redzams, ja `.io`/`.ldr`/`.mpd` fails satur `STEP` marķierus)* — Saglabā precīzas avota failā norādītās soļu robežas bez atkārtotas sadalīšanas.
- **Automātiskās sadalīšanas priekšlikumi** *(redzami lieliem, augstiem vai gariem modeļiem)* — Atkarībā no ģeometrijas var parādīties arī:
  - **Atdalāmie apakšmezgli** — Atdala dabiskas modulāras sadaļas, ko savieno minimāls savienojumu skaits.
  - **Modulārie stāvi** — Tīri sadala daudzstāvu ēkas pa stāvu līmeņiem.
  - **Priekšējā un aizmugurējā puse** vai **Pamatnes kvadranti** — Sadala garus transportlīdzekļus vai plašus izkārtojumus pārskatāmās būves nodaļās.
  - **Sadalīt pa pamatplāksnēm** — Sakārto vairāku pamatplākšņu būves pa vienai pamatplāksnei.

---

## Minifigūriņu soļi un izvietojums

Ja modelī ir minifigūriņas, zem būves organizācijas parādās divas atsevišķas vadīklas:

### Minifigūriņu soļi

- **Izjaukts** *(noklusējums)* — Oficiālais vertikālais minifigūriņas izsaukums ar kakla izcilnim centrētām izlīdzināšanas bultiņām.
- **Soli pa solim** — Saliek katru minifigūriņu secīgos soļos.
- **Klasiskais** — Kompakta viena soļa minifigūriņas salikšana.

### Minifigūriņu izvietojums

- **Sākumā** — Novieto minifigūriņu salikšanu instrukcijas sākumā, atbilstoši mūsdienu oficiālajiem bukletiem.
- **Maisiņš / sadaļa** *(noklusējums)* — Sagrupē katru minifigūriņu ar tai atbilstošo būves sadaļu vai pamatplāksni.
- **Pirms ievietošanas** — Ievieto katras minifigūriņas salikšanu tieši pirms soļa, kurā tā tiek pievienota ainai.

---

## Saistītās tēmas

- [Modeļu importēšana un importēšanas vednis](./importing-models.md)
- [Lapas pārtraukumi, apvienošana un soļu piezīmes](../editing/page-breaks-and-layout.md)
- [Problēmu novēršana un modeļa problēmas](../reference/troubleshooting.md)

---

[← Iepriekšējā: Modeļu importēšana un importēšanas vednis](./importing-models.md) · [Lietotāja rokasgrāmata](../README.md) · [Nākamā: Pārvietošanās pa lapām un soļiem →](./navigating-pages.md)
