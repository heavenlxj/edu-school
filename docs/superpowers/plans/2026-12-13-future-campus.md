# FUTURE CAMPUS 2040 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 交付一个可自由浏览、点击建筑进入室内的全屏未来校园 3D 网站，构建通过并部署到 Vercel Preview。

**Architecture:** 单个 React Three Fiber Canvas 承载程序化校园与远距离室内舞台；Zustand 管理 loading/campus/transition/interior 状态；GSAP 驱动相机与过渡遮罩；Tailwind + 手写 HUD 叠加在 3D 之上。Nano Banana 3 概念图先由本地 Node 脚本生成并压缩到 `public/images/`，再用于 Loading、卡片与全息展板。

**Tech Stack:** React 19.3 + TypeScript + Vite 8 + Three.js 0.187 + @react-three/fiber 9 + @react-three/drei 10 + @react-three/postprocessing 3 + GSAP 3.15 + Zustand 5 + Tailwind CSS 4 + Vitest 5。

**Spec:** `docs/superpowers/specs/2026-12-13-future-campus-design.md`

## Global Constraints

- 用户工作区约定：**不主动 commit / push / 部署 / 删除文件**。本计划不含提交步骤；构建、测试、截图通过即视为任务完成。Vercel 只在最后一步、用户已同意 Preview 的前提下执行；生产部署需再次确认。
- 运行时零外部 CDN：字体、图片、环境贴图全部本地；环境贴图用 drei `<Environment>` + Lightformer 本地烘焙。
- 密钥只存在于本地 shell 环境：`WAVESPEED_API_KEY` 从 kinkora `.env.nano` 读取，不写入仓库、日志或前端产物。
- 版本底线：`react@^19.3.0`、`three@^0.187.0`、`@react-three/fiber@^9.8.0`、`@react-three/drei@^10.7.0`、`@react-three/postprocessing@^3.2.0`、`vite@^8.4.0`、`@vitejs/plugin-react@^6.3.0`、`tailwindcss@^4.3.0`、`gsap@^3.15.0`、`zustand@^5.1.0`。
- 5 栋建筑 id 固定为：`life-core`、`learning-center`、`innovation-center`、`sports-center`、`library`。
- 图片固定路径：`public/images/hero.webp`、`public/images/buildings/{id}.webp`。
- 室内世界坐标 = 室内相对坐标 + `INTERIOR_STAGE = [0, -320, 0]`。
- 性能：DPR 上限 1.75；植被/粒子必须 instanced/points；玻璃不做全场景 transmission；低质量档关闭 Bloom 与 SMAA。
- 无障碍：所有交互按钮有 `aria-label`；`prefers-reduced-motion` 下缩短/关闭大幅动画；WebGL 不可用时显示静态 fallback。
- 移动端：< 768px 时导航变底部横向 chips，信息卡变底部 sheet，触控可旋转缩放。

## Review Focus

- **点击命中**：透明玻璃与细杆会让建筑点击区域过小；每栋建筑必须有一个覆盖整体轮廓的不可见命中体，悬停/点击都不能漏。
- **相机过渡被打断**：用户连续点击、切换建筑或按返回时，旧 GSAP tween 必须 kill，OrbitControls 在过渡期间必须禁用。
- **室内串场**：室内舞台在 campus 模式不可见；进入室内后校园必须 `visible=false`，否则远处几何体、灯光和雾会污染室内画面。
- **图片缺失**：6 张概念图生成失败或 404 时，Loading、卡片、全息展板都要回退到渐变/纯色，不得白屏或抛错。
- **移动端遮挡与溢出**：390×844 下 HUD 不能盖住建筑主体，页面不能横向滚动，Canvas 必须吃满 `100dvh`。

---

### Task 1: 项目骨架、构建链与设计令牌

**Files:**
- Create: `package.json`、`vite.config.ts`、`vitest.config.ts`、`tsconfig.json`、`tsconfig.app.json`、`tsconfig.node.json`、`index.html`、`.gitignore`、`vercel.json`
- Create: `src/main.tsx`、`src/App.tsx`、`src/styles/index.css`、`src/test/setup.ts`

**Interfaces:**
- Produces: `@` 路径别名指向 `src`；`npm run dev/build/test` 三个脚本；Tailwind 主题令牌 `--color-ink/--color-pearl/--color-cyan/--color-gold`、`--font-display/--font-body`。

- [ ] **Step 1: 写 `package.json`（精确依赖与脚本）**

`scripts`: `dev: vite`, `build: tsc -b && vite build`, `preview: vite preview`, `test: vitest run`, `test:watch: vitest`, `gen:images: node scripts/generate-images.mjs`。依赖按 Global Constraints 的版本；devDependencies 加 `typescript`、`@types/react`、`@types/react-dom`、`@types/three`、`@types/node`、`tailwindcss`、`@tailwindcss/vite`、`vitest`、`jsdom`、`@testing-library/react`、`@testing-library/user-event`、`@testing-library/jest-dom`、`sharp`。

- [ ] **Step 2: 写构建与测试配置**

`vite.config.ts` 使用 `react()` + `tailwindcss()`，`resolve.alias` 把 `@` 映射到 `/src`。`vitest.config.ts` 用 `environment: 'jsdom'`、`setupFiles: './src/test/setup.ts'`、`resolve.alias` 同上。`tsconfig.app.json` 开启 `strict`、`jsx: react-jsx`、`paths: { "@/*": ["./src/*"] }`。`vercel.json` 固定 `framework: vite`、`buildCommand: npm run build`、`outputDirectory: dist`。

- [ ] **Step 3: 写最小页面与设计令牌**

`index.html` 设置 `lang="zh-CN"`、viewport `viewport-fit=cover`、theme-color `#071b1c`。`src/styles/index.css` 引入 `@import "tailwindcss";`，在 `@theme` 中定义：`--color-ink: #071b1c`、`--color-pearl: #f4f1e8`、`--color-cyan: #5eead4`、`--color-gold: #f5c97b`、`--font-display: "Space Grotesk Variable", "PingFang SC", sans-serif`、`--font-body: "Manrope Variable", "PingFang SC", sans-serif`；`html, body, #root` 高 `100%`，`body` 背景 ink、文字 pearl、`overflow: hidden`；`.glass-panel`、`.hairline`、`.noise` 三个工具类。`main.tsx` 引入两个 `@fontsource-variable/*` 包和 CSS，挂载 `<App />`。`App.tsx` 暂渲染 `<main className="grid h-[100dvh] place-items-center">FUTURE CAMPUS 2040</main>`。

