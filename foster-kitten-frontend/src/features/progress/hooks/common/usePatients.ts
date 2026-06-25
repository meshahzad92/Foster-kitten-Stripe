/**
 * File: usePatients.ts
 * Path: src/features/progress/hooks/common
 */

// src/features/progress/hooks/usePatients.ts
import { useState, useEffect, useCallback } from 'react';
import { collection as firestoreCollection, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import type { PatientProfile } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';
import { createExamplePatient } from '@/features/patient-records/utils/examplePatient';

export const usePatients = (userId: string | undefined) => {
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  // Always set isLoading to false to avoid triggering loading visuals
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const loadPatients = useCallback(async () => {
    if (!userId) {
      setPatients([]);
      setIsLoading(false);
      return;
    }

    try {
      // We'll still manage loading internally, but won't trigger visual loading states
      
      const patientList = await patientRecordService.getPatients(userId);
      
      // If no patients exist, show the example patient
      const patientsToShow = patientList.length === 0 
        ? [createExamplePatient()] 
        : patientList;
      
      // Sort patients by status (active first) and then by name
      const sortedPatients = [...patientsToShow].sort((a, b) => {
        // First sort by status (active patients first)
        if (a.status === 'active' && b.status !== 'active') return -1;
        if (a.status !== 'active' && b.status === 'active') return 1;
        
        // Then sort by name
        return a.name.localeCompare(b.name);
      });

      setPatients(sortedPatients);
      setError(null);
    } catch (err) {
      console.error('Error loading patients:', err);
      setError(err instanceof Error ? err : new Error('Failed to load patients'));
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  return {
    patients,
    isLoading,
    error,
    reloadPatients: loadPatients
  };
};