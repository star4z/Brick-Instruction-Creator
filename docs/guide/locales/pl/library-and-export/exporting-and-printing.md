[Podręcznik użytkownika](../README.md) › Biblioteka, projekty i eksport

# Eksport i druk

Wyeksportuj gotową instrukcję jako plik PDF gotowy do druku, samodzielną działającą offline interaktywną przeglądarkę 3D HTML, wydruk z przeglądarki lub pliki modeli LDraw / Studio z podziałem na kroki.

---

## Otwieranie okna Eksport i druk

Kliknij **Eksportuj** na górnym prawym pasku akcji (lub **Eksport i druk** w menu bocznym, albo naciśnij `Ctrl/⌘+P`):

![Okno Eksport i druk z opcjami eksportu PDF, interaktywnego HTML 3D, podglądu przeglądarki 3D, druku, LDraw MPD i Studio IO](../../../../images/guide/desktop/export-modal.png)

Nagłówek wyświetla na żywo podsumowanie aktywnego formatu papieru, wymiarów, łącznej liczby stron i ustawień broszury (np. *Numery stron na zewnętrznej krawędzi broszury*).

---

## Formaty eksportu

### Eksportuj do PDF

Generuje wysokiej rozdzielczości, gotowy do druku strumieniowy dokument **PDF 1.4** bezpośrednio w przeglądarce:

- Zawiera zakładki spisu treści PDF, klikalne linki (w tym odnośniki na przedniej i tylnej okładce) oraz **tekst wyszukiwalny przez `Ctrl+F`** (numery kroków i ID elementów).
- Strumieniuje stronę po stronie, oszczędzając pamięć zarówno w przeglądarkach komputerowych, jak i w iOS Safari / WebViews.
- Na urządzeniach mobilnych udostępnia natywny przycisk **Udostępnij / Zapisz / AirPrint** obok bezpośredniego pobierania.

### Eksportuj interaktywną przeglądarkę 3D (HTML)

Eksportuje pojedynczy, samodzielny plik `.html` działający offline, który każdy może otworzyć w przeglądarce — bez instalacji i dostępu do internetu:

- Deduplikuje siatki WebGL elementów i osadza nadruki, utrzymując niewielki rozmiar pliku.
- Pozwala budującym swobodnie **obracać, przesuwać i powiększać w 3D** na każdej stronie kroku, okładce i stronie Model gotowy, a także korzystać z interaktywnej **wyszukiwarki elementów**.

### Podgląd interaktywnej przeglądarki 3D

Uruchamia dokładnie tę samą interaktywną przeglądarkę 3D natychmiast w pełnoekranowym podglądzie wewnątrz Brick Instruction Works (dostępną też bezpośrednio z menu bocznego), z przyciskiem **Pobierz HTML** w prawym górnym rogu.

### Drukuj

Otwiera natywne okno drukowania przeglądarki z czystym stylem `@media print`, który ukrywa wszystkie elementy interfejsu edytora i zachowuje dokładne wymiary stron.

### LDraw (`.mpd`) i Studio (`.io`)

Eksportuje model z klocków z powrotem z zachowaniem wszystkich wyliczonych kroków, rozdziałów podmodeli i organizacji, dzięki czemu możesz kontynuować edycję w narzędziach LDraw lub BrickLink Studio.

---

## Powiązane tematy

- [Zapisywanie projektów i inteligentny ponowny import](./saving-and-reimporting.md)
- [Ustawienia strony i układ broszury](../styling-and-layout/page-setup.md)
- [Ergonomia na telefonach i ekranach dotykowych](../reference/mobile-and-touch.md)

---

[← Wstecz: Biblioteka klocków](./bricks-library.md) · [Podręcznik użytkownika](../README.md) · [Dalej: Zapisywanie projektów i inteligentny ponowny import →](./saving-and-reimporting.md)
