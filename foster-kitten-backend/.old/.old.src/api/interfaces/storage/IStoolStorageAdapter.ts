/**
 * File: IStoolStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

// src/api/interfaces/storage/IStoolStorageAdapter.ts

import { IBaseEntryStorageAdapter } from './IBaseEntryStorageAdapter';
import type { StoolEntry, StoolStatistics } from '@/domain/progress/stool/stool.types';
import type { PatientId } from '@/domain/patient';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { StoolConsistencyScore, StoolColor } from '@/domain/progress/stool/types';

/**
 * Stool storage adapter interface
 * Handles persistence operations specifically for stool entries
 */
export interface IStoolStorageAdapter extends IBaseEntryStorageAdapter<StoolEntry> {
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
  ): Promise<StoolEntry[]>;

  /**
   * Get the latest stool entry for a patient
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @returns Promise resolving to the latest entry or null if none exists
   */
  getLatestEntry(
    userId: string,
    patientId: PatientId | string
  ): Promise<StoolEntry | null>;

  /**
   * Get entries by consistency score
   * Useful for health monitoring and analysis
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param consistency The consistency score to filter by
   * @returns Promise resolving to filtered entries
   */
  getEntriesByConsistency(
    userId: string,
    patientId: PatientId | string,
    consistency: StoolConsistencyScore
  ): Promise<StoolEntry[]>;

  /**
   * Get entries by stool color
   * Useful for health monitoring and analysis
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param color The color to filter by
   * @returns Promise resolving to filtered entries
   */
  getEntriesByColor(
    userId: string,
    patientId: PatientId | string,
    color: StoolColor
  ): Promise<StoolEntry[]>;

  /**
   * Calculate stool health statistics
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @returns Promise resolving to an object with stool statistics
   */
  getStoolStatistics(
    userId: string,
    patientId: PatientId | string
  ): Promise<StoolStatistics>;
}