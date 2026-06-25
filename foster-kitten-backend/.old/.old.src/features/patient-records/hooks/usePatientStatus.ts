/**
 * File: usePatientStatus.ts
 * Path: src/features/patient-records/hooks
 */

// src/features/patient-records/hooks/usePatientStatus.ts
import { useState, useCallback } from 'react';
import { usePatientRecord } from './usePatientRecord';
import type { 
  PatientProfile, 
  DischargeReason,
  PatientStatus
} from '@/domain/patient';
import { handleError } from '@/utils/error-handling';
import { createISO8601Date } from '@/domain/shared/DateType';

interface StatusTransition {
  status: PatientStatus;
  discharge?: {
    date: string;
    reason: DischargeReason;
    notes?: string;
  };
}

export const usePatientStatus = (patientId: string) => {
  const { patient, updatePatient } = usePatientRecord(patientId);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const validateStatusTransition = useCallback((
    currentStatus: PatientStatus,
    newStatus: PatientStatus
  ): boolean => {
    // Allow keeping the same status or any transition
    // We're making all transitions valid as requested
    return true;
  }, []);

  const updateStatus = useCallback(async (
    transition: StatusTransition
  ): Promise<void> => {
    if (!patient) return;

    try {
      setIsUpdating(true);
      setError(null);

      // Always consider the transition valid (we removed the validation constraint)
      // Validate that a non-active status has discharge info
      if (transition.status !== 'active' && !transition.discharge) {
        throw new Error('Discharge information required for non-active status');
      }

      // Handle status change with proper discharge info management
      const updates: Partial<PatientProfile> = {
        status: transition.status
      };
      
      // If moving to active status, clear discharge info
      if (transition.status === 'active') {
        updates.discharge = undefined;
      } 
      // Otherwise, set discharge info for non-active statuses
      else if (transition.discharge) {
        updates.discharge = {
          date: createISO8601Date(transition.discharge.date),
          reason: transition.discharge.reason,
          finalAssessment: transition.discharge.notes?.trim() 
            ? { notes: transition.discharge.notes.trim() } 
            : {}
        };
      }

      await updatePatient(updates);
    } catch (err) {
      const error = handleError(err, {
        defaultMessage: 'Failed to update patient status',
        code: 'UPDATE_STATUS_ERROR'
      });
      setError(error);
      throw error;
    } finally {
      setIsUpdating(false);
    }
  }, [patient, updatePatient, validateStatusTransition]);

  return {
    isUpdating,
    error,
    updateStatus
  };
};

export default usePatientStatus;