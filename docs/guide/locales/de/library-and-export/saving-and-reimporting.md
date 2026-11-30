[Benutzerhandbuch](../README.md) › Bibliothek, Projekte & Export

# Projekte speichern & smarter Neuimport

Sichere deine Arbeit automatisch im Browser, archiviere portable `.biw`-Projektdateien und importiere überarbeitete Modelle neu, ohne dein Anleitungslayout zu verlieren.

---

## Automatisches Speichern im Browser

Während du arbeitest, speichert Brick Instruction Works deine aktive Anleitung automatisch im lokalen **IndexedDB**-Speicher deines Browsers. Wenn du die Seite neu lädst oder den Tab schließt und wieder öffnest, setzt du genau dort fort, wo du aufgehört hast.

> **Tipp:** Das automatische Speichern im Browser ist ideal für laufende Sitzungen – exportiere für langfristige Backups oder zum Wechsel zwischen Geräten aber immer eine `.biw`-Projektdatei.

---

## `.biw`-Projekte exportieren & öffnen

1. Klicke im linken Seitenmenü auf **Projekt exportieren (.biw)** (oder drücke `Ctrl/⌘+S`).
2. Um ein gespeichertes Projekt später wieder zu öffnen, klicke auf dem Startbildschirm auf **Projekt importieren**, im Seitenmenü auf **Modell oder Projekt importieren…** (`Ctrl/⌘+O`) oder ziehe die `.biw`-Datei einfach ins Fenster.

### Was steckt in einer `.biw`-Datei?

Eine `.biw`-Datei ist ein eigenständiges, portables Archiv mit:

- Deinem Ausgangsmodell und der erzeugten Schritthierarchie.
- Allen semantischen Schrittanpassungen (eigene Kamerawinkel, Zoom/Ausschnitt, Explosions-Offsets `X/Y/Z`, erzwungene/ausgeblendete Platzierungspfeile, Scharnierwinkel, fixierte Seitenumbrüche und Schrittnotizen).
- Seiteneinrichtung, Schrittbereichsgruppen, Titelblatt-/Rückseiten-Metadaten, Erstellerlogos und aktivem eigenem Thema (inkl. hochgeladener Schriftarten).
- Eingebetteten `.dat`-Teileformen und Aufdrucken des Modells, damit das Projekt auf jedem anderen Rechner – sogar offline – sauber öffnet.

---

## Smarter Neuimport-Abgleich

Hast du eine kleine bauliche Korrektur an deinem MOC entdeckt, nachdem du eine Stunde lang Kamerawinkel und Seitenumbrüche verfeinert hast? Du musst nicht von vorn beginnen:

1. Aktualisiere und speichere deine `.io`-, `.ldr`- oder `.mpd`-Datei in BrickLink Studio oder deinem LDraw-Editor.
2. Klicke bei geöffneter Anleitung in Brick Instruction Works auf **Modell oder Projekt importieren…** (`Ctrl/⌘+O`) und wähle die aktualisierte Datei.
3. Brick Instruction Works ordnet unveränderte Schritte semantisch anhand ihrer Teilezusammensetzung zu und übernimmt Kamerawinkel, Seitenumbrüche, Absetzungen und Themeneinstellungen für jeden passenden Schritt.

---

## Verwandte Themen

- [Modelle importieren & Import-Assistent](../getting-started/importing-models.md)
- [Export & Druck](./exporting-and-printing.md)
- [Schrittkamera & Ausschnitt](../editing/camera-and-framing.md)

---

[← Zurück: Export & Druck](./exporting-and-printing.md) · [Benutzerhandbuch](../README.md) · [Weiter: App-Einstellungen →](../reference/app-settings.md)
