[用户指南](../README.md) › 设置与参考

# 故障排除与模型问题

诊断悬空零件、缺失的 LDraw 形状以及实体打印比例警告——并了解如何重新生成本手册的截图。

---

## 模型问题检查器

每当 Brick Instruction Works 检测到诊断警告——例如真正悬空（未连接）的零件、缺失的零件形状、拼接公差警告，或步骤尺寸对于所选实体纸张而言过小——左侧边菜单中的**模型问题**按钮（以及折叠后的菜单图标）都会显示徽章提示。

打开**模型问题**即可：

- 查看按类别整理的每一项已检测问题。
- 直接跳转到受影响的步骤或零件。
- 打开[积木库](../library-and-export/bricks-library.md)或[页面设置](../styling-and-layout/page-setup.md)以解决警告。

---

## 常见问题与解决方法

### 零件显示为方块或缺失

如果模型引用了尚未缓存在浏览器中的罕见、非官方或新发布的零件：

![在生成步骤前列举缺失零件的对话框](../../../../images/guide/desktop/missing-parts.png)

1. 在导入提示时点击**在线获取缺失零件**，**或者**
2. 打开**积木库 → 获取并导入**，为当前模型获取缺失零件、下载入门包，或导入本地 LDraw `complete.zip` / `.dat` 文件。

### 悬空零件警告

Brick Instruction Works 会构建混合式物理拼接图（凸点、底管、SNOT 侧凸点、杆件/夹子、科技销/轴与铰链）。若某个零件被标记为悬空：

- 在 BrickLink Studio 或 LDraw 编辑器中检查该零件是否精准对齐卡扣（未偏移零点几个凸点），然后通过[智能重新导入](../library-and-export/saving-and-reimporting.md)重新导入。
- 对于本身就是独立放置的配件或人仔，Brick Instruction Works 会自动将其分离到各自有序的拼搭步骤中。

### 步骤过小不利于打印

当你从`适应屏幕`切换到实体纸张尺寸（如`美式信纸`、`A4` 等）时，页面设置会检查每个步骤是否满足舒适的打印凸点比例（每凸点 `>= 0.5 cm`）。若出现警告：

- 在[页面设置](../styling-and-layout/page-setup.md)中全局降低网格密度（例如改为每页 `1` 步或 `2` 步），或通过**步骤范围分组**局部调整，**或者**
- 切换到更大的纸张格式（例如`小报`或 `A3`）。

---

## 重新生成手册截图（贡献者指南）

`docs/images/manual/` 中的所有截图均通过 Playwright 从正式构建版本确定性捕获。执行构建（`npm run build`）后，可运行以下命令刷新全部 23 张截图：

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## 相关主题

- [积木库](../library-and-export/bricks-library.md)
- [页面设置与手册排版](../styling-and-layout/page-setup.md)
- [保存项目与智能重新导入](../library-and-export/saving-and-reimporting.md)

---

[← 上一篇：移动端与触控体验](./mobile-and-touch.md) · [用户指南](../README.md)
