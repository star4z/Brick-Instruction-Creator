[用户指南](../README.md) › 快速入门

# 导入模型与导入向导

将 BrickLink Studio (`.io`)、LDraw (`.ldr` / `.mpd`) 或已保存的 `.biw` 项目文件导入 **Brick Instruction Works**，并在生成步骤前检查项目默认设置。

---

## 支持的文件格式

| 格式 | 说明 |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | 完整支持 Studio 模型、子模型、内嵌自定义零件以及印刷图案（`PE_TEX_PATH` / `PE_TEX_INFO`）。 |
| **LDraw (`.ldr`、`.mpd`)** | 单文件与多部件 LDraw 文件，包括 `!TEXMAP` / `!DATA` 印刷贴图和已有的 `0 STEP` 标记。 |
| **Brick Instruction Works 项目 (`.biw`)** | 便携式项目压缩包，包含你的模型、步骤覆盖设置、视角角度、自定义主题、字体以及缓存的零件几何体。 |

### 如何导入文件

1. 在欢迎界面中，点击**导入模型文件**，或将文件直接拖放到页面上。
2. 如果已有模型打开，点击侧边菜单中的**导入模型或项目…**（或按 `Ctrl/⌘+O`）。

> **提示：** 在已打开的项目中导入修改后的 `.io`/`.ldr`/`.mpd` 文件，会触发[智能重新导入对比](../library-and-export/saving-and-reimporting.md)，为未变更的步骤保留视角、分页符和各项覆盖设置。

---

## 缺失零件检查

在分析步骤之前，Brick Instruction Works 会检查模型引用的每个零件形状和印刷贴图是否已存在于浏览器的本地积木库中。如有缺失，将弹出**发现缺失零件**对话框：

![在生成步骤前列举缺失零件的对话框](../../../../images/guide/desktop/missing-parts.png)

在此对话框中你可以：

- **在线获取缺失零件** — 自动从在线镜像下载官方和非官方 LDraw 形状（会缓存在本地浏览器中供后续导入使用）。
- **跳过并继续** — 立即使用简洁的占位几何体继续导入（之后随时可在[积木库](../library-and-export/bricks-library.md)中获取或导入 `.dat` 文件）。
- **取消** — 中止本次导入，不会影响当前已打开的项目。

> **说明：** 你可以在[应用设置](../reference/app-settings.md)中将此提示更改为**自动获取**或**从不获取**。

---

## 导入向导

首次导入新模型时，**导入向导**会以只读摘要形式展示将应用于新说明书的项目级默认设置：

![显示切分、主题、文字与标签、渲染风格与页面格式默认设置的导入向导](../../../../images/guide/desktop/import-wizard.png)

点击任意一行即可在生成步骤前进行自定义（每个设置页左上角都有 `←` 返回箭头可回到向导）：

1. **步骤切分** — 打开[步骤生成](./step-generation.md)，选择拼搭结构与人仔选项。
2. **主题** — 打开[主题选择与编辑器](../styling-and-layout/themes-and-styles.md)，选择视觉预设或自定义主题。
3. **文字与标签** — 打开[页面设置](../styling-and-layout/page-setup.md)，在**无文字**（默认官方纯图标模式）和**显示文字标签**之间切换。
4. **渲染风格** — 打开[样式与主题](../styling-and-layout/themes-and-styles.md)，配置光照（`扁平`、`标准`、`工作室`）、零件轮廓线、淡化先前零件及安装箭头。
5. **页面格式** — 打开[页面设置](../styling-and-layout/page-setup.md)，选择`适应屏幕`或实体打印纸张尺寸（`信纸`、`A4`、自定义）及方向。

确认无误后，点击**生成说明书**。

> **提示：** 想在导入简单模型时跳过向导，或总是直接进入工作区？可在[应用设置](../reference/app-settings.md)中配置**导入时显示导入向导**（`始终`、`按需`或`从不`）。

---

## 相关主题

- [步骤生成与切分](./step-generation.md)
- [积木库](../library-and-export/bricks-library.md)
- [保存项目与智能重新导入](../library-and-export/saving-and-reimporting.md)

---

[← 上一篇：欢迎界面与工作区导览](./welcome-and-workspace.md) · [用户指南](../README.md) · [下一篇：步骤生成与切分 →](./step-generation.md)
