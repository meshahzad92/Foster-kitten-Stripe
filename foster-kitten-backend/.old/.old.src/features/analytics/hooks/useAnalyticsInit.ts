/**
 * File: useAnalyticsInit.ts
 * Path: src/features/analytics/hooks
 */

// src/features/analytics/hooks/useAnalyticsInit.ts
import { useState, useEffect } from 'react';
import { auth } from '@/config/firebase';
import { analyticsService } from '@/api/services/analytics/AnalyticsService';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import type { PatientProfile } from '@/domain/patient';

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
        // Explicitly initialize both services 
        await analyticsService.initialize();
        await patientRecordService.initialize();
        
        if (isMounted) {
          setIsInitialized(true);
        }
        
        // Now load patients
        const patientsData = await patientRecordService.getPatients(currentUserId);
        
        if (isMounted) {
          setPatients(patientsData);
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