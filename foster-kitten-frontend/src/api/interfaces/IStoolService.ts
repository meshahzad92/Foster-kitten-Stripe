/**
 * File: IStoolService.ts
 * Path: src/api/interfaces
 */

// src/api/interfaces/IStoolService.ts

import { IBaseService } from './core';
import type { ServiceResponse } from '@/types/shared/responses';
import type { StoolEntryUI } from '@/types/core/progress';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import type { StoolConsistencyScore, StoolColor } from '@/domain/progress/stool/types';

/**
 * Interface for the Stool Service
 * Handles operations related to stool entries
 */
export interface IStoolService extends IBaseService {
  /**
   * Add a new stool entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param data Stool entry data
   * @returns Created stool entry
   */
  addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<StoolEntryUI>
  ): Promise<ServiceResponse<StoolEntryUI>>;

  /**
   * Get all stool entries for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param options Optional filters
   * @returns Array of stool entries
   */
  getEntries(
    userId: string,
    patientId: PatientId,
    options?: {
      startDate?: ISO8601Date;
      endDate?: ISO8601Date;
      consistency?: StoolConsistencyScore;
      color?: StoolColor;
    }
  ): Promise<ServiceResponse<StoolEntryUI[]>>;

  /**
   * Update an existing stool entry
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
    updates: Partial<StoolEntryUI>
  ): Promise<ServiceResponse<void>>;

  /**
   * Delete a stool entry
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
   * Subscribe to stool entries for real-time updates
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
    callback: (entries: StoolEntryUI[]) => void,
    onError?: (error: Error) => void
  ): () => void;

  /**
   * Get the latest stool entry for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Latest stool entry or null
   */
  getLatestEntry(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<StoolEntryUI | null>>;

  /**
   * Get stool health statistics
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Stool statistics
   */
  getStoolStatistics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    count: number;
    consistencyDistribution: Record<StoolConsistencyScore, number>;
    colorDistribution: Record<StoolColor, number>;
    latest: StoolEntryUI | null;
    healthStatus: 'normal' | 'concern' | 'warning' | 'unknown';
  }>>;

  /**
   * Analyze stool health patterns over time
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Stool pattern analysis
   */
  analyzeStoolPatterns(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    frequencyByWeek: { week: string; count: number }[];
    consistencyTrend: { date: string; consistency: number }[];
    abnormalColors: { date: string; color: StoolColor }[];
    healthConcerns: string[];
  }>>;
}