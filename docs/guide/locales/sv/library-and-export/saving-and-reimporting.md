[Användarmanual](../README.md) › Bibliotek, projekt och export

# Spara projekt och smart återimport

Håll ditt arbete säkert automatiskt i webbläsaren, arkivera portabla `.biw`-projektfiler och återimportera uppdaterade modeller utan att förlora manualens layout.

---

## Automatisk sparning i webbläsaren

Medan du arbetar sparar Brick Instruction Works automatiskt din aktiva manual i webbläsarens lokala **IndexedDB**-lagring. Om du laddar om sidan eller stänger och öppnar fliken igen fortsätter manualen exakt där du slutade.

> **Tips:** Automatisk sparning i webbläsaren är smidig under aktiva sessioner, men exportera alltid en `.biw`-projektfil för långsiktig säkerhetskopiering eller delning mellan enheter.

---

## Exportera och öppna `.biw`-projekt

1. Klicka på **Exportera projekt (.biw)** i vänstra sidomenyn (eller tryck på `Ctrl/⌘+S`).
2. För att öppna ett sparat projekt senare klickar du på **Importera projekt** på välkomstskärmen, klickar på **Importera modell eller projekt…** i sidomenyn (`Ctrl/⌘+O`) eller drar och släpper `.biw`-filen i fönstret.

### Vad lagras i en `.biw`-fil?

En `.biw`-fil är ett fristående portabelt arkiv som innehåller:

- Din källmodell och den genererade steghierarkin.
- Varje semantisk stegändring (egna kameravinklar, zoom/beskärning, sprängvy-förskjutningar i `X/Y/Z`, tvingade/dolda placeringspilar, gångjärnsvinklar, fästa sidbrytningar och steganteckningar).
- Sidinställningar, Stegintervallgrupper, metadata för Framsida/Baksida, skaparlogotyper och aktivt eget tema (inklusive uppladdade egna typsnitt).
- Inbäddade `.dat`-delformer och tryck som modellen använder så att projektet öppnas felfritt på en annan dator—även offline.

---

## Smart återimport (diff)

Hittade du en liten strukturell förbättring i din MOC efter att ha lagt en timme på att finslipa kameravinklar och sidbrytningar? Du behöver inte börja om:

1. Uppdatera och spara din `.io`-, `.ldr`- eller `.mpd`-fil i BrickLink Studio eller din LDraw-redigerare.
2. Med din befintliga manual öppen i Brick Instruction Works klickar du på **Importera modell eller projekt…** (`Ctrl/⌘+O`) och väljer den uppdaterade filen.
3. Brick Instruction Works matchar oförändrade steg semantiskt utifrån deras delsammansättning och bevarar dina kameravinklar, sidbrytningar, presentationsförskjutningar och temainställningar på varje matchande steg.

---

## Relaterade ämnen

- [Importera modeller och Importguiden](../getting-started/importing-models.md)
- [Export och utskrift](./exporting-and-printing.md)
- [Stegkamera och beskärning](../editing/camera-and-framing.md)

---

[← Föregående: Export och utskrift](./exporting-and-printing.md) · [Användarmanual](../README.md) · [Nästa: Appinställningar →](../reference/app-settings.md)
