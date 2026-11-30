[Ghid de utilizare](../README.md) › Noțiuni introductive

# Importarea modelelor și Asistentul de import

Încarcă fișiere BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) sau proiecte `.biw` salvate în **Brick Instruction Works** și verifică setările implicite ale proiectului înainte de generarea pașilor.

---

## Formate de fișiere suportate

| Format | Descriere |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Suport complet pentru modele Studio, submodele, piese personalizate integrate și imprimeuri (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Fișiere LDraw simple sau multi-parte, inclusiv imprimeuri `!TEXMAP` / `!DATA` și marcaje `0 STEP` existente. |
| **Proiect Brick Instruction Works (`.biw`)** | Arhivă portabilă de proiect ce conține modelul, suprascrierile de pași, unghiurile camerei, temele personalizate, fonturile și geometria pieselor salvată local. |

### Cum imporți un fișier

1. Din ecranul de bun venit, fă clic pe **Importă fișier model** sau trage și plasează fișierul pe suprafață.
2. Când un model este deja deschis, fă clic pe **Importă model sau proiect…** în Meniul lateral (sau apasă `Ctrl/⌘+O`).

> **Sfat:** Importarea unui fișier `.io`/`.ldr`/`.mpd` revizuit peste un proiect deschis declanșează [Reimportul inteligent](../library-and-export/saving-and-reimporting.md), păstrând unghiurile camerei, întreruperile de pagină și suprascrierile pe pașii neschimbați.

---

## Verificarea pieselor lipsă

Înainte de analizarea pașilor, Brick Instruction Works verifică dacă fiecare formă de piesă și imprimeu este disponibilă în Biblioteca locală de cărămizi din browser. Dacă lipsește ceva, apare dialogul **Piese lipsă**:

![Dialogul Piese lipsă afișând piesele indisponibile înainte de generarea pașilor](../../../../images/guide/desktop/missing-parts.png)

Din acest dialog poți:

- **Descarcă piesele lipsă** — Descarcă automat formele oficiale și neoficiale LDraw din oglinzi online (salvate local în browser pentru importuri viitoare).
- **Sari și continuă** — Continuă imediat folosind o geometrie de înlocuire curată pentru piesele lipsă (poți descărca sau importa oricând fișiere `.dat` mai târziu din [Biblioteca de cărămizi](../library-and-export/bricks-library.md)).
- **Anulează** — Oprește importul fără a modifica proiectul deschis.

> **Notă:** Poți schimba această solicitare în **Descarcă automat** sau **Nu descărca niciodată** din [Setările aplicației](../reference/app-settings.md).

---

## Asistentul de import

La importul unui model nou, **Asistentul de import** afișează un rezumat al valorilor implicite la nivel de proiect care vor fi aplicate noului manual:

![Asistentul de import afișând valorile implicite pentru Împărțire, Temă, Text și etichete, Stil de randare și Format pagină](../../../../images/guide/desktop/import-wizard.png)

Fă clic pe orice rând pentru a-l personaliza înainte de generarea pașilor (fiecare pagină de configurare are în stânga sus o săgeată `←` pentru revenirea la asistent):

1. **Împărțire** — Deschide [Generarea pașilor](./step-generation.md) pentru a alege organizarea construcției și opțiunile pentru minifigurine.
2. **Temă** — Deschide [Selectorul și editorul de teme](../styling-and-layout/themes-and-styles.md) pentru a alege o presetare vizuală sau o temă personalizată.
3. **Text și etichete** — Deschide [Configurarea paginii](../styling-and-layout/page-setup.md) pentru a comuta între **Fără text** (modul oficial implicit doar cu pictograme) și **Cu etichete text**.
4. **Stil de randare** — Deschide [Stil și teme](../styling-and-layout/themes-and-styles.md) pentru a configura iluminarea (`Plat`, `Standard`, `Studio`), contururile pieselor, estomparea pieselor anterioare și săgețile de plasare.
5. **Format pagină** — Deschide [Configurarea paginii](../styling-and-layout/page-setup.md) pentru a alege `Pe ecran` sau o dimensiune fizică de tipărire (`Letter`, `A4`, personalizat) și orientarea.

Când totul arată bine, fă clic pe **Generează manualul**.

> **Sfat:** Vrei să sari peste asistent la modelele simple sau să ajungi mereu direct în spațiul de lucru? Configurează **Afișează Asistentul de import la import** (`Întotdeauna`, `Când e necesar` sau `Niciodată`) în [Setările aplicației](../reference/app-settings.md).

---

## Subiecte conexe

- [Generarea pașilor și împărțirea modelului](./step-generation.md)
- [Biblioteca de cărămizi](../library-and-export/bricks-library.md)
- [Salvarea proiectelor și reimportul inteligent](../library-and-export/saving-and-reimporting.md)

---

[← Anterior: Bun venit și turul spațiului de lucru](./welcome-and-workspace.md) · [Ghid de utilizare](../README.md) · [Următorul: Generarea pașilor și împărțirea modelului →](./step-generation.md)