- [ ] **Step 4: 安装并验证**

Run: `npm install`，然后 `npm run build`
Expected: `dist/` 生成，无 TypeScript 错误。

- [ ] **Step 5: 启动并截图**

Run: `npm run dev -- --port 5173`（后台），用 Playwright MCP 打开 `http://localhost:5173`，截图。
Expected: 深色全屏页面，居中标题，无控制台错误。

---

### Task 2: 校园数据模型与状态机（TDD）

**Files:**
- Create: `src/data/campus.ts`、`src/store/useCampusStore.ts`
- Test: `src/data/campus.test.ts`、`src/store/useCampusStore.test.ts`

**Interfaces:**
- Produces:

```ts
export type BuildingId = 'life-core' | 'learning-center' | 'innovation-center' | 'sports-center' | 'library';
export type Vec3Tuple = [number, number, number];
export type Mode = 'loading' | 'campus' | 'transition' | 'interior';
export type Quality = 'high' | 'low';
export interface CameraPose { position: Vec3Tuple; target: Vec3Tuple }
export interface BuildingDef {
  id: BuildingId; index: string; nameEn: string; nameZh: string;
  tagline: string; description: string; features: string[];
  accent: string; position: Vec3Tuple; rotationY: number; radius: number;
  camera: CameraPose;
  interior: { camera: CameraPose; presets: CameraPose[] };
  image: string; model?: string; interiorModel?: string;
}
export const BUILDINGS: readonly BuildingDef[];
export const DEFAULT_CAMERA: CameraPose;
export const INTERIOR_STAGE: Vec3Tuple;
export function getBuilding(id: BuildingId): BuildingDef;
export function interiorWorldPose(def: BuildingDef, preset?: number): CameraPose;

export function useCampusStore(): CampusState; // zustand hook
export function pickQuality(input: { reducedMotion: boolean; cores: number; dpr: number }): Quality;
```

`CampusState` 字段与动作：`mode`、`selectedId`、`hoveredId`、`activeInterior`、`transitionDirection: 'enter' | 'exit' | null`、`autoRotate`、`quality`、`progress`、`resetNonce`、`interiorPreset`；动作 `finishLoading()`、`setProgress(n)`、`setHovered(id | null)`、`select(id | null)`、`beginEnter(id)`、`completeEnter()`、`beginExit()`、`completeExit()`、`resetView()`、`setAutoRotate(v)`、`setQuality(q)`、`setInteriorPreset(i)`。

- [ ] **Step 1: 写失败测试 `campus.test.ts`**

断言：`BUILDINGS` 恰好 5 个且 id 唯一；每栋 `nameEn/nameZh/tagline/description` 非空、`features.length >= 3`、`image === '/images/buildings/${id}.webp'`；`Math.hypot(position[0], position[2])` 在 14–26 之间；`interiorWorldPose` 返回的 position/target 都精确加上了 `INTERIOR_STAGE`，`preset=1` 使用第二个 preset。

- [ ] **Step 2: 运行并确认失败**

Run: `npm run test -- src/data/campus.test.ts`
Expected: FAIL，`campus.ts` 不存在或导出缺失。

- [ ] **Step 3: 实现 `campus.ts`**

按 Spec §7 写 5 栋建筑的中英文案、`features`、颜色、位置、相机位。固定值：

| id | position | rotationY | radius | accent |
|---|---|---|---|---|
| life-core | [0,0,0] | 0 | 9.5 | `#5eead4` |
| learning-center | [-18,0,-7] | 0.55 | 6.5 | `#f5c97b` |
| innovation-center | [16,0,-12] | -0.42 | 7.2 | `#7dd3fc` |
| sports-center | [14,0,14] | -0.8 | 8 | `#86efac` |
| library | [-15,0,16] | 0.9 | 6.5 | `#fcd34d` |

`DEFAULT_CAMERA = { position: [30, 26, 38], target: [0, 3, 0] }`；`INTERIOR_STAGE = [0, -320, 0]`。每栋 `camera.target` 指向建筑中部，`interior.camera` 相对舞台为 `{ position: [0, 5, 15], target: [0, 2.5, 0] }`，每栋给 3 个 `presets`（正面、侧向、俯视）。`getBuilding` 用 `Map` 查找，找不到抛 `Error`。

- [ ] **Step 4: 运行数据测试**

Run: `npm run test -- src/data/campus.test.ts`
Expected: PASS。

- [ ] **Step 5: 写失败测试 `useCampusStore.test.ts`**

用例：初始 `mode='loading'`；`finishLoading()` 后 `campus`；`select('library')` 设置选中，`select(null)` 清空；`beginEnter('library')` 后 `mode='transition'`、`transitionDirection='enter'`、`activeInterior='library'`；`completeEnter()` 后 `interior`；`beginExit()` 后 `transition` 且 direction `exit`；`completeExit()` 后 `campus`、`activeInterior=null`；非 campus 状态调用 `beginEnter` 不改变状态；`resetView()` 递增 `resetNonce` 并清空选中；`pickQuality({reducedMotion:true,...})` 返回 `low`，`{false, 16, 1}` 返回 `high`，`{false, 4, 2}` 返回 `low`。

- [ ] **Step 6: 运行并确认失败**

Run: `npm run test -- src/store/useCampusStore.test.ts`
Expected: FAIL，模块不存在。

- [ ] **Step 7: 实现 store 与 `pickQuality`**

用 `create<CampusState>()(...)`。每个动作只做表中的状态变更；`select` 仅在 `campus` 生效；`beginEnter` 仅在 `campus` 且建筑存在时生效；`resetView` 同时 `selectedId=null`、`interiorPreset=0`。`pickQuality` 规则：`reducedMotion || cores <= 4 || dpr >= 2` → `low`，否则 `high`。

- [ ] **Step 8: 运行全部测试并构建**

Run: `npm run test && npm run build`
Expected: 全部 PASS，构建成功。

---

### Task 3: 3D 画布、天空、岛屿、灯光、环境与后处理

