[Ghid de utilizare](../README.md) › Setări și referințe

# Depanare și probleme ale modelului

Diagnostichează piesele plutitoare, formele LDraw lipsă și avertizările de scară fizică pentru tipărire — și află cum să regenerezi capturile de ecran pentru acest manual.

---

## Inspectorul de probleme ale modelului

Ori de câte ori Brick Instruction Works detectează o avertizare de diagnostic — precum piese cu adevărat plutitoare (neconectate), forme de piese lipsă, avertizări de toleranță la prindere sau pași prea mici pentru formatul fizic de hârtie ales — apare un ecuson pe butonul **Probleme model** din Meniul lateral stâng (și pe pictograma meniului restrâns).

Deschide **Probleme model** pentru a:

- Vizualiza o listă pe categorii a fiecărei probleme detectate.
- Sări direct la pasul sau piesa afectată.
- Deschide [Biblioteca de cărămizi](../library-and-export/bricks-library.md) sau [Configurarea paginii](../styling-and-layout/page-setup.md) pentru a rezolva avertizarea.

---

## Probleme frecvente și soluții

### Piesele apar ca blocuri simple sau lipsesc

Dacă un model folosește piese rare, neoficiale sau recent lansate, care nu sunt încă salvate în browser:

![Dialogul Piese lipsă afișând piesele indisponibile înainte de generarea pașilor](../../../../images/guide/desktop/missing-parts.png)

1. Fă clic pe **Descarcă online piesele lipsă** când ți se solicită la import, **sau**
2. Deschide **Bibliotecă cărămizi → Descarcă și importă** pentru a descărca piesele lipsă ale modelului activ, a descărca pachete de pornire sau a importa un fișier local LDraw `complete.zip` / `.dat`.

### Avertizări pentru piese plutitoare

Brick Instruction Works construiește un graf fizic hibrid de prindere (butoni, anti-butoni, butoni laterali SNOT, bare/cleme, pini/axe Technic și balamale). Dacă o piesă este semnalată ca plutitoare:

- Verifică în BrickLink Studio sau în editorul tău LDraw că piesa este prinsă corect (nu decalată cu o fracțiune de buton) și reimportă prin [Reimport inteligent](../library-and-export/saving-and-reimporting.md).
- Pentru accesorii sau figurine separate intenționat, Brick Instruction Works le separă automat în proprii pași ordonați de construcție.

### Pașii sunt prea mici pentru tipărire

Când treci de la `Pe ecran` la o dimensiune fizică de hârtie (`Letter`, `A4` etc.), Configurare pagină verifică dacă fiecare pas respectă o scară confortabilă a butonilor la tipărire (`>= 0,5 cm` per buton). Dacă apare o avertizare:

- Redu densitatea grilei (de exemplu, `1` sau `2` pași pe pagină) global în [Configurarea paginii](../styling-and-layout/page-setup.md) sau local printr-un **Grup de intervale de pași**, **sau**
- Treci la un format mai mare de hârtie (precum `Tabloid` sau `A3`).

---

## Regenerarea capturilor de ecran ale manualului (pentru contribuitori)

Fiecare captură de ecran din `docs/images/manual/` este capturată determinist din build-ul de producție folosind Playwright. După build (`npm run build`), actualizează toate cele 23 de capturi cu:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Subiecte conexe

- [Biblioteca de cărămizi](../library-and-export/bricks-library.md)
- [Configurarea paginii și aranjarea broșurii](../styling-and-layout/page-setup.md)
- [Salvarea proiectelor și reimportul inteligent](../library-and-export/saving-and-reimporting.md)

---

[← Anterior: Ergonomie mobilă și tactilă](./mobile-and-touch.md) · [Ghid de utilizare](../README.md)
