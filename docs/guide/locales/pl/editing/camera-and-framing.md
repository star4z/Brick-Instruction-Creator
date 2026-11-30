[Podręcznik użytkownika](../README.md) › Edycja instrukcji

# Kamera kroku i kadrowanie

Dostosuj kąt widzenia, odwrócenie spodu, powiększenie i kadrowanie dowolnego kroku — albo skopiuj widok kamery na wybrany zakres kroków — bez wpływu na układ dalszych stron.

---

## Automatyczna optymalizacja kamery

Podczas generowania instrukcji Brick Instruction Works uruchamia globalną optymalizację Viterbiego, aby dobrać kanoniczne izometryczne widoki 3/4 (w tym odwrócenia spodu, gdy to potrzebne), które zapewniają wyraźną widoczność nowo dodanych elementów przy minimalnej liczbie niepotrzebnych obrotów modelu. Ikony obrotu pojawiają się automatycznie zawsze, gdy między krokami zmienia się punkt widzenia.

---

## Dostosowywanie kamery pojedynczego kroku

1. Przejdź do strony kroku i kliknij **Krok** w dolnym doku trybów (lub naciśnij `3`).
2. Na stronach wielokrokowych kliknij etykietę kroku (`Krok 1`, `Krok 2`, …) lub naciśnij `[` / `]`, aby wybrać krok do edycji.
3. Upewnij się, że wybrana jest karta **Kamera**:

![Pływająca karta trybu Krok z obrotem 3D na żywo, widokiem Góra/Dół, przyciskami obrotu, powiększeniem, kadrowaniem i opcją Zastosuj kamerę do kroków](../../../../images/guide/desktop/step-mode.png)

Na karcie **Kamera** możesz:

- **Przeciągać model 3D, aby obracać** — Kliknij i przeciągnij bezpośrednio na modelu 3D w kroku, aby ustawić dowolny własny kąt.
- **Widok (`Góra` / `Dół`)** (`F`) — Przełączaj między widokiem z góry (`+30°`) a widokiem od spodu (`−30°`).
- **Obrót (`−90°` / `+90°`)** (`Q` / `E`) — Płynnie obracaj między kanonicznymi izometrycznymi kątami co 90°.
- **Powiększenie (`−` / `+`)** — Przybliż lub oddal aktywny model wewnątrz jego pola kroku.
- **Kadrowanie** — Wybierz **Auto**, **Zbliżenie**, **Kadr lokalny** (skupia się ciasno na miejscu mocowania nowych elementów) lub **Cały model**.
- **Resetuj** (`R`) — Pojawia się obok przycisków obrotu zawsze, gdy aktywne jest własne nadpisanie kamery, umożliwiając przywrócenie automatycznej kamery jednym kliknięciem.

> **Uwaga:** Zwróć uwagę na etykietę zakresu `Ten krok` — edycje kamery pozostają powiązane z semantycznym `StepId` danego kroku, więc dodanie lub podział wcześniejszych kroków nigdy nie przesunie ustawień kamery na niewłaściwy krok.

---

## Stosowanie kamery do wielu kroków

Aby utrzymać spójny kąt w całej sekwencji kroków, kliknij **Zastosuj kamerę do kroków…** u dołu karty Kamera:

![Okno Zastosuj kamerę do kroków do kopiowania punktu widzenia na zakres kroków](../../../../images/guide/desktop/apply-camera-range.png)

- Użyj **dwuuchwytowego suwaka zakresu**, przycisków szybkiego wyboru (**Od tego kroku dalej**, **Ten podmodel**, **Wszystkie kroki**) albo kliknij / `Shift+kliknij` poszczególne wiersze kroków, aby zaznaczyć zakresy ciągłe lub rozłączne.
- Opcjonalnie zaznacz **Skopiuj też powiększenie i kadrowanie**, aby powielić zarówno kąt, jak i kadrowanie w wybranych krokach.
- Kliknij **Zastosuj kamerę do N kroków**, aby zatwierdzić zmiany w jednej akcji z możliwością cofnięcia.

---

## Powiązane tematy

- [Podziały stron, łączenie i notatki kroków](./page-breaks-and-layout.md)
- [Przednia okładka i strona Model gotowy](./cover-and-complete-pages.md)
- [Skróty klawiszowe](../reference/keyboard-shortcuts.md)

---

[← Wstecz: Nawigacja po stronach i krokach](../getting-started/navigating-pages.md) · [Podręcznik użytkownika](../README.md) · [Dalej: Podziały stron, łączenie i notatki kroków →](./page-breaks-and-layout.md)
