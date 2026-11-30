[Podręcznik użytkownika](../README.md) › Edycja instrukcji

# Elementy, odsunięcia, strzałki i zawiasy

Zaznaczaj pojedyncze elementy w kroku, aby przesuwać rozstrzelone odsunięcia montażowe, przełączać strzałki montażu, regulować kąt wychylenia zawiasów lub przenosić elementy do sąsiednich kroków — bez zmiany geometrii bazowego modelu.

---

## Włączanie trybu Elementy

1. Przejdź do dowolnej strony kroku i kliknij **Elementy** w dolnym doku trybów (lub naciśnij `2`).
2. Na stronach wielokrokowych wybierz aktywny krok (`Krok 1`, `Krok 2`, …).
3. Stuknij lub kliknij jeden bądź więcej elementów bezpośrednio w widoku 3D kroku — albo kliknij pozycję w ramce części kroku, aby zaznaczyć wszystkie pasujące elementy w tym kroku:

![Aktywny tryb Elementy na stronie kroku do zaznaczania i dostosowywania pojedynczych części](../../../../images/guide/desktop/parts-mode.png)

> **Wskazówka:** Naciśnij `Esc`, aby wyczyścić bieżące zaznaczenie elementów; naciśnij `Esc` drugi raz (lub kliknij puste tło poza stroną), aby wrócić do trybu **Przesuń**.

---

## Co możesz zrobić z zaznaczonymi elementami

### 1. Przesuwanie rozstrzelonych odsunięć wizualnych (`X / Y / Z`)

- Lekko odsuń nowo dokładane elementy od ich pozycji docelowej, aby ułatwić odczytanie ciasnych połączeń lub ułożonych warstw.
- Użyj kontrolek odsunięcia na ekranie lub naciśnij **`Shift+↑` / `Shift+↓` / `Shift+←` / `Shift+→`** (`⇧+Strzałka` na macOS), aby przesuwać zaznaczone elementy w skokach co 1 wypustkę.
- Odsunięcia są wyłącznie wizualne dla tego kroku — w kolejnym kroku elementy znajdują się już dokładnie na swoich docelowych współrzędnych.

### 2. Przełączanie strzałek montażu (`A`)

- Brick Instruction Works automatycznie dodaje autentyczne strzałki montażowe w stylu LEGO dla połączeń w Kroku 1, wsunięć bocznych, zasłoniętych połączeń, kamuflażu tego samego koloru oraz drobnych detali.
- Naciśnij **`A`** (lub użyj przełącznika w trybie Elementy), aby jawnie wymusić lub ukryć strzałkę montażu na zaznaczonych elementach.

### 3. Ustawianie zawiasów i wychyleń

- W przypadku zespołów z zawiasami lub przegubami dostosuj kąt prezentacji, aby budujący wyraźnie widział pozycję otwartą i zamkniętą wraz z automatycznymi zakrzywionymi strzałkami ruchu.

### 4. Dzielenie lub przenoszenie elementów między krokami

- Przenieś zaznaczone elementy do **nowego kroku przed** lub **nowego kroku po** bieżącym kroku albo przenieś je do sąsiedniego kroku.
- Ponieważ wszystkie późniejsze nadpisania są przypisane do semantycznych `StepId`, podział kroku na stronie 2 nie rozsunie kątów kamery ani podziałów stron na stronach 3–199.

---

## Powiązane tematy

- [Kamera kroku i kadrowanie](./camera-and-framing.md)
- [Podziały stron, łączenie i notatki kroków](./page-breaks-and-layout.md)
- [Motywy i style wizualne](../styling-and-layout/themes-and-styles.md)

---

[← Wstecz: Podziały stron, łączenie i notatki kroków](./page-breaks-and-layout.md) · [Podręcznik użytkownika](../README.md) · [Dalej: Przednia okładka i strona Model gotowy →](./cover-and-complete-pages.md)
