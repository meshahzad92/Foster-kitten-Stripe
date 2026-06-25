/**
 * File: useDiagnoses.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { diagnosisService } from '@/api/services/diagnosis/DiagnosisService';
import type { 
  Diagnosis, 
  DiagnosisId, 
  NewDiagnosisData,
  DiagnosisCategory
} from '@/domain/diagnosis';
import type { PatientId } from '@/domain/patient';
import { createDiagnosisId } from '@/domain/diagnosis';
import { 
  findDiagnosesWithCategory,
  filterDiagnosesByCategories
} from '@/features/patient-records/utils/diagnosisUtils';

interface UseDiagnosesResult {
  diagnoses: Diagnosis[];
  activeDiagnoses: Diagnosis[];
  resolvedDiagnoses: Diagnosis[];
  isLoading: boolean;
  error: Error | null;
  createDiagnosis: (data: NewDiagnosisData) => Promise<Diagnosis>;
  updateDiagnosis: (diagnosis: Diagnosis) => Promise<void>;
  deleteDiagnosis: (diagnosisId: string | DiagnosisId) => Promise<void>;
  getDiagnosesByCategory: (category: DiagnosisCategory) => Diagnosis[];
  getDiagnosesByCategories: (categories: DiagnosisCategory[], matchType?: 'any' | 'all') => Diagnosis[];
  getDiagnosesByStatus: (status: string) => Diagnosis[];
  refreshDiagnoses: () => Promise<void>;
}

/**
 * Hook for fetching and managing a patient's diagnoses
 */
export function useDiagnoses(patientId?: string | PatientId): UseDiagnosesResult {
  const { currentUser } = useAuth();
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // Fetch diagnoses data
  useEffect(() => {
    if (!patientId || !currentUser) {
      setDiagnoses([]);
      return;
    }

    const fetchDiagnoses = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Convert ID to proper format if needed
        const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
        
        const result = await diagnosisService.getDiagnoses(
          currentUser.uid,
          typedPatientId
        );
        
        setDiagnoses(result);
      } catch (err) {
        console.error('Error fetching diagnoses:', err);
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsLoading(false);
      }
    };

    fetchDiagnoses();
  }, [patientId, currentUser]);

  // Derived states for active and resolved diagnoses
  const activeDiagnoses = useMemo(() => {
    return diagnoses.filter(d => ['suspected', 'confirmed'].includes(d.status));
  }, [diagnoses]);

  const resolvedDiagnoses = useMemo(() => {
    return diagnoses.filter(d => ['resolved', 'ruled_out'].includes(d.status));
  }, [diagnoses]);

  /**
   * Create a new diagnosis
   */
  const createDiagnosis = async (data: NewDiagnosisData): Promise<Diagnosis> => {
    if (!currentUser) {
      throw new Error('Authentication required');
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await diagnosisService.createDiagnosis(
        currentUser.uid,
        data
      );
      
      // Update local state
      setDiagnoses(prev => [result, ...prev]);
      
      return result;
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
  const updateDiagnosis = async (diagnosis: Diagnosis): Promise<void> => {
    if (!currentUser) {
      throw new Error('Authentication required');
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert ID to proper format if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const typedDiagnosisId = typeof diagnosis.id === 'string' ? createDiagnosisId(diagnosis.id) : diagnosis.id;
      
      if (!typedPatientId) {
        throw new Error('Patient ID is required');
      }

      await diagnosisService.updateDiagnosis(
        currentUser.uid,
        typedPatientId,
        typedDiagnosisId,
        diagnosis
      );
      
      // Update local state
      setDiagnoses(prev => 
        prev.map(d => d.id === diagnosis.id ? diagnosis : d)
      );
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
  const deleteDiagnosis = async (diagnosisId: string | DiagnosisId): Promise<void> => {
    if (!currentUser || !patientId) {
      throw new Error('Authentication and patient ID required');
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert IDs to proper format if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const typedDiagnosisId = typeof diagnosisId === 'string' ? createDiagnosisId(diagnosisId) : diagnosisId;
      
      await diagnosisService.deleteDiagnosis(
        currentUser.uid,
        typedPatientId,
        typedDiagnosisId
      );
      
      // Update local state
      setDiagnoses(prev => prev.filter(d => d.id !== diagnosisId));
    } catch (err) {
      console.error('Error deleting diagnosis:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Get diagnoses filtered by primary category (legacy method)
   */
  const getDiagnosesByCategory = (category: DiagnosisCategory): Diagnosis[] => {
    return diagnoses.filter(d => d.category === category);
  };

  /**
   * Get diagnoses filtered by primary or secondary categories
   */
  const getDiagnosesByCategories = (
    categories: DiagnosisCategory[], 
    matchType: 'any' | 'all' = 'any'
  ): Diagnosis[] => {
    return filterDiagnosesByCategories(diagnoses, categories, matchType);
  };

  /**
   * Get diagnoses filtered by status
   */
  const getDiagnosesByStatus = (status: string): Diagnosis[] => {
    return diagnoses.filter(d => d.status === status);
  };

  /**
   * Refresh diagnoses data
   */
  const refreshDiagnoses = async (): Promise<void> => {
    if (!patientId || !currentUser) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert ID to proper format if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      
      const result = await diagnosisService.getDiagnoses(
        currentUser.uid,
        typedPatientId
      );
      
      setDiagnoses(result);
    } catch (err) {
      console.error('Error refreshing diagnoses:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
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
    getDiagnosesByCategory,
    getDiagnosesByCategories,
    getDiagnosesByStatus,
    refreshDiagnoses
  };
}