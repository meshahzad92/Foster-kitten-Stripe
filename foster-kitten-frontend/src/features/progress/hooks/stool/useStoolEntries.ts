/**
 * File: useStoolEntries.ts
 * Path: src/features/progress/hooks/stool
 */

// src/features/progress/hooks/stool/useStoolEntries.ts

import { useState, useEffect, useCallback } from 'react';
import { createEntriesHook } from '../common/createEntriesHook';
import type { StoolEntryUI } from '@/types/core/progress';
import { stoolService } from '@/api/services/stool/StoolService';
import { useServiceInitialization } from '@/features/progress/hooks/common/useServiceInitialization';

/**
 * Custom hook for managing stool entries for a patient
 * with service initialization handling
 */
export const useStoolEntries = (userId: string | undefined, patientId: string | undefined) => {
  // Handle service initialization
  const serviceInit = useServiceInitialization(stoolService);
  const { isInitializing, isInitialized, initError, retry } = serviceInit;
  
  // Use the base entries hook implementation
  const baseEntriesHook = createEntriesHook<StoolEntryUI>(
    stoolService,
    'stool'
  );
  
  // Get the base hook implementation
  const {
    entries,
    setEntries,
    isLoading,
    error,
    addEntry,
    updateEntry,
    deleteEntry,
    clearError,
    reloadEntries
  } = baseEntriesHook(isInitialized ? userId : undefined, isInitialized ? patientId : undefined);
  
  // Combined error from both service initialization and entries operations
  const combinedError = initError || error;
  
  // Only allow data operations when the service is initialized
  const safeAddEntry = useCallback(async (entry: StoolEntryUI) => {
    if (!isInitialized) {
      throw new Error('Stool service is not initialized');
    }
    return addEntry(entry);
  }, [isInitialized, addEntry]);
  
  const safeUpdateEntry = useCallback(async (entryId: string, updates: Partial<StoolEntryUI>) => {
    if (!isInitialized) {
      throw new Error('Stool service is not initialized');
    }
    return updateEntry(entryId, updates);
  }, [isInitialized, updateEntry]);
  
  const safeDeleteEntry = useCallback(async (entryId: string) => {
    if (!isInitialized) {
      throw new Error('Stool service is not initialized');
    }
    return deleteEntry(entryId);
  }, [isInitialized, deleteEntry]);
  
  // Reload entries when initialization completes
  useEffect(() => {
    if (isInitialized && userId && patientId) {
      reloadEntries();
    }
  }, [isInitialized, userId, patientId, reloadEntries]);
  
  return {
    // Data state
    entries,
    setEntries,
    
    // Loading and error states
    isLoading: isInitializing || isLoading,
    error: combinedError,
    clearError,
    
    // Service initialization state
    isInitializing,
    isInitialized,
    retryInitialization: retry,
    
    // Data operations
    addEntry: safeAddEntry,
    updateEntry: safeUpdateEntry,
    deleteEntry: safeDeleteEntry,
    reloadEntries
  };
};

export default useStoolEntries;