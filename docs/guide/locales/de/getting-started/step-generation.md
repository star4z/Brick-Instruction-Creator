[Benutzerhandbuch](../README.md) › Erste Schritte

# Schritterstellung & Aufteilung

Steuere, wie **Brick Instruction Works** dein Bausteinmodell in baubare Kapitel, Unterbaugruppen und Minifiguren-Anleitungen unterteilt.

---

## Schritterstellung öffnen

- **Beim Import:** Klicke im [Import-Assistenten](./importing-models.md) auf die Zeile **Aufteilung**.
- **Nach dem Import:** Klicke im linken Seitenmenü auf **Schritterstellung**, um Schritte jederzeit neu zu organisieren und zu generieren.

![Dialog „Schritterstellung“ mit 3D-Modellvorschau, Bauorganisation und Minifiguren-Steuerung](../../../../images/guide/desktop/step-generation.png)

---

## Interaktive 3D-Aufteilungsvorschau

Die linke Hälfte des Dialogs rendert eine Live-3D-Vorschau deines Modells:

- **Ziehen** zum Drehen, **Scrollen / Pinch** zum Zoomen und **Schwenken**, um jede Seite zu prüfen.
- Wenn du einen mehrteiligen Abschnittsvorschlag wählst (bei großen oder langgestreckten Modellen), fahren die Abschnitte leicht auseinander, sodass Kapitelgrenzen sofort sichtbar werden.
- Klicke auf die **Paletten-Schaltfläche** oben rechts in der 3D-Ansicht, um zwischen **Abschnittsfarben** (hervorhebend pro Kapitel) und **Steinfarben** umzuschalten.

---

## Optionen für die Bauorganisation

Brick Instruction Works analysiert den physischen Verbindungsgraphen deines Modells (Noppen, Gegennoppen, SNOT-Seitennoppen, Stangen, Clips, Technic-Pins/-Achsen und Scharniere) und schlägt die passendsten Modi vor:

- **Einzelner durchgehender Bau** — Erzeugt saubere Schritte ohne schwebende Teile in einer fortlaufenden Sequenz und zieht wiederholte Unterbaugruppen (`2×`, `4×`) sowie SNOT-Module automatisch in Detailkästen heraus.
- **Vorhandene Dateischritte beibehalten** *(sichtbar, wenn deine `.io`- / `.ldr`- / `.mpd`-Datei `STEP`-Markierungen enthält)* — Übernimmt die exakten Schrittgrenzen der Quelldatei ohne neue Aufteilung.
- **Automatische Aufteilungsvorschläge** *(sichtbar bei großen, hohen oder langgestreckten Modellen)* — Je nach Geometrie stehen zusätzlich bereit:
  - **Abnehmbare Unterbaugruppen** — Trennt natürliche modulare Bereiche an minimalen Verbindungspunkten.
  - **Modulare Stockwerke** — Teilt mehrstöckige Gebäude sauber nach Etagen.
  - **Vorder- & Hinterhälfte** oder **Grundflächen-Quadranten** — Unterteilt lange Fahrzeuge oder breite Layouts in handliche Kapitel.
  - **Nach Grundplatte aufteilen** — Organisiert Modelle mit mehreren Grundplatten Platte für Platte.

---

## Minifiguren-Schritte & -Platzierung

Enthält dein Modell Minifiguren, erscheinen unterhalb der Bauorganisation zwei eigene Steuerungen:

### Minifiguren-Schritte

- **Explosionsansicht** *(Standard)* — Offizieller gestapelter Minifiguren-Detailkasten mit zentrierten Ausrichtungspfeilen über der Halsnoppe.
- **Schritt für Schritt** — Baut jede Minifigur über aufeinanderfolgende Einzelschritte.
- **Klassisch** — Kompakte Minifiguren-Montage in einem Schritt.

### Minifiguren-Platzierung

- **Am Anfang** — Platziert Minifiguren-Bauschritte am Beginn der Anleitung, wie in modernen offiziellen Heften.
- **Tüte / Abschnitt** *(Standard)* — Gruppiert jede Minifigur mit ihrem zugehörigen Bauabschnitt oder ihrer Grundplatte.
- **Vor dem Einbau** — Fügt den Bau jeder Minifigur direkt vor dem Schritt ein, in dem sie eingesetzt wird.

---

## Verwandte Themen

- [Modelle importieren & Import-Assistent](./importing-models.md)
- [Seitenumbrüche, Zusammenführen & Schrittnotizen](../editing/page-breaks-and-layout.md)
- [Fehlerbehebung & Modellprobleme](../reference/troubleshooting.md)

---

[← Zurück: Modelle importieren & Import-Assistent](./importing-models.md) · [Benutzerhandbuch](../README.md) · [Weiter: Durch Seiten & Schritte navigieren →](./navigating-pages.md)
