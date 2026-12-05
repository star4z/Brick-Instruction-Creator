[Gebruikershandleiding](../README.md) › Aan de slag

# Stapgeneratie en indeling

Bepaal hoe **Brick Instruction Works** je model opdeelt in bouwbare hoofdstukken, submodules en minifiguur-instructies.

---

## Stapgeneratie openen

- **Tijdens import:** Klik op de rij **Indeling** in de [Importwizard](./importing-models.md).
- **Na import:** Klik op **Stapgeneratie** in het linker zijmenu om stappen op elk moment opnieuw in te delen en te genereren.

![Venster Stapgeneratie met 3D-modelvoorbeeld, Bouwindeling-opties en Minifiguur-instellingen](../../../../images/guide/desktop/step-generation.png)

---

## Interactief 3D-indelingsvoorbeeld

De linkerhelft van het venster toont een live 3D-voorbeeld van je model:

- **Sleep** om te draaien, **scroll / knijp** om te zoomen en **verschuif** om elke kant te bekijken.
- Wanneer je een voorstel met meerdere secties kiest (voor grote of langwerpige modellen), schuiven secties subtiel uit elkaar zodat je precies ziet waar hoofdstukgrenzen liggen.
- Klik op de **paletknop** rechtsboven in het 3D-venster om te wisselen tussen **sectiekleuren** (die elk hoofdstuk markeren) en **steenkleuren**.

---

## Opties voor bouwindeling

Brick Instruction Works analyseert de fysieke klikgraaf van je model (noppen, anti-noppen, SNOT-zijnoppen, staven, clips, Technic-pinnen/assen en scharnieren) en biedt de meest geschikte indelingsmodi:

- **Eén doorlopende bouw** — Genereert nette stappen zonder zwevende onderdelen in één doorlopende reeks, waarbij herhaalde submodules (`2×`, `4×`) en SNOT-modules automatisch in uitvergrote kaders worden geplaatst.
- **Bestaande bestandsstappen behouden** *(zichtbaar als je `.io`-/`.ldr`-/`.mpd`-bestand `STEP`-markeringen bevat)* — Behoudt exact de stapgrenzen uit het bronbestand zonder opnieuw te verdelen.
- **Automatische onderverdelingsvoorstellen** *(zichtbaar voor grote, hoge of langwerpige modellen)* — Afhankelijk van de geometrie zie je mogelijk ook:
  - **Afneembare submodules** — Scheidt natuurlijke modulaire secties met minimale verbindingspunten.
  - **Modulaire verdiepingen** — Verdeelt gebouwen met meerdere verdiepingen netjes per verdieping.
  - **Voor- en achterhelft** of **Grondvlak-kwadranten** — Verdeelt lange voertuigen of brede bouwwerken in overzichtelijke hoofdstukken.
  - **Splitsen op bouwplaat** — Organiseert modellen op meerdere bouwplaten één bouwplaat tegelijk.

---

## Minifiguurstappen en plaatsing

Wanneer je model minifiguren bevat, verschijnen er twee speciale instellingen onder Bouwindeling:

### Minifiguurstappen

- **Uitgeklapt** *(standaard)* — Officiële gestapelde minifiguur-uitvergroting met uitlijningspijlen op de nek-nop.
- **Stap voor stap** — Bouwt elke minifiguur in opeenvolgende stappen.
- **Klassiek** — Compacte minifiguur-montage in één stap.

### Minifiguurplaatsing

- **Aan het begin** — Plaatst minifiguur-stappen aan het begin van de handleiding, net als in moderne officiële boekjes.
- **Zakje / Sectie** *(standaard)* — Groepeert elke minifiguur bij de bijbehorende bouwsectie of bouwplaat.
- **Vóór plaatsing** — Voegt de bouw van elke minifiguur direct in vóór de stap waarin deze in het model wordt geplaatst.

---

## Gerelateerde onderwerpen

- [Modellen importeren en de Importwizard](./importing-models.md)
- [Pagina-einden, samenvoegen en stapnotities](../editing/page-breaks-and-layout.md)
- [Probleemoplossing en modelproblemen](../reference/troubleshooting.md)

---

[← Vorige: Modellen importeren en de Importwizard](./importing-models.md) · [Gebruikershandleiding](../README.md) · [Volgende: Navigeren door pagina's en stappen →](./navigating-pages.md)