**Files:**
- Create: `src/three/Scene.tsx`、`src/three/Sky.tsx`、`src/three/Island.tsx`、`src/three/materials.ts`、`src/three/shaders.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces: `<Scene />`（无 props，含 lights/sky/island/environment/postprocessing）；`materials.ts` 导出 `pearlMaterial`、`glassMaterial`、`goldMaterial`、`emeraldMaterial`、`emissiveMaterial(color, intensity)`；`shaders.ts` 导出 `waterVertex`、`waterFragment`、`skyVertex`、`skyFragment` 字符串。

- [ ] **Step 1: 搭 Canvas**

`App.tsx` 渲染 `<Canvas shadows dpr={[1, 1.75]} camera={{ position: DEFAULT_CAMERA.position, fov: 42, near: 0.1, far: 1200 }} gl={{ antialias: true, powerPreference: 'high-performance' }} onCreated={({ gl }) => { gl.toneMapping = ACESFilmicToneMapping; gl.outputColorSpace = SRGBColorSpace; }}>`，内放 `<Suspense fallback={null}><Scene /></Suspense>`。Canvas 外层 `fixed inset-0`。

- [ ] **Step 2: 天空与雾**

`Sky.tsx`：半径 450、`BackSide` 的球体 + 自定义 shader；uniform 颜色 `top #0b3b4a`、`horizon #f7d9a8`、`bottom #d8f3ec`，按世界方向 y 混合；太阳方向 `[0.4, 0.35, -0.5]` 附近加暖光晕；叠一层低频 sin 云带。`Scene` 加 `<fog attach="fog" args={['#cfe9e4', 70, 260]} />`。

- [ ] **Step 3: 岛体与环带**

`Island.tsx`：草地顶盘（CircleGeometry 34，128 段，轻微顶点噪声）、石材悬崖（CylinderGeometry 34→28，高 6，开口）、底部倒锥（28→8，高 12）、外圈珍珠石环（Ring 29–31）、深色环形道路（Ring 27.5–29，y=0.06）、水环（Ring 21.5–24.5，y=0.05，用 water shader）。所有材质用 `materials.ts`，顶盘 `receiveShadow`。

- [ ] **Step 4: 灯光与环境贴图**

半球光 `#cfefff/#24423a` 强度 0.75；方向光 `#fff1d0` 强度 2.2，位置 `[32, 42, 20]`，`castShadow`，`shadow-mapSize` 2048，正交范围 ±42；环境光 0.18。`<Environment resolution={256}>` 内放 4 个 `<Lightformer>`：上方白色、左右青色/金色、前方暖白，给玻璃和金属提供反射。

- [ ] **Step 5: 后处理**

`EffectComposer` 内：`Bloom({ intensity: 0.55, luminanceThreshold: 0.72, mipmapBlur: true })`、`Vignette({ offset: 0.2, darkness: 0.72 })`、`SMAA()`。全部包在 `quality === 'high'` 条件里。

- [ ] **Step 6: 验证**

Run: `npm run build`；重启 dev server，Playwright 截图。
Expected: 能看到渐变天空、圆形岛屿、水环和珍珠白边缘；无 WebGL/console 错误。

---

### Task 4: 建筑通用外壳 + 中央生命之心

**Files:**
- Create: `src/buildings/BuildingShell.tsx`、`src/buildings/LifeCore.tsx`、`src/buildings/index.ts`
- Modify: `src/three/Scene.tsx`

**Interfaces:**
- Produces:

```tsx
export function BuildingShell(props: { def: BuildingDef; children: ReactNode; labelY?: number }): JSX.Element;
export function LifeCore(): JSX.Element; // 内部自己取 def = getBuilding('life-core')
export const BUILDING_COMPONENTS: Record<BuildingId, ComponentType>;
```

- [ ] **Step 1: 实现 `BuildingShell`**

外层 `<group position={def.position} rotation-y={def.rotationY}>`；内部可点击组加 `onClick`（`stopPropagation` + `select(def.id)`）、`onPointerOver/Out`（设置 hover、`document.body.style.cursor`）。加不可见命中圆柱：半径 `def.radius * 1.35`、高 16、中心 y=5，材质 `transparent opacity={0} depthWrite={false}`（不要用 `visible={false}`，避免 raycast 行为不确定）。基座光环用 Torus（半径 `def.radius`），悬停增强、选中脉冲（`useFrame` 改 emissiveIntensity 与缩放）。悬停/选中时用 drei `<Html center distanceFactor={18}>` 显示中英文名，加 `pointer-events-none`。`onPointerOut` 恢复 cursor。

- [ ] **Step 2: 实现 `LifeCore`**

尺寸以穹顶半径 9 为准：珍珠白基座环（Torus 9.2/0.35）、玻璃半球（SphereGeometry 9, 64, 40, 0, 2π, 0, π/2）+ 3 道水平 Torus 骨架 + 12 条经线 Tube（CatmullRom 从底到顶）；中央树：TubeGeometry 沿 CatmullRom 从 `[0,0,0]` 到 `[0,8,0]`（带弯曲），5 个 Icosahedron 树冠（半径 1.4–2.6）以 `emeraldMaterial` + emissive，树心一个青色 pointLight；地面发光水池（Cylinder 半径 4、高 0.3）+ 水环 Torus；一道瀑布用半透明平面 + 滚动 UV；环形空中花园平台（Torus 半径 5.5、tube 0.8，y=5.5）与 6 个悬浮石块（不规则 Icosahedron）。

- [ ] **Step 3: 接入场景**

`BUILDING_COMPONENTS` 映射全部 5 个 id；Task 4 先只实现 `life-core`，其余 4 个用临时 `() => null` 占位（类型完整），`Scene` 遍历 `BUILDINGS` 渲染对应组件。`LifeCore` 不包 `BuildingShell` 内部重复，由 `BUILDING_COMPONENTS` 的 wrapper 负责——统一写成 `export const LifeCore = () => <BuildingShell def={getBuilding('life-core')}><LifeCoreGeometry /></BuildingShell>`。

- [ ] **Step 4: 验证**

Run: `npm run build`；Playwright 截图并 hover 中央穹顶。
Expected: 穹顶、发光树、水池可见；hover 出现光环与名称；点击后 store 选中（用 React DevTools 或临时 console 验证，正式交互在 Task 10）。

---

### Task 5: 智慧教学中心

**Files:**
- Create: `src/buildings/LearningCenter.tsx`
- Modify: `src/buildings/index.ts`

**Interfaces:**
- Consumes: `BuildingShell`、`getBuilding('learning-center')`、`materials.ts`。
- Produces: `LearningCenter` 组件，注册进 `BUILDING_COMPONENTS['learning-center']`。

- [ ] **Step 1: 实现 5 层错位悬挑楼板**

用 `RoundedBox`（12×0.5×8，radius 0.12）在 y=1.2/3.6/6/8.4/10.8，x/z 交替偏移 ±1.1，rotation-y 每层交替 ±0.05。层间玻璃幕墙用 Box 11.4×2.2×7.4，`glassMaterial`；每层外沿放 3 个绿化小块（Box 0.8×0.3×0.5，emerald）。顶部两片光伏翼（Box 6×0.08×2.4，倾斜 ±0.35，深青金属）。西侧一座倾斜空中连廊接口：Tube 沿 CatmullRom 从 `[-5,7,2]` 到 `[-11,9,5]`，半径 0.7，玻璃+金色扶手。

