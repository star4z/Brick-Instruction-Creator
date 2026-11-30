[Lietotāja rokasgrāmata](../README.md) › Iestatījumi un uzziņa

# Problēmu novēršana un modeļa problēmas

Diagnosticējiet nepiestiprinātas detaļas, trūkstošas LDraw formas un fiziskā drukas mēroga brīdinājumus — un uzziniet, kā atjaunot šīs rokasgrāmatas ekrānuzņēmumus.

---

## Modeļa problēmu inspektors

Ikreiz, kad Brick Instruction Works konstatē diagnostikas brīdinājumu — piemēram, patiesi nepiestiprinātas (brīvi peldošas) detaļas, trūkstošas detaļu formas, savienojuma pielaides brīdinājumus vai soļus, kas ir pārāk mazi izvēlētajam fiziskā papīra izmēram —, kreisajā Sānu izvēlnē uz pogas **Modeļa problēmas** (un uz sakļautās izvēlnes ikonas) parādās nozīmīte.

Atveriet **Modeļa problēmas**, lai:

- Skatītu kategorizētu sarakstu ar katru konstatēto problēmu.
- Tieši pārietu uz skarto soli vai detaļu.
- Atvērtu [Klucīšu bibliotēku](../library-and-export/bricks-library.md) vai [Lapas iestatījumus](../styling-and-layout/page-setup.md), lai novērstu brīdinājumu.

---

## Biežākās problēmas un risinājumi

### Detaļas izskatās kubveida vai trūkst

Ja modelis atsaucas uz retām, neoficiālām vai nesen izdotām detaļām, kas vēl nav saglabātas jūsu pārlūkprogrammas kešatmiņā:

![Trūkstošo detaļu dialogs, kurā pirms soļu ģenerēšanas uzskaitītas nepieejamās detaļas](../../../../images/guide/desktop/missing-parts.png)

1. Importēšanas uzvednē noklikšķiniet uz **Ielādēt trūkstošās detaļas tiešsaistē**, **vai**
2. Atveriet **Klucīšu bibliotēka → Ielādēt un importēt**, lai ielādētu aktīvajam modelim trūkstošās detaļas, lejupielādētu sākuma pakas vai importētu lokālu LDraw `complete.zip` / `.dat` failu.

### Brīdinājumi par nepiestiprinātām detaļām

Brick Instruction Works izveido hibrīdu fizisko savienojumu grafu (izciļņi, pretizciļņi, SNOT sānu izciļņi, stieņi/skavas, Technic tapas/asis un eņģes). Ja detaļa tiek atzīmēta kā nepiestiprināta:

- Pārbaudiet programmā BrickLink Studio vai LDraw redaktorā, vai detaļa ir precīzi savienota (nav nobīdīta par daļu no izciļņa), un atkārtoti importējiet, izmantojot [Viedo atkārtoto importēšanu](../library-and-export/saving-and-reimporting.md).
- Tīši atdalītiem aksesuāriem vai figūriņām Brick Instruction Works automātiski izveido atsevišķus sakārtotus būves soļus.

### Soļi ir pārāk mazi drukāšanai

Pārslēdzoties no `Pielāgot ekrānam` uz fizisku papīra izmēru (`Letter`, `A4` u. c.), Lapas iestatījumi pārbauda, vai katrs solis atbilst ērtam drukas izciļņa mērogam (`>= 0,5 cm` uz izcilni). Ja parādās brīdinājums:

- Samaziniet režģa blīvumu (piemēram, uz `1` vai `2` soļiem lapā) visā instrukcijā sadaļā [Lapas iestatījumi](../styling-and-layout/page-setup.md) vai lokāli ar **Soļu diapazona grupu**, **vai**
- Pārslēdzieties uz lielāku papīra formātu (piemēram, `Tabloid` vai `A3`).

---

## Rokasgrāmatas ekrānuzņēmumu atjaunošana (izstrādātājiem)

Katrs ekrānuzņēmums mapē `docs/images/manual/` tiek uzņemts deterministiski no gatavās produkcijas būves, izmantojot Playwright. Pēc būvēšanas (`npm run build`) atjaunojiet visus 23 ekrānuzņēmumus ar komandu:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Saistītās tēmas

- [Klucīšu bibliotēka](../library-and-export/bricks-library.md)
- [Lapas iestatījumi un bukleta izkārtojums](../styling-and-layout/page-setup.md)
- [Projektu saglabāšana un viedā atkārtotā importēšana](../library-and-export/saving-and-reimporting.md)

---

[← Iepriekšējā: Mobilā un skārienvadības ergonomika](./mobile-and-touch.md) · [Lietotāja rokasgrāmata](../README.md)
