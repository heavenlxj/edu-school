import type { ComponentType } from 'react'
import type { BuildingId } from '@/data/campus'
import { InnovationCenter } from './InnovationCenter'
import { LearningCenter } from './LearningCenter'
import { Library } from './Library'
import { LifeCore } from './LifeCore'
import { SportsCenter } from './SportsCenter'

export const BUILDING_COMPONENTS: Record<BuildingId, ComponentType | null> = {
  'life-core': LifeCore,
  'learning-center': LearningCenter,
  'innovation-center': InnovationCenter,
  'sports-center': SportsCenter,
  library: Library,
}
