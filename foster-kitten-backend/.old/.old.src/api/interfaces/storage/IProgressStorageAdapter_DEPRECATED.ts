/**
 * File: IProgressStorageAdapter_DEPRECATED.ts
 * Path: src/api/interfaces/storage
 */

// src/api/interfaces/storage/IProgressStorageAdapter.ts

import { IStorageAdapter } from './IStorageAdapter';
import { GrowthEntry } from '@/domain/progress/weight/weight.types';
import { StoolEntry } from '@/domain/progress/stool/stool.types';
import type { PatientId } from '@/domain/patient';

// For backward compatibility, temporarily define a union type
// TODO(PROG-001): Remove this union type once migration is complete
type ProgressEntry = GrowthEntry | StoolEntry;

/**
 * Progress storage adapter interface
 * Handles persistence operations for growth and stool entries
 * 
 * @deprecated This interface uses a combined approach for both growth and stool entries.
 * It should be replaced with separate IWeightStorageAdapter and IStoolStorageAdapter interfaces.
 * See issue PROG-001 for migration details.
 */
export interface IProgressStorageAdapter extends IStorageAdapter {
  /**
   * Get all entries for a patient
   * @deprecated Use specialized adapters instead:
   * - IWeightStorageAdapter.getEntries() for weight entries
   * - IStoolStorageAdapter.getEntries() for stool entries
   */
  getAllEntries(userId: string, patientId: PatientId | string): Promise<ProgressEntry[]>;
  
  /**
   * Get growth entries for a patient
   * @deprecated Use IWeightStorageAdapter.getEntries() instead
   */
  getGrowthEntries(userId: string, patientId: PatientId | string): Promise<GrowthEntry[]>;
  
  /**
   * Get stool entries for a patient
   * @deprecated Use IStoolStorageAdapter.getEntries() instead
   */
  getStoolEntries(userId: string, patientId: PatientId | string): Promise<StoolEntry[]>;
  
  /**
   * Add a new entry
   * @deprecated Use specialized adapters instead:
   * - IWeightStorageAdapter.addEntry() for weight entries
   * - IStoolStorageAdapter.addEntry() for stool entries
   */
  addEntry(
    userId: string, 
    patientId: PatientId | string, 
    entry: Partial<ProgressEntry>
  ): Promise<ProgressEntry>;
  
  /**
   * Update an existing entry
   * @deprecated Use specialized adapters instead:
   * - IWeightStorageAdapter.updateEntry() for weight entries
   * - IStoolStorageAdapter.updateEntry() for stool entries
   */
  updateEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string,
    updates: Partial<ProgressEntry>
  ): Promise<void>;
  
  /**
   * Delete an entry
   * @deprecated Use specialized adapters instead:
   * - IWeightStorageAdapter.deleteEntry() for weight entries
   * - IStoolStorageAdapter.deleteEntry() for stool entries
   */
  deleteEntry(
    userId: string,
    patientId: PatientId | string,
    entryId: string
  ): Promise<void>;
  
  /**
   * Subscribe to entries for real-time updates
   * Returns an unsubscribe function
   * @deprecated Use specialized adapters instead:
   * - IWeightStorageAdapter.subscribeToEntries() for weight entries
   * - IStoolStorageAdapter.subscribeToEntries() for stool entries
   */
  subscribeToEntries(
    userId: string,
    patientId: PatientId | string,
    callback: (entries: ProgressEntry[]) => void,
    onError?: (error: Error) => void
  ): () => void;
}