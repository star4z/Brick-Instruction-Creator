[Podręcznik użytkownika](../README.md) › Pierwsze kroki

# Generowanie i podział kroków

Określ, w jaki sposób **Brick Instruction Works** dzieli model z klocków na rozdziały, podzespoły oraz instrukcje budowy minifigurek.

---

## Otwieranie generowania kroków

- **Podczas importu:** Kliknij wiersz **Podział** w [Kreatorze importu](./importing-models.md).
- **Po imporcie:** Kliknij **Generowanie kroków** w lewym menu bocznym, aby w dowolnym momencie przeorganizować i ponownie wygenerować kroki.

![Okno generowania kroków z podglądem modelu 3D, opcjami organizacji budowy i ustawieniami minifigurek](../../../../images/guide/desktop/step-generation.png)

---

## Interaktywny podgląd podziału 3D

Lewa połowa okna wyświetla interaktywny podgląd 3D modelu:

- **Przeciągnij**, aby obrócić, **przewiń / uszczypnij**, aby powiększyć, oraz **przesuń**, aby obejrzeć każdą stronę.
- Po wybraniu propozycji wielosekcyjnej (dla dużych lub podłużnych modeli) sekcje delikatnie się rozsuwają, dzięki czemu dokładnie widać granice rozdziałów.
- Kliknij **przycisk palety** w prawym górnym rogu widoku 3D, aby przełączać się między **kolorami sekcji** (wyróżniającymi każdy rozdział) a **kolorami klocków**.

---

## Opcje organizacji budowy

Brick Instruction Works analizuje fizyczny graf połączeń modelu (wypustki, gniazda, boczne wypustki SNOT, pręty, klipsy, piny/osie Technic i zawiasy) i proponuje najbardziej odpowiednie tryby organizacji:

- **Jedna ciągła budowa** — Generuje przejrzyste kroki bez unoszących się elementów w jednej ciągłej sekwencji, automatycznie wydzielając powtarzalne podzespoły (`2×`, `4×`) oraz moduły SNOT do wywołań.
- **Zachowaj istniejące kroki z pliku** *(widoczne, gdy plik `.io`/`.ldr`/`.mpd` zawiera znaczniki `STEP`)* — Zachowuje dokładne granice kroków zapisane w pliku źródłowym bez ponownego podziału.
- **Automatyczne propozycje podziału** *(widoczne dla dużych, wysokich lub podłużnych modeli)* — W zależności od geometrii mogą pojawić się także:
  - **Odłączalne podzespoły** — Oddziela naturalne sekcje modułowe połączone niewielką liczbą punktów styku.
  - **Modułowe piętra** — Przejrzyście dzieli wielopiętrowe budynki według kondygnacji.
  - **Przednia i tylna połowa** lub **Ćwiartki podstawy** — Dzieli długie pojazdy lub szerokie makiety na wygodne rozdziały budowy.
  - **Podział wg płytek bazowych** — Organizuje modele wielopłytkowe po jednej płytce bazowej naraz.

---

## Kroki i rozmieszczenie minifigurek

Gdy model zawiera minifigurki, poniżej sekcji Organizacja budowy pojawiają się dwie dedykowane kontrolki:

### Kroki minifigurek

- **Rozstrzelony** *(domyślny)* — Oficjalne pionowe wywołanie minifigurki ze strzałkami osiowania wycentrowanymi na wypustce szyi.
- **Krok po kroku** — Buduje każdą minifigurkę w kolejnych krokach.
- **Klasyczny** — Zwarte złożenie minifigurki w jednym kroku.

### Rozmieszczenie minifigurek

- **Na początku** — Umieszcza budowę minifigurek na początku instrukcji, zgodnie ze współczesnymi oficjalnymi broszurami.
- **Woreczek / sekcja** *(domyślne)* — Grupuje każdą minifigurkę z odpowiadającą jej sekcją budowy lub płytką bazową.
- **Przed umieszczeniem** — Wstawia budowę każdej minifigurki bezpośrednio przed krokiem, w którym trafia na scenę.

---

## Powiązane tematy

- [Importowanie modeli i kreator importu](./importing-models.md)
- [Podziały stron, łączenie i notatki kroków](../editing/page-breaks-and-layout.md)
- [Rozwiązywanie problemów i błędy modelu](../reference/troubleshooting.md)

---

[← Wstecz: Importowanie modeli i kreator importu](./importing-models.md) · [Podręcznik użytkownika](../README.md) · [Dalej: Nawigacja po stronach i krokach →](./navigating-pages.md)
