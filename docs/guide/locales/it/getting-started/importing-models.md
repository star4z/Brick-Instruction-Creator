[Manuale utente](../README.md) › Per iniziare

# Importazione di modelli e procedura guidata

Importa file BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) o progetti salvati `.biw` in **Brick Instruction Works** e verifica le impostazioni predefinite del progetto prima di generare i passaggi.

---

## Formati di file supportati

| Formato | Descrizione |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Supporto completo per modelli Studio, sottomodelli, pezzi personalizzati incorporati e decorazioni stampate (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | File LDraw a parte singola e multiparte, inclusi decalcomanie `!TEXMAP` / `!DATA` e marcatori `0 STEP` esistenti. |
| **Progetto Brick Instruction Works (`.biw`)** | Archivio di progetto portatile contenente modello, personalizzazioni dei passaggi, angolazioni della visuale, temi personalizzati, font e geometrie dei pezzi memorizzate nella cache. |

### Come importare un file

1. Dalla schermata di benvenuto, fai clic su **Importa file modello** oppure trascina un file sulla scheda.
2. Quando un modello è già aperto, fai clic su **Importa modello o progetto…** nel menu laterale (o premi `Ctrl/⌘+O`).

> **Suggerimento:** Importare un file `.io`/`.ldr`/`.mpd` aggiornato su un progetto aperto attiva la [Reimportazione intelligente](../library-and-export/saving-and-reimporting.md), conservando angolazioni della visuale, interruzioni di pagina e modifiche sui passaggi invariati.

---

## Controllo pezzi mancanti

Prima di analizzare i passaggi, Brick Instruction Works verifica se ogni forma di pezzo e decorazione stampata referenziata è disponibile nella Libreria mattoncini locale del browser. Se manca qualcosa, appare la finestra **Pezzi mancanti**:

![Finestra Pezzi mancanti con l'elenco dei pezzi non disponibili prima della generazione dei passaggi](../../../../images/guide/desktop/missing-parts.png)

Da questa finestra puoi:

- **Scarica pezzi mancanti** — Scarica automaticamente forme LDraw ufficiali e non ufficiali da mirror online (salvate nella cache locale del browser per importazioni future).
- **Salta e continua** — Procedi subito utilizzando geometrie segnaposto pulite per i pezzi mancanti (puoi sempre scaricare o importare file `.dat` in seguito dalla [Libreria mattoncini](../library-and-export/bricks-library.md)).
- **Annulla** — Interrompi l'importazione senza modificare alcun progetto aperto.

> **Nota:** Puoi cambiare questo comportamento in **Scarica automaticamente** o **Non scaricare mai** nelle [Impostazioni app](../reference/app-settings.md).

---

## La procedura guidata di importazione

Quando importi un nuovo modello, la **Procedura di importazione** mostra un riepilogo di sola lettura dei valori predefiniti che verranno applicati al nuovo manuale:

![Procedura guidata di importazione con impostazioni predefinite per Suddivisione, Tema, Testo ed etichette, Stile di rendering e Formato pagina](../../../../images/guide/desktop/import-wizard.png)

Fai clic su qualsiasi riga per personalizzarla prima della generazione dei passaggi (ogni schermata di configurazione include una freccia `←` in alto a sinistra per tornare alla procedura guidata):

1. **Suddivisione** — Apre [Generazione passaggi](./step-generation.md) per scegliere l'organizzazione della costruzione e le opzioni per le minifigure.
2. **Tema** — Apre [Selettore ed Editor temi](../styling-and-layout/themes-and-styles.md) per scegliere un tema predefinito o personalizzato.
3. **Testo ed etichette** — Apre [Impostazione pagina](../styling-and-layout/page-setup.md) per scegliere tra **Senza testo** (modalità predefinita ufficiale solo con icone) e **Con etichette di testo**.
4. **Stile di rendering** — Apre [Stile e temi](../styling-and-layout/themes-and-styles.md) per configurare illuminazione (`Piatto`, `Standard`, `Studio`), contorni dei pezzi, attenuazione dei pezzi precedenti e frecce di posizionamento.
5. **Formato pagina** — Apre [Impostazione pagina](../styling-and-layout/page-setup.md) per scegliere `Adatta allo schermo` o un formato di stampa fisico (`Letter`, `A4`, personalizzato) e l'orientamento.

Quando tutto è pronto, fai clic su **Genera manuale**.

> **Suggerimento:** Vuoi saltare la procedura guidata per modelli semplici o andare sempre direttamente all'area di lavoro? Configura **Mostra procedura di importazione** (`Sempre`, `Quando necessario` o `Mai`) nelle [Impostazioni app](../reference/app-settings.md).

---

## Argomenti correlati

- [Generazione dei passaggi e suddivisione](./step-generation.md)
- [Libreria mattoncini](../library-and-export/bricks-library.md)
- [Salvataggio progetti e reimportazione intelligente](../library-and-export/saving-and-reimporting.md)

---

[← Precedente: Benvenuto e tour dell'area di lavoro](./welcome-and-workspace.md) · [Manuale utente](../README.md) · [Avanti: Generazione dei passaggi e suddivisione →](./step-generation.md)
