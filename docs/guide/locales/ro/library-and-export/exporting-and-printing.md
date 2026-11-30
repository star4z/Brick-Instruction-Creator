[Ghid de utilizare](../README.md) › Bibliotecă, proiecte și export

# Export și tipărire

Exportă manualul finalizat ca PDF pregătit pentru tipărire, vizualizator HTML 3D interactiv offline autonom, tipărire din browser sau fișiere de model LDraw / Studio cu pași.

---

## Deschiderea ferestrei Export și tipărire

Fă clic pe **Exportă** în bara de acțiuni din dreapta sus (sau **Export și tipărire** în Meniul lateral, ori apasă `Ctrl/⌘+P`):

![Fereastra Export și tipărire cu opțiuni PDF, HTML 3D interactiv, Previzualizare vizualizator 3D, Tipărire, LDraw MPD și Studio IO](../../../../images/guide/desktop/export-modal.png)

Antetul afișează un rezumat live al formatului activ de hârtie, dimensiunilor, numărului total de pagini și setărilor de broșură (cum ar fi *Numere de pagină pe marginea exterioară*).

---

## Formate de export

### Exportă în PDF

Generează un document **PDF 1.4** în flux, de înaltă rezoluție, pregătit pentru tipărire direct în browser:

- Include marcaje de cuprins PDF, linkuri clicabile (inclusiv linkurile de pe Coperta față/spate) și **text căutabil cu `Ctrl+F`** (numere de pași și ID-uri de piese).
- Transmite pagină cu pagină pentru a rămâne sigur pentru memorie atât în browserele desktop, cât și în iOS Safari / WebView.
- Pe dispozitivele mobile oferă un buton nativ **Partajează / Salvează / AirPrint** alături de descărcarea directă.

### Exportă vizualizator 3D interactiv (HTML)

Exportă un singur fișier `.html` autonom și offline pe care oricine îl poate deschide în browser — fără instalare sau conexiune la internet:

- Deduplică rețelele WebGL ale pieselor și integrează imprimeurile, astfel încât dimensiunea fișierului rămâne compactă.
- Permite constructorilor să **rotească, deplaseze și mărească liber în 3D** pe fiecare pagină de pași, Copertă și Construcție finalizată, incluzând și un **Căutător de piese** interactiv.

### Previzualizare vizualizator 3D interactiv

Lansează exact același Vizualizator 3D interactiv într-o previzualizare pe tot ecranul în Brick Instruction Works (accesibil și din Meniul lateral), cu butonul **Descarcă HTML** în colțul dreapta sus.

### Tipărește

Declanșează dialogul nativ de tipărire al browserului folosind stiluri curate `@media print` care ascund toată interfața editorului și păstrează dimensiunile exacte ale paginii.

### LDraw (`.mpd`) și Studio (`.io`)

Exportă modelul înapoi cu toți pașii calculați, capitolele submodelelor și organizarea păstrate, astfel încât să poți continua editarea în instrumente LDraw sau BrickLink Studio.

---

## Subiecte conexe

- [Salvarea proiectelor și reimportul inteligent](./saving-and-reimporting.md)
- [Configurarea paginii și aranjarea broșurii](../styling-and-layout/page-setup.md)
- [Ergonomie mobilă și tactilă](../reference/mobile-and-touch.md)

---

[← Anterior: Biblioteca de cărămizi](./bricks-library.md) · [Ghid de utilizare](../README.md) · [Următorul: Salvarea proiectelor și reimportul inteligent →](./saving-and-reimporting.md)
