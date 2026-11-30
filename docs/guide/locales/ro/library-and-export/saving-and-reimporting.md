[Ghid de utilizare](../README.md) › Bibliotecă, proiecte și export

# Salvarea proiectelor și reimportul inteligent

Păstrează-ți munca în siguranță automat în browser, arhivează fișiere de proiect portabile `.biw` și reimportă modele actualizate fără a pierde aranjarea manualului.

---

## Salvare automată în browser

În timp ce lucrezi, Brick Instruction Works salvează automat manualul activ în stocarea locală **IndexedDB** a browserului. Dacă reîmprospătezi pagina sau închizi și redeschizi fila, manualul se redeschide exact de unde ai rămas.

> **Sfat:** Salvarea automată în browser este comodă pentru sesiunile active, dar exportă întotdeauna un fișier de proiect `.biw` pentru copii de rezervă pe termen lung sau transfer între dispozitive.

---

## Exportarea și deschiderea proiectelor `.biw`

1. Fă clic pe **Exportă proiect (.biw)** în Meniul lateral stâng (sau apasă `Ctrl/⌘+S`).
2. Pentru a redeschide ulterior un proiect salvat, fă clic pe **Importă proiect** pe ecranul de bun venit, fă clic pe **Importă model sau proiect…** în Meniul lateral (`Ctrl/⌘+O`) sau trage și plasează fișierul `.biw` în fereastră.

### Ce este stocat într-un fișier `.biw`?

Un fișier `.biw` este o arhivă portabilă autonomă care conține:

- Modelul sursă și ierarhia generată de pași.
- Fiecare suprascriere semantică pe pas (unghiuri personalizate ale camerei, zoom/încadrare, decalaje explodate `X/Y/Z`, săgeți de plasare forțate/ascunse, poziții de balamale, întreruperi de pagină fixate și note de pas).
- Configurarea paginii, Grupurile de intervale de pași, metadatele Copertei față/spate, logo-urile creatorului și tema personalizată activă (inclusiv fonturile personalizate încărcate).
- Formele `.dat` integrate și imprimeurile utilizate de model, astfel încât proiectul se deschide curat pe un alt computer — chiar și offline.

---

## Reimport inteligent (Diffing)

Ai descoperit o mică corecție structurală în MOC-ul tău după ce ai petrecut o oră reglând unghiurile camerei și întreruperile de pagină? Nu trebuie să o iei de la capăt:

1. Actualizează și salvează fișierul `.io`, `.ldr` sau `.mpd` în BrickLink Studio sau în editorul tău LDraw.
2. Cu manualul existent deschis în Brick Instruction Works, fă clic pe **Importă model sau proiect…** (`Ctrl/⌘+O`) și selectează fișierul actualizat.
3. Brick Instruction Works potrivește semantic pașii neschimbați după compoziția pieselor și păstrează unghiurile camerei, întreruperile de pagină, decalajele și setările de temă pe fiecare pas corespondent.

---

## Subiecte conexe

- [Importarea modelelor și Asistentul de import](../getting-started/importing-models.md)
- [Export și tipărire](./exporting-and-printing.md)
- [Camera și încadrarea pasului](../editing/camera-and-framing.md)

---

[← Anterior: Export și tipărire](./exporting-and-printing.md) · [Ghid de utilizare](../README.md) · [Următorul: Setările aplicației →](../reference/app-settings.md)
