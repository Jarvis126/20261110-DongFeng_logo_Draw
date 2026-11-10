# Logo 辅助线构建 · 60° 三角网格 + 正圆切割

用专业的标志辅助线方法（等边三角网格 + 与网格线相切的正圆）把现有标志精确重建出来，并输出可直接用于提案、品牌手册的构建图。

仓库包含两部分：

- **交互式构建图网页**：分 6 步演示画法，可自由开关网格、正圆、圆心切点、尺寸链、细节放大等图层，支持与原稿叠加对照，一键导出 SVG / PNG。
- **现成的导出文件**（`exports/`）：纯净 Logo、三种风格的构建图、展示板、6 步分解图。

![正圆法构建图](exports/construction-circles.png)

## 构建方法

所有尺寸都以单位 **x** 表示（以原稿 1674px 计，1x ≈ 19.45px）。

| 步骤 | 做法 |
| --- | --- |
| 1. 三角网格 | 以 **12x** 为模数画出 0° / 60° / 120° 三组等距平行线，三线交于中心点 O |
| 2. 铺设单元 | 一组单元 = 1 条 Z 形带（3 个菱形 + 2 个半三角）+ 2 片菱形叶；三组共 18 格，中心留出正六边形 |
| 3. 切出间隙 | 带的每条边向内收 **0.75x**，叶向内收 **0.25x**，相邻两块之间形成恒定 **1x** 的白色间隙 |
| 4. 正圆倒角 | 每个圆角都是与两条网格线相切的正圆：外弯 **φ18x**、叶圆角 **φ19x**、内弯 **φ5.5x**、叶尖 **φ3.5x**（后两者同心，间隙处处等宽）；60° 与 120° 尖角保持锐利 |
| 5. 旋转阵列 | 将这一组单元绕 O 旋转 120°、240°，得到三重旋转对称 |
| 6. 上色 | Z 形带 `#2855FF`，叶片 `#00BBFF` |

几个隐藏的规律：

- 外弯与叶圆角来自同一个基准半径：`R + 内收量` 都等于 9.75x，所以 φ18x（带）和 φ19x（叶）在网格层面是同一个圆。
- 内弯 φ5.5x 与叶尖 φ3.5x 同心，半径差正好等于 1x 间隙。
- 带宽 10.5x、叶宽 11.5x，原稿中叶片本来就比带略宽，重建时保留了这一比例。

## 与原稿的对比

参数是对原稿逐像素拟合后取整得到的：每组单元与原稿轮廓的平均偏差小于 1px（1674px 原图）。原稿左下那组单元相对另外两组约有 1.2° 的旋转误差，重建版本统一为严格的 120° 旋转对称。在网页「图层 → 与原稿对照」中可以叠加原图查看（红线为重建轮廓）。

## 导出文件

| 文件 | 说明 |
| --- | --- |
| `exports/logo.svg` / `.png` | 纯净 Logo，透明底（另有 `logo-on-white`、`logo-on-dark`） |
| `exports/construction-grid.*` | 网格法：灰色标志 + 60° 网格 |
| `exports/construction-circles.*` | 正圆法：全部正圆、圆心、切点、直径 / 角度标注、尺寸链、细节放大 |
| `exports/construction-dark.*` | 暗色展示版 |
| `exports/board-light.*` / `board-dark.*` | 展示板：左侧构建图 + 右侧成品、色值与规格 |
| `exports/construction-steps.*` | 6 步分解图（3 × 2） |

SVG 均为纯矢量路径（直线 + 圆弧），可直接导入 Figma / Illustrator 继续编辑。

![展示板](exports/board-light.png)

![分步构建](exports/construction-steps.png)

## 本地运行

需要 Node.js 20+。

```bash
npm install
npm run dev        # 启动网页，默认 http://localhost:5391
npm run export     # 重新生成 exports/ 下的 SVG / PNG 和 favicon
npm test           # 几何校验：对称性、相切、1x 间隙、同心圆
npm run build      # 类型检查 + 生产构建到 dist/
```

## 局域网访问

让同一 Wi-Fi / 局域网里的电脑和手机都能打开：在局域网中的一台电脑上运行

```bash
npm install
npm run lan        # 构建后在局域网启动，终端会打印「局域网 http://192.168.x.x:5391」地址
```

把终端里显示的「局域网」地址发给同事即可；保持窗口开着就能访问，按 Ctrl+C 停止。端口被占用时会自动顺延（5392、5393…）。首次运行若系统弹出防火墙提示，请允许「专用网络」访问。

不想装依赖时，也可以只拷贝构建好的 `dist/` 文件夹：`node scripts/serve-lan.mjs dist`（只需要 Node.js，零依赖），或者把 `dist/` 直接放到公司已有的内网 Web 服务器 / NAS 上——构建产物使用相对路径，放在任意子目录下都能打开。

## GitHub 自动构建与 Pages

`.github/workflows/ci.yml` 会在每次推送和 Pull Request 时自动运行测试并构建。

发布到 GitHub Pages 默认关闭（私有仓库使用 Pages 需要付费账户，且生成的网站是公开的）。需要时：

1. 仓库 Settings → Pages，把 Source 设为「GitHub Actions」；
2. Settings → Secrets and variables → Actions → Variables，新建变量 `DEPLOY_PAGES`，值为 `true`。

之后每次推送到 `main` 都会自动更新网站。

## 目录结构

```
src/geometry/   网格坐标、形状与倒角计算（所有尺寸都在 spec.ts 中定义）
src/drawing/    构建图各图层、展示板、纯净 Logo、分步图的 SVG 组件
src/components/ 网页界面（分步、图层、规格、导出、画布缩放）
scripts/        静态导出脚本（resvg 渲染 PNG）
public/reference/original-transparent.png  原稿（去底），用于对照叠加
```

想调整比例时，只需修改 `src/geometry/spec.ts` 中的模数、内收量和圆角半径，网页和导出文件会一起更新（标注位置针对当前参数排布）。
