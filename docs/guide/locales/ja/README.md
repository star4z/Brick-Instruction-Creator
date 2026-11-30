# Brick Instruction Works — ユーザーガイド

**Brick Instruction Works** は、BrickLink Studio (`.io`) や LDraw (`.ldr` / `.mpd`) のブロックモデルを、ブラウザ上で直接、見やすく組み立てやすい出版品質の説明書に変換するアプリです。すべてのカメラ角度・配置オフセット・コールアウト・改ページはページ番号ではなく安定したステップIDに紐づくため、前半のステップを編集したり更新済みモデルを再インポートしたりしても、後続ページのレイアウトが崩れることはありません。

> **ライブWebアプリ:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **言語:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · **日本語** · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Brick Instruction Works ワークスペースで表示した表紙ページ](../../../images/guide/desktop/cover-page.png)

---

## はじめに

ワークスペースの画面構成を覚え、ブロックモデルを読み込み、ステップの生成方法を選び、説明書内をスムーズに移動しましょう。

- [ようこそ＆ワークスペースツアー](./getting-started/welcome-and-workspace.md) — ようこそ画面、サイドメニュー、上部アクションバー、下部ドックの使い方。
- [モデルのインポートとインポートウィザード](./getting-started/importing-models.md) — `.io` / `.ldr` / `.mpd` / `.biw` ファイルの読み込み、不足パーツの取得、プロジェクト初期設定の確認。
- [ステップ生成と分割](./getting-started/step-generation.md) — 大型モデルのセクション分割、既存の `STEP` マーカーの維持、ミニフィギュア組み立て設定。
- [ページとステップの移動](./getting-started/navigating-pages.md) — ページ送り、スワイプ操作、ズーム、ページとステップ一覧からのジャンプ。

## 説明書の編集

後半のページを崩すことなく、個別のステップ・カメラ・パーツ・表紙や完了ページを非破壊で調整できます。

- [ステップカメラとフレーミング](./editing/camera-and-framing.md) — リアルタイム3Dドラッグ回転、`−90°` / `+90°` 回転、底面反転、フレーミングモード、複数ステップへのカメラ適用。
- [改ページ・結合・ステップメモ](./editing/page-breaks-and-layout.md) — 改ページの固定、ステップの結合、ステップメモやコールアウトの追加。
- [パーツ・オフセット・矢印・ヒンジ](./editing/parts-and-offsets.md) — 3D上でのパーツ選択、`X/Y/Z` 分解オフセットの微調整、配置矢印の切り替え、ヒンジ可動、ステップ分割。
- [表紙と組み立て完了ページ](./editing/cover-and-complete-pages.md) — ヒーローレンダリングのフレーミング、タイトル・サブタイトル・作者ロゴのカスタマイズ。

## スタイルとページレイアウト

公式の組み立て説明書の規約に合わせることも、独自のビジュアル・用紙サイズ・パーツリスト（BOM）をデザインすることもできます。

- [テーマとビジュアルスタイル](./styling-and-layout/themes-and-styles.md) — 内蔵プリセット、テーマエディタ、背景、フォント、レンダリングスタイル、`.biwtheme` ファイル。
- [ページ設定と冊子レイアウト](./styling-and-layout/page-setup.md) — 用紙サイズ、スマート自動グリッド、ステップ区切り、文字なしモード、冊子用ページ番号、含めるページ、ステップ範囲グループ。
- [パーツリスト（BOM）設定](./styling-and-layout/parts-list-bom.md) — グリッド形式とテーブル形式、自動タイルサイズ調整、並び替え、パーツID、カラースウォッチ。

## ライブラリ・プロジェクト・書き出し

ローカルの LDraw パーツライブラリを管理し、持ち運び可能なプロジェクトを保存して、印刷用やインタラクティブな説明書を書き出します。

- [ブロックライブラリ](./library-and-export/bricks-library.md) — 約27,000点以上のパーツ検索、インタラクティブ3Dパーツプレビュー、スターターパック、ローカル `.zip` / `.dat` ファイルのインポート。
- [書き出しと印刷](./library-and-export/exporting-and-printing.md) — ストリーミング PDF 1.4、オフライン対応インタラクティブ3D HTMLビューアー、ブラウザ印刷、LDraw `.mpd` / Studio `.io` 書き出し。
- [プロジェクト保存とスマート再インポート](./library-and-export/saving-and-reimporting.md) — ブラウザ自動保存、ポータブル `.biw` ファイル、編集内容を失わない修正モデルの再インポート。

## 設定とリファレンス

ワークスペースの初期設定をカスタマイズし、キーボード・タッチ操作を習得し、モデルの診断警告を解決します。

- [アプリ設定](./reference/app-settings.md) — 新規説明書のデフォルト、インポートウィザード表示設定、外観、デフォルト作者ロゴ、長さの単位、不足パーツ処理方針。
- [キーボードショートカット](./reference/keyboard-shortcuts.md) — ショートカットのカスタマイズと Windows/Linux・macOS の全デフォルトキーマップ。
- [モバイルとタッチ操作](./reference/mobile-and-touch.md) — スマートフォン・タブレット向けコンパクトUI、クイックピンチフィット、スワイプページ送り、iOS Safari のヒント。
- [トラブルシューティングとモデルの問題](./reference/troubleshooting.md) — 浮遊パーツや不足パーツの確認、印刷スケール警告、マニュアルスクリーンショットの更新。