- [ ] **Step 2: 注册并验证**

加入 `BUILDING_COMPONENTS`。Run: `npm run build`；截图。
Expected: 五层悬挑、玻璃带、屋顶翼、连廊接口清晰可辨；与 Life Core 风格统一。

---

### Task 6: AI 创新实验中心

**Files:**
- Create: `src/buildings/InnovationCenter.tsx`
- Modify: `src/buildings/index.ts`

**Interfaces:**
- Consumes: `BuildingShell`、`getBuilding('innovation-center')`。
- Produces: `InnovationCenter` 组件，注册进映射。

- [ ] **Step 1: 实现环形有机主体**

主体：`TorusGeometry(6, 2.3, 28, 80, Math.PI * 1.72)`，rotation-x `-Math.PI/2`，rotation-z 0.12，珍珠白；外圈玻璃带：`TorusGeometry(6, 0.9, 20, 80, Math.PI * 1.72)` 同角度，`glassMaterial`，y+0.9。内侧 8 个实验舱（RoundedBox 1.6×1.2×1.2 沿圆周分布，玻璃）。屋顶 3 组天线（Cylinder 0.05×3 + 小球）与一个旋转金色环（Torus 2.2/0.06，`useFrame` 缓慢转）。中心悬浮全息地球：SphereGeometry 1.8 wireframe 青色 + 外层 2 个旋转 Torus。

- [ ] **Step 2: 注册并验证**

Run: `npm run build`；截图。
Expected: 环形/曲面主体与教学中心的方盒体量形成明显差异；全息球有发光感。

---

### Task 7: 未来运动中心

**Files:**
- Create: `src/buildings/SportsCenter.tsx`
- Modify: `src/buildings/index.ts`

**Interfaces:**
- Consumes: `BuildingShell`、`getBuilding('sports-center')`。
- Produces: `SportsCenter` 组件，注册进映射。

- [ ] **Step 1: 实现半透明穹顶与空中跑道**

穹顶：SphereGeometry(7, 48, 24, 0, 2π, 0, π/2)，scale y 0.62，`glassMaterial` 但 opacity 0.22 + 青色边缘骨架（3 道 Torus + 8 条经线）。场内绿色平台（Cylinder 6.2/6.2/0.4）与白色场地线（4 条 Box 0.06 高）。空中环形跑道：TorusGeometry(9, 0.35, 12, 96)，scale y 0.12，倾斜 0.16，gold 材质；跑道下方 8 根细支柱。看台：3 圈递增 Cylinder 环（半径 6.5/7.2/7.9，高 0.5/0.8/1.1）。

- [ ] **Step 2: 注册并验证**

Run: `npm run build`；截图。
Expected: 半透球、倾斜空中跑道、绿色场地三者可辨；透明不遮死内部。

---

### Task 8: 未来图书馆

**Files:**
- Create: `src/buildings/Library.tsx`
- Modify: `src/buildings/index.ts`

**Interfaces:**
- Consumes: `BuildingShell`、`getBuilding('library')`。
- Produces: `Library` 组件，注册进映射。

- [ ] **Step 1: 实现有机曲面书塔**

主体：`LatheGeometry` 用 10 个 profile 点（y 从 0 到 13，半径在 3.2–5.2 间起伏），64 段，珍珠白；沿高度切 5 条玻璃观景带（Torus 半径随 profile，tube 0.35，glass）。4 个悬浮阅读平台（RoundedBox 4×0.25×3，半径 0.2）在 y=4/6.5/9/11.5，交错旋转并轻微悬挑。屋顶观景台（Cylinder 4.6/4.6/0.3）+ 一圈金色栏杆（Torus 4.6/0.05）。外立面 8 片书页状遮阳翼（ExtrudeGeometry 或薄 Box，2.8×0.08×1.2，沿圆周旋转，gold 边框）。

- [ ] **Step 2: 注册并验证**

Run: `npm run build`；截图。
Expected: 曲面书塔与层叠平台明显区别于其余建筑；整体珍珠白 + 金色。

---

### Task 9: 景观、连廊、接驳车、粒子与全息展板

**Files:**
- Create: `src/three/Vegetation.tsx`、`src/three/Bridges.tsx`、`src/three/Shuttle.tsx`、`src/three/Particles.tsx`、`src/buildings/Hologram.tsx`
- Modify: `src/three/Scene.tsx`、`src/buildings/BuildingShell.tsx`

**Interfaces:**
- Produces: `<Vegetation />`、`<Bridges />`、`<Shuttle />`、`<Particles />`、`<Hologram def={def} />`（自带图片加载失败回退，失败返回 `null`）。

- [ ] **Step 1: 植被 InstancedMesh**

用确定性伪随机（`mulberry32(2040)`）。树型：trunk Cylinder + 2 个 Icosahedron 树冠；分别用两个 InstancedMesh（trunk 80、canopy 160），位置随机落在环带（半径 12–27，排除每栋建筑半径 +2 的圆），y=0。灌木/花簇：Icosahedron 0.35–0.7，InstancedMesh 180 个，颜色用 instanceColor 在翠绿/青/金之间取。总实例数 > 250。

- [ ] **Step 2: 三座空中连廊**

`Bridges`：3 条曲线分别从中央穹顶环（半径 8）连到 learning/innovation/library 的建筑侧。每条用 CatmullRomCurve3 + TubeGeometry（半径 0.55，分段 48）+ 内部发光条（Tube 半径 0.08，cyan emissive）+ 两侧金色细扶手（Tube 0.03）。桥面在 y≈6–9 之间，避免穿过建筑主体。

- [ ] **Step 3: 接驳车与粒子**

`Shuttle`：闭合 CatmullRom 曲线（半径 23 的圆但带高度起伏 1–3），一个胶囊车身（CapsuleGeometry 0.35/0.9）+ 青色发光窗 + 2 个 pointLight（只留 1 个真实光，另一个用 emissive 假装）。`useFrame` 按 `clock.elapsedTime * 0.03` 取曲线点，车身朝向前进方向。`Particles`：500 个点，在半径 30、高 0–18 的圆柱内随机，`PointsMaterial size 0.09`、`transparent`、`depthWrite false`，`useFrame` 让 y 缓慢上升并循环回底。

- [ ] **Step 4: 全息展板**

