# Brick Instruction Works — 用户指南

**Brick Instruction Works** 可直接在浏览器中将 BrickLink Studio (`.io`) 与 LDraw (`.ldr` / `.mpd`) 积木模型转换为清晰、可拼搭、达到出版级水准的拼搭说明书。每个视角、展示偏移、标注框与分页符都绑定到稳定的语义步骤编号而非页码索引——因此修改前期步骤或重新导入更新后的模型绝不会打乱后续页面。

> **在线 Web 应用：** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **语言：** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · **简体中文** · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Brick Instruction Works 实时工作区中的封面页](../../../images/guide/desktop/cover-page.png)

---

## 快速入门

了解工作区、导入积木模型、选择步骤生成方式，并顺畅浏览你的说明书。

- [欢迎界面与工作区导览](./getting-started/welcome-and-workspace.md) — 欢迎界面、停靠式侧边菜单、顶部操作栏和底部停靠栏。
- [导入模型与导入向导](./getting-started/importing-models.md) — 打开 `.io`、`.ldr`、`.mpd` 与 `.biw` 文件，处理缺失零件并检查项目默认设置。
- [步骤生成与切分](./getting-started/step-generation.md) — 将大型模型组织为分段、保留现有的 `STEP` 标记并配置人仔拼搭。
- [浏览页面与步骤](./getting-started/navigating-pages.md) — 翻页、滑动切换、缩放，以及通过“页面与步骤”总览快速跳转。

## 编辑说明书

无损微调单个步骤、视角、零件和主视觉页面，而不会破坏后续页面的排版。

- [步骤视角与构图](./editing/camera-and-framing.md) — 实时 3D 拖动旋转、`−90°` / `+90°` 旋转、底部翻转、构图模式，以及将视角批量应用到多个步骤。
- [分页符、合并与步骤批注](./editing/page-breaks-and-layout.md) — 固定分页符、合并步骤，以及添加步骤批注或标注框。
- [零件、偏移、箭头与铰链](./editing/parts-and-offsets.md) — 在 3D 中选择零件、微调爆炸图 `X/Y/Z` 偏移、切换安装箭头、展开铰链及拆分步骤。
- [封面与拼搭完成页](./editing/cover-and-complete-pages.md) — 调整主视觉渲染构图，自定义标题、副标题与创作者徽标。

## 样式与页面布局

还原官方说明书规范，或打造专属的视觉风格、纸张尺寸与零件清单 (BOM)。

- [主题与视觉样式](./styling-and-layout/themes-and-styles.md) — 内置预设、主题编辑器、页面背景、字体排版、渲染风格以及 `.biwtheme` 文件。
- [页面设置与手册排版](./styling-and-layout/page-setup.md) — 纸张尺寸、智能自动网格、步骤分隔、无文字模式、手册页码、包含页面与步骤范围分组。
- [零件清单 (BOM) 设置](./styling-and-layout/parts-list-bom.md) — 网格与表格布局、自动格子缩放、排序、零件编号与色块。

## 零件库、项目与导出

管理本地 LDraw 零件库、保存便携项目文件，并导出可打印或交互式说明书。

- [积木库](./library-and-export/bricks-library.md) — 搜索约 27,000+ 个零件、交互式 3D 零件预览、入门包以及导入本地 `.zip` / `.dat` 文件。
- [导出与打印](./library-and-export/exporting-and-printing.md) — 流式 PDF 1.4、离线交互式 3D HTML 查看器、浏览器打印，以及 LDraw `.mpd` / Studio `.io` 导出。
- [保存项目与智能重新导入](./library-and-export/saving-and-reimporting.md) — 浏览器自动保存、便携 `.biw` 文件，以及重新导入修改后的模型而不丢失编辑成果。

## 设置与参考

定制工作区默认偏好、掌握键盘与触控操作，并排查模型诊断问题。

- [应用设置](./reference/app-settings.md) — 新建说明书默认值、导入向导策略、外观、默认创作者徽标、计量单位与缺失零件策略。
- [键盘快捷键](./reference/keyboard-shortcuts.md) — 自定义快捷键以及完整的 Windows/Linux 与 macOS 默认键位表。
- [移动端与触控体验](./reference/mobile-and-touch.md) — 紧凑的手机/平板界面、快速双指捏合适应屏幕、滑动翻页与 iOS Safari 使用技巧。
- [故障排除与模型问题](./reference/troubleshooting.md) — 检查悬空或缺失零件、打印比例警告以及刷新说明书截图。
