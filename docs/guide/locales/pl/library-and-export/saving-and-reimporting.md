[Podręcznik użytkownika](../README.md) › Biblioteka, projekty i eksport

# Zapisywanie projektów i inteligentny ponowny import

Automatycznie zabezpieczaj swoją pracę w przeglądarce, archiwizuj przenośne pliki projektów `.biw` i ponownie importuj zaktualizowane modele bez utraty układu instrukcji.

---

## Automatyczny zapis w przeglądarce

Podczas pracy Brick Instruction Works automatycznie zapisuje aktywną instrukcję w lokalnej bazie **IndexedDB** przeglądarki. Po odświeżeniu strony lub zamknięciu i ponownym otwarciu karty przeglądarki instrukcja wróci dokładnie do miejsca, w którym skończyłeś.

> **Wskazówka:** Autozapis w przeglądarce jest wygodny podczas bieżącej pracy, ale zawsze eksportuj plik projektu `.biw` na potrzeby długoterminowych kopii zapasowych lub przenoszenia między urządzeniami.

---

## Eksportowanie i otwieranie projektów `.biw`

1. Kliknij **Eksportuj projekt (.biw)** w lewym menu bocznym (lub naciśnij `Ctrl/⌘+S`).
2. Aby później ponownie otworzyć zapisany projekt, kliknij **Importuj projekt** na ekranie powitalnym, wybierz **Importuj model lub projekt…** w menu bocznym (`Ctrl/⌘+O`) albo przeciągnij i upuść plik `.biw` na okno.

### Co zawiera plik `.biw`?

Plik `.biw` to samodzielne, przenośne archiwum zawierające:

- Źródłowy model z klocków i wygenerowaną hierarchię kroków.
- Wszystkie semantyczne nadpisania kroków (własne kąty kamery, powiększenie/kadrowanie, rozstrzelone odsunięcia `X/Y/Z`, wymuszone/ukryte strzałki montażu, pozycje zawiasów, przypięte podziały stron i notatki kroków).
- Ustawienia strony, grupy zakresów kroków, metadane przedniej/tylnej okładki, logo autora i aktywny własny motyw (wraz z przesłanymi czcionkami).
- Osadzone kształty `.dat` i nadruki używane przez model, dzięki czemu projekt otwiera się bezbłędnie na innym komputerze — nawet offline.

---

## Inteligentny ponowny import

Zauważyłeś drobną poprawkę konstrukcyjną w swoim MOC-u po godzinie dopracowywania kątów kamery i podziałów stron? Nie musisz zaczynać od nowa:

1. Zaktualizuj i zapisz plik `.io`, `.ldr` lub `.mpd` w BrickLink Studio lub edytorze LDraw.
2. Mając otwartą dotychczasową instrukcję w Brick Instruction Works, kliknij **Importuj model lub projekt…** (`Ctrl/⌘+O`) i wybierz zaktualizowany plik.
3. Brick Instruction Works semantycznie dopasowuje niezmienione kroki według ich zestawu elementów i zachowuje kąty kamery, podziały stron, odsunięcia prezentacyjne oraz ustawienia motywu w każdym pasującym kroku.

---

## Powiązane tematy

- [Importowanie modeli i kreator importu](../getting-started/importing-models.md)
- [Eksport i druk](./exporting-and-printing.md)
- [Kamera kroku i kadrowanie](../editing/camera-and-framing.md)

---

[← Wstecz: Eksport i druk](./exporting-and-printing.md) · [Podręcznik użytkownika](../README.md) · [Dalej: Ustawienia aplikacji →](../reference/app-settings.md)
