[Podręcznik użytkownika](../README.md) › Ustawienia i materiały pomocnicze

# Rozwiązywanie problemów i błędy modelu

Diagnozuj unoszące się elementy, brakujące kształty LDraw oraz ostrzeżenia o fizycznej skali druku — i dowiedz się, jak ponownie wygenerować zrzuty ekranu dla tego podręcznika.

---

## Inspektor problemów modelu

Zawsze gdy Brick Instruction Works wykryje ostrzeżenie diagnostyczne — takie jak rzeczywiście unoszące się (niepołączone) elementy, brakujące kształty części, ostrzeżenia tolerancji połączeń czy kroki zbyt małe dla wybranego fizycznego rozmiaru papieru — na przycisku **Problemy modelu** w lewym menu bocznym (oraz na zwiniętej ikonie menu) pojawia się plakietka.

Otwórz **Problemy modelu**, aby:

- Zobaczyć pogrupowaną listę każdego wykrytego problemu.
- Przejść bezpośrednio do dotkniętego kroku lub elementu.
- Otworzyć [Bibliotekę klocków](../library-and-export/bricks-library.md) lub [Ustawienia strony](../styling-and-layout/page-setup.md) w celu rozwiązania ostrzeżenia.

---

## Najczęstsze problemy i rozwiązania

### Elementy wyglądają jak klocki zastępcze lub ich brakuje

Jeśli model odwołuje się do rzadkich, nieoficjalnych lub nowo wydanych elementów, których nie ma jeszcze w pamięci podręcznej przeglądarki:

![Okno brakujących elementów pokazujące niedostępne części przed generowaniem kroków](../../../../images/guide/desktop/missing-parts.png)

1. Kliknij **Pobierz brakujące elementy z sieci**, gdy pojawi się monit podczas importu, **lub**
2. Otwórz **Biblioteka klocków → Pobierz i importuj**, aby pobrać brakujące elementy dla aktywnego modelu, pobrać pakiety startowe lub zaimportować lokalny plik LDraw `complete.zip` / `.dat`.

### Ostrzeżenia o unoszących się elementach

Brick Instruction Works buduje hybrydowy fizyczny graf połączeń (wypustki, gniazda, boczne wypustki SNOT, pręty/klipsy, piny/osie Technic i zawiasy). Jeśli element zostanie oznaczony jako unoszący się:

- Sprawdź w BrickLink Studio lub edytorze LDraw, czy element jest czysto dociśnięty (nie przesunięty o ułamek wypustki), i zaimportuj ponownie przez [inteligentny ponowny import](../library-and-export/saving-and-reimporting.md).
- W przypadku celowo oddzielnych akcesoriów lub figurek Brick Instruction Works automatycznie wydziela je do własnych uporządkowanych kroków budowy.

### Kroki zbyt małe do druku

Gdy przełączysz się z opcji `Dopasuj do ekranu` na fizyczny rozmiar papieru (`Letter`, `A4` itp.), Ustawienia strony sprawdzają, czy każdy krok spełnia wygodną skalę druku wypustek (`>= 0,5 cm` na wypustkę). Jeśli pojawi się ostrzeżenie:

- Zmniejsz gęstość siatki (np. `1` lub `2` kroki na stronę) globalnie w [Ustawieniach strony](../styling-and-layout/page-setup.md) albo lokalnie przez **Grupę zakresu kroków**, **lub**
- Przełącz się na większy format papieru (np. `Tabloid` lub `A3`).

---

## Ponowne generowanie zrzutów ekranu podręcznika (Współtwórcy)

Każdy zrzut ekranu w `docs/images/manual/` jest wykonywany deterministycznie z gotowej kompilacji produkcyjnej za pomocą Playwright. Po zbudowaniu (`npm run build`) odśwież wszystkie 23 zrzuty poleceniem:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Powiązane tematy

- [Biblioteka klocków](../library-and-export/bricks-library.md)
- [Ustawienia strony i układ broszury](../styling-and-layout/page-setup.md)
- [Zapisywanie projektów i inteligentny ponowny import](../library-and-export/saving-and-reimporting.md)

---

[← Wstecz: Ergonomia na telefonach i ekranach dotykowych](./mobile-and-touch.md) · [Podręcznik użytkownika](../README.md)
