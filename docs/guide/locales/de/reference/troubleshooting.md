[Benutzerhandbuch](../README.md) › Einstellungen & Referenz

# Fehlerbehebung & Modellprobleme

Analysiere schwebende Teile, fehlende LDraw-Formen sowie Druckmaßstab-Warnungen – und erfahre, wie Screenshots für dieses Handbuch neu erzeugt werden.

---

## Modellprobleme-Inspektor

Sobald Brick Instruction Works eine Diagnosewarnung erkennt – etwa wirklich schwebende (unverbundene) Teile, fehlende Teileformen, Verbindungs-Toleranzwarnungen oder Schritte, die für dein gewähltes Papierformat zu klein sind – erscheint ein Abzeichen auf der Schaltfläche **Modellprobleme** im linken Seitenmenü (sowie am eingeklappten Menüsymbol).

Öffne **Modellprobleme**, um:

- Eine kategorisierte Liste aller erkannten Probleme anzuzeigen.
- Direkt zum betroffenen Schritt oder Teil zu springen.
- Die [Steinebibliothek](../library-and-export/bricks-library.md) oder [Seiteneinrichtung](../styling-and-layout/page-setup.md) zur Behebung zu öffnen.

---

## Häufige Probleme & Lösungen

### Teile erscheinen als Platzhalter-Blöcke oder fehlen

Wenn ein Modell seltene, inoffizielle oder neu erschienene Teile verwendet, die noch nicht im Browser zwischengespeichert sind:

![Dialog „Fehlende Teile“ mit Liste nicht verfügbarer Teile vor der Schritterstellung](../../../../images/guide/desktop/missing-parts.png)

1. Klicke beim Import auf **Fehlende Teile online abrufen**, **oder**
2. Öffne **Steinebibliothek → Abrufen & Importieren**, um fehlende Teile für das aktive Modell abzurufen, Starterpakete herunterzuladen oder eine lokale LDraw-Datei (`complete.zip` / `.dat`) zu importieren.

### Warnungen zu schwebenden Teilen

Brick Instruction Works erstellt einen hybriden physischen Verbindungsgraphen (Noppen, Gegennoppen, SNOT-Seitennoppen, Stangen/Clips, Technic-Pins/-Achsen und Scharniere). Wird ein Teil als schwebend markiert:

- Prüfe in BrickLink Studio oder deinem LDraw-Editor, ob das Teil sauber eingerastet ist (nicht um den Bruchteil einer Noppe versetzt), und importiere es per [Smartem Neuimport](../library-and-export/saving-and-reimporting.md) erneut.
- Absichtlich getrennte Zubehörteile oder Figuren trennt Brick Instruction Works automatisch in eigene geordnete Bauschritte.

### Schritte sind für den Druck zu klein

Beim Wechsel von `Bildschirmfüllend` auf ein physisches Papierformat (`Letter`, `A4` usw.) prüft die Seiteneinrichtung, ob jeder Schritt einen gut lesbaren Druckmaßstab erreicht (`>= 0,5 cm` pro Noppe). Erscheint eine Warnung:

- Verringere die Rasterdichte (z. B. `1-fach` oder `2-fach`) global in der [Seiteneinrichtung](../styling-and-layout/page-setup.md) oder lokal über eine **Schrittbereichsgruppe**, **oder**
- Wechsle zu einem größeren Papierformat (z. B. `Tabloid` oder `A3`).

---

## Handbuch-Screenshots neu erzeugen (Mitwirkende)

Jeder Screenshot in `docs/images/manual/` wird deterministisch mit Playwright aus dem Produktions-Build aufgenommen. Nach dem Build (`npm run build`) aktualisierst du alle 23 Screenshots mit:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Verwandte Themen

- [Steinebibliothek](../library-and-export/bricks-library.md)
- [Seiteneinrichtung & Heftlayout](../styling-and-layout/page-setup.md)
- [Projekte speichern & smarter Neuimport](../library-and-export/saving-and-reimporting.md)

---

[← Zurück: Mobil- & Touch-Bedienung](./mobile-and-touch.md) · [Benutzerhandbuch](../README.md)
