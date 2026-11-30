# Brick Instruction Works — Podręcznik użytkownika

**Brick Instruction Works** przekształca modele z klocków BrickLink Studio (`.io`) oraz LDraw (`.ldr` / `.mpd`) w przejrzyste, gotowe do budowania i druku instrukcje bezpośrednio w przeglądarce. Każdy kąt kamery, odsunięcie prezentacyjne, wywołanie i podział strony są przypisane do stabilnego semantycznego identyfikatora kroku, a nie do numeru strony — dzięki czemu edycja wczesnego kroku lub ponowny import zaktualizowanego modelu nigdy nie rozsuwa dalszych stron.

> **Aplikacja webowa:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Języki:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · **Polski** · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Przednia okładka w aktywnym obszarze roboczym Brick Instruction Works](../../../images/guide/desktop/cover-page.png)

---

## Pierwsze kroki

Poznaj obszar roboczy, zaimportuj model z klocków, wybierz sposób generowania kroków i sprawnie poruszaj się po instrukcji.

- [Ekran powitalny i obszar roboczy](./getting-started/welcome-and-workspace.md) — Ekran powitalny, zadokowane menu boczne, górny pasek akcji i dolny dok.
- [Importowanie modeli i kreator importu](./getting-started/importing-models.md) — Otwieranie plików `.io`, `.ldr`, `.mpd` i `.biw`, obsługa brakujących elementów oraz przegląd domyślnych ustawień projektu.
- [Generowanie i podział kroków](./getting-started/step-generation.md) — Dzielenie dużych modeli na sekcje, zachowanie istniejących znaczników `STEP` i konfiguracja budowy minifigurek.
- [Nawigacja po stronach i krokach](./getting-started/navigating-pages.md) — Przewracanie stron, gesty przesuwania, powiększanie i przeskakiwanie przez przegląd Strony i kroki.

## Edycja instrukcji

Dopracowuj pojedyncze kroki, kamery, elementy i strony główne w sposób niedestrukcyjny, bez psucia kolejnych stron.

- [Kamera kroku i kadrowanie](./editing/camera-and-framing.md) — Obrót 3D na żywo, obrót o `−90°` / `+90°`, odwracanie spodu, tryby kadrowania i stosowanie kamery do wielu kroków.
- [Podziały stron, łączenie i notatki kroków](./editing/page-breaks-and-layout.md) — Przypinanie podziałów stron, łączenie kroków oraz dodawanie notatek lub wywołań.
- [Elementy, odsunięcia, strzałki i zawiasy](./editing/parts-and-offsets.md) — Zaznaczanie elementów w 3D, korygowanie rozstrzelonych odsunięć `X/Y/Z`, przełączanie strzałek montażu, ustawianie zawiasów i dzielenie kroków.
- [Przednia okładka i strona Model gotowy](./editing/cover-and-complete-pages.md) — Kadrowanie ujęć głównych oraz dostosowywanie tytułów, podtytułów i logo autora.

## Styl i układ stron

Dopasuj instrukcję do oficjalnych konwencji lub stwórz własną identyfikację wizualną, format papieru i listę elementów.

- [Motywy i style wizualne](./styling-and-layout/themes-and-styles.md) — Wbudowane szablony, edytor motywów, tła, typografia, style renderowania i pliki `.biwtheme`.
- [Ustawienia strony i układ broszury](./styling-and-layout/page-setup.md) — Rozmiary papieru, Inteligentna siatka, podział kroków, tryb bez słów, numeracja broszurowa, dołączone strony i grupy zakresów kroków.
- [Ustawienia listy elementów (BOM)](./styling-and-layout/parts-list-bom.md) — Układ siatki i tabeli, automatyczny rozmiar kafelków, sortowanie, ID elementów i próbki kolorów.

## Biblioteka, projekty i eksport

Zarządzaj lokalną biblioteką części LDraw, zapisuj przenośne projekty i eksportuj gotowe do druku lub interaktywne instrukcje.

- [Biblioteka klocków](./library-and-export/bricks-library.md) — Wyszukiwanie ponad 27 000 elementów, interaktywny podgląd 3D elementu, pakiety startowe i import lokalnych plików `.zip` / `.dat`.
- [Eksport i druk](./library-and-export/exporting-and-printing.md) — Strumieniowy PDF 1.4, działająca offline interaktywna przeglądarka 3D HTML, druk z przeglądarki oraz eksport LDraw `.mpd` / Studio `.io`.
- [Zapisywanie projektów i inteligentny ponowny import](./library-and-export/saving-and-reimporting.md) — Autozapis w przeglądarce, przenośne pliki `.biw` i ponowny import zmodyfikowanych modeli bez utraty edycji.

## Ustawienia i materiały pomocnicze

Dostosuj domyślne ustawienia obszaru roboczego, opanuj skróty klawiszowe i gesty dotykowe oraz rozwiązuj problemy diagnostyczne modeli.

- [Ustawienia aplikacji](./reference/app-settings.md) — Domyślne ustawienia nowych instrukcji, zasady kreatora importu, wygląd, domyślne logo autora, jednostki miary i zasady brakujących elementów.
- [Skróty klawiszowe](./reference/keyboard-shortcuts.md) — Dostosowywanie skrótów i pełna mapa domyślnych skrótów dla Windows/Linux i macOS.
- [Ergonomia na telefonach i ekranach dotykowych](./reference/mobile-and-touch.md) — Kompaktowy interfejs telefonu/tabletu, szybkie uszczypnięcie do dopasowania, przewracanie stron gestem i wskazówki dla iOS Safari.
- [Rozwiązywanie problemów i błędy modelu](./reference/troubleshooting.md) — Sprawdzanie unoszących się lub brakujących elementów, ostrzeżenia o skali druku i odświeżanie zrzutów ekranu podręcznika.
