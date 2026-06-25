/**
 * File: usePatientStatusState.tsx
 * Path: src/hooks
 */

// src/hooks/usePatientStatusState.tsx
import { useState, useEffect } from 'react';
import type { PatientProfile } from '@/domain/patient';

export type PatientDeterminationStatus = 'undetermined' | 'has-patients' | 'no-patients';

export function usePatientStatusState(
  patients: PatientProfile[],
  isLoading: boolean
): PatientDeterminationStatus {
  const [status, setStatus] = useState<PatientDeterminationStatus>('undetermined');

  useEffect(() => {
    if (!isLoading) {
      setStatus(patients.length > 0 ? 'has-patients' : 'no-patients');
    }
  }, [patients, isLoading]);

  return status;
}