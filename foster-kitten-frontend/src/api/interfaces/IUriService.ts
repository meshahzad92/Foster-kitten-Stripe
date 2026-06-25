/**
 * File: IUriService.ts
 * Path: src/api/interfaces
 */

// src/api/interfaces/IUriService.ts

import { IBaseService } from './core';
import type { ServiceResponse } from '@/types/shared/responses';
import type { UriEntryUI, UriSymptomAssessmentUI } from '@/types/core/progress';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';

/**
 * Interface for the URI Service
 * Handles operations related to URI (Upper Respiratory Infection) entries
 */
export interface IUriService extends IBaseService {
  /**
   * Add a new URI entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param data URI entry data
   * @returns Created URI entry
   */
  addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<UriEntryUI>
  ): Promise<ServiceResponse<UriEntryUI>>;

  /**
   * Get all URI entries for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param options Optional filters
   * @returns Array of URI entries
   */
  getEntries(
    userId: string,
    patientId: PatientId,
    options?: {
      startDate?: ISO8601Date;
      endDate?: ISO8601Date;
      symptomType?: UriSymptomType;
      severity?: UriSeverityScore;
    }
  ): Promise<ServiceResponse<UriEntryUI[]>>;

  /**
   * Update an existing URI entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   * @param updates Update data
   */
  updateEntry(
    userId: string,
    patientId: PatientId,
    entryId: string,
    updates: Partial<UriEntryUI>
  ): Promise<ServiceResponse<void>>;

  /**
   * Delete a URI entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   */
  deleteEntry(
    userId: string,
    patientId: PatientId,
    entryId: string
  ): Promise<ServiceResponse<void>>;

  /**
   * Subscribe to URI entries for real-time updates
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param callback Callback for updates
   * @param onError Error handler
   * @returns Unsubscribe function
   */
  subscribeToEntries(
    userId: string,
    patientId: PatientId,
    callback: (entries: UriEntryUI[]) => void,
    onError?: (error: Error) => void
  ): () => void;

  /**
   * Get the latest URI entry for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Latest URI entry or null
   */
  getLatestEntry(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<UriEntryUI | null>>;

  /**
   * Get URI health statistics
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns URI statistics
   */
  getUriStatistics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    count: number;
    latestEntry: UriEntryUI | null;
    symptomFrequency: Partial<Record<UriSymptomType, number>>;
    severityDistribution: Record<UriSeverityScore, number>;
    requiresVeterinaryCare: boolean;
    timeframeForCare: string | null;
  }>>;

  /**
   * Analyze URI symptom patterns over time
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns URI pattern analysis
   */
  analyzeUriTrends(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    symptomProgression: Record<UriSymptomType, {date: string; score: UriSeverityScore}[]>;
    overallSeverityTrend: {date: string; score: UriSeverityScore}[];
    mostCommonSymptoms: {symptomType: UriSymptomType; count: number}[];
    mostSevereSymptoms: {symptomType: UriSymptomType; maxScore: UriSeverityScore}[];
  }>>;
}