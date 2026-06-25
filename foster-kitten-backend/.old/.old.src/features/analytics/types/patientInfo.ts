/**
 * File: patientInfo.ts
 * Path: src/features/analytics/types
 */

// src/features/analytics/types/patientInfo.ts
import type { StoolColor, StoolQuantity, StoolConsistencyScore } from '@/domain/progress/stool/types';
// Directly reference these types but don't re-export to avoid duplicate identifiers
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient/id';

/**
 * Define StoolEntry here since it's not exported from Analytics
 */
export interface StoolEntry {
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
  date: ISO8601Date;
}

/**
 * Standard patient information type used across all analytics components
 */
export interface PatientInfo {
  id: PatientId | string;
  name: string;
  dateStarted: ISO8601Date;
  ageInDays: number;
  dob?: ISO8601Date;
}

/**
 * Helper function to convert GrowthMetrics patient info to PatientInfo type
 */
export function createPatientInfo(patientInfo: any): PatientInfo {
  // Ensure the dates are properly typed as ISO8601Date
  const createSafeDate = (date: string | undefined): ISO8601Date | undefined => {
    if (!date) return undefined;
    return date as ISO8601Date;
  };

  return {
    id: patientInfo.id || '',
    name: patientInfo.name,
    dateStarted: createSafeDate(patientInfo.startDate) as ISO8601Date,
    ageInDays: patientInfo.ageInDays || 0,
    dob: createSafeDate(patientInfo.dob)
  };
}