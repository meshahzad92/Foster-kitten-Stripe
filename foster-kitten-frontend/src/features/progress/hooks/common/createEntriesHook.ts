/**
 * File: createEntriesHook.ts
 * Path: src/features/progress/hooks/common
 */

// src/features/progress/hooks/createEntriesHook.ts

import { useState, useEffect, useCallback } from 'react';
import { createPatientId } from '@/domain/patient';
import { QuotaError } from '@/api/services/quota/UserQuotaService';
import type { BaseEntryUI } from '@/types/core/progress';
import type { ServiceResponse } from '@/types/shared/responses';

/**
 * Interface defining the required methods for a service to be used with this hook
 */
export interface EntriesService<EntryType extends BaseEntryUI> {
  getEntries: (userId: string, patientId: any) => Promise<EntryType[] | ServiceResponse<EntryType[]>>;
  addEntry: (userId: string, patientId: string, entry: Partial<EntryType>) => Promise<EntryType | ServiceResponse<EntryType>>;
  updateEntry: (userId: string, patientId: any, entryId: string, updates: Partial<EntryType>) => Promise<void | ServiceResponse<void>>;
  deleteEntry: (userId: string, patientId: any, entryId: string) => Promise<void | ServiceResponse<void>>;
}

/**
 * Helper function to unwrap a ServiceResponse or return the original value
 */
function unwrapResponse<T>(response: T | ServiceResponse<T>): T {
  if (response && typeof response === 'object' && 'success' in response && 'data' in response) {
    const serviceResponse = response as ServiceResponse<T>;
    if (!serviceResponse.success) {
      throw new Error(serviceResponse.error?.message || 'Unknown error');
    }
    // Special handling for void responses where data might be undefined
    if (serviceResponse.data === undefined && typeof response === 'object' && response !== null) {
      // For void responses, we can return an empty object cast to T
      // This works for deleteEntry and updateEntry which return void
      return {} as unknown as T;
    }
    return serviceResponse.data;
  }
  return response as T;
}

/**
 * Creates a hook for managing entries (weight, stool, etc)
 * @param service The service to use for data operations
 * @param entryType The type of entry (used for error messages)
 * @returns A custom hook for managing entries
 */
export function createEntriesHook<EntryType extends BaseEntryUI>(
  service: EntriesService<EntryType>,
  entryType: 'weight' | 'stool' | 'uri'
) {
  return (userId: string | undefined, patientId: string | undefined) => {
    const [entries, setEntries] = useState<EntryType[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    /**
     * Loads entries for the current user and patient
     */
    const loadEntries = useCallback(async () => {
      if (!userId || !patientId) {
        setEntries([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        
        const response = await service.getEntries(
          userId,
          createPatientId(patientId)
        );
        
        const patientEntries = unwrapResponse(response);
        
        setEntries(patientEntries);
        setError(null);
      } catch (err) {
        console.error(`Error loading ${entryType} entries:`, err);
        setError(err instanceof Error ? err : new Error(`Failed to load ${entryType} entries`));
      } finally {
        setIsLoading(false);
      }
    }, [userId, patientId]);

    // Load entries on hook initialization and when dependencies change
    useEffect(() => {
      loadEntries();
    }, [loadEntries]);

    /**
     * Adds a new entry
     * @param entry The entry to add
     * @returns The newly created entry
     */
    const addEntry = useCallback(async (entry: EntryType) => {
      if (!userId || !patientId) return;

      try {
        const response = await service.addEntry(
          userId, 
          patientId, 
          entry
        );

        const newEntry = unwrapResponse(response);

        setEntries(prev => [newEntry, ...prev]);
        return newEntry;
      } catch (err) {
        console.error(`Error adding ${entryType} entry:`, err);
        
        if (err instanceof QuotaError && err.code === 'QUOTA_LIMIT_REACHED') {
          const error = new Error(err.message);
          error.name = 'QuotaExceeded';
          setError(error);
          throw error;
        }
        
        const error = err instanceof Error ? err : new Error(`Failed to add ${entryType} entry`);
        setError(error);
        throw error;
      }
    }, [userId, patientId]);

    /**
     * Updates an existing entry
     * @param entryId The ID of the entry to update
     * @param updates The updates to apply
     */
    const updateEntry = useCallback(async (entryId: string, updates: Partial<EntryType>) => {
      if (!userId || !patientId) return;

      try {
        const response = await service.updateEntry(
          userId,
          createPatientId(patientId),
          entryId,
          updates
        );

        // Unwrap the response but we don't need the result (void)
        unwrapResponse(response);

        setEntries(prev => prev.map(entry =>
          entry.id === entryId ? { ...entry, ...updates } as EntryType : entry
        ));
      } catch (err) {
        console.error(`Error updating ${entryType} entry:`, err);
        const error = err instanceof Error ? err : new Error(`Failed to update ${entryType} entry`);
        setError(error);
        throw error;
      }
    }, [userId, patientId]);

    /**
     * Deletes an entry
     * @param entryId The ID of the entry to delete
     */
    const deleteEntry = useCallback(async (entryId: string) => {
      if (!userId || !patientId) return;

      try {
        const response = await service.deleteEntry(
          userId,
          createPatientId(patientId),
          entryId
        );

        // Unwrap the response but we don't need the result (void)
        unwrapResponse(response);

        setEntries(prev => prev.filter(entry => entry.id !== entryId));
      } catch (err) {
        console.error(`Error deleting ${entryType} entry:`, err);
        const error = err instanceof Error ? err : new Error(`Failed to delete ${entryType} entry`);
        setError(error);
        throw error;
      }
    }, [userId, patientId]);

    /**
     * Clears any current error
     */
    const clearError = useCallback(() => {
      setError(null);
    }, []);

    return {
      entries,
      setEntries,
      isLoading,
      error,
      addEntry,
      updateEntry,
      deleteEntry,
      clearError,
      reloadEntries: loadEntries
    };
  };
}