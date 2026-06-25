/**
 * File: usePatientRecord.ts
 * Path: src/features/patient-records/hooks
 */

// src/features/patient-records/hooks/usePatientRecord.ts
import { useState, useEffect } from 'react';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { useAuth } from '@/features/auth/context/AuthContext';
import type { PatientProfile, PatientId } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';
import { createExamplePatient, isExamplePatient } from '../utils/examplePatient';

interface UsePatientRecordResult {
  patient: PatientProfile | null;
  isLoading: boolean;
  error: Error | null;
  isSaving: boolean;
  updatePatient: (updates: Partial<PatientProfile>) => Promise<void>;
  refetchPatient: () => Promise<PatientProfile | null>;
}

export const usePatientRecord = (patientId?: string | PatientId): UsePatientRecordResult => {
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false); // Changed initial loading state to false for empty IDs
  const [error, setError] = useState<Error | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const { currentUser } = useAuth();

  const fetchPatient = async (): Promise<PatientProfile | null> => {
    // Early return if no patient ID or if ID is empty string
    if (!patientId || (typeof patientId === 'string' && patientId.trim() === '')) {
      setIsLoading(false);
      setPatient(null);
      setError(null);
      return null;
    }

    // Early return if no current user
    if (!currentUser?.uid) {
      setIsLoading(false);
      setPatient(null);
      setError(null);
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert to string without using valueOf
      const id = typeof patientId === 'string' ? patientId : String(patientId);
      
      // Check if this is the example patient
      if (isExamplePatient(id)) {
        const examplePatient = createExamplePatient();
        setPatient(examplePatient);
        return examplePatient;
      }
      
      const fetchedPatient = await patientRecordService.getPatient(currentUser.uid, id);
      setPatient(fetchedPatient);
      return fetchedPatient;
    } catch (err) {
      console.error('Error fetching patient:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      setPatient(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    // Only fetch if we have a valid patient ID
    if (patientId && currentUser?.uid) {
      fetchPatient();
    } else {
      // Reset state when no ID is provided
      setPatient(null);
      setError(null);
      setIsLoading(false);
    }
  }, [patientId, currentUser?.uid]);

  const updatePatient = async (updates: Partial<PatientProfile>): Promise<void> => {
    if (!patientId || !currentUser?.uid || !patient) {
      throw new Error('Cannot update patient: Missing patient ID, user ID, or patient data');
    }

    setIsSaving(true);
    
    try {
      // Convert to string without using valueOf
      const id = typeof patientId === 'string' ? patientId : String(patientId);
      
      // Don't update example patient in Firebase
      if (isExamplePatient(id)) {
        // Just update local state for UI consistency
        setPatient(current => current ? { ...current, ...updates } : null);
        return;
      }
      
      await patientRecordService.updatePatient(currentUser.uid, id, updates);
      
      // Update local state optimistically
      setPatient(current => current ? { ...current, ...updates } : null);
    } catch (err) {
      console.error('Error updating patient:', err);
      throw err instanceof Error ? err : new Error(String(err));
    } finally {
      setIsSaving(false);
    }
  };

  // Add an explicit refetch method that can be called by components
  const refetchPatient = async (): Promise<PatientProfile | null> => {
    return fetchPatient();
  };

  return {
    patient,
    isLoading,
    error,
    isSaving,
    updatePatient,
    refetchPatient
  };
};