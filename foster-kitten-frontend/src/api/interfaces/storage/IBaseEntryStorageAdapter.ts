/**
 * File: IBaseEntryStorageAdapter.ts
 * Path: src/api/interfaces/storage
 */

// src/api/interfaces/storage/IBaseEntryStorageAdapter.ts

import { IStorageAdapter } from './IStorageAdapter';
import type { PatientId } from '@/domain/patient';
import type { BaseEntry } from '@/domain/shared/types';

/**
 * Base interface for entry-specific storage adapters
 * Provides common methods for all entry type storage operations
 * 
 * @template T The specific entry type this adapter handles
 */
export interface IBaseEntryStorageAdapter<T extends BaseEntry> extends IStorageAdapter {
  /**
   * Get all entries for a patient
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @returns Promise resolving to an array of entries
   */
  getEntries(userId: string, patientId: PatientId | string): Promise<T[]>;
  
  /**
   * Add a new entry
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param entry The entry data to add
   * @returns Promise resolving to the created entry with generated ID
   */
  addEntry(
    userId: string, 
    patientId: PatientId | string, 
    entry: Partial<T>
  ): Promise<T>;
  
  /**
   * Update an existing entry
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param entryId The ID of the entry to update
   * @param updates The partial entry data to update
   * @returns Promise resolving when update is complete
   */
  updateEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string,
    updates: Partial<T>
  ): Promise<void>;
  
  /**
   * Delete an entry
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param entryId The ID of the entry to delete
   * @returns Promise resolving when deletion is complete
   */
  deleteEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string
  ): Promise<void>;
  
  /**
   * Subscribe to entries for real-time updates
   * 
   * @param userId The ID of the user (caregiver)
   * @param patientId The ID of the patient
   * @param callback Function to call with updated entries
   * @param onError Optional error handler
   * @returns Function to unsubscribe from updates
   */
  subscribeToEntries(
    userId: string,
    patientId: PatientId | string,
    callback: (entries: T[]) => void,
    onError?: (error: Error) => void
  ): () => void;
}