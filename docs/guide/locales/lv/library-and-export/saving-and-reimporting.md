[Lietotāja rokasgrāmata](../README.md) › Bibliotēka, projekti un eksports

# Projektu saglabāšana un viedā atkārtotā importēšana

Automātiski pasargājiet savu darbu pārlūkprogrammā, arhivējiet pārnēsājamus `.biw` projektu failus un atkārtoti importējiet atjauninātus modeļus, nezaudējot instrukcijas izkārtojumu.

---

## Automātiskā saglabāšana pārlūkprogrammā

Kamēr strādājat, Brick Instruction Works automātiski saglabā aktīvo instrukciju pārlūkprogrammas lokālajā **IndexedDB** krātuvē. Ja atsvaidzināt lapu vai aizverat un atkārtoti atverat pārlūkprogrammas cilni, instrukcija atveras tieši tajā vietā, kur pabeidzāt.

> **Padoms:** Pārlūkprogrammas automātiskā saglabāšana ir ērta aktīvām sesijām, taču ilgtermiņa dublējumiem vai failu pārsūtīšanai starp ierīcēm vienmēr eksportējiet `.biw` projekta failu.

---

## `.biw` projektu eksportēšana un atvēršana

1. Kreisajā Sānu izvēlnē noklikšķiniet uz **Eksportēt projektu (.biw)** (vai nospiediet `Ctrl/⌘+S`).
2. Lai vēlāk atkārtoti atvērtu saglabātu projektu, sākuma ekrānā noklikšķiniet uz **Importēt projektu**, Sānu izvēlnē noklikšķiniet uz **Importēt modeli vai projektu…** (`Ctrl/⌘+O`) vai velciet un nometiet `.biw` failu logā.

### Kas tiek saglabāts `.biw` failā?

`.biw` fails ir patstāvīgs pārnēsājams arhīvs, kas satur:

- Avota klucīšu modeli un uzģenerēto soļu hierarhiju.
- Katru semantisko soļa pielāgojumu (pielāgotus kameras leņķus, tālummaiņu/kadrējumu, izjauktās `X/Y/Z` detaļu nobīdes, piespiedu/paslēptas novietošanas bultiņas, eņģu pozīcijas, piespraustus lapas pārtraukumus un soļu piezīmes).
- Lapas iestatījumus, soļu diapazonu grupas, priekšējā/aizmugurējā vāka metadatus, autora logotipus un aktīvo pielāgoto tēmu (ieskaitot augšupielādētos pielāgotos fontus).
- Iegultās `.dat` detaļu formas un apdrukas, ko izmanto modelis, lai projekts bez problēmām atvērtos citā datorā — pat bezsaistē.

---

## Viedā atkārtotā importēšana

Pamanījāt nelielu konstrukcijas labojumu savā MOC pēc stundas, kas pavadīta kameras leņķu un lapas pārtraukumu pieslīpēšanai? Jums nav jāsāk no nulles:

1. Atjauniniet un saglabājiet `.io`, `.ldr` vai `.mpd` failu programmā BrickLink Studio vai savā LDraw redaktorā.
2. Kad esošā instrukcija ir atvērta lietotnē Brick Instruction Works, noklikšķiniet uz **Importēt modeli vai projektu…** (`Ctrl/⌘+O`) un atlasiet atjaunināto failu.
3. Brick Instruction Works semantiski saskaņo nemainītos soļus pēc to detaļu sastāva un saglabā jūsu kameras leņķus, lapas pārtraukumus, prezentācijas nobīdes un tēmas iestatījumus katram atbilstošajam solim.

---

## Saistītās tēmas

- [Modeļu importēšana un importēšanas vednis](../getting-started/importing-models.md)
- [Eksportēšana un drukāšana](./exporting-and-printing.md)
- [Soļa kamera un kadrējums](../editing/camera-and-framing.md)

---

[← Iepriekšējā: Eksportēšana un drukāšana](./exporting-and-printing.md) · [Lietotāja rokasgrāmata](../README.md) · [Nākamā: Lietotnes iestatījumi →](../reference/app-settings.md)
