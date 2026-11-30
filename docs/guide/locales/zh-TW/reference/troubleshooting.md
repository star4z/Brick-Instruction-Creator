[使用手冊](../README.md) › 設定與參考資料

# 疑難排解與模型問題

診斷懸空零件、缺少的 LDraw 形狀與實體列印比例警告，並了解如何重新產生本手冊的截圖。

---

## 模型問題檢查器

每當 Brick Instruction Works 偵測到診斷警告——例如真正懸空（未接合）的零件、缺少的零件形狀、接合公差警告，或所選實體紙張尺寸下過小的步驟——左側邊選單的**模型問題**按鈕（以及摺疊後的選單圖示）就會顯示提醒徽章。

開啟**模型問題**即可：

- 檢視所有偵測到問題的分類清單。
- 直接跳轉至受影響的步驟或零件。
- 開啟[積木零件庫](../library-and-export/bricks-library.md)或[頁面設定](../styling-and-layout/page-setup.md)以解決警告。

---

## 常見問題與解決方法

### 零件呈現方塊狀或缺失

若模型參照了尚未快取於瀏覽器中的罕見、非官方或最新發售零件：

![產生步驟前列出尚未取得零件的「發現缺少的零件」對話框](../../../../images/guide/desktop/missing-parts.png)

1. 在匯入提示出現時點擊**線上擷取缺少的零件**，**或**
2. 開啟**積木零件庫 → 擷取並匯入**，為目前模型擷取缺少的零件、下載入門零件包，或匯入本機 LDraw `complete.zip` / `.dat` 檔案。

### 懸空零件警告

Brick Instruction Works 會建立混合式實體接合圖（凸點、反凸點、SNOT 側凸點、圓棒／夾件、科技插銷／軸件與鉸鏈）。若某零件被標記為懸空：

- 請在 BrickLink Studio 或您的 LDraw 編輯器中檢查該零件是否精準接合（未偏離些微凸點距離），再透過[智慧重新匯入](../library-and-export/saving-and-reimporting.md)重新載入。
- 針對刻意分離的配件或人偶，Brick Instruction Works 會自動將它們獨立安排至專屬的組裝步驟中。

### 步驟尺寸過小不適合列印

當您從`符合螢幕`切換至實體紙張尺寸（`Letter`、`A4` 等）時，頁面設定會檢查每個步驟是否符合舒適的列印凸點比例（每凸點 `>= 0.5 cm`）。若出現警告：

- 在[頁面設定](../styling-and-layout/page-setup.md)中全域降低網格密度（例如 `單頁 1 步` 或 `單頁 2 步`），或透過**步驟範圍群組**局部調整，**或**
- 改用較大的紙張格式（例如 `Tabloid` 或 `A3`）。

---

## 重新產生手冊截圖（貢獻者）

`docs/images/manual/` 中的所有截圖皆透過 Playwright 從正式建置版本以確定性方式擷取。執行建置 (`npm run build`) 後，可使用以下指令重新整理全部 23 張截圖：

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## 相關主題

- [積木零件庫](../library-and-export/bricks-library.md)
- [頁面設定與手冊排版](../styling-and-layout/page-setup.md)
- [儲存專案與智慧重新匯入](../library-and-export/saving-and-reimporting.md)

---

[← 上一篇：行動裝置與觸控體驗](./mobile-and-touch.md) · [使用手冊](../README.md)
