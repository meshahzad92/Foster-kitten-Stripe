/**
 * File: IWeightStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

// src/api/interfaces/storage/IWeightStorageAdapter.ts

import { IBaseEntryStorageAdapter } from './IBaseEntryStorageAdapter';
import type { GrowthEntry, WeightStatistics } from '@/domain/progress/weight/weight.types';
import type { PatientId } from '@/domain/patient';
import type { ISO8601Date } from '@/domain/shared/DateType';

/**
 * Weight storage adapter interface
 * Handles persistence operations specifically for weight/growth entries
 */
export interface IWeightStorageAdapter extends IBaseEntryStorageAdapter<GrowthEntry> {
  /**
   * Get entries within a specific date range
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param startDate The start date for filtering entries
   * @param endDate The end date for filtering entries
   * @returns Promise resolving to filtered entries
   */
  getEntriesByDateRange(
    userId: string,
    patientId: PatientId | string,
    startDate: ISO8601Date,
    endDate: ISO8601Date
  ): Promise<GrowthEntry[]>;

  /**
   * Get the latest weight entry for a patient
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @returns Promise resolving to the latest entry or null if none exists
   */
  getLatestEntry(
    userId: string,
    patientId: PatientId | string
  ): Promise<GrowthEntry | null>;

  /**
   * Calculate weight data for analytics
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @returns Promise resolving to an object with weight statistics
   */
  getWeightStatistics(
    userId: string,
    patientId: PatientId | string
  ): Promise<WeightStatistics>;
}