`Hologram`：手动 `new TextureLoader().load(def.image, onLoad, undefined, () => setFailed(true))`；`failed` 时返回 `null`。成功时渲染 `PlaneGeometry 6×3.375`（16:9）在建筑上方 y=11，双面、`MeshBasicMaterial map`、`transparent opacity 0.55`、`blending AdditiveBlending`、`depthWrite false`；加一层青色框线（EdgesGeometry）与缓慢上下浮动（`useFrame`）。`BuildingShell` 内渲染 `<Hologram def={def} />`。

- [ ] **Step 5: 验证**

Run: `npm run build`；Playwright 截图。
Expected: 岛上有成片植被、三座连廊、移动接驳车、漂浮光点；选中建筑时上方出现概念图全息板（图片未生成时应不报错、不显示）。

---

### Task 10: 相机控制、建筑选择与内外切换

**Files:**
- Create: `src/three/CameraRig.tsx`、`src/ui/TransitionVeil.tsx`、`src/hooks/useKeyboard.ts`
- Modify: `src/three/Scene.tsx`、`src/App.tsx`

**Interfaces:**
- Consumes: store、`getBuilding`、`interiorWorldPose`、`DEFAULT_CAMERA`。
- Produces: `<CameraRig />`、`<TransitionVeil />`、`useKeyboard()`；相机 tween 时长常量 `CAMPUS_FLY = 1.1`、`ENTER_FLY = 0.8`、`EXIT_FLY = 0.45`。

- [ ] **Step 1: 实现相机 tween**

`CameraRig` 内 `<OrbitControls ref>`，`makeDefault`，开启 `enableDamping`，`minDistance=12`、`maxDistance=90`、`maxPolarAngle=Math.PI/2-0.04`。工具函数 `tweenPose(camera, controls, pose, duration, onComplete)`：kill 当前 tween（存在 ref），`gsap.to(camera.position, {...})` + `gsap.to(controls.target, {...})`，`ease: 'power3.inOut'`，`onUpdate: controls.update`，`onComplete`。

- [ ] **Step 2: 绑定状态**

- `mode==='campus'` 且 `selectedId` 变化：有选中 → tween 到 `def.camera`；`null` → `DEFAULT_CAMERA`。
- `resetNonce` 变化：tween 到 `DEFAULT_CAMERA`。
- `mode==='transition' && transitionDirection==='enter'`：禁用 controls，tween 到 `def.camera`，完成后 `completeEnter()`。
- `mode==='interior'`：立即把 camera.position/target 设为 `interiorWorldPose(def, interiorPreset)`，controls 重置距离限制 `4–30`，`controls.enabled=true`。
- `mode==='transition' && direction==='exit'`：禁用 controls，0.35s 后 `completeExit()`。
- `mode==='campus'` 且刚从室内返回：立即设 `DEFAULT_CAMERA` 并启用 controls。
- 清理函数 kill 所有 tween，避免连续点击叠加。

- [ ] **Step 3: 过渡遮罩**

`TransitionVeil`：全屏 div `fixed inset-0 z-30 pointer-events-none`，背景 `radial-gradient(circle at 50% 55%, #f8fffb 0%, #bff7ec 35%, rgba(7,27,28,0) 75%)`。用 GSAP 监听 `mode`：`transition` 时 opacity→1（0.3s）；`interior`/`campus` 时 opacity→0（0.65s）。`prefers-reduced-motion` 时 0.12s。

- [ ] **Step 4: 空点击与键盘**

Canvas `onPointerMissed={() => select(null)}`。`useKeyboard`：`1–5` `select(BUILDINGS[i].id)`；`Escape` 若 `interior` 则 `beginExit()`，否则 `select(null)`；`r` `resetView()`。输入框聚焦时忽略。

- [ ] **Step 5: 验证**

Run: `npm run build`。Playwright：点击中央穹顶 → 出现选中环与卡片（卡片在 Task 15，先验证 store）；按 `2` → 相机飞向教学中心；点击进入（暂用控制台调用 `beginEnter`）→ 白光后进入室内占位；返回校园。
Expected: 每次过渡无重叠、无控制权争抢；连续快速点击不抖动。

---

### Task 11: 室内舞台 + 生命之心 / 教学中心室内

**Files:**
- Create: `src/interiors/InteriorStage.tsx`、`src/interiors/LifeCoreInterior.tsx`、`src/interiors/LearningInterior.tsx`
- Modify: `src/three/Scene.tsx`（或 `App.tsx` 的 Canvas 内）

**Interfaces:**
- Consumes: `INTERIOR_STAGE`、`interiorWorldPose`、store 的 `activeInterior`。
- Produces: `<InteriorStage />` 仅在 `activeInterior !== null` 时挂载；室内组件注册表 `INTERIOR_COMPONENTS: Record<BuildingId, ComponentType>`。

- [ ] **Step 1: 实现 `InteriorStage`**

`<group position={INTERIOR_STAGE}>`，渲染 `activeInterior` 对应组件；加局部灯光：ambient 0.6、2 个 pointLight（暖白 + 青色）在房间两侧、1 个 directional（无阴影或低分辨率阴影）。加 `<mesh rotation-x={-π/2}>` 大圆地板（半径 16）作为兜底。campus 模式时整个 group 不渲染。

- [ ] **Step 2: 生命之心室内**

半径 9 的圆形大厅：地板浅色石材 + 环形水渠（Torus 5/0.35）+ 中央树根（8 条 Tube 从中心向四周）+ 一棵 5 米高的发光小树（复用树冠几何简化版）+ 6 级悬浮石阶；穹顶内表面用玻璃半球（半径 10，BackSide，低透明度）+ 4 道发光肋；3 个悬浮座椅（RoundedBox）。

- [ ] **Step 3: 教学中心室内**

阶梯式中庭：4 层弧形平台（Torus 段或旋转 Box），每层放 2 个玻璃教室舱（RoundedBox 3×2×2.4，玻璃 + 发光边框）；中央悬浮讨论球（Sphere 1.2，wireframe 金色）；绿色墙（Box 8×4×0.4，emerald + 点状发光）；天花板 6 条线性灯带（Box 6×0.04×0.08 emissive）。

- [ ] **Step 4: 注册与验证**

`INTERIOR_COMPONENTS` 先注册这两个，其余为 `null` 占位。Run: `npm run build`；用控制台 `useCampusStore.getState().beginEnter('life-core')` 后 `completeEnter()`，截图。
Expected: 室内可见、可旋转、无外部校园几何穿帮；灯光不过曝。

---

### Task 12: 创新 / 运动 / 图书馆室内

