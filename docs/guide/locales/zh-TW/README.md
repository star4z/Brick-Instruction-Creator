# Brick Instruction Works — 使用手冊

**Brick Instruction Works** 可直接在瀏覽器中將 BrickLink Studio (`.io`) 與 LDraw (`.ldr` / `.mpd`) 積木模型轉換為清晰、易於組裝且達出版水準的組裝說明書。每個鏡頭角度、展示偏移、標註框與分頁符號皆綁定於穩定的語意步驟 ID，而非頁面索引——因此編輯前面步驟或重新匯入更新後的模型時，絕不會打亂後續頁面。

> **線上網頁應用程式：** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **語言：** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · **繁體中文** · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Brick Instruction Works 即時工作區中的封面頁](../../../images/guide/desktop/cover-page.png)

---

## 快速入門

認識工作區、匯入積木模型、選擇步驟產生方式，並流暢瀏覽整份說明書。

- [歡迎畫面與工作區導覽](./getting-started/welcome-and-workspace.md) — 歡迎畫面、停靠式側邊選單、頂部操作列與底部工具列。
- [匯入模型與匯入精靈](./getting-started/importing-models.md) — 開啟 `.io`、`.ldr`、`.mpd` 與 `.biw` 檔案、處理缺少零件，以及檢視專案預設值。
- [步驟產生與分區切片](./getting-started/step-generation.md) — 將大型模型劃分為分區、保留既有 `STEP` 標記，以及設定人偶組裝順序。
- [瀏覽頁面與步驟](./getting-started/navigating-pages.md) — 翻頁、滑動切換、縮放檢視，以及透過「頁面與步驟」總覽快速跳轉。

## 編輯說明書

以非破壞性方式微調個別步驟、鏡頭、零件與主視覺頁面，而不影響後續頁面排版。

- [步驟鏡頭與構圖](./editing/camera-and-framing.md) — 即時 3D 拖曳旋轉、`−90°` / `+90°` 轉向、底面翻轉、構圖模式，以及將鏡頭套用至多個步驟。
- [分頁、合併與步驟備註](./editing/page-breaks-and-layout.md) — 釘選分頁符號、合併步驟，以及新增步驟備註或標註框。
- [零件、偏移、箭頭與鉸鏈](./editing/parts-and-offsets.md) — 在 3D 中選取零件、微調爆炸圖 `X/Y/Z` 偏移、切換組裝箭頭、調整鉸鏈角度與拆分步驟。
- [封面與組裝完成頁](./editing/cover-and-complete-pages.md) — 調整主視覺構圖，以及自訂標題、副標題與創作者標誌。

## 樣式與頁面版面

呈現官方說明書的經典風格，或打造專屬視覺識別、紙張格式與零件清單 (BOM)。

- [主題與視覺樣式](./styling-and-layout/themes-and-styles.md) — 內建範本、主題編輯器、背景、字體排版、算繪樣式與 `.biwtheme` 檔案。
- [頁面設定與手冊排版](./styling-and-layout/page-setup.md) — 紙張尺寸、智慧自動網格、步驟分隔、無文字模式、手冊頁碼、包含頁面與步驟範圍群組。
- [零件清單 (BOM) 設定](./styling-and-layout/parts-list-bom.md) — 網格與表格版面、自動圖塊尺寸、排序、零件編號與色票顯示。

## 零件庫、專案與匯出

管理本機 LDraw 零件庫、儲存可攜式專案，以及匯出可直接列印或互動檢視的說明書。

- [積木零件庫](./library-and-export/bricks-library.md) — 搜尋約 27,000+ 種零件、互動式 3D 零件預覽、入門零件包與匯入本機 `.zip` / `.dat` 檔案。
- [匯出與列印](./library-and-export/exporting-and-printing.md) — 串流式 PDF 1.4、離線互動式 3D HTML 檢視器、瀏覽器列印，以及 LDraw `.mpd` / Studio `.io` 匯出。
- [儲存專案與智慧重新匯入](./library-and-export/saving-and-reimporting.md) — 瀏覽器自動儲存、可攜式 `.biw` 檔案，以及在不遺失編輯的情況下重新匯入修訂後的模型。

## 設定與參考資料

調整工作區預設值、熟悉鍵盤與觸控操作，以及排解模型診斷問題。

- [應用程式設定](./reference/app-settings.md) — 新說明書預設值、匯入精靈原則、外觀、預設創作者標誌、計量單位與缺少零件處理原則。
- [鍵盤快捷鍵](./reference/keyboard-shortcuts.md) — 自訂快捷鍵，以及完整的 Windows/Linux 與 macOS 預設按鍵對照表。
- [行動裝置與觸控體驗](./reference/mobile-and-touch.md) — 精簡的手機與平板介面、快速捏合符合螢幕、滑動翻頁與 iOS Safari 使用秘訣。
- [疑難排解與模型問題](./reference/troubleshooting.md) — 檢查懸空或缺少的零件、列印比例警告，以及重新整理手冊截圖。
