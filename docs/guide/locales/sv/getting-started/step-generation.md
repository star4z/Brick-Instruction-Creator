[Användarmanual](../README.md) › Kom igång

# Steggenerering och uppdelning

Styr hur **Brick Instruction Works** delar in din klossmodell i byggbara kapitel, delmonteringar och minifigurinstruktioner.

---

## Öppna Steggenerering

- **Under import:** Klicka på raden **Uppdelning** i [Importguiden](./importing-models.md).
- **Efter import:** Klicka på **Steggenerering** i vänstra sidomenyn för att omorganisera och återskapa steg när som helst.

![Dialogrutan Steggenerering med 3D-modellförhandsvisning, Byggindelning och Minifigurkontroller](../../../../images/guide/desktop/step-generation.png)

---

## Interaktiv 3D-uppdelningsförhandsvisning

Vänstra halvan av dialogrutan visar en direkt 3D-förhandsvisning av modellen:

- **Dra** för att rotera, **skrolla / nyp** för att zooma och **panorera** för att granska varje sida.
- När du väljer ett förslag med flera sektioner (för stora eller avlånga modeller) separeras sektionerna mjukt så att du tydligt ser var kapitelgränserna går.
- Klicka på **palettknappen** uppe till höger i 3D-vyn för att växla mellan **sektionsfärger** (som markerar varje kapitel) och **klossfärger**.

---

## Alternativ för byggindelning

Brick Instruction Works analyserar modellens fysiska kopplingsgraf (knoppar, motknoppar, SNOT-sidoknoppar, stänger, klämmor, Technic-pinnar/axlar och gångjärn) och erbjuder de lämpligaste indelningslägena:

- **Ett sammanhängande bygge** — Skapar rena steg utan svävande delar i en kontinuerlig följd och lyfter automatiskt ut upprepade delmonteringar (`2×`, `4×`) och SNOT-moduler till delrutor.
- **Behåll befintliga filsteg** *(visas när din `.io`- / `.ldr`- / `.mpd`-fil innehåller `STEP`-markeringar)* — Bevarar exakt de steggränser som sparats i källfilen utan att dela om.
- **Automatiska uppdelningsförslag** *(visas för stora, höga eller avlånga modeller)* — Beroende på geometrin kan du även se:
  - **Löstagbara delmonteringar** — Separerar naturliga modulära sektioner med få fästpunkter.
  - **Modulära våningar** — Delar flervåningsbyggnader rent per våning.
  - **Främre och bakre halva** eller **Kvadrantindelning** — Delar långa fordon eller breda byggen i hanterbara kapitel.
  - **Dela efter byggplatta** — Organiserar byggen med flera byggplattor en platta i taget.

---

## Minifigursteg och placering

När modellen innehåller minifigurer visas två särskilda inställningar under Byggindelning:

### Minifigursteg

- **Sprängvy** *(standard)* — Officiell staplad minifigurdelruta med centrerade pilar över halsknoppen.
- **Steg för steg** — Bygger varje minifigur i flera steg i följd.
- **Klassisk** — Kompakt minifigurmontering i ett enda steg.

### Minifigurplacering

- **I början** *(standard)* — Placerar minifigurbyggen i början av manualen, precis som i moderna officiella häften.
- **Påse / Sektion** — Grupperar varje minifigur med tillhörande sektion eller byggplatta.
- **Före placering** — Lägger in varje minifigurbygge precis före steget där figuren placeras i modellen.

---

## Relaterade ämnen

- [Importera modeller och Importguiden](./importing-models.md)
- [Sidbrytningar, sammanslagning och steganteckningar](../editing/page-breaks-and-layout.md)
- [Felsökning och modellproblem](../reference/troubleshooting.md)

---

[← Föregående: Importera modeller och Importguiden](./importing-models.md) · [Användarmanual](../README.md) · [Nästa: Navigera bland sidor och steg →](./navigating-pages.md)
