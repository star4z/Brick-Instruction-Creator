[Manuale utente](../README.md) › Libreria, progetti ed esportazione

# Esportazione e stampa

Esporta il tuo manuale finito come PDF pronto per la stampa, visualizzatore HTML 3D interattivo offline autonomo, stampa dal browser o file modello LDraw / Studio suddivisi in passaggi.

---

## Aprire Esporta e stampa

Fai clic su **Esporta** nella barra in alto a destra (oppure **Esporta e stampa** nel menu laterale, o premi `Ctrl/⌘+P`):

![Finestra Esporta e stampa con opzioni PDF, HTML 3D interattivo, Anteprima visualizzatore 3D, Stampa, LDraw MPD e Studio IO](../../../../images/guide/desktop/export-modal.png)

L'intestazione mostra un riepilogo dal vivo del formato carta attivo, delle dimensioni, del numero totale di pagine e delle impostazioni del libretto (come *Numeri di pagina sul bordo esterno*).

---

## Formati di esportazione

### Esporta in PDF

Genera un documento **PDF 1.4** in streaming ad alta risoluzione pronto per la stampa direttamente nel browser:

- Include segnalibri dell'indice PDF, link cliccabili (inclusi i link di attribuzione su Copertina/Retrocopertina) e **testo ricercabile con `Ctrl+F`** (numeri di passaggio e ID dei pezzi).
- Elabora in streaming una pagina alla volta per restare sicuro in memoria sia sui browser desktop sia su iOS Safari / WebView.
- Sui dispositivi mobili offre un pulsante nativo **Condividi / Salva / AirPrint** accanto al download diretto.

### Esporta visualizzatore 3D interattivo (HTML)

Esporta un singolo file `.html` offline autonomo che chiunque può aprire in un browser web—senza installazioni né connessione Internet:

- Deduplica le mesh WebGL dei pezzi e incorpora le decorazioni stampate per mantenere ridotte le dimensioni del file.
- Consente ai costruttori di **ruotare, spostare e zoomare liberamente in 3D** su ogni pagina di passaggi, Copertina e Costruzione completata, includendo un **Cerca pezzi** interattivo.

### Anteprima visualizzatore 3D interattivo

Avvia subito l'esatto visualizzatore 3D interattivo in un'anteprima a schermo intero dentro Brick Instruction Works (accessibile anche direttamente dal menu laterale), con un pulsante **Scarica HTML** nell'angolo in alto a destra.

### Stampa

Avvia la finestra di stampa nativa del browser usando stili `@media print` puliti che nascondono l'interfaccia dell'editor e mantengono le dimensioni esatte della pagina.

### LDraw (`.mpd`) e Studio (`.io`)

Esporta nuovamente il modello di mattoncini conservando tutti i passaggi calcolati, i capitoli dei sottomodelli e l'organizzazione, così puoi continuare a modificarlo in strumenti LDraw o in BrickLink Studio.

---

## Argomenti correlati

- [Salvataggio progetti e reimportazione intelligente](./saving-and-reimporting.md)
- [Impostazione pagina e layout del libretto](../styling-and-layout/page-setup.md)
- [Mobile ed ergonomia touch](../reference/mobile-and-touch.md)

---

[← Precedente: Libreria mattoncini](./bricks-library.md) · [Manuale utente](../README.md) · [Avanti: Salvataggio progetti e reimportazione intelligente →](./saving-and-reimporting.md)
