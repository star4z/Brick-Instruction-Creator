[Podręcznik użytkownika](../README.md) › Pierwsze kroki

# Importowanie modeli i kreator importu

Zaimportuj pliki BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) lub zapisane projekty `.biw` do **Brick Instruction Works** i przejrzyj domyślne ustawienia projektu przed wygenerowaniem kroków.

---

## Obsługiwane formaty plików

| Format | Opis |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Pełna obsługa modeli Studio, podmodeli, osadzonych własnych części oraz nadruków (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Jedno- i wieloczęściowe pliki LDraw, w tym nadruki `!TEXMAP` / `!DATA` oraz istniejące znaczniki `0 STEP`. |
| **Projekt Brick Instruction Works (`.biw`)** | Przenośne archiwum projektu zawierające model, nadpisania kroków, kąty kamery, własne motywy, czcionki oraz zapisaną geometrię części. |

### Jak zaimportować plik

1. Na ekranie powitalnym kliknij **Importuj plik modelu** lub przeciągnij i upuść plik na arkusz.
2. Gdy model jest już otwarty, kliknij **Importuj model lub projekt…** w menu bocznym (lub naciśnij `Ctrl/⌘+O`).

> **Wskazówka:** Zaimportowanie zaktualizowanego pliku `.io`/`.ldr`/`.mpd` na otwarty projekt uruchamia [inteligentny ponowny import](../library-and-export/saving-and-reimporting.md), zachowując kąty kamery, podziały stron i nadpisania dla niezmienionych kroków.

---

## Sprawdzanie brakujących elementów

Przed analizą kroków Brick Instruction Works sprawdza, czy każdy użyty kształt elementu i nadruk jest dostępny w lokalnej Bibliotece klocków w przeglądarce. Jeśli czegoś brakuje, pojawi się okno **Brakujące elementy**:

![Okno brakujących elementów pokazujące niedostępne części przed generowaniem kroków](../../../../images/guide/desktop/missing-parts.png)

W tym oknie możesz:

- **Pobierz brakujące elementy** — Automatycznie pobierz oficjalne i nieoficjalne kształty LDraw z serwerów lustrzanych online (zapisywane lokalnie w przeglądarce na potrzeby przyszłych importów).
- **Pomiń i kontynuuj** — Kontynuuj od razu z czystą geometrią zastępczą dla brakujących części (zawsze możesz później pobrać lub zaimportować pliki `.dat` w [Bibliotece klocków](../library-and-export/bricks-library.md)).
- **Anuluj** — Przerwij import bez modyfikowania otwartego projektu.

> **Uwaga:** Możesz zmienić to zachowanie na **Pobieraj automatycznie** lub **Nigdy nie pobieraj** w [Ustawieniach aplikacji](../reference/app-settings.md).

---

## Kreator importu

Przy imporcie nowego modelu **Kreator importu** wyświetla podsumowanie domyślnych ustawień projektu, które zostaną zastosowane do nowej instrukcji:

![Kreator importu pokazujący domyślne ustawienia podziału, motywu, tekstu i etykiet, stylu renderowania oraz formatu strony](../../../../images/guide/desktop/import-wizard.png)

Kliknij dowolny wiersz, aby go dostosować przed wygenerowaniem kroków (każda strona ustawień ma w lewym górnym rogu strzałkę powrotu `←` do kreatora):

1. **Podział** — Otwiera [Generowanie kroków](./step-generation.md), aby wybrać organizację budowy i opcje minifigurek.
2. **Motyw** — Otwiera [Wybór i edytor motywów](../styling-and-layout/themes-and-styles.md), aby wybrać gotowy szablon lub własny motyw.
3. **Tekst i etykiety** — Otwiera [Ustawienia strony](../styling-and-layout/page-setup.md), aby przełączyć między trybem **Bez słów** (domyślny oficjalny tryb ikon) a **Z etykietami tekstowymi**.
4. **Styl renderowania** — Otwiera [Styl i motywy](../styling-and-layout/themes-and-styles.md), aby skonfigurować oświetlenie (`Płaski`, `Standardowy`, `Studio`), kontury elementów, przygaszenie wcześniejszych części i strzałki montażu.
5. **Format strony** — Otwiera [Ustawienia strony](../styling-and-layout/page-setup.md), aby wybrać `Dopasuj do ekranu` lub fizyczny format druku (`Letter`, `A4`, własny) i orientację.

Gdy wszystko wygląda dobrze, kliknij **Generuj instrukcję**.

> **Wskazówka:** Chcesz pomijać kreator dla prostych modeli lub zawsze przechodzić od razu do obszaru roboczego? Skonfiguruj opcję **Pokazuj kreator importu przy imporcie** (`Zawsze`, `Gdy potrzebne` lub `Nigdy`) w [Ustawieniach aplikacji](../reference/app-settings.md).

---

## Powiązane tematy

- [Generowanie i podział kroków](./step-generation.md)
- [Biblioteka klocków](../library-and-export/bricks-library.md)
- [Zapisywanie projektów i inteligentny ponowny import](../library-and-export/saving-and-reimporting.md)

---

[← Wstecz: Ekran powitalny i obszar roboczy](./welcome-and-workspace.md) · [Podręcznik użytkownika](../README.md) · [Dalej: Generowanie i podział kroków →](./step-generation.md)
