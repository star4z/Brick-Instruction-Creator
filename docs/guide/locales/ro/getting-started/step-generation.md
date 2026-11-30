[Ghid de utilizare](../README.md) › Noțiuni introductive

# Generarea pașilor și împărțirea modelului

Controlează modul în care **Brick Instruction Works** împarte modelul tău în capitole ușor de construit, subansambluri și instrucțiuni pentru minifigurine.

---

## Deschiderea Generării pașilor

- **În timpul importului:** Fă clic pe rândul **Împărțire** din [Asistentul de import](./importing-models.md).
- **După import:** Fă clic pe **Generare pași** din Meniul lateral stâng pentru a reorganiza și regenera pașii oricând.

![Fereastra Generare pași cu previzualizare 3D a modelului, opțiuni Organizare construcție și comenzi pentru minifigurine](../../../../images/guide/desktop/step-generation.png)

---

## Previzualizare 3D interactivă a împărțirii

Jumătatea stângă a dialogului randează o previzualizare 3D live a modelului:

- **Trage** pentru a roti, **derulează / ciupește** pentru zoom și **deplasează** pentru a inspecta fiecare latură.
- Când selectezi o propunere cu mai multe secțiuni (pentru modele mari sau alungite), secțiunile se separă ușor pentru a vedea exact unde cad limitele capitolelor.
- Fă clic pe **butonul de paletă** din colțul dreapta sus al previzualizării 3D pentru a comuta între **culorile secțiunilor** (evidențiind fiecare capitol) și **culorile cărămizilor**.

---

## Opțiuni de organizare a construcției

Brick Instruction Works analizează graful fizic de prindere al modelului (butoni, anti-butoni, butoni laterali SNOT, bare, cleme, pini/axe Technic și balamale) și oferă cele mai potrivite moduri de organizare:

- **Construcție continuă unică** — Generează pași curați, fără piese plutitoare, într-o singură secvență continuă, extrăgând automat subansamblurile repetate (`2×`, `4×`) și modulele SNOT în casete de detaliu.
- **Păstrează pașii existenți ai fișierului** *(afișat când fișierul `.io`/`.ldr`/`.mpd` conține marcaje `STEP`)* — Păstrează exact limitele pașilor salvate în fișierul sursă fără reîmpărțire.
- **Propuneri automate de subdivizare** *(afișate pentru modele mari, înalte sau alungite)* — În funcție de geometrie, poți vedea și:
  - **Subansambluri detașabile** — Separă secțiunile modulare naturale conectate prin puncte minime de prindere.
  - **Etaje modulare** — Împarte curat clădirile cu mai multe etaje pe niveluri.
  - **Jumătatea față și spate** sau **Cadrane ale amprentei** — Împarte vehiculele lungi sau construcțiile late în capitole ușor de urmărit.
  - **Împarte după placa de bază** — Organizează construcțiile pe mai multe plăci de bază câte o placă pe rând.

---

## Pași și plasare pentru minifigurine

Când modelul include minifigurine, sub Organizare construcție apar două comenzi dedicate:

### Pași minifigurine

- **Explodat** *(implicit)* — Casetă oficială verticală pentru minifigurină cu săgeți de aliniere centrate pe butonul gâtului.
- **Pas cu pas** — Construiește fiecare minifigurină în pași secvențiali.
- **Clasic** — Asamblare compactă a minifigurinei într-un singur pas.

### Plasare minifigurine

- **La început** *(implicit)* — Plasează construcția minifigurinelor la începutul manualului, conform broșurilor oficiale moderne.
- **Pungă / Secțiune** — Grupează fiecare minifigurină cu secțiunea sau placa de bază corespunzătoare.
- **Înainte de plasare** — Inserează construcția fiecărei minifigurine imediat înainte de pasul în care este așezată în scenă.

---

## Subiecte conexe

- [Importarea modelelor și Asistentul de import](./importing-models.md)
- [Întreruperi de pagină, îmbinare și note de pas](../editing/page-breaks-and-layout.md)
- [Depanare și probleme ale modelului](../reference/troubleshooting.md)

---

[← Anterior: Importarea modelelor și Asistentul de import](./importing-models.md) · [Ghid de utilizare](../README.md) · [Următorul: Navigarea prin pagini și pași →](./navigating-pages.md)
