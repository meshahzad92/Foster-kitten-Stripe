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
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const { currentUser } = useAuth();

  const fetchPatient = async (): Promise<PatientProfile | null> => {
    if (!patientId || !currentUser?.uid) {
      setIsLoading(false);
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert to string without using valueOf
      const id = typeof patientId === 'string' ? patientId : String(patientId);
      const fetchedPatient = await patientRecordService.getPatient(currentUser.uid, id);
      setPatient(fetchedPatient);
      return fetchedPatient;
    } catch (err) {
      console.error('Error fetching patient:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchPatient();
  }, [patientId, currentUser?.uid]);

  const updatePatient = async (updates: Partial<PatientProfile>): Promise<void> => {
    if (!patientId || !currentUser?.uid || !patient) {
      throw new Error('Cannot update patient: Missing patient ID, user ID, or patient data');
    }

    setIsSaving(true);
    
    try {
      // Convert to string without using valueOf
      const id = typeof patientId === 'string' ? patientId : String(patientId);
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