**Files:**
- Create: `src/interiors/InnovationInterior.tsx`、`src/interiors/SportsInterior.tsx`、`src/interiors/LibraryInterior.tsx`
- Modify: `src/interiors/InteriorStage.tsx`

**Interfaces:**
- Produces: 三个室内组件注册进 `INTERIOR_COMPONENTS`。

- [ ] **Step 1: AI 创新中心室内**

环形实验台（Torus 6/0.5 压扁）围绕中央全息地球（Sphere 1.6 wireframe cyan + 2 个旋转环）；4 台机械臂（3 段 Cylinder + 球形关节，关节处 emissive）；6 根数据柱（Cylinder 0.25×4，青色发光条）；地面深色反射材质（metalness 0.6，roughness 0.3）；墙面 3 块全息屏（Plane 2.4×1.35，emissive 青色网格 shader 或纯色）。

- [ ] **Step 2: 运动中心室内**

多功能球场：18×10 平面 + 白色边线（Box 0.06）+ 中圈（Torus 1.6/0.04）；两侧阶梯看台（4 级 Box 环）；顶部半透明膜穹顶（Sphere 10，BackSide，opacity 0.15）+ 4 条发光线；记分牌（Box 3×1.4×0.15，emissive 青色）；篮球架 2 组（Cylinder + Torus 0.45）。

- [ ] **Step 3: 图书馆室内**

环形书墙：3 层圆弧书架（CylinderGeometry 开口 300°，半径 8–10），每层用 InstancedMesh 排 120 本“书”（Box 0.12×0.5×0.3，随机高度/颜色）；中央光柱（Cylinder 0.5×9，additive 发光）+ 3 个悬浮阅读舱（Sphere 1.1，开口或半透明）+ 木质长桌 2 张（RoundedBox 3×0.12×1.2 + 4 条腿）；顶部环形灯（Torus 6/0.08 emissive）。

- [ ] **Step 4: 验证**

注册全部；Run: `npm run build`；依次进入三个室内截图。
Expected: 三个空间气质明显不同；书架、球场、实验台可辨；相机不穿墙。

---

### Task 13: Nano Banana 3 概念图生成与接入

**Files:**
- Create: `scripts/generate-images.mjs`、`src/data/assets.test.ts`
- Create (generated): `public/images/hero.webp`、`public/images/buildings/{id}.webp`
- Modify: `src/ui/LoadingScreen.tsx`（Task 14 使用）、`src/buildings/Hologram.tsx`、`src/data/campus.ts` 无需改路径

**Interfaces:**
- Produces: 6 个 WebP 资源；`node scripts/generate-images.mjs` 可从环境变量读取密钥并生成/覆盖图片；`assets.test.ts` 校验文件存在与尺寸 > 20KB。

- [ ] **Step 1: 写生成脚本**

脚本内容：
- `const KEY = process.env.WAVESPEED_API_KEY; if (!KEY) throw ...`。
- `API = 'https://api.wavespeed.ai/api/v3'`，提交 `POST ${API}/google/nano-banana-3/text-to-image`，header `Authorization: Bearer ${KEY}`、`Content-Type: application/json`，body `{ prompt, aspect_ratio, resolution: '2k', output_format: 'png', enable_sync_mode: false }`。
- 提交响应取 `data.id`；轮询 `GET ${API}/predictions/${id}/result`，每 3s，最多 100 次；`data.status === 'completed'` 时取 `data.outputs[0]`；`failed/error` 抛错。
- 下载 PNG 到 `public/images/_raw/{name}.png`，用 `sharp` 缩放到宽 1600（hero 1920），输出 WebP quality 88 到目标路径，删除 raw。
- 每张最多重试 1 次；单张失败不终止其余，最后汇总并 `process.exitCode = 1`。
- 6 个 prompt 共用前缀（Spec §10），分别追加：`aerial 45-degree axonometric view of the whole campus, central giant glass dome with luminous tree, four distinct futuristic buildings, sky bridges, ring road, water, floating islands`；`the central life core: giant transparent geodesic dome, floating luminous tree, ring sky garden, glowing pool and waterfall`；`smart learning center: five cantilevered stacked floors, glass curtain walls, terraces with greenery, sky bridge`；`AI innovation center: organic torus-shaped building, transparent labs, holographic rings, antennas, robots inside`；`future sports center: translucent hemisphere dome, elevated tilted running track, green sports platform`；`future library: organic curved tower, layered floating reading platforms, glass facade, golden page-like sunshades`。全部以 `no text, no people, no watermark` 结尾。

- [ ] **Step 2: 生成图片**

Run（不打印密钥）：
```bash
WAVESPEED_API_KEY="$(grep -m1 '^WAVESPEED_API_KEY=' /Users/xjliu/projects/aigc/kinkora/.env.nano | cut -d= -f2-)" node scripts/generate-images.mjs
```
Expected: 6 个 WebP 落盘；终端打印每张耗时与路径；失败的会列出。

- [ ] **Step 3: 人工筛选**

用 Read 工具逐张查看；明显跑题/畸形/带文字的重新生成（删除该文件后重跑脚本，或脚本支持 `--only=id`）。最多重试 1 轮，避免成本失控。

- [ ] **Step 4: 写资源测试**

`assets.test.ts` 用 `node:fs` 校验 6 个路径存在且 `statSync().size > 20_000`；hero 宽高比在 1.6–1.85 之间（用 `sharp().metadata()` 或只校验存在）。测试放在 `src/data` 下，Vitest node 环境可用（配置 `environmentMatchGlobs` 或该文件顶部 `// @vitest-environment node`）。

- [ ] **Step 5: 接入**

`LoadingScreen` 背景用 `/images/hero.webp`（CSS `background-image`，失败回退渐变）；`BuildingCard` 用 `def.image`；`Hologram` 已使用 `def.image`。所有 `<img>` 加 `onError` 隐藏自身。

- [ ] **Step 6: 验证**

Run: `npm run test -- src/data/assets.test.ts && npm run build`
Expected: PASS；6 张图都被打包进 `dist/images/`。

---

### Task 14: Loading、品牌与左侧导航

**Files:**
- Create: `src/ui/LoadingScreen.tsx`、`src/ui/Brand.tsx`、`src/ui/BuildingNav.tsx`、`src/ui/Hud.tsx`
- Modify: `src/App.tsx`、`src/styles/index.css`

**Interfaces:**
- Produces: `<Hud />` 组合 Brand / BuildingNav / BuildingCard / Controls / InteriorHud / 底部提示；`<LoadingScreen />` 监听 `mode` 与 `progress`，完成后调用 `finishLoading()`。

