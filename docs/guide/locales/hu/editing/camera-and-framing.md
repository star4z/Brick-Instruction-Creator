[Felhasználói kézikönyv](../README.md) › Az útmutató szerkesztése

# Lépéskamera és kivágás

Állítsd be bármely lépés nézőpontját, alulnézetét, nagyítását és kivágását — vagy másold át a kameranézetet egy egész lépéstartományra — a későbbi oldalak elrendezésének megváltoztatása nélkül.

---

## Automatikus kameraoptimalizálás

Az útmutató generálásakor a Brick Instruction Works globális Viterbi-optimalizálást futtat a szabványos 3/4-es izometrikus nézőpontok kiválasztásához (szükség esetén alulnézettel együtt), hogy az újonnan hozzáadott elemek tisztán látszódjanak, miközben minimalizálja a felesleges modellforgatásokat. Amikor a nézőpont lépések között megváltozik, automatikusan megjelennek a forgatásjelző ikonok.

---

## Egyetlen lépés kamerájának beállítása

1. Lépj egy lépésoldalra, és kattints a **Lépés** gombra az alsó módválasztó sávban (vagy nyomd meg a `3` gombot).
2. Többlépéses oldalakon kattints egy lépésjelzőre (`1. lépés`, `2. lépés`, …) vagy használd a `[` / `]` billentyűket a szerkesztendő lépés kiválasztásához.
3. Győződj meg róla, hogy a **Kamera** fül van kiválasztva:

![Lépés mód lebegő kártyája élő 3D forgatással, Felül/Alul nézettel, forgatógombokkal, nagyítással, kivágással és Kamera alkalmazása lépésekre gombbal](../../../../images/guide/desktop/step-mode.png)

A **Kamera** fülön az alábbiakat teheted:

- **3D modell forgatása húzással** — Kattints és húzz közvetlenül a lépés 3D modelljén bármilyen egyedi szög rögzítéséhez.
- **Nézet (`Felül` / `Alul`)** (`F`) — Váltás a felülnézeti (`+30°`) és az alulnézeti (`−30°`) nézőpont között.
- **Forgatás (`−90°` / `+90°`)** (`Q` / `E`) — Gördülékeny elforgatás a szabványos 90°-os izometrikus nézetek között.
- **Nagyítás (`−` / `+`)** — Az aktív modell közelítése vagy távolítása a lépésmezőn belül.
- **Kivágás** — Válassz az **Auto**, **Közeli**, **Területi kivágás** (szorosan az új elemek csatlakozási helyére fókuszál) vagy **Teljes modell** módok közül.
- **Visszaállítás** (`R`) — A forgatógombok mellett jelenik meg, ha egyedi kamerafelülírás aktív, így egy kattintással visszaállíthatod az automatikus kamerát.

> **Megjegyzés:** Figyeld az `Ez a lépés` hatókörjelzőt — a kameramódosítások az adott lépés szemantikus `StepId` azonosítójához kötődnek, így a korábbi lépések hozzáadása vagy felosztása sosem tolja el a kamerafelülírást rossz lépésre.

---

## Kamera alkalmazása több lépésre

Ha egy lépéssorozaton egységes szöget szeretnél tartani, kattints a **Kamera alkalmazása lépésekre…** gombra a Kamera kártya alján:

![Kamera alkalmazása lépésekre ablak a nézőpont lépéstartományra másolásához](../../../../images/guide/desktop/apply-camera-range.png)

- Használd a **kétfogantyús tartománycsúszkát**, a gyors kijelölő gombokat (**Ettől a lépéstől**, **Ez az almodell**, **Összes lépés**), vagy kattints / `Shift+kattintás` egyes lépéssorokra összefüggő vagy nem összefüggő kijelöléshez.
- Opcionálisan pipáld be a **Nagyítás és kivágás másolása is** jelölőnégyzetet, hogy a nézőpont mellett a kivágást is átmásold.
- Kattints a **Kamera alkalmazása N lépésre** gombra az egyetlen visszavonható műveletben való alkalmazáshoz.

---

## Kapcsolódó témakörök

- [Oldaltörések, összevonás és lépésjegyzetek](./page-breaks-and-layout.md)
- [Címlap és Építés kész oldal](./cover-and-complete-pages.md)
- [Billentyűparancsok](../reference/keyboard-shortcuts.md)

---

[← Előző: Navigáció az oldalak és lépések között](../getting-started/navigating-pages.md) · [Felhasználói kézikönyv](../README.md) · [Következő: Oldaltörések, összevonás és lépésjegyzetek →](./page-breaks-and-layout.md)
