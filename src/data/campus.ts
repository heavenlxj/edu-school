import { assetUrl } from './assets'

export type BuildingId =
  | 'life-core'
  | 'learning-center'
  | 'innovation-center'
  | 'sports-center'
  | 'library'

export type Vec3Tuple = [number, number, number]

export interface CameraPose {
  position: Vec3Tuple
  target: Vec3Tuple
}

export interface BuildingDef {
  id: BuildingId
  index: string
  nameEn: string
  nameZh: string
  tagline: string
  description: string
  features: string[]
  accent: string
  position: Vec3Tuple
  rotationY: number
  radius: number
  camera: CameraPose
  interior: {
    camera: CameraPose
    presets: CameraPose[]
  }
  image: string
  model?: string
  interiorModel?: string
}

export const DEFAULT_CAMERA: CameraPose = {
  position: [52, 46, 62],
  target: [0, 3, 0],
}

export const INTERIOR_STAGE: Vec3Tuple = [0, -320, 0]

const interiorCamera: CameraPose = {
  position: [0, 6, 11],
  target: [0, 4, 0],
}

const interiorPresets: CameraPose[] = [
  interiorCamera,
  { position: [11, 5, 4], target: [0, 4, 0] },
  { position: [0, 14, 8], target: [0, 1.5, 0] },
]

export const BUILDINGS: readonly BuildingDef[] = [
  {
    id: 'life-core',
    index: '01',
    nameEn: 'CENTRAL LIFE CORE',
    nameZh: '中央生命之心',
    tagline: '一座会呼吸的生态引擎，校园的心脏。',
    description:
      '巨型透明穹顶下悬浮着一棵发光生命树，环形空中花园、发光水池与瀑布围绕其生长。这里既是校园的能源核心，也是所有人相遇的地方。',
    features: ['发光生命树', '透明生态穹顶', '环形空中花园'],
    accent: '#5eead4',
    position: [0, 0, 0],
    rotationY: 0,
    radius: 12.8,
    camera: { position: [23, 17, 23], target: [0, 5, 0] },
    interior: { camera: interiorCamera, presets: interiorPresets },
    image: assetUrl('/images/buildings/life-core.webp'),
    model: assetUrl('/models/life-core.glb'),
  },
  {
    id: 'learning-center',
    index: '02',
    nameEn: 'SMART LEARNING CENTER',
    nameZh: '智慧教学中心',
    tagline: '层叠悬挑的教室，把学习搬到云层之间。',
    description:
      '五层错位悬挑的教学楼板让每个教室都拥有独立露台与天空视野。玻璃幕墙后是可重构的未来教室，空中连廊把课堂延伸到整座校园。',
    features: ['模块化悬挑教室', '通高玻璃幕墙', '空中连廊'],
    accent: '#f5c97b',
    position: [-21, 0, -9],
    rotationY: 0.55,
    radius: 6.5,
    camera: { position: [-39, 21, 7], target: [-21, 7, -9] },
    interior: { camera: interiorCamera, presets: interiorPresets },
    image: assetUrl('/images/buildings/learning-center.webp'),
    model: assetUrl('/models/learning-center.glb'),
  },
  {
    id: 'innovation-center',
    index: '03',
    nameEn: 'AI INNOVATION CENTER',
    nameZh: 'AI 创新实验中心',
    tagline: '环形实验室里，机器人与全息数据共同生长。',
    description:
      '有机环面建筑包裹着透明实验室，全息光环与数据粒子在屋顶流动。机器人实验空间、全息展示区与中央数据球构成校园最前沿的研发场。',
    features: ['环形透明实验室', '全息展示区', '机器人实验空间'],
    accent: '#7dd3fc',
    position: [18, 0, -14],
    rotationY: -0.42,
    radius: 7.2,
    camera: { position: [42, 22, -36], target: [18, 6, -14] },
    interior: { camera: interiorCamera, presets: interiorPresets },
    image: assetUrl('/images/buildings/innovation-center.webp'),
    model: assetUrl('/models/innovation-center.glb'),
  },
  {
    id: 'sports-center',
    index: '04',
    nameEn: 'FUTURE SPORTS CENTER',
    nameZh: '未来运动中心',
    tagline: '半透明穹顶之下，跑道悬浮在森林之上。',
    description:
      '半透明球形穹顶覆盖多功能运动场，架空环形跑道绕场一周，绿色运动平台与看台向校园开放。夜晚场地线会亮起青色光。',
    features: ['半透明球形穹顶', '空中环形跑道', '多功能运动场'],
    accent: '#86efac',
    position: [16, 0, 16],
    rotationY: -0.8,
    radius: 8,
    camera: { position: [32, 18, 36], target: [16, 6, 16] },
    interior: { camera: interiorCamera, presets: interiorPresets },
    image: assetUrl('/images/buildings/sports-center.webp'),
    model: assetUrl('/models/sports-center.glb'),
  },
  {
    id: 'library',
    index: '05',
    nameEn: 'FUTURE LIBRARY',
    nameZh: '未来图书馆',
    tagline: '一座向上生长的书塔，阅读悬浮在光里。',
    description:
      '有机曲面书塔由层叠的悬浮阅读平台构成，通高玻璃立面引入整片天空。环形书墙、中央光柱与屋顶观景台，让阅读成为一场空间漫游。',
    features: ['有机曲面书塔', '悬浮阅读空间', '透明观景平台'],
    accent: '#fcd34d',
    position: [-17, 0, 18],
    rotationY: 0.9,
    radius: 6.5,
    camera: { position: [-34, 20, 38], target: [-17, 6, 18] },
    interior: { camera: interiorCamera, presets: interiorPresets },
    image: assetUrl('/images/buildings/library.webp'),
    model: assetUrl('/models/library.glb'),
  },
]

const buildingMap = new Map<BuildingId, BuildingDef>(
  BUILDINGS.map((building) => [building.id, building]),
)

export function getBuilding(id: BuildingId): BuildingDef {
  const building = buildingMap.get(id)
  if (!building) {
    throw new Error(`Unknown building id: ${id}`)
  }
  return building
}

function addVec3(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

export function interiorWorldPose(building: BuildingDef, preset = 0): CameraPose {
  const pose = building.interior.presets[preset] ?? building.interior.camera
  return {
    position: addVec3(pose.position, INTERIOR_STAGE),
    target: addVec3(pose.target, INTERIOR_STAGE),
  }
}
