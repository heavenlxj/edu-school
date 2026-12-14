# FUTURE CAMPUS 2040

未来校园 · 超现实科幻生态城 — 一个可自由浏览、点击建筑进入室内的交互式 3D 校园 Demo。

![FUTURE CAMPUS 2040](https://storage.conut.ai/public_assets/future_campus/images/hero.webp)

## 这是什么

- 全屏 3D 校园沙盘：中央生命之心 + 智慧教学中心、AI 创新实验中心、未来运动中心、未来图书馆。
- 鼠标左键旋转、滚轮缩放、右键平移；移动端单指旋转、双指缩放。
- 悬停建筑高亮，点击展开概念图与介绍卡片，再点击进入可旋转的室内场景。
- GSAP 相机过渡、生命树发光、水面/瀑布、空中接驳车、漂浮粒子、全息展板。
- 60+ 名程序化行人沿内外两条安全步道行走（不会穿过建筑），两辆停靠接驳车 + 一条固定空中航道。
- 校园树木改为分枝 + 多簇叶片，中央生命树使用递归分枝与 200+ 独立叶片，室内树冠使用叶片卡片，并带轻微风摆。
- 外围绿篱、花坛、草丛、柱廊垂藤形成多层绿化；校园外围柱廊、光塔、中央光环光柱、岛缘瀑布与 360° 云海，强化整体宏伟感。
- 360° 天空全景背景（Nano Banana 3 生成）+ 原创钢琴/弦乐环境音乐，右上角可静音。
- Nano Banana 3 生成的 6 张概念图用于 Loading、建筑卡片与 3D 全息展板。

## 技术栈

React 19 + TypeScript + Vite 8 + Three.js + React Three Fiber + Drei + GSAP + Zustand + Tailwind CSS 4。

## 本地运行

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 生产构建到 dist/
npm run preview    # 本地预览生产构建
npm test           # Vitest：数据、状态机、资源、GLB 回退
```

Node 需要 >= 22.12。

## 操作

| 操作 | 桌面 | 移动端 |
|---|---|---|
| 旋转 | 左键拖动 | 单指拖动 |
| 缩放 | 滚轮 | 双指捏合 |
| 平移 | 右键拖动 | 双指拖动 |
| 选择建筑 | 点击建筑 / 左侧导航 / `1–5` | 点击建筑 / 底部 chips |
| 进入室内 | 卡片「进入内部」 | 卡片「进入内部」 |
| 返回校园 | 室内左上角 / `Esc` | 室内左上角 |
| 复位 | 右下角复位按钮 / `R` | 右下角复位按钮 |
| 室内视角 | 室内底部圆点 / 室内按 `R` 回第一个视角 | 室内底部圆点 |

## 目录

```
src/
  buildings/      # 5 个程序化建筑 + 通用外壳 + 全息展板
  interiors/      # 5 个室内舞台
  three/          # Canvas 场景、天空、岛屿、植被、连廊、相机、GLB 可选加载
  ui/             # Loading、导航、建筑卡片、控制、室内 HUD
  data/           # 建筑数据与 AssetManifest
  store/          # Zustand 状态机
scripts/
  generate-images.mjs   # 调用 WaveSpeed Nano Banana 3 生成概念图
  blender/              # 6 个 Blender GLB 建模脚本
  upload-r2.py          # 上传 public 素材到 R2（复用 kinkora/.env.kinkora）
public/
  favicon.svg           # 唯一随仓库/部署发布的静态文件
```

## 素材托管（Cloudflare R2）

图片、GLB 模型与环境音乐不进入 git 仓库，也不随 Vercel 部署打包，统一托管在 conut.ai 的 R2 公共桶：

- 基址：`https://storage.conut.ai/public_assets/future_campus/`
- 统一通过 `src/data/assets.ts` 的 `assetUrl()` 引用
- 上传/更新素材：

```bash
~/miniconda3/envs/kin/bin/python scripts/upload-r2.py
```

脚本默认读取 `../kinkora/.env.kinkora` 中的 `R2_*` 配置（也可用同名环境变量覆盖），不会打印任何密钥。重新生成图片 / GLB / 音乐后执行一次脚本即可更新线上素材。

## 概念图重新生成

脚本从环境变量读取 WaveSpeed key，**密钥不会进入仓库或前端产物**：

```bash
WAVESPEED_API_KEY="<your-key>" node scripts/generate-images.mjs
# 只生成某几张：
WAVESPEED_API_KEY="<your-key>" node scripts/generate-images.mjs --only=hero,library
# 覆盖已有图片：
WAVESPEED_API_KEY="<your-key>" node scripts/generate-images.mjs --force
```

模型：`google/nano-banana-3/text-to-image`（2K，PNG 下载后转为 WebP）。
输出：本地 `public/images/hero.webp`、`public/images/buildings/{id}.webp`（已被 gitignore），运行 `scripts/upload-r2.py` 后生效。

## 天空与音乐

- 天空背景：R2 上的 `images/sky-panorama.webp`，由 Nano Banana 3 生成的 360° 等距柱状全景，作为 `scene.background`；加载失败时回退到程序化天空 shader。
- 环境音乐：R2 上的 `audio/campus-theme.mp3`，127 秒原创钢琴/弦乐氛围曲，**不是《天空之城》原曲**，只借鉴梦幻、漂浮的气质。首次点击页面后自动播放，右上角音符按钮可静音；播放偏好保存在 localStorage。
- 重新生成音乐：

```bash
~/miniconda3/envs/kin/bin/python scripts/music/generate-campus-theme.py
ffmpeg -y -i /tmp/future-campus-theme.wav -codec:a libmp3lame -b:a 160k public/audio/campus-theme.mp3
```

## 用 Blender GLB 替换程序化建筑

当前已经替换了两个「英雄资产」：

- 中央生命之心：`public/models/life-core.glb`（Blender 生成的地测线穹顶、56 簇生命树、环廊、水池）。
- 智慧教学中心：`public/models/learning-center.glb`（五层悬挑楼板、玻璃幕墙竖框、露台绿化、屋顶光伏翼）。
- AI 创新实验中心：`public/models/innovation-center.glb`（环形有机曲面、玻璃实验带、全息球、天线与数据柱）。
- 未来运动中心：`public/models/sports-center.glb`（半透明穹顶、架空跑道、看台、球场与灯柱）。
- 未来图书馆：`public/models/library.glb`（有机曲面书塔、玻璃环带、悬浮阅读平台、金色书页翼）。
- 接驳车：`public/models/shuttle.glb`（车身倒角、玻璃座舱、座椅、方向盘、车轮、传感器、灯光）。

重建命令：

```bash
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/build-life-core.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/build-learning-center.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/build-innovation-center.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/build-sports-center.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/build-library.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/build-shuttle.py
```

脚本会按材质合并网格（生命之心约 9 个 draw call，接驳车约 7 个），导出 GLB 到 `public/models/`，再运行 `scripts/upload-r2.py` 上传到 R2。

1. 把 GLB 放到 `public/models/`，例如 `public/models/library.glb`，并上传到 R2。
2. 在 `src/data/campus.ts` 对应的建筑上填写：

```ts
model: assetUrl('/models/library.glb'),
interiorModel: assetUrl('/models/library-interior.glb'),
```

接驳车通过 `src/three/Shuttle.tsx` 里的 `OptionalGLB` 加载；建筑通过 `BuildingShell` 的 `OptionalGLB` 加载。
`OptionalGLB` 会优先加载 GLB；文件缺失或加载失败时自动回退到程序化模型，不会崩溃。
建筑与室内的相机位、点击命中半径也在同一个文件里，可按新模型尺寸调整。

## 性能与降级

- `quality` 由 CPU 核数 / DPR / `prefers-reduced-motion` 决定；低质量档关闭 Bloom、SMAA 与实时阴影，并降低 DPR。
- 植被使用 InstancedMesh，粒子使用 Points，室内仅在进入时挂载。
- 不支持 WebGL2 或场景初始化失败时显示静态主视觉与提示，不白屏。
- `prefers-reduced-motion` 下缩短相机过渡、暂停接驳车与粒子动画。

## 部署

```bash
vercel deploy --name future-campus-jiahao        # Preview
vercel deploy --prod --name future-campus-jiahao # Production（确认后执行）
```

项目名决定默认域名：`future-campus-jiahao.vercel.app`。也可以在 Vercel 后台改项目名或绑定自有域名。

## 设计文档

- 设计：`docs/superpowers/specs/2026-12-13-future-campus-design.md`
- 实施计划：`docs/superpowers/plans/2026-12-13-future-campus.md`
