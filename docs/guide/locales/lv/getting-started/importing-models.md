[Lietotāja rokasgrāmata](../README.md) › Darba sākšana

# Modeļu importēšana un importēšanas vednis

Importējiet BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) vai saglabātus `.biw` projektu failus lietotnē **Brick Instruction Works** un pārskatiet projekta noklusējumus pirms soļu ģenerēšanas.

---

## Atbalstītie failu formāti

| Formāts | Apraksts |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Pilns atbalsts Studio modeļiem, apakšmodeļiem, iegultajām pielāgotajām detaļām un apdrukām (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Viendaļīgi un vairākdaļīgi LDraw faili, ieskaitot `!TEXMAP` / `!DATA` apdrukas un esošos `0 STEP` marķierus. |
| **Brick Instruction Works projekts (`.biw`)** | Pārnēsājams projekta arhīvs, kas satur modeli, soļu pielāgojumus, kameras leņķus, pielāgotās tēmas, fontus un kešatmiņā saglabāto detaļu ģeometriju. |

### Kā importēt failu

1. Sākuma ekrānā noklikšķiniet uz **Importēt modeļa failu** vai velciet un nometiet failu uz lapas.
2. Ja modelis jau ir atvērts, Sānu izvēlnē noklikšķiniet uz **Importēt modeli vai projektu…** (vai nospiediet `Ctrl/⌘+O`).

> **Padoms:** Importējot pārskatītu `.io`/`.ldr`/`.mpd` failu virs atvērta projekta, tiek aktivizēta [Viedā atkārtotā importēšana](../library-and-export/saving-and-reimporting.md), saglabājot kameras leņķus, lapas pārtraukumus un pielāgojumus nemainītajiem soļiem.

---

## Trūkstošo detaļu pārbaude

Pirms soļu analīzes Brick Instruction Works pārbauda, vai katra norādītā detaļas forma un apdruka ir pieejama pārlūkprogrammas lokālajā Klucīšu bibliotēkā. Ja kaut kas trūkst, parādās dialogs **Atrastas trūkstošas detaļas**:

![Trūkstošo detaļu dialogs, kurā pirms soļu ģenerēšanas uzskaitītas nepieejamās detaļas](../../../../images/guide/desktop/missing-parts.png)

Šajā dialogā varat:

- **Ielādēt trūkstošās detaļas tiešsaistē** — Automātiski lejupielādējiet oficiālās un neoficiālās LDraw formas no tiešsaistes spoguļiem (tās tiek kešotas lokāli pārlūkprogrammā turpmākajām importēšanām).
- **Izlaist un turpināt** — Turpiniet nekavējoties, izmantojot vienkāršotu viettura ģeometriju trūkstošajām detaļām (`.dat` failus vienmēr varat ielādēt vai importēt vēlāk [Klucīšu bibliotēkā](../library-and-export/bricks-library.md)).
- **Atcelt** — Pārtrauciet importēšanu, nemainot nevienu atvērtu projektu.

> **Piezīme:** Šo uzvedni varat mainīt uz **Ielādēt automātiski** vai **Neielādēt** sadaļā [Lietotnes iestatījumi](../reference/app-settings.md).

---

## Importēšanas vednis

Importējot jaunu modeli, **Importēšanas vednis** parāda lasīšanai paredzētu kopsavilkumu ar projekta līmeņa noklusējumiem, kas tiks piemēroti jaunajai instrukcijai:

![Importēšanas vednis ar sadaļas sadalīšanas, tēmas, teksta un etiķešu, renderēšanas stila un lapas formāta noklusējumiem](../../../../images/guide/desktop/import-wizard.png)

Noklikšķiniet uz jebkuras rindas, lai to pielāgotu pirms soļu ģenerēšanas (katras iestatījumu lapas augšējā kreisajā stūrī ir `←` bultiņa atgriešanai vednī):

1. **Soļu sadalīšana** — Atver [Soļu ģenerēšanu](./step-generation.md), lai izvēlētos būves organizāciju un minifigūriņu opcijas.
2. **Tēma** — Atver [Tēmu atlasītāju un redaktoru](../styling-and-layout/themes-and-styles.md), lai izvēlētos vizuālo sagatavi vai pielāgotu tēmu.
3. **Teksts un etiķetes** — Atver [Lapas iestatījumus](../styling-and-layout/page-setup.md), lai pārslēgtos starp **Bez teksta** (noklusējuma oficiālais ikonu režīms) un **Ar teksta etiķetēm**.
4. **Renderēšanas stils** — Atver [Stils un tēmas](../styling-and-layout/themes-and-styles.md), lai konfigurētu apgaismojumu (`Plakans`, `Standarta`, `Studija`), detaļu kontūras, iepriekšējo detaļu izbalināšanu un novietošanas bultiņas.
5. **Lapas formāts** — Atver [Lapas iestatījumus](../styling-and-layout/page-setup.md), lai izvēlētos `Pielāgot ekrānam` vai fizisku drukas izmēru (`Letter`, `A4`, pielāgots) un orientāciju.

Kad viss izskatās labi, noklikšķiniet uz **Ģenerēt instrukciju**.

> **Padoms:** Vai vēlaties izlaist vedni vienkāršiem modeļiem vai vienmēr pāriet tieši uz darbvietu? Konfigurējiet **Rādīt importēšanas vedni importējot** (`Vienmēr`, `Kad nepieciešams` vai `Nekad`) sadaļā [Lietotnes iestatījumi](../reference/app-settings.md).

---

## Saistītās tēmas

- [Soļu ģenerēšana un sadalīšana](./step-generation.md)
- [Klucīšu bibliotēka](../library-and-export/bricks-library.md)
- [Projektu saglabāšana un viedā atkārtotā importēšana](../library-and-export/saving-and-reimporting.md)

---

[← Iepriekšējā: Iepazīšanās un darbvietas apskats](./welcome-and-workspace.md) · [Lietotāja rokasgrāmata](../README.md) · [Nākamā: Soļu ģenerēšana un sadalīšana →](./step-generation.md)
