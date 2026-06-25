/**
 * File: useDiagnoses.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { diagnosisService } from '@/api/services/diagnosis/DiagnosisService';
import type { 
  Diagnosis, 
  DiagnosisId, 
  DiagnosisStatus,
  DiagnosisCategory,
  NewDiagnosisData
} from '@/domain/diagnosis';
import type { PatientId } from '@/domain/patient';
import { createDiagnosisId } from '@/domain/diagnosis';
import { isExamplePatient } from '../utils/examplePatient';

interface UseDiagnosesResult {
  diagnoses: Diagnosis[];
  activeDiagnoses: Diagnosis[];
  resolvedDiagnoses: Diagnosis[];
  isLoading: boolean;
  error: Error | null;
  createDiagnosis: (data: NewDiagnosisData) => Promise<Diagnosis>;
  updateDiagnosis: (diagnosis: Diagnosis) => Promise<void>;
  deleteDiagnosis: (diagnosisId: string) => Promise<void>;
  refreshDiagnoses: () => Promise<void>;
}

/**
 * Hook for fetching and managing multiple diagnoses for a patient
 */
export function useDiagnoses(
  patientId?: string | PatientId
): UseDiagnosesResult {
  const { currentUser } = useAuth();
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // Memoized computed values
  const activeDiagnoses = diagnoses.filter(d => d.status === 'active');
  const resolvedDiagnoses = diagnoses.filter(d => d.status === 'resolved');

  // Fetch all diagnoses for the patient
  const fetchDiagnoses = useCallback(async () => {
    if (!patientId || !currentUser) {
      setDiagnoses([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert ID to proper format if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      
      // Check if this is the example patient - now get mock diagnoses
      if (isExamplePatient(typedPatientId)) {
        // Get mock diagnoses for example patient
        const mockDiagnoses = await diagnosisService.getDiagnoses(
          currentUser.uid,
          typedPatientId
        );
        setDiagnoses(mockDiagnoses);
        setIsLoading(false);
        return;
      }
      
      const result = await diagnosisService.getDiagnoses(
        currentUser.uid,
        typedPatientId
      );
      
      setDiagnoses(result);
    } catch (err) {
      console.error('Error fetching diagnoses:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      setDiagnoses([]); // Set empty array on error for resilience
    } finally {
      setIsLoading(false);
    }
  }, [patientId, currentUser]);

  // Fetch diagnoses on mount and when dependencies change
  useEffect(() => {
    fetchDiagnoses();
  }, [fetchDiagnoses]);

  /**
   * Create a new diagnosis
   */
  const createDiagnosis = async (data: NewDiagnosisData): Promise<Diagnosis> => {
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    setIsLoading(true);
    setError(null);

    try {
      const newDiagnosis = await diagnosisService.createDiagnosis(currentUser.uid, data);
      
      // Convert patientId to string for checking
      const patientIdString = typeof data.patientId === 'string' ? data.patientId : String(data.patientId);
      
      // For example patient, don't manually add to state - let fetchDiagnoses handle it
      // For real patients, add to local state to avoid extra Firebase call
      if (!isExamplePatient(patientIdString)) {
        setDiagnoses(prev => [newDiagnosis, ...prev]);
      } else {
        // For example patient, refresh from service to get the updated mock data
        await fetchDiagnoses();
      }
      
      return newDiagnosis;
    } catch (err) {
      console.error('Error creating diagnosis:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Update an existing diagnosis
   */
  const updateDiagnosis = async (updatedDiagnosis: Diagnosis): Promise<void> => {
    if (!patientId || !currentUser) {
      throw new Error('Missing required parameters for update');
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert IDs to proper format if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const patientIdString = typeof patientId === 'string' ? patientId : String(patientId);
      
      await diagnosisService.updateDiagnosis(
        currentUser.uid,
        typedPatientId,
        updatedDiagnosis.id,
        updatedDiagnosis
      );
      
      // For example patient, refresh from service. For real patients, update local state.
      if (!isExamplePatient(patientIdString)) {
        setDiagnoses(prev => 
          prev.map(d => d.id === updatedDiagnosis.id ? updatedDiagnosis : d)
        );
      } else {
        await fetchDiagnoses();
      }
    } catch (err) {
      console.error('Error updating diagnosis:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Delete a diagnosis
   */
  const deleteDiagnosis = async (diagnosisId: string): Promise<void> => {
    if (!patientId || !currentUser) {
      throw new Error('Missing required parameters for deletion');
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert IDs to proper format if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const typedDiagnosisId = createDiagnosisId(diagnosisId);
      const patientIdString = typeof patientId === 'string' ? patientId : String(patientId);
      
      await diagnosisService.deleteDiagnosis(
        currentUser.uid,
        typedPatientId,
        typedDiagnosisId
      );
      
      // For example patient, refresh from service. For real patients, update local state.
      if (!isExamplePatient(patientIdString)) {
        setDiagnoses(prev => prev.filter(d => d.id !== diagnosisId));
      } else {
        await fetchDiagnoses();
      }
    } catch (err) {
      console.error('Error deleting diagnosis:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Refresh diagnoses data
   */
  const refreshDiagnoses = async (): Promise<void> => {
    await fetchDiagnoses();
  };

  return {
    diagnoses,
    activeDiagnoses,
    resolvedDiagnoses,
    isLoading,
    error,
    createDiagnosis,
    updateDiagnosis,
    deleteDiagnosis,
    refreshDiagnoses
  };
}