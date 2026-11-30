[Uživatelská příručka](../README.md) › Úpravy návodu

# Kamera kroku a záběr

Upravte úhel pohledu, převrácení spodní strany, přiblížení i ořez libovolného kroku — nebo zkopírujte pohled kamery na celý rozsah kroků — aniž by se narušilo rozvržení dalších stránek.

---

## Automatická optimalizace kamery

Při generování návodu spustí Brick Instruction Works globální Viterbiho optimalizaci, která vybere kanonické 3/4 izometrické pohledy (včetně převrácení spodní strany, když je potřeba), aby byly nově přidané dílky jasně viditelné při minimu zbytečných otočení modelu. Ikony otočení se objeví automaticky pokaždé, když se mezi kroky změní úhel pohledu.

---

## Úprava kamery jednoho kroku

1. Přejděte na stránku kroků a klikněte na **Krok** ve spodním doku režimů (nebo stiskněte `3`).
2. Na vícekrokových stránkách klikněte na štítek kroku (`Krok 1`, `Krok 2`, …) nebo stiskněte `[` / `]` a vyberte krok k úpravě.
3. Ujistěte se, že je vybraná karta **Kamera**:

![Plovoucí karta režimu Krok s živým otáčením 3D, pohledem Shora/Zdola, tlačítky otočení, přiblížením, záběrem a funkcí Použít kameru na kroky](../../../../images/guide/desktop/step-mode.png)

Na kartě **Kamera** můžete:

- **Otáčet 3D model tažením** — Klikněte a táhněte přímo na 3D modelu kroku pro uzamčení libovolného vlastního úhlu.
- **Pohled (`Shora` / `Zdola`)** (`F`) — Přepínejte mezi horním (`+30°`) a spodním (`−30°`) pohledem.
- **Otočit (`−90°` / `+90°`)** (`Q` / `E`) — Plynule otáčejte mezi kanonickými 90° izometrickými pohledy.
- **Přiblížení (`−` / `+`)** — Přibližte nebo oddalte aktivní model v rámci jeho pole kroku.
- **Záběr** — Vyberte mezi **Auto**, **Detail**, **Oblastní výřez** (těsně se zaměří na místo připojení nových dílků) nebo **Celý model**.
- **Obnovit** (`R`) — Zobrazí se vedle tlačítek otočení vždy, když je aktivní vlastní přepsání kamery, abyste jedním kliknutím vrátili automatickou kameru.

> **Poznámka:** Všimněte si štítku rozsahu `Tento krok` — úpravy kamery zůstávají navázané na sémantické `StepId` kroku, takže přidání nebo rozdělení dřívějších kroků nikdy neposune kameru na špatný krok.

---

## Použití kamery na více kroků

Chcete-li zachovat jednotný úhel v celé řadě kroků, klikněte na **Použít kameru na kroky…** ve spodní části karty Kamera:

![Dialog Použít kameru na kroky pro zkopírování pohledu na rozsah kroků](../../../../images/guide/desktop/apply-camera-range.png)

- Použijte **posuvník rozsahu se dvěma jezdci**, tlačítka rychlého výběru (**Od tohoto kroku dále**, **Tento podmodel**, **Všechny kroky**) nebo klikněte / `Shift+klikněte` na jednotlivé řádky kroků pro souvislý i nesouvislý výběr.
- Volitelně zaškrtněte **Zkopírovat i přiblížení a záběr** pro přenesení úhlu i záběru do vybraných kroků.
- Klikněte na **Použít kameru na N kroků** pro aplikaci v jediné akci, kterou lze vrátit zpět.

---

## Související témata

- [Zalomení stránek, slučování a poznámky kroků](./page-breaks-and-layout.md)
- [Přední obálka a stránka Stavba dokončena](./cover-and-complete-pages.md)
- [Klávesové zkratky](../reference/keyboard-shortcuts.md)

---

[← Předchozí: Navigace mezi stránkami a kroky](../getting-started/navigating-pages.md) · [Uživatelská příručka](../README.md) · [Další: Zalomení stránek, slučování a poznámky kroků →](./page-breaks-and-layout.md)
