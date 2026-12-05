[Manuale utente](../README.md) › Per iniziare

# Generazione dei passaggi e suddivisione

Controlla il modo in cui **Brick Instruction Works** suddivide il tuo modello in capitoli costruibili, sottoassiemi e istruzioni per le minifigure.

---

## Aprire Generazione passaggi

- **Durante l'importazione:** Fai clic sulla riga **Suddivisione** nella [Procedura di importazione](./importing-models.md).
- **Dopo l'importazione:** Fai clic su **Generazione passaggi** nel menu laterale sinistro per riorganizzare e rigenerare i passaggi in qualsiasi momento.

![Finestra Generazione passaggi con anteprima 3D del modello, opzioni di Organizzazione costruzione e controlli Minifigure](../../../../images/guide/desktop/step-generation.png)

---

## Anteprima 3D interattiva della suddivisione

La metà sinistra della finestra mostra un'anteprima 3D in tempo reale del modello:

- **Trascina** per ruotare, **scorri / pizzica** per zoomare e **sposta** per ispezionare ogni lato.
- Quando selezioni una proposta multisezione (per modelli grandi o allungati), le sezioni si separano leggermente così puoi vedere con precisione dove cadono i confini dei capitoli.
- Fai clic sul **pulsante tavolozza** nell'angolo in alto a destra della vista 3D per alternare tra **colori sezione** (che evidenziano ogni capitolo) e **colori mattoncini**.

---

## Opzioni di organizzazione della costruzione

Brick Instruction Works analizza il grafo fisico degli incastri del modello (perni, anti-perni, perni laterali SNOT, barre, clip, pin/assi Technic e cerniere) e propone le modalità di organizzazione più adatte:

- **Costruzione continua singola** — Genera passaggi puliti e senza pezzi fluttuanti in un'unica sequenza continua, estraendo automaticamente i sottoassiemi ripetuti (`2×`, `4×`) e i moduli SNOT in riquadri dedicati.
- **Mantieni i passaggi esistenti nel file** *(mostrato quando il file `.io`/`.ldr`/`.mpd` contiene marcatori `STEP`)* — Conserva gli esatti confini dei passaggi salvati nel file sorgente senza risuddividere.
- **Proposte di suddivisione automatica** *(mostrate per modelli grandi, alti o allungati)* — In base alla geometria, possono apparire anche:
  - **Sottoassiemi staccabili** — Separa sezioni modulari naturali collegate da punti di incastro minimi.
  - **Piani modulari** — Suddivide edifici multipiano in modo pulito per livello di piano.
  - **Metà anteriore e posteriore** o **Quadranti di base** — Divide veicoli lunghi o strutture ampie in capitoli di costruzione gestibili.
  - **Dividi per piastra base** — Organizza costruzioni su più piastre base una piastra alla volta.

---

## Passaggi e posizionamento minifigure

Quando il modello include minifigure, compaiono due controlli dedicati sotto Organizzazione costruzione:

### Passaggi minifigure

- **Esploso** *(predefinito)* — Riquadro ufficiale a pila per minifigure con frecce di allineamento centrate sul perno del collo.
- **Passo dopo passo** — Costruisce ogni minifigura in passaggi sequenziali.
- **Classico** — Assemblaggio compatto della minifigura in un unico passaggio.

### Posizionamento minifigure

- **All'inizio** — Posiziona la costruzione delle minifigure all'inizio del manuale, come nei libretti ufficiali moderni.
- **Busta / Sezione** *(predefinito)* — Raggruppa ogni minifigura con la relativa sezione o piastra base.
- **Prima del posizionamento** — Inserisce la costruzione di ogni minifigura subito prima del passaggio che la colloca nella scena.

---

## Argomenti correlati

- [Importazione di modelli e procedura guidata](./importing-models.md)
- [Interruzioni di pagina, unione e note](../editing/page-breaks-and-layout.md)
- [Risoluzione problemi e diagnostica del modello](../reference/troubleshooting.md)

---

[← Precedente: Importazione di modelli e procedura guidata](./importing-models.md) · [Manuale utente](../README.md) · [Avanti: Navigazione tra pagine e passaggi →](./navigating-pages.md)
