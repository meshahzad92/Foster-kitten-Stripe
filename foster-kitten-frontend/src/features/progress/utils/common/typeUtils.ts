/**
 * File: typeUtils.ts
 * Path: src/features/progress/utils/common
 */

// src/features/progress/utils/typeUtils.ts

import type { ProgressEntryUI, GrowthEntryUI, StoolEntryUI, UriEntryUI } from '@/types/core/progress';

/**
 * Type guard for checking if an entry is a valid ProgressEntryUI
 */
export function isValidProgressEntry(entry: any): entry is ProgressEntryUI {
  return entry && typeof entry === 'object' && 
         (entry.type === 'growth' || entry.type === 'stool' || entry.type === 'uri');
}

/**
 * Type guard for checking if an entry is specifically a GrowthEntryUI
 */
export function isGrowthEntryUI(entry: ProgressEntryUI): entry is GrowthEntryUI {
  return entry.type === 'growth';
}

/**
 * Type guard for checking if an entry is specifically a StoolEntryUI
 */
export function isStoolEntryUI(entry: ProgressEntryUI): entry is StoolEntryUI {
  return entry.type === 'stool';
}

/**
 * Type guard for checking if an entry is specifically a UriEntryUI
 */
export function isUriEntryUI(entry: ProgressEntryUI): entry is UriEntryUI {
  return entry.type === 'uri';
}

/**
 * Convert a general update to a specific GrowthEntryUI update
 * Ensures type safety when working with growth entries
 */
export function asGrowthEntryUpdate<T extends Partial<ProgressEntryUI>>(
  updates: T
): Partial<GrowthEntryUI> {
  return {
    ...updates,
    type: 'growth'
  } as Partial<GrowthEntryUI>;
}

/**
 * Convert a general update to a specific StoolEntryUI update
 * Ensures type safety when working with stool entries
 */
export function asStoolEntryUpdate<T extends Partial<ProgressEntryUI>>(
  updates: T
): Partial<StoolEntryUI> {
  return {
    ...updates,
    type: 'stool'
  } as Partial<StoolEntryUI>;
}

/**
 * Convert a general update to a specific UriEntryUI update
 * Ensures type safety when working with URI entries
 */
export function asUriEntryUpdate<T extends Partial<ProgressEntryUI>>(
  updates: T
): Partial<UriEntryUI> {
  return {
    ...updates,
    type: 'uri'
  } as Partial<UriEntryUI>;
}

/**
 * Safely cast general updates to the correct entry type
 * This function is useful when you don't know the specific type at compile time
 */
export function ensureCorrectEntryType<T extends ProgressEntryUI>(
  updates: Partial<ProgressEntryUI>, 
  type: 'growth' | 'stool' | 'uri'
): Partial<T> {
  return {
    ...updates,
    type
  } as Partial<T>;
}