- [ ] **Step 1: LoadingScreen**

全屏 `fixed inset-0 z-40`，背景 `hero.webp` + ink 渐变遮罩；中央大标题 `FUTURE CAMPUS`（clamp 3rem–7rem，字距 -0.04em）与 `2040`（金色），副标题 `未来校园 · 超现实科幻生态城`；底部进度条（宽度绑定 `progress`）与 `INITIALIZING ENVIRONMENT` 等宽小字。`useProgress` 取 drei 进度，与 1.4s 最短展示时间取较大值；当 `progress>=100` 且时间到，`finishLoading()`；随后组件用 GSAP 淡出（opacity 0, 0.8s）并卸载。

- [ ] **Step 2: Brand**

左上角：SVG 轨道环图标 + `FUTURE CAMPUS` 两行（`2040` 金色小字）；下方极细横线与 `AN IMMERSIVE 3D CAMPUS EXPERIENCE`（10px，tracking 0.3em，隐藏于 < md）。

- [ ] **Step 3: BuildingNav**

桌面：左侧垂直排列 5 项，每项 `01 — LIFE CORE / 生命之心`，默认 60% 透明度，hover/选中 100% 并出现 1px 青色左线；hover 触发 store `setHovered`（3D 高亮）。移动端：底部横向滚动 chips（`02 教学中心`），`snap-x`，不遮挡 Canvas 交互。选中项显示金色小圆点。

- [ ] **Step 4: Hud 组合与布局**

`Hud` 放在 Canvas 之后、Loading 之前：`relative z-20 pointer-events-none h-[100dvh]`，子元素按需 `pointer-events-auto`。顶部左侧 Brand，右上角一句 `FUTURE CAMPUS 2040 / SOLARPUNK ECO CITY` 与全屏按钮占位（Task 15 接）。左侧 Nav，右侧 Card 占位，底部左提示 `DRAG TO ORBIT · SCROLL TO ZOOM · RIGHT-DRAG TO PAN`，底部右 Controls 占位。`mode==='interior'` 时只保留 Brand 缩小版与 InteriorHud。

- [ ] **Step 5: 验证**

Run: `npm run build`；Playwright 截图桌面与 390×844。
Expected: Loading 有主视觉与进度；导航不遮挡中央建筑；移动端 chips 可横向滑动。

---

### Task 15: 建筑卡片、控制按钮、室内 HUD 与响应式

**Files:**
- Create: `src/ui/BuildingCard.tsx`、`src/ui/Controls.tsx`、`src/ui/InteriorHud.tsx`、`src/hooks/useFullscreen.ts`
- Modify: `src/ui/Hud.tsx`、`src/App.tsx`

**Interfaces:**
- Consumes: `selectedId`、`getBuilding`、`beginEnter`、`beginExit`、`resetView`、`autoRotate`、`setAutoRotate`、`interiorPreset`、`setInteriorPreset`。
- Produces: 完整 HUD；`BuildingCard` 的 CTA 触发 `beginEnter(def.id)`；`InteriorHud` 的返回触发 `beginExit()`。

- [ ] **Step 1: BuildingCard**

右侧 `fixed right-5 top-1/2 -translate-y-1/2 w-[360px]`（桌面）玻璃面板：头图 16:9（`def.image`，fail 时渐变 + 大号 `def.index`），序号 + 英文名 + 中文名，accent 色一句话 tagline，描述 2–3 行，3 个 feature chips，主按钮 `进入内部 / ENTER`（金色背景 ink 字），右上角关闭（`select(null)`）。用 CSS transition 从 `translate-x-8 opacity-0` 进入。移动端 `bottom-0 left-0 right-0 w-full rounded-t-2xl max-h-[46dvh] overflow-y-auto`。

- [ ] **Step 2: Controls**

右下角竖排三个圆形玻璃按钮：复位（`resetView`）、自动旋转（toggle，激活时青色）、全屏（`requestFullscreen/exitFullscreen`，监听 `fullscreenchange`）。全部 `aria-label`。移动端缩小到 36px。

- [ ] **Step 3: InteriorHud**

左上角返回按钮 `← 返回校园 / BACK TO CAMPUS`（`beginExit`），顶部中央建筑中英文名与小序号，底部中央 3 个 preset 圆点（`setInteriorPreset(i)`，当前金色），底部左提示 `DRAG TO LOOK · SCROLL TO ZOOM`。campus 模式不渲染。过渡中禁用按钮。

- [ ] **Step 4: 移动端与安全区**

所有 fixed HUD 用 `env(safe-area-inset-*)` 内边距；Canvas 容器 `h-[100dvh]`；body 禁止横向滚动。触摸设备隐藏右键提示，显示 `单指旋转 · 双指缩放`。用 `matchMedia('(pointer: coarse)')` 切换文案。

- [ ] **Step 5: 验证**

Run: `npm run build`；Playwright：
1. 点击左侧 `AI 创新中心` → 右侧卡片出现；截图。
2. 点击 `进入内部` → 等待 1.5s → 室内 HUD 出现；截图。
3. 点击返回 → 校园 HUD 恢复；截图。
4. 390×844 视口：卡片在底部、导航 chips 可点、`document.documentElement.scrollWidth <= window.innerWidth`。
Expected: 全部通过，无 console error。

---

### Task 16: 性能降级、WebGL 回退与减少动效

**Files:**
- Create: `src/ui/WebGLBoundary.tsx`、`src/hooks/useQualityBootstrap.ts`
- Modify: `src/App.tsx`、`src/three/CameraRig.tsx`、`src/three/Scene.tsx`

**Interfaces:**
- Consumes: `pickQuality`、store `quality`。
- Produces: `<WebGLBoundary>`（class ErrorBoundary + fallback 主视觉/提示）；`useQualityBootstrap()` 在挂载时按 `prefers-reduced-motion`、`navigator.hardwareConcurrency`、`devicePixelRatio` 设置 quality。

- [ ] **Step 1: 质量初始化**

`useQualityBootstrap` 在 `useEffect` 中调用 `setQuality(pickQuality({...}))`；`prefers-reduced-motion` 时同时 `setAutoRotate(false)`。`Scene` 的 `EffectComposer` 仅在 `quality==='high'` 渲染；`Canvas dpr` 在 low 时 `[1, 1.25]`。

- [ ] **Step 2: 减少动效**

CameraRig 读取 `useReducedMotion()`（`matchMedia`），把 tween 时长降到 0.15；Shuttle 与粒子在 reduced motion 下暂停（`useFrame` 直接 return）。

