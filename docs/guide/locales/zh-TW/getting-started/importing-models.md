[使用手冊](../README.md) › 快速入門

# 匯入模型與匯入精靈

將 BrickLink Studio (`.io`)、LDraw (`.ldr` / `.mpd`) 或已儲存的 `.biw` 專案檔案匯入 **Brick Instruction Works**，並在產生步驟前檢視專案預設值。

---

## 支援的檔案格式

| 格式 | 說明 |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | 完整支援 Studio 模型、子模型、內嵌自訂零件與印刷貼圖 (`PE_TEX_PATH` / `PE_TEX_INFO`)。 |
| **LDraw (`.ldr`, `.mpd`)** | 單一零件與多零件 LDraw 檔案，包含 `!TEXMAP` / `!DATA` 貼圖與既有的 `0 STEP` 標記。 |
| **Brick Instruction Works 專案 (`.biw`)** | 可攜式專案封存檔，包含您的模型、步驟覆寫、鏡頭角度、自訂主題、字體與快取的零件幾何形狀。 |

### 如何匯入檔案

1. 在歡迎畫面點擊**匯入模型檔案**，或直接將檔案拖放到卡片上。
2. 若已開啟模型，請點擊側邊選單中的**匯入模型或專案…**（或按 `Ctrl/⌘+O`）。

> **提示：** 在已開啟的專案上匯入修訂後的 `.io`/`.ldr`/`.mpd` 檔案會觸發[智慧重新匯入比對](../library-and-export/saving-and-reimporting.md)，保留未變更步驟的鏡頭角度、分頁符號與覆寫設定。

---

## 缺少零件檢查

在分析步驟前，Brick Instruction Works 會檢查所有參照的零件形狀與印刷貼圖是否都已存在於瀏覽器的本機積木零件庫中。若有缺漏，系統會顯示**發現缺少的零件**對話框：

![產生步驟前列出尚未取得零件的「發現缺少的零件」對話框](../../../../images/guide/desktop/missing-parts.png)

您可以在此對話框中選擇：

- **擷取缺少的零件** — 自動從線上鏡像下載官方與非官方 LDraw 形狀（並快取於瀏覽器本機，供日後匯入使用）。
- **略過並繼續** — 立即以簡潔的替代幾何形狀繼續作業（您隨時可在[積木零件庫](../library-and-export/bricks-library.md)中補行擷取或匯入 `.dat` 檔案）。
- **取消** — 中止匯入，不更動任何已開啟的專案。

> **注意：** 您可以在[應用程式設定](../reference/app-settings.md)中將此提示改為**自動擷取**或**永不擷取**。

---

## 匯入精靈

匯入全新模型時，**匯入精靈**會顯示將套用至新說明書的專案級預設值唯讀摘要：

![顯示切片、主題、文字與標籤、算繪樣式與頁面格式預設值的匯入精靈](../../../../images/guide/desktop/import-wizard.png)

在產生步驟前，點擊任一列即可自訂設定（每個設定頁左上角均有 `←` 返回箭頭可回到精靈）：

1. **切片** — 開啟[步驟產生](./step-generation.md)，選擇組裝架構與人偶選項。
2. **主題** — 開啟[主題選擇器與編輯器](../styling-and-layout/themes-and-styles.md)，挑選視覺範本或自訂主題。
3. **文字與標籤** — 開啟[頁面設定](../styling-and-layout/page-setup.md)，在**無文字**（預設官方純圖示模式）與**顯示文字標籤**之間切換。
4. **算繪樣式** — 開啟[樣式與主題](../styling-and-layout/themes-and-styles.md)，設定光影（`平面`、`標準`、`工作室`）、零件輪廓線、淡化先前零件與組裝箭頭。
5. **頁面格式** — 開啟[頁面設定](../styling-and-layout/page-setup.md)，選擇`符合螢幕`或實體列印尺寸（`Letter`、`A4`、自訂）與方向。

確認無誤後，點擊**產生說明書**。

> **提示：** 想為簡單模型略過精靈，或一律直接進入工作區？請在[應用程式設定](../reference/app-settings.md)中設定**匯入時顯示匯入精靈**（`一律顯示`、`需要時`或`永不`）。

---

## 相關主題

- [步驟產生與分區切片](./step-generation.md)
- [積木零件庫](../library-and-export/bricks-library.md)
- [儲存專案與智慧重新匯入](../library-and-export/saving-and-reimporting.md)

---

[← 上一篇：歡迎畫面與工作區導覽](./welcome-and-workspace.md) · [使用手冊](../README.md) · [下一篇：步驟產生與分區切片 →](./step-generation.md)
