/**
 * File: utils.ts
 * Path: src/domain/progress
 */

// src/domain/progress/utils.ts

import { ISO8601Date } from '@/domain/shared/DateType';
import { GrowthEntry, NewGrowthEntry, isGrowthEntry as isGrowthEntryType } from './weight/weight.types';
import { StoolEntry, NewStoolEntry, isStoolEntry as isStoolEntryType } from './stool/stool.types';

// Re-export the type-specific "new entry" types with proper isolatedModules syntax
export type { NewGrowthEntry } from './weight/weight.types';
export type { NewStoolEntry } from './stool/stool.types';

// Union type for backward compatibility
// @deprecated - Use specific entry types instead
export type NewProgressEntry = NewGrowthEntry | NewStoolEntry;

/**
 * Type guard to check if an entry is a GrowthEntry
 * @deprecated - Import from './weight/weight.types' instead
 */
export const isGrowthEntry = (entry: GrowthEntry | StoolEntry): entry is GrowthEntry => {
  return isGrowthEntryType(entry);
};

/**
 * Type guard to check if an entry is a StoolEntry
 * @deprecated - Import from './stool/stool.types' instead
 */
export const isStoolEntry = (entry: GrowthEntry | StoolEntry): entry is StoolEntry => {
  return isStoolEntryType(entry);
};

/**
 * Sort entries by date and time, most recent first
 * @param entries Array of growth or stool entries
 */
export const sortEntries = <T extends GrowthEntry | StoolEntry>(entries: T[]): T[] => {
  return [...entries].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.time.localeCompare(a.time);
  });
};

/**
 * Create empty entry with default values based on type
 * @deprecated - Use specific creation functions instead:
 * - import { createEmptyGrowthEntry } from './weight/weight.types'
 * - import { createEmptyStoolEntry } from './stool/stool.types'
 */
export const createEmptyEntry = (
  type: 'growth' | 'stool', 
  patientId: string,
  date: ISO8601Date = new Date().toISOString().split('T')[0] as ISO8601Date,
  time: string = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
): NewGrowthEntry | NewStoolEntry => {
  if (type === 'growth') {
    return {
      patientId,
      date,
      time,
      isNew: true,
      type: 'growth',
      weight: 0,
      weightUnit: 'g'
    };
  }

  if (type === 'stool') {
    return {
      patientId,
      date,
      time,
      isNew: true,
      type: 'stool',
      consistency: 1,
      color: 'brown',
      quantity: 'small'
    };
  }

  throw new Error(`Invalid entry type: ${type}`);
};