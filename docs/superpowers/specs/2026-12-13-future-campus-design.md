# FUTURE CAMPUS 2040 — 交互式 3D 未来校园 · 设计文档

- 日期：2026-12-13
- 状态：待确认
- 输入：仓库根目录 `desgin.md`（产品 PRD）

## 1. 意图与为什么

做一个打开就能看到、能逛、能点进去的全屏未来校园 3D 展示站：类似科幻游戏里的校园沙盘，而不是后台系统或营销落地页。核心价值是视觉冲击 + 空间完整 + 交互顺滑，用于作品展示，部署在 Vercel 上可直接访问。

## 2. 目标

1. 单页全屏 3D 校园：自由旋转、滚轮缩放、右键平移，桌面与移动端触控都可用。
2. 五个造型截然不同的建筑 + 中央生态生命之心，统一 Solarpunk / 有机未来主义设计语言。
3. 完整的「总览 → 悬停高亮 → 点击选中 → 信息卡片 → 进入室内 → 返回校园」闭环。
4. 进入室内使用 GSAP 镜头过渡，室内可独立旋转、缩放、观察；不做第一人称 / WASD。
5. 轻量环境动画：生命树呼吸发光、水面/瀑布流动、空中接驳车巡航、漂浮粒子、玻璃高光变化。
6. 用 Nano Banana 3 生成 6 张概念图（1 张校园主视觉 + 5 张建筑外观），用于 Loading、导航缩略图、建筑卡片和场景内全息展板。
7. 构建产物为静态站点，`npm run build` 通过，可部署到 Vercel。
8. 代码保留 AssetManifest 与 GLB 加载分支：后续 Blender 模型可逐栋替换，缺少 GLB 时自动回退到程序化模型，不崩溃。

## 3. 非目标（本期明确不做）

- 建筑爆炸拆解、地下能源系统、能源/水循环模拟、复杂交通调度、昼夜控制面板。
- Live2D 角色、用户系统、数据库、后台管理、多人在线、实时 AI 生成。
- 第一人称行走、WASD、人物动画、物理模拟。
- 首版不使用 Blender 资产；不引入 Tripo / Meshy 流水线。
- 不做多语言切换（界面中英混排按设计稿）。

## 4. 约束

- 技术栈：React 19 + TypeScript + Vite + Three.js + React Three Fiber + Drei + GSAP + Tailwind CSS v4 + Zustand。
- 网络：页面运行时不依赖外部 CDN。字体打包进产物；环境贴图用 Drei `<Environment>` + Lightformer 在本地烘焙，不拉在线 HDR；概念图全部落到 `public/images/`。
- 密钥：Nano Banana 3 通过 kinkora 的 WaveSpeed key 调用，仅在本地生成脚本里从环境变量读取，绝不进入前端包或仓库。
- 部署：Vercel 静态部署；不使用服务端函数。
- 性能预算：桌面现代浏览器 60fps 目标，低端设备自动降 dpr / 关闭重后处理；首屏 Loading 有进度。
- 目录：`/Users/xjliu/projects/aigc/school`，当前为空白仓库（仅 README 与 desgin.md）。

## 5. 方案对比与选择

| 方案 | 内容 | 取舍 |
|---|---|---|
| A. 全程序化 + AI 概念图（**已选**） | Three.js 几何体 + 自定义 shader 实时构建全部建筑与室内；Nano Banana 图用于 UI 与全息展板 | 风格统一、加载轻、交互完整、可一次交付；单栋建筑的微观细节不如手工高模 |
| B. 程序化 + Blender 重点建筑 | 中央穹顶/教学中心用 Blender Python 生成 GLB | 细节上限更高，但本轮周期长，且三种资产来源风格易冲突 |
| C. 2.5D 分层视差 | AI 大图拆层 + 镜头位移 | 最接近概念图，但无法真 360° 环绕与进入室内，违背 PRD 核心交互 |

选 A 的理由：PRD 自己建议「先程序化跑通全部交互，再替换模型」。A 能完整交付 5 栋建筑 + 5 个室内 + 全部交互 + 部署，同时通过 AssetManifest 保留后续替换 GLB 的路。

## 6. 视觉方向

