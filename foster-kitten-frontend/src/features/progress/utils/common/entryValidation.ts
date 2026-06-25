/**
 * File: entryValidation.ts
 * Path: src/features/progress/utils/common
 */

// src/features/progress/utils/entryValidation.ts

import type { ProgressEntryUI } from '@/types/core/progress';
import { isGrowthEntryUI, isStoolEntryUI, isUriEntryUI } from './typeUtils';
import { isValidDateString } from '@/utils/dates/dateUtils';

/**
 * Validates a progress entry based on its type
 * @param entry The entry to validate
 * @throws Error if validation fails
 */
export function validateEntry(entry: ProgressEntryUI): void {
  // Comprehensive entry validation including type-specific fields
  // Used for final validation before saving/submitting entries
  if (!entry.date || !isValidDateString(entry.date)) {
    throw new Error("Invalid or missing date");
  }

  // Additional date range check specific to application context
  const entryDate = new Date(entry.date);
  const earliestDate = new Date('2020-01-01');
  if (entryDate < earliestDate) {
    throw new Error("Date is too far in the past");
  }
  
  if (!entry.time) {
    throw new Error("Time is required");
  }
  
  if (!entry.patientId) {
    throw new Error("Patient ID is required");
  }
  
  // Type-specific validation
  if (isGrowthEntryUI(entry)) {
    if (entry.weight === undefined || entry.weight === null) {
      throw new Error("Weight is required");
    }
    
    if (typeof entry.weight === 'number' && entry.weight <= 0) {
      throw new Error("Weight must be greater than 0");
    }
    
    if (!entry.weightUnit) {
      throw new Error("Weight unit is required");
    }
  } else if (isStoolEntryUI(entry)) {
    if (!entry.consistency) {
      throw new Error("Stool consistency is required");
    }
    
    if (!entry.color) {
      throw new Error("Stool color is required");
    }
    
    if (!entry.quantity) {
      throw new Error("Stool quantity is required");
    }
  } else if (isUriEntryUI(entry)) {
    if (!Array.isArray(entry.symptoms)) {
      throw new Error("Symptoms array is required");
    }
    
    if (entry.symptoms.length === 0) {
      throw new Error("At least one symptom assessment is required");
    }
    
    if (entry.highestScore === undefined) {
      throw new Error("Severity score is required");
    }
    
    if (!entry.careRecommendation) {
      throw new Error("Care recommendation is required");
    }
  } else {
    throw new Error("Invalid entry type");
  }
}

/**
 * Non-throwing validation that returns an error message or null
 * @param entry The entry to validate
 * @returns Error message or null if valid
 */
export function validateEntryWithMessage(entry: ProgressEntryUI): string | null {
  try {
    validateEntry(entry);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "Unknown validation error";
  }
}