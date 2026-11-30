[Benutzerhandbuch](../README.md) › Erste Schritte

# Modelle importieren & Import-Assistent

Lade BrickLink Studio- (`.io`), LDraw- (`.ldr` / `.mpd`) oder gespeicherte `.biw`-Projektdateien in **Brick Instruction Works** und prüfe deine Projektstandards vor der Schritterstellung.

---

## Unterstützte Dateiformate

| Format | Beschreibung |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Volle Unterstützung für Studio-Modelle, Untermodelle, eingebettete eigene Teile und Aufdrucke (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Einzel- und mehrteilige LDraw-Dateien inklusive `!TEXMAP`- / `!DATA`-Aufdrucken und vorhandener `0 STEP`-Markierungen. |
| **Brick Instruction Works-Projekt (`.biw`)** | Portables Projektarchiv mit Modell, Schritt-Überschreibungen, Kamerawinkeln, eigenen Themen, Schriftarten und zwischengespeicherter Teilegeometrie. |

### So importierst du eine Datei

1. Klicke auf dem Startbildschirm auf **Modelldatei importieren** oder ziehe eine Datei per Drag & Drop auf die Fläche.
2. Wenn bereits ein Modell geöffnet ist, klicke im Seitenmenü auf **Modell oder Projekt importieren…** (oder drücke `Ctrl/⌘+O`).

> **Tipp:** Das Importieren einer überarbeiteten `.io`- / `.ldr`- / `.mpd`-Datei über ein offenes Projekt startet den [Smarten Neuimport-Abgleich](../library-and-export/saving-and-reimporting.md), wodurch Kamerawinkel, Seitenumbrüche und Anpassungen bei unveränderten Schritten erhalten bleiben.

---

## Prüfung auf fehlende Teile

Vor der Schrittanalyse prüft Brick Instruction Works, ob alle referenzierten Teileformen und Aufdrucke in der lokalen Steinebibliothek deines Browsers vorhanden sind. Falls etwas fehlt, erscheint der Dialog **Fehlende Teile**:

![Dialog „Fehlende Teile“ mit Liste nicht verfügbarer Teile vor der Schritterstellung](../../../../images/guide/desktop/missing-parts.png)

In diesem Dialog kannst du:

- **Fehlende Teile abrufen** — Offizielle und inoffizielle LDraw-Formen automatisch von Online-Mirrors herunterladen (werden für künftige Importe lokal im Browser gespeichert).
- **Überspringen & weiter** — Sofort mit sauberen Platzhalterformen für fehlende Teile fortfahren (du kannst `.dat`-Dateien jederzeit später in der [Steinebibliothek](../library-and-export/bricks-library.md) abrufen oder importieren).
- **Abbrechen** — Den Import abbrechen, ohne das offene Projekt zu verändern.

> **Hinweis:** Du kannst diese Abfrage in den [App-Einstellungen](../reference/app-settings.md) auf **Automatisch abrufen** oder **Nie abrufen** umstellen.

---

## Der Import-Assistent

Bei neuen Modellimporten zeigt der **Import-Assistent** eine Übersicht der Projektstandards, die auf deine neue Anleitung angewendet werden:

![Import-Assistent mit Standards für Aufteilung, Thema, Text & Beschriftungen, Darstellungsstil und Seitenformat](../../../../images/guide/desktop/import-wizard.png)

Klicke auf eine beliebige Zeile, um sie vor der Schritterstellung anzupassen (jede Einstellungsseite hat oben links einen `←`-Pfeil zur Rückkehr in den Assistenten):

1. **Aufteilung** — Öffnet [Schritterstellung](./step-generation.md) für Bauorganisation und Minifiguren-Optionen.
2. **Thema** — Öffnet [Themenauswahl & Editor](../styling-and-layout/themes-and-styles.md) für eine Vorlage oder ein eigenes Thema.
3. **Text & Beschriftungen** — Öffnet [Seiteneinrichtung](../styling-and-layout/page-setup.md) zum Wechsel zwischen **Wortlos** (offizieller Standardmodus nur mit Symbolen) und **Mit Textbeschriftungen**.
4. **Darstellungsstil** — Öffnet [Stil & Themen](../styling-and-layout/themes-and-styles.md) für Beleuchtung (`Flach`, `Standard`, `Studio`), Teilekonturen, Verblassen vorheriger Teile und Platzierungspfeile.
5. **Seitenformat** — Öffnet [Seiteneinrichtung](../styling-and-layout/page-setup.md) für `Bildschirmfüllend` oder ein physisches Druckformat (`Letter`, `A4`, benutzerdefiniert) samt Ausrichtung.

Wenn alles passt, klicke auf **Anleitung erstellen**.

> **Tipp:** Möchtest du den Assistenten bei einfachen Modellen überspringen oder immer direkt in den Arbeitsbereich wechseln? Konfiguriere **Import-Assistent beim Import anzeigen** (`Immer`, `Bei Bedarf` oder `Nie`) in den [App-Einstellungen](../reference/app-settings.md).

---

## Verwandte Themen

- [Schritterstellung & Aufteilung](./step-generation.md)
- [Steinebibliothek](../library-and-export/bricks-library.md)
- [Projekte speichern & smarter Neuimport](../library-and-export/saving-and-reimporting.md)

---

[← Zurück: Willkommen & Arbeitsbereich-Tour](./welcome-and-workspace.md) · [Benutzerhandbuch](../README.md) · [Weiter: Schritterstellung & Aufteilung →](./step-generation.md)
