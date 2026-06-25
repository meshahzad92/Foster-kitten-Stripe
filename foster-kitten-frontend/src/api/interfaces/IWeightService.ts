/**
 * File: IWeightService.ts
 * Path: src/api/interfaces
 */

// src/api/interfaces/IWeightService.ts

import { IBaseService } from './core';
import type { ServiceResponse } from '@/types/shared/responses';
import type { GrowthEntryUI } from '@/types/core/progress';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { PatientId } from '@/domain/patient';
import type { PhotoMetadata } from '@/domain/photo';

/**
 * Interface for the Weight Service
 * Handles operations related to weight/growth entries
 */
export interface IWeightService extends IBaseService {
  /**
   * Add a new weight entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param data Weight entry data
   * @returns Created weight entry
   */
  addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<GrowthEntryUI>
  ): Promise<ServiceResponse<GrowthEntryUI>>;

  /**
   * Get all weight entries for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param options Optional filters
   * @returns Array of weight entries
   */
  getEntries(
    userId: string,
    patientId: PatientId,
    options?: {
      startDate?: ISO8601Date;
      endDate?: ISO8601Date;
    }
  ): Promise<ServiceResponse<GrowthEntryUI[]>>;

  /**
   * Update an existing weight entry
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
    updates: Partial<GrowthEntryUI>
  ): Promise<ServiceResponse<void>>;

  /**
   * Delete a weight entry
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
   * Subscribe to weight entries for real-time updates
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
    callback: (entries: GrowthEntryUI[]) => void,
    onError?: (error: Error) => void
  ): () => void;

  /**
   * Get the latest weight entry for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Latest weight entry or null
   */
  getLatestEntry(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<GrowthEntryUI | null>>;

  /**
   * Get weight statistics for analytics
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Weight statistics
   */
  getWeightStatistics(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    count: number;
    earliest: GrowthEntryUI | null;
    latest: GrowthEntryUI | null;
    averageGain: number | null;
  }>>;

  /**
   * Analyze weight trends for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Weight trend analysis
   */
  analyzeWeightTrends(
    userId: string,
    patientId: PatientId
  ): Promise<ServiceResponse<{
    weightByWeek: { week: string; averageWeight: number }[];
    growthRate: number | null;
    isGrowthNormal: boolean | null;
  }>>;
}