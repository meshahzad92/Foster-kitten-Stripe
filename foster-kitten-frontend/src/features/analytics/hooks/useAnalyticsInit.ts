/**
 * File: useAnalyticsInit.ts
 * Path: src/features/analytics/hooks
 */

// src/features/analytics/hooks/useAnalyticsInit.ts
import { useState, useEffect } from 'react';
import { auth } from '@/config/firebase';
import { weightAnalyticsService } from '@/api/services/analytics/WeightAnalyticsService';
import { stoolAnalyticsService } from '@/api/services/analytics/StoolAnalyticsService';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import type { PatientProfile } from '@/domain/patient';
import { createExamplePatient } from '@/features/patient-records/utils/examplePatient';

/**
 * Custom hook to properly initialize analytics and ensure patients are loaded
 * before determining page status
 */
export const useAnalyticsInit = (currentUserId: string | undefined) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);
  const [initError, setInitError] = useState<Error | null>(null);

  // Initialize services and load patients
  useEffect(() => {
    let isMounted = true;
    
    const initialize = async () => {
      if (!currentUserId) {
        setIsLoadingPatients(false);
        return;
      }
      
      try {
        // Initialize specialized analytics services instead of the deprecated one
        await Promise.all([
          weightAnalyticsService.initialize(),
          stoolAnalyticsService.initialize(),
          patientRecordService.initialize()
        ]);
        
        if (isMounted) {
          setIsInitialized(true);
        }
        
        // Now load patients
        const patientsData = await patientRecordService.getPatients(currentUserId);
        
        // If no patients exist, show the example patient
        const patientsToShow = patientsData.length === 0 
          ? [createExamplePatient()] 
          : patientsData;
        
        if (isMounted) {
          setPatients(patientsToShow);
          setIsLoadingPatients(false);
        }
      } catch (error) {
        console.error('Failed to initialize analytics or load patients:', error);
        if (isMounted) {
          setInitError(error instanceof Error ? error : new Error('Failed to initialize'));
          setIsLoadingPatients(false);
        }
      }
    };
    
    initialize();
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, [currentUserId]);

  // Use both initialization state and loading state to determine true loading state
  const isLoading = !isInitialized || isLoadingPatients;
  
  // Provide the initialized status and error
  return {
    isInitialized,
    patients,
    isLoadingPatients: isLoading,
    initError
  };
};