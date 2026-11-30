[Felhasználói kézikönyv](../README.md) › Könyvtár, projektek és exportálás

# Exportálás és nyomtatás

Exportáld az elkészült útmutatót nyomtatásra kész PDF-ként, önálló offline interaktív 3D HTML megjelenítőként, böngészős nyomtatásként vagy lépésekre bontott LDraw / Studio modellfájlként.

---

## Az Exportálás és nyomtatás megnyitása

Kattints az **Exportálás** gombra a jobb felső műveletsávban (vagy az **Exportálás és nyomtatás** elemre az oldalsó menüben, illetve nyomd meg a `Ctrl/⌘+P` kombinációt):

![Exportálás és nyomtatás ablak PDF, Interaktív 3D HTML, 3D megjelenítő előnézete, Nyomtatás, LDraw MPD és Studio IO opciókkal](../../../../images/guide/desktop/export-modal.png)

A fejléc élő összefoglalót mutat az aktív papírformátumról, a méretekről, a teljes oldalszámról és a füzetbeállításokról (például *Külső oldalszámok füzethez*).

---

## Exportformátumok

### Exportálás PDF-be

Nagy felbontású, nyomtatásra kész streamelt **PDF 1.4** dokumentumot generál közvetlenül a böngészőben:

- Tartalmaz PDF tartalomjegyzék-könyvjelzőket, kattintható hivatkozásokat (beleértve a Címlap/Hátlap linkjeit) és **`Ctrl+F`-fel kereshető szöveget** (lépésszámok és elem-azonosítók).
- Oldalanként streamel, így memóriabiztos marad asztali böngészőkben és iOS Safari / WebView alatt is.
- Mobileszközökön a közvetlen letöltés mellett natív **Megosztás / Mentés / AirPrint** gombot is kínál.

### 3D interaktív megjelenítő exportálása (HTML)

Egyetlen önálló, offline `.html` fájlt exportál, amelyet bárki megnyithat böngészőben — telepítés és internetkapcsolat nélkül:

- Deduplikálja a WebGL elemhálókat és beágyazza a nyomtatott mintákat, így a fájlméret kompakt marad.
- Lehetővé teszi az építők számára a szabad **3D forgatást, mozgatást és nagyítást** minden lépésoldalon, a Címlapon és az Építés kész oldalon, továbbá interaktív **Elemkeresőt** is tartalmaz.

### 3D interaktív megjelenítő előnézete

Azonnal elindítja pontosan ugyanazt az interaktív 3D megjelenítőt teljes képernyős előnézetben a Brick Instruction Works alkalmazáson belül (az oldalsó menüből is elérhető), a jobb felső sarokban egy **HTML letöltése** gombbal.

### Nyomtatás

Elindítja a böngésző natív nyomtatási ablakát tiszta `@media print` stílusokkal, amelyek elrejtik a szerkesztő felületét és megőrzik a pontos oldalméreteket.

### LDraw (`.mpd`) és Studio (`.io`)

Visszaexportálja a modellt az összes kiszámított lépéssel, almodell-fejezettel és felosztással együtt, hogy folytathasd a szerkesztést LDraw eszközökben vagy BrickLink Studióban.

---

## Kapcsolódó témakörök

- [Projektek mentése és okos újraimportálás](./saving-and-reimporting.md)
- [Oldalbeállítás és füzetelrendezés](../styling-and-layout/page-setup.md)
- [Mobil és érintéses használat](../reference/mobile-and-touch.md)

---

[← Előző: Kockakönyvtár](./bricks-library.md) · [Felhasználói kézikönyv](../README.md) · [Következő: Projektek mentése és okos újraimportálás →](./saving-and-reimporting.md)