- 关键词：Pearl White Architecture、Transparent Glass、Emerald Vegetation、Cyan + Golden Light、Solarpunk、Organic Futuristic。
- 时间：清晨偏上午的梦幻光线。天空从淡青蓝渐变到地平线暖金，远处有柔光太阳与缓慢流动的体积云感。
- 色彩：主色珍珠白 / 雾青；强调色 cyan `#5eead4`、gold `#f5c97b`；植被翠绿偏青；水体青绿。
- 材质：白色哑光壳体、低粗糙度玻璃（透明 + fresnel 边缘高光）、金色金属细线、发光青色能量环。
- 字体：显示字体 Space Grotesk（大标题、建筑名），正文 Manrope，小标签用等宽字体。英文与数字字体本地打包；中文走系统字体栈（PingFang SC / Microsoft YaHei / Noto Sans SC），不打包完整 CJK 字体，避免几 MB 的字体体积。中文只用于建筑中文名、一句话理念和功能说明。
- UI：全屏 3D 为绝对主角；UI 用细线、玻璃拟态、大留白、大量大写字母与字距，不抢画面。

## 7. 场景与建筑

### 7.1 总平面

- 圆形生态岛，半径约 34；岛体为分层台地（草地 / 浅色石材 / 悬挑边缘），底部渐隐。
- 中央 `Life Core` 位于原点；四栋建筑围绕在半径 18–22 的位置，呈不对称四角分布，避免机械对称。
- 环形道路 + 水环围绕中心；三座空中连廊从中央穹顶环廊连向教学、AI、图书馆。
- 岛缘瀑布落向云海；空中岛屿碎片与漂浮粒子增强超现实感。
- 植被用 InstancedMesh：树 60–90 棵、灌木/花簇 150+，分 3 种程序化树型。
- 空中接驳车沿闭合样条巡航，带发光尾迹。

### 7.2 五个建筑（程序化造型要点）

1. **Life Core 中央生命之心**：大跨度透明穹顶（Icosahedron/Sphere 玻璃壳 + 经纬骨架线），内部悬浮巨树（样条树干 + 多层发光树冠 + 根系光脉），环形空中花园平台，发光水池与瀑布，穹顶底部光环。
2. **Smart Learning Center 智慧教学中心**：5 层错位悬挑的圆角楼板，层间玻璃幕墙，每层露台绿化，顶部光伏翼，斜向空中连廊接入。
3. **AI Innovation Center AI 创新实验中心**：环面/莫比乌斯式有机曲面主体，透明实验室带，外圈全息光环与数据粒子，屋顶雷达/天线组，内部机器人实验台。
4. **Future Sports Center 未来运动中心**：半透明半球穹顶，外部架空环形跑道（倾斜椭圆环），绿色运动平台与看台，夜间发光场地线。
5. **Future Library 未来图书馆**：Lathe/样条放样的有机曲面书塔，层叠悬浮阅读平台，通高玻璃立面，屋顶观景平台，外立面有书页状遮阳翼。

每栋建筑都有：基座接触地面（不做纯漂浮）、入口方向、可点击整体、悬停光环、选中脉冲环、建筑名牌（3D 标牌或 HTML 浮标）。

### 7.3 室内场景

每栋建筑一个独立室内舞台，布置在场景远处（y ≈ -320）避免与外部互相可见：

- Life Core：树根大厅、环形水渠、发光穹顶内景、悬浮石阶。
- Learning：阶梯式中庭、玻璃教室模块、悬浮讨论舱、绿色墙面。
- Innovation：环形实验台、机械臂/机器人、全息地球/数据柱。
- Sports：多功能球场、环形看台、顶部半透光膜结构。
- Library：环形书墙、悬浮阅读舱、中央光柱、观景平台。

室内统一：浅色壳体 + 木色/织物暖色 + 青色发光线条；每个室内有 2–3 个固定观察点（相机预设），支持 OrbitControls 自由观察。

## 8. 交互与状态

状态机（Zustand）：

```
mode: 'loading' | 'campus' | 'transition' | 'interior'
selectedId: BuildingId | null
hoveredId: BuildingId | null
activeInterior: BuildingId | null
quality: 'high' | 'low'
```

