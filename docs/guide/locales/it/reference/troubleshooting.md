[Manuale utente](../README.md) › Impostazioni e riferimento

# Risoluzione problemi e diagnostica del modello

Diagnostica pezzi fluttuanti, forme LDraw mancanti e avvisi sulla scala di stampa fisica—e scopri come rigenerare gli screenshot per questo manuale.

---

## Ispettore Problemi modello

Ogni volta che Brick Instruction Works rileva un avviso diagnostico—come pezzi realmente fluttuanti (non collegati), forme mancanti, avvisi di tolleranza degli incastri o passaggi troppo piccoli per il formato carta fisico selezionato—appare un badge sul pulsante **Problemi modello** nel menu laterale sinistro (e sull'icona del menu compresso).

Apri **Problemi modello** per:

- Visualizzare un elenco suddiviso per categoria di ogni problema rilevato.
- Saltare direttamente al passaggio o al pezzo interessato.
- Aprire la [Libreria mattoncini](../library-and-export/bricks-library.md) o [Impostazione pagina](../styling-and-layout/page-setup.md) per risolvere l'avviso.

---

## Problemi comuni e soluzioni

### I pezzi appaiono squadrati o mancanti

Se un modello fa riferimento a pezzi rari, non ufficiali o recenti non ancora presenti nella cache del browser:

![Finestra Pezzi mancanti con l'elenco dei pezzi non disponibili prima della generazione dei passaggi](../../../../images/guide/desktop/missing-parts.png)

1. Fai clic su **Scarica pezzi mancanti online** quando richiesto durante l'importazione, **oppure**
2. Apri **Libreria mattoncini → Scarica e importa** per scaricare i pezzi mancanti del modello attivo, scaricare pacchetti base o importare un file LDraw locale `complete.zip` / `.dat`.

### Avvisi sui pezzi fluttuanti

Brick Instruction Works costruisce un grafo fisico ibrido degli incastri (perni, anti-perni, perni laterali SNOT, barre/clip, pin/assi Technic e cerniere). Se un pezzo viene segnalato come fluttuante:

- Verifica in BrickLink Studio o nel tuo editor LDraw che il pezzo sia incastrato con precisione (non spostato di una frazione di perno) e reimporta tramite [Reimportazione intelligente](../library-and-export/saving-and-reimporting.md).
- Per accessori o minifigure intenzionalmente separati, Brick Instruction Works li separa automaticamente in passaggi ordinati dedicati.

### Passaggi troppo piccoli per la stampa

Quando passi da `Adatta allo schermo` a un formato carta fisico (`Letter`, `A4`, ecc.), Impostazione pagina verifica che ogni passaggio rispetti una scala fisica leggibile dei perni (`>= 0,5 cm` per perno). Se appare un avviso:

- Riduci la densità della griglia (ad esempio `1-up` o `2-up`) globalmente in [Impostazione pagina](../styling-and-layout/page-setup.md) o localmente con un **Gruppo intervallo passaggi**, **oppure**
- Passa a un formato carta più grande (come `Tabloid` o `A3`).

---

## Rigenerare gli screenshot del manuale (collaboratori)

Ogni screenshot in `docs/images/manual/` viene catturato in modo deterministico dalla build di produzione live usando Playwright. Dopo la compilazione (`npm run build`), aggiorna tutti i 23 screenshot con:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Argomenti correlati

- [Libreria mattoncini](../library-and-export/bricks-library.md)
- [Impostazione pagina e layout del libretto](../styling-and-layout/page-setup.md)
- [Salvataggio progetti e reimportazione intelligente](../library-and-export/saving-and-reimporting.md)

---

[← Precedente: Mobile ed ergonomia touch](./mobile-and-touch.md) · [Manuale utente](../README.md)
