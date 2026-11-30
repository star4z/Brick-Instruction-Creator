# Brick Instruction Works — Manuale utente

**Brick Instruction Works** converte i modelli BrickLink Studio (`.io`) e LDraw (`.ldr` / `.mpd`) in manuali di istruzioni puliti, facili da costruire e pronti per la pubblicazione direttamente nel browser. Ogni angolazione della visuale, spostamento di presentazione, riquadro e interruzione di pagina è collegato a un ID passaggio semantico stabile anziché a un indice di pagina—così modificare un passaggio iniziale o reimportare un modello aggiornato non scombina mai le pagine successive.

> **App web live:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Lingue:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Italiano** · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Pagina di copertina nell'area di lavoro live di Brick Instruction Works](../../../images/guide/desktop/cover-page.png)

---

## Per iniziare

Esplora l'area di lavoro, importa un modello di mattoncini, scegli come generare i passaggi e spostati agevolmente nel manuale.

- [Benvenuto e tour dell'area di lavoro](./getting-started/welcome-and-workspace.md) — La schermata di benvenuto, il menu laterale ancorato, la barra delle azioni in alto e la barra inferiore.
- [Importazione di modelli e procedura guidata](./getting-started/importing-models.md) — Apertura di file `.io`, `.ldr`, `.mpd` e `.biw`, gestione dei pezzi mancanti e revisione delle impostazioni predefinite del progetto.
- [Generazione dei passaggi e suddivisione](./getting-started/step-generation.md) — Organizzazione di modelli grandi in sezioni, conservazione dei marcatori `STEP` esistenti e configurazione delle minifigure.
- [Navigazione tra pagine e passaggi](./getting-started/navigating-pages.md) — Sfoglia le pagine, scorri, ingrandisci e salta rapidamente tramite la panoramica Pagine e passaggi.

## Modifica del manuale

Perfeziona singoli passaggi, visuali, pezzi e pagine principali in modo non distruttivo senza alterare le pagine successive.

- [Visuale e inquadratura del passaggio](./editing/camera-and-framing.md) — Rotazione 3D in tempo reale tramite trascinamento, rotazione `−90°` / `+90°`, capovolgimento inferiore, modalità di inquadratura e applicazione della visuale a più passaggi.
- [Interruzioni di pagina, unione e note](./editing/page-breaks-and-layout.md) — Fissaggio delle interruzioni di pagina, unione di passaggi e aggiunta di note o riquadri personalizzati.
- [Pezzi, spostamenti, frecce e cerniere](./editing/parts-and-offsets.md) — Selezione dei pezzi in 3D, regolazione degli spostamenti esplosi `X/Y/Z`, frecce di posizionamento, articolazione delle cerniere e divisione dei passaggi.
- [Copertina e pagina Costruzione completata](./editing/cover-and-complete-pages.md) — Inquadratura dei render principali e personalizzazione di titoli, sottotitoli e loghi autore.

## Stile e layout di pagina

Segui le convenzioni dei manuali ufficiali o crea la tua identità visiva, il formato carta e l'elenco pezzi (BOM).

- [Temi e stili visivi](./styling-and-layout/themes-and-styles.md) — Temi predefiniti integrati, Editor temi, sfondi, tipografia, stili di rendering e file `.biwtheme`.
- [Impostazione pagina e layout del libretto](./styling-and-layout/page-setup.md) — Formati carta, griglia automatica intelligente, divisori di passaggio, modalità senza testo, numeri di pagina per libretto, pagine incluse e gruppi di intervalli di passaggi.
- [Impostazione elenco pezzi (BOM)](./styling-and-layout/parts-list-bom.md) — Layout a griglia o tabella, dimensionamento automatico delle tessere, ordinamento, ID pezzi e campioni di colore.

## Libreria, progetti ed esportazione

Gestisci la tua libreria LDraw locale, salva progetti portatili ed esporta manuali pronti per la stampa o interattivi.

- [Libreria mattoncini](./library-and-export/bricks-library.md) — Ricerca tra ~27.000+ pezzi, anteprima 3D interattiva dei pezzi, pacchetti base e importazione di file locali `.zip` / `.dat`.
- [Esportazione e stampa](./library-and-export/exporting-and-printing.md) — PDF 1.4 in streaming, visualizzatore HTML 3D interattivo offline, stampa dal browser ed esportazione LDraw `.mpd` / Studio `.io`.
- [Salvataggio progetti e reimportazione intelligente](./library-and-export/saving-and-reimporting.md) — Salvataggio automatico nel browser, file `.biw` portatili e reimportazione di modelli aggiornati senza perdere le modifiche.

## Impostazioni e riferimento

Personalizza le impostazioni predefinite dell'area di lavoro, padroneggia scorciatoie da tastiera e gesti touch e risolvi la diagnostica del modello.

- [Impostazioni app](./reference/app-settings.md) — Predefiniti per nuovi manuali, politica della procedura guidata di importazione, aspetto, logo autore predefinito, unità di misura e gestione dei pezzi mancanti.
- [Scorciatoie da tastiera](./reference/keyboard-shortcuts.md) — Personalizzazione delle scorciatoie e mappa completa predefinita per Windows/Linux e macOS.
- [Mobile ed ergonomia touch](./reference/mobile-and-touch.md) — Interfaccia compatta per telefono/tablet, pizzico rapido per adattare, cambio pagina a scorrimento e suggerimenti per iOS Safari.
- [Risoluzione problemi e diagnostica del modello](./reference/troubleshooting.md) — Analisi di pezzi fluttuanti o mancanti, avvisi di scala di stampa e aggiornamento degli screenshot del manuale.
