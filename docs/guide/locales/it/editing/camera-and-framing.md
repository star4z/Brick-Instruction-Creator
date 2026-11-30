[Manuale utente](../README.md) › Modifica del manuale

# Visuale e inquadratura del passaggio

Regola l'angolazione di vista, il capovolgimento inferiore, lo zoom e il ritaglio di qualsiasi passaggio—oppure copia un punto di vista su un intervallo di passaggi—senza alterare il layout delle pagine successive.

---

## Ottimizzazione automatica della visuale

Quando il manuale viene generato, Brick Instruction Works esegue un'ottimizzazione globale di Viterbi per scegliere punti di vista isometrici canonici a 3/4 (inclusi capovolgimenti inferiori quando necessario) che mantengono ben visibili i pezzi appena aggiunti riducendo al minimo le rotazioni inutili. Le icone di rotazione appaiono automaticamente ogni volta che la vista cambia tra un passaggio e il successivo.

---

## Regolare la visuale di un singolo passaggio

1. Vai a una pagina di passaggi e fai clic su **Passaggio** nella barra delle modalità in basso (o premi `3`).
2. Nelle pagine multipassaggio, fai clic sul chip di un passaggio (`Passaggio 1`, `Passaggio 2`, …) o premi `[` / `]` per scegliere quale modificare.
3. Assicurati che sia selezionata la scheda **Visuale**:

![Scheda flottante modalità Passaggio con rotazione 3D dal vivo, vista Alto/Basso, pulsanti di rotazione, zoom, inquadratura e Applica visuale ai passaggi](../../../../images/guide/desktop/step-mode.png)

Dalla scheda **Visuale** puoi:

- **Trascina il modello 3D per ruotare** — Fai clic e trascina direttamente sul modello 3D del passaggio per bloccare qualsiasi angolazione personalizzata.
- **Vista (`Alto` / `Basso`)** (`F`) — Alterna tra visuale dall'alto (`+30°`) e dal basso (`−30°`).
- **Ruota (`−90°` / `+90°`)** (`Q` / `E`) — Ruota in modo fluido tra i punti di vista isometrici canonici a 90°.
- **Zoom (`−` / `+`)** — Avvicina o allontana il modello attivo all'interno dello slot del passaggio.
- **Inquadratura** — Scegli tra **Auto**, **Primo piano**, **Ritaglio regionale** (si concentra sull'area in cui si agganciano i nuovi pezzi) o **Modello intero**.
- **Ripristina** (`R`) — Appare accanto ai pulsanti di rotazione ogni volta che è attiva una visuale personalizzata per ripristinare quella automatica in un clic.

> **Nota:** Osserva il badge `Questo passaggio`—le modifiche alla visuale restano legate allo `StepId` semantico del passaggio, quindi aggiungere o dividere passaggi precedenti non sposta mai la tua visuale sul passaggio sbagliato.

---

## Applicare una visuale a più passaggi

Per mantenere un'angolazione coerente su una sequenza di passaggi, fai clic su **Applica visuale ai passaggi…** in fondo alla scheda Visuale:

![Finestra Applica visuale ai passaggi per copiare un punto di vista su un intervallo di passaggi](../../../../images/guide/desktop/apply-camera-range.png)

- Usa il **cursore a doppia maniglia**, i pulsanti di selezione rapida (**Da questo passaggio in poi**, **Questo sottomodello**, **Tutti i passaggi**) oppure fai clic / `Shift+clic` sulle singole righe per creare selezioni contigue o discontinue.
- Spunta facoltativamente **Copia anche zoom e inquadratura** per replicare sia il punto di vista sia l'inquadratura sui passaggi selezionati.
- Fai clic su **Applica visuale a N passaggi** per applicare con una sola azione annullabile.

---

## Argomenti correlati

- [Interruzioni di pagina, unione e note](./page-breaks-and-layout.md)
- [Copertina e pagina Costruzione completata](./cover-and-complete-pages.md)
- [Scorciatoie da tastiera](../reference/keyboard-shortcuts.md)

---

[← Precedente: Navigazione tra pagine e passaggi](../getting-started/navigating-pages.md) · [Manuale utente](../README.md) · [Avanti: Interruzioni di pagina, unione e note →](./page-breaks-and-layout.md)
