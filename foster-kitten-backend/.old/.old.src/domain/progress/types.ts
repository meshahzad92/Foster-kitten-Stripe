/**
 * File: types.ts
 * Path: src/domain/progress
 */

// src/domain/progress/types.ts
// @deprecated - Import from specific modules instead:
// - import { GrowthEntry } from '@/domain/progress/weight/weight.types';
// - import { StoolEntry } from '@/domain/progress/stool/stool.types';
// Initiate strangler fig pattern

import type { BaseEntry } from '../shared/types';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { 
  StoolConsistencyScore,
  StoolColor,
  StoolQuantity 
} from '@/domain/progress/stool/types';

/**
 * Growth entry in the domain
 * @deprecated Import from '@/domain/progress/weight/weight.types' instead
 */
export interface GrowthEntry extends BaseEntry {
  type: 'growth';
  weight: number;
  weightUnit: 'oz' | 'g';
  growthNotes?: string;
}

/**
 * Stool entry in the domain
 * @deprecated Import from '@/domain/progress/stool/stool.types' instead
 */
export interface StoolEntry extends BaseEntry {
  type: 'stool';
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
  observations?: string;
}

/**
 * Union type of all possible entries
 * @deprecated Use type-specific imports instead
 */
export type ProgressEntry = GrowthEntry | StoolEntry;