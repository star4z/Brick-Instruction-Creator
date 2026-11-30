[Používateľská príručka](../README.md) › Úprava návodu

# Kamera kroku a orez

Upravte uhol pohľadu, pohľad zospodu, priblíženie a orez ľubovoľného kroku — alebo skopírujte pohľad kamery na celý rozsah krokov — bez ovplyvnenia rozloženia nasledujúcich stránok.

---

## Automatická optimalizácia kamery

Pri generovaní návodu Brick Instruction Works spustí globálnu Viterbiho optimalizáciu na výber kanonických 3/4 izometrických pohľadov (vrátane pohľadov zospodu podľa potreby), ktoré udržia novo pridané dieliky dobre viditeľné a minimalizujú zbytočné otáčanie modelu. Ikony otočenia sa zobrazia automaticky vždy, keď sa medzi krokmi zmení uhol pohľadu.

---

## Úprava kamery jedného kroku

1. Prejdite na stránku s krokom a kliknite na **Krok** v spodnej lište režimov (alebo stlačte `3`).
2. Na stránkach s viacerými krokmi kliknite na štítok kroku (`Krok 1`, `Krok 2`, …) alebo stlačte `[` / `]` pre výber kroku na úpravu.
3. Uistite sa, že je vybraná karta **Kamera**:

![Plávajúca karta režimu Krok so živým 3D otáčaním ťahaním, pohľadom Zhora/Zospodu, tlačidlami otočenia, priblížením, orezom a Použiť kameru na kroky](../../../../images/guide/desktop/step-mode.png)

Na karte **Kamera** môžete:

- **Potiahnuť 3D model pre otočenie** — Kliknutím a ťahaním priamo po 3D modeli kroku uzamknete ľubovoľný vlastný uhol.
- **Pohľad (`Zhora` / `Zospodu`)** (`F`) — Prepína medzi pohľadom zhora (`+30°`) a zospodu (`−30°`).
- **Otočiť (`−90°` / `+90°`)** (`Q` / `E`) — Plynulo otáča medzi kanonickými 90° izometrickými pohľadmi.
- **Priblíženie (`−` / `+`)** — Priblíži alebo oddiali aktívny model v jeho pozícii kroku.
- **Orez** — Vyberte medzi **Auto**, **Detail**, **Regionálny orez** (úzko sa zameria na oblasť, kam sa pripájajú nové dieliky) alebo **Celý model**.
- **Obnoviť** (`R`) — Zobrazí sa vedľa tlačidiel otočenia vždy, keď je aktívna vlastná úprava kamery, aby ste mohli jedným kliknutím obnoviť automatickú kameru.

> **Poznámka:** Všimnite si štítok rozsahu `Tento krok` — úpravy kamery zostávajú viazané na sémantické `StepId` daného kroku, takže pridanie alebo rozdelenie skorších krokov nikdy neposunie vašu kameru na nesprávny krok.

---

## Použitie kamery na viacero krokov

Ak chcete zachovať rovnaký uhol pre postupnosť krokov, kliknite na **Použiť kameru na kroky…** v spodnej časti karty Kamera:

![Dialóg Použiť kameru na kroky pre kopírovanie pohľadu na rozsah krokov](../../../../images/guide/desktop/apply-camera-range.png)

- Použite **dvojitý posuvník rozsahu**, tlačidlá rýchleho výberu (**Od tohto kroku ďalej**, **Tento podmodel**, **Všetky kroky**) alebo kliknutím / `Shift+klik` na jednotlivé riadky krokov vytvorte súvislý alebo nesúvislý výber.
- Voliteľne zaškrtnite **Kopírovať aj priblíženie a orez** pre replikáciu pohľadu aj orezu na vybrané kroky.
- Kliknite na **Použiť kameru na N krokov** pre uplatnenie v jednej akcii, ktorú možno vrátiť späť.

---

## Súvisiace témy

- [Zalomenia stránok, zlučovanie a poznámky ku krokom](./page-breaks-and-layout.md)
- [Predná obálka a stránka Stavba dokončená](./cover-and-complete-pages.md)
- [Klávesové skratky](../reference/keyboard-shortcuts.md)

---

[← Predchádzajúce: Navigácia po stránkach a krokoch](../getting-started/navigating-pages.md) · [Používateľská príručka](../README.md) · [Ďalej: Zalomenia stránok, zlučovanie a poznámky ku krokom →](./page-breaks-and-layout.md)
