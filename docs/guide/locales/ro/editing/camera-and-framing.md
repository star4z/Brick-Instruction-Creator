[Ghid de utilizare](../README.md) › Editarea manualului

# Camera și încadrarea pasului

Ajustează unghiul de vizualizare, vederea de dedesubt, zoom-ul și decupajul oricărui pas — sau copiază un punct de vedere al camerei pe un interval de pași — fără a afecta aranjarea paginilor următoare.

---

## Optimizare automată a camerei

La generarea manualului, Brick Instruction Works rulează optimizarea globală Viterbi pentru a alege puncte de vedere izometrice canonice 3/4 (inclusiv vederi de dedesubt când este necesar), menținând piesele nou adăugate clar vizibile și reducând rotațiile inutile ale modelului. Pictogramele de rotație apar automat ori de câte ori unghiul se schimbă între pași.

---

## Ajustarea camerei unui singur pas

1. Navighează la o pagină de pași și fă clic pe **Pas** în bara inferioară de moduri (sau apasă `3`).
2. Pe paginile cu mai mulți pași, fă clic pe o etichetă de pas (`Pasul 1`, `Pasul 2`, …) sau apasă `[` / `]` pentru a alege pasul de editat.
3. Asigură-te că fila **Cameră** este selectată:

![Card flotant Modul Pas cu rotire 3D live prin tragere, vedere Sus/Jos, butoane de rotație, zoom, încadrare și Aplică camera pe pași](../../../../images/guide/desktop/step-mode.png)

Din fila **Cameră**, poți:

- **Trage modelul 3D pentru a roti** — Fă clic și trage direct pe modelul 3D al pasului pentru a fixa orice unghi personalizat.
- **Vedere (`Sus` / `Jos`)** (`F`) — Comută între vederea de sus (`+30°`) și cea de dedesubt (`−30°`).
- **Rotește (`−90°` / `+90°`)** (`Q` / `E`) — Rotește fluent între vederile izometrice canonice la 90°.
- **Zoom (`−` / `+`)** — Apropie sau depărtează modelul activ în interiorul slotului său.
- **Încadrare** — Alege între **Auto**, **Prim-plan**, **Decupaj regional** (se concentrează strâns pe zona unde se prind piesele noi) sau **Model complet**.
- **Resetează** (`R`) — Apare lângă butoanele de rotație ori de câte ori este activă o suprascriere a camerei, pentru a reveni la camera automată dintr-un singur clic.

> **Notă:** Observă eticheta de domeniu `Acest pas` — editările camerei rămân legate de `StepId`-ul semantic al acelui pas, astfel adăugarea sau împărțirea pașilor anteriori nu mută niciodată camera pe pasul greșit.

---

## Aplicarea unei camere pe mai mulți pași

Pentru a păstra un unghi consecvent pe o secvență de pași, fă clic pe **Aplică camera pe pași…** în partea de jos a cardului Cameră:

![Dialogul Aplică camera pe pași pentru copierea unui punct de vedere pe un interval de pași](../../../../images/guide/desktop/apply-camera-range.png)

- Folosește **glisorul de interval cu două capete**, butoanele de selecție rapidă (**De la acest pas înainte**, **Acest submodel**, **Toți pașii**) sau fă clic / `Shift+clic` pe rânduri individuale pentru selecții continue sau discontinue.
- Opțional, bifează **Copiază și zoom-ul și încadrarea** pentru a replica atât punctul de vedere, cât și încadrarea pe pașii selectați.
- Fă clic pe **Aplică camera pe N pași** pentru a aplica într-o singură acțiune ce poate fi anulată.

---

## Subiecte conexe

- [Întreruperi de pagină, îmbinare și note de pas](./page-breaks-and-layout.md)
- [Coperta față și pagina Construcție finalizată](./cover-and-complete-pages.md)
- [Scurtături de tastatură](../reference/keyboard-shortcuts.md)

---

[← Anterior: Navigarea prin pagini și pași](../getting-started/navigating-pages.md) · [Ghid de utilizare](../README.md) · [Următorul: Întreruperi de pagină, îmbinare și note de pas →](./page-breaks-and-layout.md)