- **Campus**：OrbitControls（左键旋转 / 滚轮缩放 / 右键平移，触摸单指旋转、双指缩放平移），限制极角与距离；autoRotate 默认关闭，右下角可切换。
- **Hover**：建筑整体轻微发光 + 基座光环增强 + 鼠标 pointer；显示建筑名浮标。
- **Click**：选中建筑，显示右侧信息卡；相机 GSAP 平滑飞向该建筑观察位；其他建筑略微降低强调。
- **进入室内**：点击卡片 CTA → 相机 GSAP 飞向建筑入口 → 中点用一次短暂的光晕/白闪遮罩完成场景切换 → 切换到室内舞台相机 → 显示室内 HUD。
- **室内**：OrbitControls 围绕室内中心，限制距离；顶部显示建筑名与「返回校园」；底部显示「拖动旋转 · 滚轮缩放」。
- **返回**：反向过渡，恢复校园相机位置与选中状态。
- **复位 / 全屏**：右下角按钮；ESC 退出室内。
- 键盘：`1–5` 快速选中建筑，`Esc` 返回，`R` 复位。

镜头过渡全部用 GSAP，`transition` 期间禁用 OrbitControls，避免抢控制权。

## 9. 动画与特效

- 生命树：树冠 emissive 呼吸 + 光脉沿根部流动（shader 或 emissiveIntensity 动画）。
- 水：自定义 shader 平面，叠层法线波动 + 菲涅尔 + 流动高光；瀑布用滚动 UV 的半透明条带。
- 接驳车：沿 CatmullRomCurve3 循环移动，尾迹用拖尾粒子/光带。
- 粒子：全场景 300–600 个漂浮光点，BufferGeometry + Points，缓慢上升。
- 玻璃：fresnel 边缘 + 缓慢扫过的高光带（可用材质 onBeforeCompile 注入）。
- 后处理：Bloom（mipmapBlur，强度克制）+ Vignette + SMAA；低质量档关闭 Bloom/SMAA。
- 尊重 `prefers-reduced-motion`：关闭自动巡航与大幅镜头漂移。

## 10. 概念图生成

- 模型：`google/nano-banana-3/text-to-image`（WaveSpeed，已在 kinkora 的 `config/relay_pricing.yaml` 与 WaveSpeed 价目表中确认），2K，16:9（主视觉）/ 4:3（建筑卡片）。
- 成本：6 张约 $0.38（按 2K $0.063/张）。用户已明确授权本轮调用 kinkora 的 WaveSpeed API 生成这 6 张图。
- 密钥：仅从 kinkora `.env.nano` / `.env.dev` 的 `WAVESPEED_API_KEY` 在本地脚本运行时读取；不写入仓库、不进入前端产物。
- 统一风格提示词前缀：`FUTURE CAMPUS 2040, solarpunk organic futuristic architecture, pearl white shells, transparent glass, emerald vegetation, cyan and golden accent lighting, soft morning light, ultra detailed architectural visualization, cinematic, no text, no people`。
- 6 张内容：校园 45° 鸟瞰主视觉；Life Core；Learning Center；Innovation Center；Sports Center；Library。
- 输出：`public/images/hero.png`、`public/images/buildings/{id}.png`。
- 生成脚本 `scripts/generate-images.mjs`：从 `WAVESPEED_API_KEY` 读取密钥，调用 WaveSpeed，轮询结果并下载；每张最多重试 1 次；脚本不提交密钥。
- 图片角色：概念图是**氛围与 UI 素材**，不是逐像素对应的「视觉母版」。3D 场景布局以本文档第 7 节为准；Loading 到 3D 用短交叉淡入，不做「图片无缝溶解成同一场景」的严格匹配。生成顺序：先定场景布局与镜头，再按统一风格生成，避免图片反过来绑死空间。
- 图片用途：Loading 背景、左侧导航 hover 预览、右侧卡片头图、3D 场景内全息展板（双面发光平面，低透明度）。

## 11. 工程结构

