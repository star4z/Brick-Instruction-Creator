[Brugervejledning](../README.md) › Redigering af din manual

# Dele, forskydninger, pile og hængsler

Vælg enkelte dele i et trin for at finjustere eksploderede placeringsforskydninger, slå placeringspile til/fra, justere hængselvinkler eller flytte dele til tilstødende trin—uden at ændre den underliggende modelgeometri.

---

## Åbning af tilstanden Dele

1. Gå til en vilkårlig trinside og klik på **Dele** i den nederste tilstands-dock (eller tryk `2`).
2. På sider med flere trin skal du vælge, hvilket trin der er aktivt (`Trin 1`, `Trin 2`, …).
3. Tryk eller klik på én eller flere dele direkte i 3D-trinvisningen—eller tryk på en post i trinnets delboks for at vælge alle matchende dele i det trin:

![Tilstanden Dele aktiv på en trinside til valg og justering af enkelte dele](../../../../images/guide/desktop/parts-mode.png)

> **Tip:** Tryk `Esc` for at rydde din aktuelle delmarkering; tryk `Esc` en gang til (eller klik på et tomt område uden for siden) for at vende tilbage til tilstanden **Panorér**.

---

## Hvad du kan gøre med valgte dele

### 1. Finjustér eksploderede visuelle forskydninger (`X / Y / Z`)

- Forskyd nyindsatte dele en smule væk fra deres endelige position for at tydeliggøre tætte samlinger eller stablede elementer.
- Brug forskydningskontrollerne på skærmen eller tryk **`Shift+↑` / `Shift+↓` / `Shift+←` / `Shift+→`** (`⇧+Pil` på macOS) for at flytte valgte dele i trin på 1 knop.
- Forskydninger er udelukkende visuelle for det pågældende trin—i næste trin sidder delene på deres nøjagtige koordinater.

### 2. Slå placeringspile til/fra (`A`)

- Brick Instruction Works tilføjer automatisk LEGO-autentiske placeringspile for montering i Trin 1, sidelæns indføringer, skjulte samlinger, ensfarvet camouflage og små detaljer.
- Tryk **`A`** (eller brug knappen i tilstanden Dele) for eksplicit at gennemtvinge eller skjule en placeringspil på valgte dele.

### 3. Bevæg hængsler og hældninger

- For hængslede eller bevægelige samlinger kan du justere præsentationsvinklen, så byggere tydeligt ser åben vs. lukket stilling, med automatiske buede bevægelsespile.

### 4. Opdel eller flyt dele mellem trin

- Flyt valgte dele til et **nyt trin før** eller **nyt trin efter** det aktuelle trin, eller flyt dem ind i et tilstødende trin.
- Fordi alle efterfølgende tilsidesættelser bindes til semantiske `StepId`'er, vil opdeling af et trin på side 2 aldrig forskubbe kameravinkler eller sideskift på side 3–199.

---

## Relaterede emner

- [Trinkamera og beskæring](./camera-and-framing.md)
- [Sideskift, sammenlægning og trinnoter](./page-breaks-and-layout.md)
- [Temaer og visuelle stilarter](../styling-and-layout/themes-and-styles.md)

---

[← Forrige: Sideskift, sammenlægning og trinnoter](./page-breaks-and-layout.md) · [Brugervejledning](../README.md) · [Næste: Forside og Byggeri fuldført-sider →](./cover-and-complete-pages.md)
