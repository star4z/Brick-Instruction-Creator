[Benutzerhandbuch](../README.md) › Anleitung bearbeiten

# Schrittkamera & Ausschnitt

Passe Blickwinkel, Unterseitenansicht, Zoom und Bildausschnitt jedes beliebigen Schritts an – oder übertrage eine Kameraperspektive auf mehrere Schritte – ohne nachfolgende Seitenlayouts zu verschieben.

---

## Automatische Kameraoptimierung

Beim Generieren deiner Anleitung nutzt Brick Instruction Works eine globale Viterbi-Optimierung, um kanonische 3/4-isometrische Blickwinkel (bei Bedarf inklusive Unterseitenansichten) zu wählen, die neu hinzugefügte Teile klar sichtbar halten und unnötige Modelldrehungen minimieren. Drehsymbole erscheinen automatisch immer dann, wenn sich der Blickwinkel zwischen zwei Schritten ändert.

---

## Kamera eines einzelnen Schritts anpassen

1. Öffne eine Schrittseite und klicke im unteren Modus-Dock auf **Schritt** (oder drücke `3`).
2. Wähle auf Mehrschritt-Seiten per Klick auf einen Schritt-Chip (`Schritt 1`, `Schritt 2`, …) oder mit `[` / `]` den gewünschten Schritt.
3. Stelle sicher, dass der Tab **Kamera** ausgewählt ist:

![Schwebende Karte im Schrittmodus mit Live-3D-Drehen, Oben/Unten-Ansicht, Dreh-Schaltflächen, Zoom, Ausschnitt und Kamera auf Schritte anwenden](../../../../images/guide/desktop/step-mode.png)

Im Tab **Kamera** kannst du:

- **3D-Modell zum Drehen ziehen** — Direkt auf dem 3D-Modell des Schritts klicken und ziehen, um jeden beliebigen Winkel festzulegen.
- **Ansicht (`Oben` / `Unten`)** (`F`) — Zwischen Oberseiten- (`+30°`) und Unterseitenperspektive (`−30°`) wechseln.
- **Drehen (`−90°` / `+90°`)** (`Q` / `E`) — Sanft zwischen den kanonischen 90°-isometrischen Ansichten drehen.
- **Zoom (`−` / `+`)** — Das aktive Modell im Schrittfeld näher heranholen oder weiter entfernen.
- **Ausschnitt** — Wähle zwischen **Auto**, **Nahaufnahme**, **Bereichsausschnitt** (fokussiert eng auf den Bereich der neu angebrachten Teile) oder **Gesamtmodell**.
- **Zurücksetzen** (`R`) — Erscheint neben den Dreh-Schaltflächen, sobald eine eigene Kamera aktiv ist, um mit einem Klick zur automatischen Kamera zurückzukehren.

> **Hinweis:** Beachte das Abzeichen `Dieser Schritt` – Kameraänderungen bleiben fest an die semantische `StepId` des Schritts gebunden, sodass das Hinzufügen oder Teilen früherer Schritte deine Kamera niemals auf den falschen Schritt verschiebt.

---

## Kamera auf mehrere Schritte anwenden

Um über eine Reihe von Schritten denselben Blickwinkel beizubehalten, klicke unten in der Kamera-Karte auf **Kamera auf Schritte anwenden…**:

![Dialog „Kamera auf Schritte anwenden“ zum Übertragen einer Perspektive auf einen Schrittbereich](../../../../images/guide/desktop/apply-camera-range.png)

- Nutze den **Doppel-Bereichsregler**, Schnellauswahl-Schaltflächen (**Ab diesem Schritt**, **Dieses Untermodell**, **Alle Schritte**) oder klicke bzw. `Shift+Klick` auf einzelne Schrittzeilen für zusammenhängende oder getrennte Auswahlen.
- Aktiviere optional **Zoom & Ausschnitt mitkopieren**, um sowohl Blickwinkel als auch Ausschnitt zu übertragen.
- Klicke auf **Kamera auf N Schritte anwenden**, um alles in einer einzigen rückgängig machbaren Aktion anzuwenden.

---

## Verwandte Themen

- [Seitenumbrüche, Zusammenführen & Schrittnotizen](./page-breaks-and-layout.md)
- [Titelblatt & Bau-abgeschlossen-Seiten](./cover-and-complete-pages.md)
- [Tastaturkürzel](../reference/keyboard-shortcuts.md)

---

[← Zurück: Durch Seiten & Schritte navigieren](../getting-started/navigating-pages.md) · [Benutzerhandbuch](../README.md) · [Weiter: Seitenumbrüche, Zusammenführen & Schrittnotizen →](./page-breaks-and-layout.md)