```
school/
  index.html
  package.json
  vite.config.ts
  tsconfig*.json
  vercel.json
  public/
    images/
      hero.png
      buildings/*.png
  scripts/
    generate-images.mjs
  src/
    main.tsx
    App.tsx
    styles/index.css
    data/campus.ts            # 建筑数据 + AssetManifest（GLB 可选）
    store/useCampusStore.ts
    three/
      Scene.tsx
      CameraRig.tsx
      Sky.tsx
      Island.tsx
      Water.tsx
      Vegetation.tsx
      Bridges.tsx
      Shuttle.tsx
      Particles.tsx
      materials.ts
      shaders.ts
    buildings/
      BuildingShell.tsx       # 悬停/选中/标牌/基座光环通用包装
      LifeCore.tsx
      LearningCenter.tsx
      InnovationCenter.tsx
      SportsCenter.tsx
      Library.tsx
      index.ts
    interiors/
      InteriorStage.tsx
      LifeCoreInterior.tsx
      LearningInterior.tsx
      InnovationInterior.tsx
      SportsInterior.tsx
      LibraryInterior.tsx
    ui/
      Hud.tsx
      LoadingScreen.tsx
      BuildingNav.tsx
      BuildingCard.tsx
      InteriorHud.tsx
      Controls.tsx
      Brand.tsx
```

## 12. 性能与稳健性

- 几何体拆分复用；植被/粒子用 InstancedMesh / Points；玻璃共用一个材质实例（按颜色区分时用少量变体）。
- 室内场景仅在进入时挂载；离开后保留缓存但 `visible=false`。
- 阴影：单方向光 + 2048 shadow map，只让主要建筑投射/接收；远景不投影。
- DPR 上限 1.75；`AdaptiveDpr` 或手动监测帧率降级。
- 所有模型加载点 try/catch，GLB 缺失回退程序化；WebGL 不支持时显示静态主视觉 + 提示。
- 资源全部本地，无外链依赖；`prefers-reduced-motion` 处理。
- 构建体积控制：图片压缩为 WebP？概念图保留 PNG 但可用 `vite-imagetools` 或构建前压到 ~200KB/张。优先简单：生成后按 1600px 宽压缩。

## 13. 验收标准

1. `npm run build` 成功，产物可静态托管。
2. 打开页面先看到 Loading（主视觉 + 进度），完成后校园全景。
3. 拖拽/滚轮/右键（触摸）可自由观察；建筑悬停高亮、点击出卡片、镜头飞向建筑。
4. 点「进入」后镜头过渡到室内，室内可旋转缩放；返回可恢复校园。
5. 五栋建筑造型明显不同，风格统一；中央树发光、水流动、接驳车移动、粒子漂浮。
6. 控制台无错误；刷新/直接访问路径不 404。
7. 移动端 UI 不遮挡主要画面，触控可用。
8. Vercel 部署后可访问（预览 URL 先验收，再考虑生产域名）。

## 14. 交付与部署

- 本地：`npm install && npm run dev`。
- 构建：`npm run build && npm run preview`。
- 部署：先 `vercel` 出 Preview URL，验收后 `vercel --prod`。
- README 补充运行、替换 GLB、重新生成图片的说明。

## 15. 留给构建者的判断（我的默认选择）

- 状态管理用 Zustand（比 Context 更适合高频 hover/相机状态）。
- 玻璃用 MeshPhysicalMaterial + 少量自定义 fresnel，不启用全场景 transmission（性能）。
- 室内与外部通过「远距离舞台 + 中点光晕遮罩」切换，而不是真的穿过外壳。
- 概念图统一 4:3（卡片）与 16:9（主视觉）；生成后人工筛选，不合格重试一次。
- 不引入 UI 组件库；HUD 全部手写 Tailwind + SVG 图标。
- 第一版不接音效；如时间允许再加极轻的环境音，默认静音。

## 16. 已确认与待确认

已确认：

- 用户已选方案 A（全程序化 + AI 概念图），并选 6 张图（1 主视觉 + 5 建筑外观），授权本轮调用 kinkora 的 WaveSpeed API 与 Nano Banana 3。
- 仓库内没有额外的 Figma / 设计稿；UI 以 PRD 第 5 节布局表 + 本文档第 6 节视觉方向为准，具体像素级实现由构建者定稿。
- 概念图用作氛围与 UI 素材，不作为逐像素的视觉母版；Loading 用交叉淡入进入 3D。
- 中文走系统字体栈，不打包完整 CJK 字体。

待确认：

- 部署范围：本轮完成后先生成 Vercel Preview 验收，还是直接生产部署；项目名与是否绑定自有域名。
