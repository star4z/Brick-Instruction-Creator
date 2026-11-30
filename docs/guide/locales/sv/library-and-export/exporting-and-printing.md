[Användarmanual](../README.md) › Bibliotek, projekt och export

# Export och utskrift

Exportera din färdiga manual som en tryckklar PDF, en fristående offline interaktiv 3D HTML-visare, webbläsarutskrift eller LDraw- / Studio-modellfiler med steg.

---

## Öppna Exportera och skriv ut

Klicka på **Exportera** i övre högra åtgärdsfältet (eller **Exportera och skriv ut** i sidomenyn, eller tryck på `Ctrl/⌘+P`):

![Dialogrutan Exportera och skriv ut med PDF, Interaktiv 3D HTML, Förhandsvisa 3D-visare, Skriv ut, LDraw MPD och Studio IO](../../../../images/guide/desktop/export-modal.png)

Rubriken visar en direkt sammanfattning av ditt aktiva pappersformat, mått, totalt antal sidor och häftesinställningar (som *Sidnummer i ytterkant*).

---

## Exportformat

### Exportera till PDF

Genererar en högupplöst, tryckklar strömmande **PDF 1.4** direkt i webbläsaren:

- Innehåller PDF-bokmärken för innehållsförteckning, klickbara länkar (inklusive märkningar på Framsida/Baksida) och **sökbar text med `Ctrl+F`** (stegnummer och del-ID:n).
- Strömmar en sida i taget för att vara minnessäker i både datorwebbläsare och iOS Safari / WebViews.
- På mobila enheter finns en knapp för **Dela / Spara / AirPrint** bredvid direkt nedladdning.

### Exportera interaktiv 3D-visare (HTML)

Exporterar en enda fristående offline-`.html`-fil som vem som helst kan öppna i en webbläsare—utan installation eller internetanslutning:

- Deduplicerar WebGL-delmesh och bäddar in tryck så att filstorleken hålls kompakt.
- Låter byggare fritt **rotera, panorera och zooma i 3D** på varje stegsida, Framsida och sidan Bygge klart, och innehåller en interaktiv **Delsökare**.

### Förhandsvisa interaktiv 3D-visare

Startar exakt samma interaktiva 3D-visare direkt i en helskärmsförhandsvisning inuti Brick Instruction Works (även åtkomlig direkt från sidomenyn), med knappen **Ladda ned HTML** uppe till höger.

### Skriv ut

Öppnar webbläsarens inbyggda utskriftsdialog med ren `@media print`-styling som döljer alla redigeringskontroller och bevarar exakta sidmått.

### LDraw (`.mpd`) och Studio (`.io`)

Exporterar din klossmodell igen med alla beräknade steg, delmodellkapitel och indelningar bevarade så att du kan fortsätta redigera i LDraw-verktyg eller BrickLink Studio.

---

## Relaterade ämnen

- [Spara projekt och smart återimport](./saving-and-reimporting.md)
- [Sidinställningar och häfteslayout](../styling-and-layout/page-setup.md)
- [Mobil och pekergonomi](../reference/mobile-and-touch.md)

---

[← Föregående: Klossbibliotek](./bricks-library.md) · [Användarmanual](../README.md) · [Nästa: Spara projekt och smart återimport →](./saving-and-reimporting.md)
