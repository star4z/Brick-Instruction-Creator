[Manuale utente](../README.md) › Libreria, progetti ed esportazione

# Salvataggio progetti e reimportazione intelligente

Mantieni al sicuro il tuo lavoro automaticamente nel browser, archivia file di progetto `.biw` portatili e reimporta modelli aggiornati senza perdere l'impaginazione del manuale.

---

## Salvataggio automatico nel browser

Mentre lavori, Brick Instruction Works salva automaticamente il manuale attivo nella memoria locale **IndexedDB** del browser. Se aggiorni la pagina o chiudi e riapri la scheda del browser, il manuale si riapre esattamente da dove avevi interrotto.

> **Suggerimento:** Il salvataggio automatico del browser è comodo per le sessioni attive, ma esporta sempre un file di progetto `.biw` per backup a lungo termine o per condividere il progetto tra dispositivi.

---

## Esportare e aprire progetti `.biw`

1. Fai clic su **Esporta progetto (.biw)** nel menu laterale sinistro (o premi `Ctrl/⌘+S`).
2. Per riaprire un progetto salvato in seguito, fai clic su **Importa progetto** nella schermata di benvenuto, fai clic su **Importa modello o progetto…** nel menu laterale (`Ctrl/⌘+O`) oppure trascina il file `.biw` nella finestra.

### Cosa contiene un file `.biw`?

Un file `.biw` è un archivio portatile autonomo che contiene:

- Il modello di mattoncini sorgente e la gerarchia di passaggi generata.
- Ogni personalizzazione semantica per passaggio (angolazioni della visuale, zoom/inquadratura, spostamenti esplosi `X/Y/Z`, frecce di posizionamento forzate/nascoste, pose delle cerniere, interruzioni di pagina fissate e note di passaggio).
- Impostazione pagina, Gruppi intervallo passaggi, metadati di Copertina/Retrocopertina, loghi autore e tema personalizzato attivo (inclusi eventuali font personalizzati caricati).
- Forme `.dat` dei pezzi e decorazioni stampate incorporate usate dal modello, così il progetto si apre correttamente su un altro computer—anche offline.

---

## Reimportazione intelligente

Hai scoperto una piccola modifica strutturale nella tua MOC dopo aver dedicato un'ora a perfezionare visuali e interruzioni di pagina? Non devi ricominciare da capo:

1. Aggiorna e salva il file `.io`, `.ldr` o `.mpd` in BrickLink Studio o nel tuo editor LDraw.
2. Con il manuale esistente aperto in Brick Instruction Works, fai clic su **Importa modello o progetto…** (`Ctrl/⌘+O`) e seleziona il file aggiornato.
3. Brick Instruction Works abbina semanticamente i passaggi invariati in base alla composizione dei pezzi e conserva angolazioni della visuale, interruzioni di pagina, spostamenti di presentazione e impostazioni del tema su ogni passaggio corrispondente.

---

## Argomenti correlati

- [Importazione di modelli e procedura guidata](../getting-started/importing-models.md)
- [Esportazione e stampa](./exporting-and-printing.md)
- [Visuale e inquadratura del passaggio](../editing/camera-and-framing.md)

---

[← Precedente: Esportazione e stampa](./exporting-and-printing.md) · [Manuale utente](../README.md) · [Avanti: Impostazioni app →](../reference/app-settings.md)
