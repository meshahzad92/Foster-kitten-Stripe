/**
 * File: entryUtils.ts
 * Path: src/features/progress/utils/common
 */

// src/features/progress/utils/entryUtils.ts

import type { ProgressTabType, ProgressEntryUI, GrowthEntryUI, StoolEntryUI, UriEntryUI } from '@/types/core/progress';
import { validateAndFormatDate } from '@/features/progress/utils/common/dateUtils';
import { isValidProgressEntry, isGrowthEntryUI, isStoolEntryUI, isUriEntryUI } from './typeUtils';

/**
 * Create an empty entry with default values based on type
 */
export const createEmptyEntry = (
  type: ProgressTabType,
  patientId: string,
  defaultDate?: string,
  defaultTime?: string
): GrowthEntryUI | StoolEntryUI | UriEntryUI => {
  // Always use current date/time for new entries if not provided
  const now = new Date();
  
  // Format the date in YYYY-MM-DD format using local timezone
  const formattedDate = defaultDate || 
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
  // Format the time in HH:MM format using local timezone
  const formattedTime = defaultTime || 
    `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const baseEntry = {
    patientId,
    date: validateAndFormatDate(formattedDate),
    time: formattedTime,
    isNew: true
  };

  if (type === 'growth') {
    return {
      ...baseEntry,
      type: 'growth',
      weight: null,  // Using null instead of undefined
      weightUnit: 'oz' // Explicitly include this
    } as GrowthEntryUI;
  }
  
  if (type === 'uri') {
    return {
      ...baseEntry,
      type: 'uri',
      symptoms: [],
      highestScore: 1,
      careRecommendation: 'monitor'
    } as UriEntryUI;
  }

  return {
    ...baseEntry,
    type: 'stool',
    consistency: 1,
    color: 'brown',
    quantity: 'small',
    observations: ''
  } as StoolEntryUI;
};

/**
 * Validate an entry using basic field checks
 */
export function validateEntry(entry: ProgressEntryUI): boolean {
  // Lightweight validation for internal application use
  // Returns boolean rather than throwing errors
  // Logs warnings rather than errors

  // First check if it's a valid entry object
  if (!entry || typeof entry !== 'object') {
    console.warn('Invalid entry object');
    return false;
  }

  // Check required base fields
  if (!entry.date || !entry.time || !entry.patientId) {
    console.warn('Missing required base fields:', {
      date: entry.date,
      time: entry.time,
      patientId: entry.patientId
    });
    return false;
  }

  try {
    validateAndFormatDate(entry.date);
  } catch (error) {
    console.error('Invalid date format:', error);
    return false;
  }

  // Check if it's a valid progress entry with a type
  if (!isValidProgressEntry(entry)) {
    console.warn('Entry has no valid type');
    return false;
  }

  // Now we can safely check specific entry types
  if (isGrowthEntryUI(entry)) {
    // Check for weight explicitly
    if (entry.weight === null && entry.weight !== 0) {
      console.warn('Missing required weight field for growth entry');
      return false;
    }
    if (!entry.weightUnit) {
      console.warn('Missing required weightUnit field for growth entry');
      return false;
    }
    return true;
  }
  
  if (isStoolEntryUI(entry)) {
    if (!entry.consistency || !entry.color || !entry.quantity) {
      console.warn('Missing required stool fields:', {
        consistency: entry.consistency,
        color: entry.color,
        quantity: entry.quantity
      });
      return false;
    }
    return true;
  }
  
  if (isUriEntryUI(entry)) {
    // Symptoms array can be empty in the UI layer temporarily
    // We'll validate at the service layer before storage
    if (!Array.isArray(entry.symptoms)) {
      console.warn('Missing or invalid symptoms array for URI entry');
      return false;
    }
    if (entry.highestScore === undefined || entry.careRecommendation === undefined) {
      console.warn('Missing severity score or care recommendation for URI entry');
      return false;
    }
    return true;
  }
  
  console.warn('Invalid entry type');
  return false;
}

/**
 * Type guard for growth entries
 */
export function isGrowthEntry(entry: ProgressEntryUI): entry is GrowthEntryUI {
  return isGrowthEntryUI(entry);
}

/**
 * Type guard for stool entries
 */
export function isStoolEntry(entry: ProgressEntryUI): entry is StoolEntryUI {
  return isStoolEntryUI(entry);
}

/**
 * Ensure an entry has all required fields based on its type
 */
export function ensureRequiredFields(entry: Partial<ProgressEntryUI>): Partial<ProgressEntryUI> {
  if (!entry || typeof entry !== 'object') {
    return entry;
  }

  if ('type' in entry) {
    if (entry.type === 'growth') {
      return {
        ...entry,
        weightUnit: (entry as Partial<GrowthEntryUI>).weightUnit || 'oz'
      };
    }

    if (entry.type === 'stool') {
      return {
        ...entry,
        consistency: (entry as Partial<StoolEntryUI>).consistency || 1,
        color: (entry as Partial<StoolEntryUI>).color || 'brown',
        quantity: (entry as Partial<StoolEntryUI>).quantity || 'small',
        observations: (entry as Partial<StoolEntryUI>).observations || ''
      };
    }
  }

  return entry;
}