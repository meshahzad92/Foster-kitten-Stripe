/**
 * File: IEntryService_DEPRECATED.ts
 * Path: src/api/interfaces/core
 */

// src/api/interfaces/core/IEntryService.ts

import type { BaseEntry } from '@/domain/shared/types';
import type { PatientId } from '@/domain/patient';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { QuotaError } from '@/api/services/quota/UserQuotaService';

/**
 * Common error interface for entry services
 */
export interface IEntryServiceError extends Error {
  code: string;
  timestamp: ISO8601Date;
  context?: Record<string, unknown>;
  originalError?: unknown;
}

/**
 * Generic interface for entry-specific services
 * Provides common methods for all entry type services
 * 
 * @template TDomain The domain model type this service handles
 * @template TUI The UI model type this service handles
 */
export interface IEntryService<TDomain extends BaseEntry, TUI> {
  /**
   * Initialize the service
   */
  initialize(): Promise<void>;
  
  /**
   * Check service health
   */
  healthCheck(): Promise<boolean>;
  
  /**
   * Add a new entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param data Entry data
   * @returns The created entry
   * @throws {QuotaError} If quota limits are exceeded
   * @throws {IEntryServiceError} If other errors occur
   */
  addEntry(
    userId: string, 
    patientId: string, 
    data: Partial<TUI>
  ): Promise<TUI>;
  
  /**
   * Get all entries for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param options Optional filters
   * @returns Array of entries
   * @throws {IEntryServiceError} If errors occur
   */
  getEntries(
    userId: string,
    patientId: PatientId,
    options?: {
      startDate?: ISO8601Date;
      endDate?: ISO8601Date;
      [key: string]: any;
    }
  ): Promise<TUI[]>;
  
  /**
   * Update an existing entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   * @param updates Entry updates
   * @throws {IEntryServiceError} If errors occur
   */
  updateEntry(
    userId: string,
    patientId: PatientId,
    entryId: string,
    updates: Partial<TUI>
  ): Promise<void>;
  
  /**
   * Delete an entry
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @param entryId Entry ID
   * @throws {IEntryServiceError} If errors occur
   */
  deleteEntry(
    userId: string,
    patientId: PatientId,
    entryId: string
  ): Promise<void>;
  
  /**
   * Subscribe to entries for real-time updates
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
    callback: (entries: TUI[]) => void,
    onError?: (error: IEntryServiceError) => void
  ): () => void;
  
  /**
   * Get the latest entry for a patient
   * 
   * @param userId User ID
   * @param patientId Patient ID
   * @returns Latest entry or null
   * @throws {IEntryServiceError} If errors occur
   */
  getLatestEntry(
    userId: string,
    patientId: PatientId
  ): Promise<TUI | null>;
}