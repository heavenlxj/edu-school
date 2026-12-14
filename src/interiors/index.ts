import type { ComponentType } from 'react'
import type { BuildingId } from '@/data/campus'
import { InnovationInterior } from './InnovationInterior'
import { LearningInterior } from './LearningInterior'
import { LibraryInterior } from './LibraryInterior'
import { LifeCoreInterior } from './LifeCoreInterior'
import { SportsInterior } from './SportsInterior'

export const INTERIOR_COMPONENTS: Partial<Record<BuildingId, ComponentType>> = {
  'life-core': LifeCoreInterior,
  'learning-center': LearningInterior,
  'innovation-center': InnovationInterior,
  'sports-center': SportsInterior,
  library: LibraryInterior,
}
