[Uživatelská příručka](../README.md) › Knihovna, projekty a export

# Ukládání projektů a chytrý opětovný import

Udržujte svou práci automaticky v bezpečí v prohlížeči, archivujte přenosné projektové soubory `.biw` a znovu importujte aktualizované modely bez ztráty rozvržení návodu.

---

## Automatické ukládání v prohlížeči

Během práce Brick Instruction Works automaticky ukládá aktivní návod do místního úložiště **IndexedDB** vašeho prohlížeče. Pokud stránku obnovíte nebo kartu zavřete a znovu otevřete, návod se otevře přesně tam, kde jste skončili.

> **Tip:** Automatické ukládání v prohlížeči je praktické pro aktivní relace, ale pro dlouhodobé zálohy nebo přenos mezi zařízeními vždy exportujte projektový soubor `.biw`.

---

## Export a otevírání projektů `.biw`

1. Klikněte na **Exportovat projekt (.biw)** v levé boční nabídce (nebo stiskněte `Ctrl/⌘+S`).
2. Chcete-li uložený projekt později znovu otevřít, klikněte na **Importovat projekt** na uvítací obrazovce, vyberte **Importovat model nebo projekt…** v boční nabídce (`Ctrl/⌘+O`) nebo přetáhněte soubor `.biw` do okna.

### Co je uloženo uvnitř souboru `.biw`?

Soubor `.biw` je samostatný přenosný archiv obsahující:

- Váš zdrojový model z kostek a vygenerovanou hierarchii kroků.
- Každé sémantické přepsání kroku (vlastní úhly kamery, přiblížení/záběr, rozložená odsazení dílků `X/Y/Z`, vynucené/skryté šipky umístění, polohy pantů, připnutá zalomení stránek a poznámky kroků).
- Nastavení stránky, skupiny rozsahů kroků, metadata přední/zadní obálky, loga autora a aktivní vlastní motiv (včetně nahraných vlastních písem).
- Vložené tvary dílků `.dat` a potisky použité v modelu, takže se projekt čistě otevře i na jiném počítači — dokonce offline.

---

## Chytrý opětovný import

Objevili jste drobnou konstrukční opravu ve svém MOC modelu poté, co jste hodinu ladili úhly kamery a zalomení stránek? Nemusíte začínat znovu:

1. Upravte a uložte soubor `.io`, `.ldr` nebo `.mpd` v BrickLink Studio nebo svém editoru LDraw.
2. S otevřeným stávajícím návodem v Brick Instruction Works klikněte na **Importovat model nebo projekt…** (`Ctrl/⌘+O`) a vyberte aktualizovaný soubor.
3. Brick Instruction Works sémanticky spáruje nezměněné kroky podle jejich složení dílků a zachová úhly kamery, zalomení stránek, prezentační odsazení i nastavení motivu u každého odpovídajícího kroku.

---

## Související témata

- [Import modelů a průvodce importem](../getting-started/importing-models.md)
- [Export a tisk](./exporting-and-printing.md)
- [Kamera kroku a záběr](../editing/camera-and-framing.md)

---

[← Předchozí: Export a tisk](./exporting-and-printing.md) · [Uživatelská příručka](../README.md) · [Další: Nastavení aplikace →](../reference/app-settings.md)