- [ ] **Step 3: WebGL ErrorBoundary**

class 组件包住 `<Canvas>`；`componentDidCatch` 设置 `failed`；fallback 渲染 `hero.webp` 背景 + 标题 + `此体验需要支持 WebGL2 的现代浏览器`，不白屏。`Canvas` 外层加 `onCreated` 标记成功。

- [ ] **Step 4: 性能监控**

`Scene` 内加 drei `<PerformanceMonitor onDecline={() => setQuality('low')} />`（阈值默认）。室内模式下 campus 根组 `visible={mode !== 'interior'}`（过渡时仍可见）。

- [ ] **Step 5: 验证**

Run: `npm run test && npm run build`。Playwright 模拟 reduced motion（`page.emulateMedia({ reducedMotion: 'reduce' })`）打开页面，确认 Loading 后无长时间相机飞行、无报错。
Expected: 测试通过；低动效模式可用。

---

### Task 16b: 可选 GLB 加载与程序化回退

**Files:**
- Create: `src/three/OptionalGLB.tsx`
- Test: `src/three/OptionalGLB.test.tsx`
- Modify: `src/buildings/index.ts`、`src/interiors/InteriorStage.tsx`

**Interfaces:**
- Produces: `<OptionalGLB url?: string>{children}</OptionalGLB>`：`url` 为空或加载失败时渲染 `children`（程序化模型）；加载成功时渲染 GLB 场景，并给所有 Mesh 开启 `castShadow/receiveShadow`。

- [ ] **Step 1: 写失败测试**

用例：`url` 未传时同步渲染 `children`（`getByText('procedural')`）；`url` 传一个不存在的路径时，等待后仍渲染 children 且不抛错（mock `GLTFLoader.load` 调 `onError`）。

- [ ] **Step 2: 实现 `OptionalGLB`**

用 `useEffect` + `new GLTFLoader().load(url, onLoad, undefined, onError)`，组件卸载时 `cancelled=true` 防止 setState；`onLoad` 里 traverse 设置阴影；成功用 `<primitive object={scene} />`。不要用 `useGLTF`（它失败会抛到 ErrorBoundary，破坏回退）。

- [ ] **Step 3: 接入**

所有建筑 wrapper：`<BuildingShell def={def}><OptionalGLB url={def.model}><ProceduralGeometry /></OptionalGLB></BuildingShell>`；室内同样包一层 `def.interiorModel`。默认 `model`/`interiorModel` 为 `undefined`，行为与现在完全一致。

- [ ] **Step 4: 验证**

Run: `npm run test -- src/three/OptionalGLB.test.tsx && npm run build`
Expected: PASS；场景外观无变化（没有 GLB 时全部走程序化）。

---

### Task 17: 全链路验收、README 与 Vercel Preview

**Files:**
- Create: `README.md`（覆盖现有）
- Modify: 按验收结果小修 UI/材质

**Interfaces:**
- Produces: 可运行的构建产物 + Preview URL。

- [ ] **Step 1: 桌面全链路**

Run: `npm run build && npm run preview -- --port 4173`（后台）。Playwright：
1. 打开 `http://localhost:4173`，等待 Loading 消失，截图 `campus-overview`。
2. hover 建筑 → 点击 → 卡片出现，截图 `building-selected`。
3. 点进入 → 等 2s → 截图 `interior`；检查中央标题、返回按钮。
4. 点返回 → 等 2s → 截图 `campus-return`。
5. 逐一进入 5 个室内，确认都有内容、无穿模、返回正常。
6. 收集 console：`page.on('console')` / Playwright MCP console messages；必须 0 error。
Expected: 全部通过。

- [ ] **Step 2: 移动端**

390×844 与 844×390 各截图；验证触控旋转（`browser_drag`）、底部卡片、无横向滚动、安全区。若 HUD 遮挡主体，调低卡片高度或缩小标题。

- [ ] **Step 3: 性能烟测**

桌面 Chrome DevTools 性能或用 Playwright 采样 3s FPS（`requestAnimationFrame` 计数）；目标 > 45fps（本机），无长任务 > 200ms。若低，降 Bloom 强度 / 阴影分辨率 / 粒子数。

- [ ] **Step 4: README**

写：项目简介、技术栈、`npm install / dev / build / preview`、操作说明（拖拽/滚轮/右键/1–5/Esc/R）、目录结构、图片重新生成命令（不写密钥值）、如何用 Blender GLB 替换（把文件放 `public/models/`，在 `campus.ts` 填 `model`/`interiorModel`，`OptionalGLB` 会优先加载，失败自动回退程序化）、Vercel 部署命令与项目名 `future-campus-jiahao`。

- [ ] **Step 5: 部署 Preview**

Run（用户已同意 Preview）：
```bash
vercel deploy --name future-campus-jiahao --yes
```
Expected: 输出 Preview URL。用 Playwright 打开该 URL 截图，确认与本地一致、无 404、无 console error。把 URL 和验收截图发给用户；生产部署等用户确认后再执行 `vercel deploy --prod`。

---

## Self-Review

**Spec coverage:** 目标 1 相机（Task 3/10/16）、2 五建筑（Task 4–8）、3 交互闭环（Task 10/15）、4 室内（Task 11–12）、5 动画（Task 3/9/16）、6 六图（Task 13）、7 构建部署（Task 1/17）、8 AssetManifest/GLB 回退（Task 2 类型 + Task 16b 加载器）。非目标未引入。§7 建筑造型逐栋覆盖。§9 动画覆盖树/水/车/粒子/玻璃（玻璃 fresnel 在 Task 3 材质，扫光可在 Task 16 抛光时补）。§12 性能覆盖。§13 验收在 Task 17。

**Type consistency:** `BuildingDef`、`CameraPose`、`interiorWorldPose`、store 动作名在 Task 2 定义，Task 4/10/11/15 使用一致；`transitionDirection` 用 `'enter' | 'exit' | null`；`quality` 用 `'high' | 'low'`；`increment resetNonce` 命名 `resetView`。

**Review Focus mapping:** 点击命中 → Task 4 命中圆柱 + Task 17 全链路；相机过渡 → Task 10 tween kill/禁用 controls + Task 17 连续操作；室内串场 → Task 11 stage 条件挂载 + Task 16 campus visible；图片缺失 → Task 9 Hologram fail 返回 null + Task 13 assets 测试 + Task 15 img onError；移动端 → Task 15/17 视口与 overflow 检查。

**Known gap:** 无。GLB 替换接口在 Task 16b 实现并有回退测试。
