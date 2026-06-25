/**
 * File: IUriStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

/// src/api/interfaces/storage/IUriStorageAdapter.ts

import { IBaseEntryStorageAdapter } from './IBaseEntryStorageAdapter';
import type { UriEntry } from '@/domain/progress/uri/entry';
import type { UriStatistics } from '@/domain/progress/uri/uri.types';
import type { PatientId } from '@/domain/patient';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { 
  UriSymptomType, 
  UriSeverityScore 
} from '@/domain/progress/uri/types';

/**
 * URI storage adapter interface
 * Handles persistence operations specifically for URI entries
 */
export interface IUriStorageAdapter extends IBaseEntryStorageAdapter<UriEntry> {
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
  ): Promise<UriEntry[]>;

  /**
   * Get the latest URI entry for a patient
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @returns Promise resolving to the latest entry or null if none exists
   */
  getLatestEntry(
    userId: string,
    patientId: PatientId | string
  ): Promise<UriEntry | null>;

  /**
   * Get entries by severity score
   * Useful for health monitoring and analysis
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param severity The severity score to filter by
   * @returns Promise resolving to filtered entries
   */
  getEntriesByOverallSeverity(
    userId: string,
    patientId: PatientId | string,
    severity: UriSeverityScore
  ): Promise<UriEntry[]>;

  /**
   * Get entries by specific symptom type
   * Useful for tracking specific symptoms over time
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param symptomType The symptom type to filter by
   * @returns Promise resolving to filtered entries
   */
  getEntriesBySymptomType(
    userId: string,
    patientId: PatientId | string,
    symptomType: UriSymptomType
  ): Promise<UriEntry[]>;

  /**
   * Get entries where a specific symptom has a specific severity
   * Useful for filtering by symptom severity
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param symptomType The symptom type to filter by
   * @param severity The severity score to filter by
   * @returns Promise resolving to filtered entries
   */
  getEntriesBySymptomSeverity(
    userId: string,
    patientId: PatientId | string,
    symptomType: UriSymptomType,
    severity: UriSeverityScore
  ): Promise<UriEntry[]>;

  /**
   * Calculate URI statistics for analytics
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @returns Promise resolving to an object with URI statistics
   */
  getUriStatistics(
    userId: string,
    patientId: PatientId | string
  ): Promise<UriStatistics>;
}