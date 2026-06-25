/**
 * File: useDiagnosis.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { diagnosisService } from '@/api/services/diagnosis/DiagnosisService';
import type { 
  Diagnosis, 
  DiagnosisId, 
  DiagnosisStatus,
  DiagnosisCategory
} from '@/domain/diagnosis';
import type { PatientId } from '@/domain/patient';
import { createDiagnosisId } from '@/domain/diagnosis';
import { createISO8601Date } from '@/domain/shared/DateType';

interface UseDiagnosisResult {
  diagnosis: Diagnosis | null;
  isLoading: boolean;
  error: Error | null;
  updateDiagnosis: (updates: Partial<Diagnosis>) => Promise<void>;
  updateStatus: (status: DiagnosisStatus, resolutionDate?: string, notes?: string) => Promise<void>;
  updateCategories: (primaryCategory: DiagnosisCategory, secondaryCategories?: DiagnosisCategory[]) => Promise<void>;
  deleteDiagnosis: () => Promise<void>;
  refetchDiagnosis: () => Promise<void>;
}

/**
 * Hook for fetching and managing a single diagnosis
 */
export function useDiagnosis(
  patientId?: string | PatientId,
  diagnosisId?: string | DiagnosisId
): UseDiagnosisResult {
  const { currentUser } = useAuth();
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // Fetch diagnosis data
  useEffect(() => {
    if (!patientId || !diagnosisId || !currentUser) {
      setDiagnosis(null);
      return;
    }

    const fetchDiagnosis = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Convert IDs to proper format if needed
        const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
        const typedDiagnosisId = typeof diagnosisId === 'string' ? createDiagnosisId(diagnosisId) : diagnosisId;
        
        const result = await diagnosisService.getDiagnosis(
          currentUser.uid,
          typedPatientId,
          typedDiagnosisId
        );
        
        setDiagnosis(result);
      } catch (err) {
        console.error('Error fetching diagnosis:', err);
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsLoading(false);
      }
    };

    fetchDiagnosis();
  }, [patientId, diagnosisId, currentUser]);

  /**
   * Update diagnosis data
   */
  const updateDiagnosis = async (updates: Partial<Diagnosis>): Promise<void> => {
    if (!patientId || !diagnosisId || !currentUser) {
      throw new Error('Missing required parameters for update');
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert IDs to proper format if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const typedDiagnosisId = typeof diagnosisId === 'string' ? createDiagnosisId(diagnosisId) : diagnosisId;
      
      await diagnosisService.updateDiagnosis(
        currentUser.uid,
        typedPatientId,
        typedDiagnosisId,
        updates
      );
      
      // Update local state
      if (diagnosis) {
        setDiagnosis({
          ...diagnosis,
          ...updates
        });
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
   * Update diagnosis status
   */
  const updateStatus = async (
    status: DiagnosisStatus, 
    resolutionDate?: string, 
    notes?: string
  ): Promise<void> => {
    if (!diagnosis) return;
    
    const updates: Partial<Diagnosis> = { status };
    
    // If moving to resolved/ruled out, add resolution date and notes
    if (['resolved', 'ruled_out'].includes(status)) {
      updates.resolutionDate = resolutionDate ? createISO8601Date(resolutionDate) : undefined;
      
      if (notes) {
        // If diagnosis already has notes, append to them
        if (diagnosis.notes) {
          updates.notes = `${diagnosis.notes}\n\nResolution Notes (${new Date().toLocaleDateString()}):\n${notes}`;
        } else {
          updates.notes = `Resolution Notes (${new Date().toLocaleDateString()}):\n${notes}`;
        }
      }
    }
    
    await updateDiagnosis(updates);
  };

  /**
   * Update diagnosis categories
   */
  const updateCategories = async (
    primaryCategory: DiagnosisCategory,
    secondaryCategories?: DiagnosisCategory[]
  ): Promise<void> => {
    if (!diagnosis) return;
    
    const updates: Partial<Diagnosis> = { 
      category: primaryCategory,
      secondaryCategories: secondaryCategories && secondaryCategories.length > 0 
        ? secondaryCategories 
        : undefined
    };
    
    await updateDiagnosis(updates);
  };

  /**
   * Delete the diagnosis
   */
  const deleteDiagnosis = async (): Promise<void> => {
    if (!patientId || !diagnosisId || !currentUser) {
      throw new Error('Missing required parameters for deletion');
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
      
      // Clear local state
      setDiagnosis(null);
    } catch (err) {
      console.error('Error deleting diagnosis:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Refetch diagnosis data
   */
  const refetchDiagnosis = async (): Promise<void> => {
    if (!patientId || !diagnosisId || !currentUser) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Convert IDs to proper format if needed
      const typedPatientId = typeof patientId === 'string' ? patientId as PatientId : patientId;
      const typedDiagnosisId = typeof diagnosisId === 'string' ? createDiagnosisId(diagnosisId) : diagnosisId;
      
      const result = await diagnosisService.getDiagnosis(
        currentUser.uid,
        typedPatientId,
        typedDiagnosisId
      );
      
      setDiagnosis(result);
    } catch (err) {
      console.error('Error refetching diagnosis:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  };

  return {
    diagnosis,
    isLoading,
    error,
    updateDiagnosis,
    updateStatus,
    updateCategories,
    deleteDiagnosis,
    refetchDiagnosis
  };
}